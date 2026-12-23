// Simulação a 60 Hz, sem dependência do navegador. Distâncias em unidades da arena.
(function (scope) {
  'use strict';
  const {cast,techniques} = typeof module !== 'undefined' ? require('./roster.js') : scope.Ruptura;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const TICKS = 60;
  const MOVES = {
    jab:   { start: 5,  end:  9, total: 19, reach: 160, height: 183, damage: 6,  stun: 15, push: 3, dash: 13 },
    cross: { start: 7,  end: 12, total: 26, reach: 177, height: 165, damage: 8,  stun: 19, push: 4, dash: 22 },
    kick:  { start: 12, end: 18, total: 36, reach: 224, height: 202, damage: 13, stun: 22, push: 12, dash: 19 },
    air:   { start: 6,  end: 19, total: 30, reach: 188, height: 88,  damage: 10, stun: 18, push: 7, dash: 0 },
    burst: { cost:50, start: 15, end: 26, total: 43, reach: 186, height: 140, damage: 20, stun: 28, push: 15, dash: 0 },
    wave:  { shot:true, height:125, speed:12, cost:50, start: 17, end: 23, total: 44, damage: 17, stun: 24, push: 13, dash: 0 }
  };
  const moveFor = (id,key) => cast[id].moves[key] || cast[id].basics?.[key] || MOVES[key];
  // O mesmo J de Bento escolhe o golpe antes da animação, sem trocar no meio dela.
  const ranged = (p,other) => Math.abs(other.x-p.x) > cast[p.id].basics.jab.reach+cast[p.id].basics.jab.dash;
  const empty = () => ({ dir: 0, jump: false, attack: '', dash: 0 });
  // No vazio e na defesa, o atacante fica comprometido até o fim da recuperação.
  function exposed(p) {
    const m=moveFor(p.id,p.move);
    return !!m && (m.reload || (!p.landed && !p.broke && p.frame>m.end));
  }
  function recovery(p,m) {
    if (p.landed || p.broke || m.reload) return 0;
    return m.cost || m.crush ? 12 : m.technique || p.move==='kick' || p.move==='hook' ? 8 : 4;
  }
  function actor(i, id) {
    return {
      i, id, x: i ? 914 : 366, y: 0, vx: 0, vy: 0, face: i ? -1 : 1,
      health: 100, energy: 50, move: '', frame: 0, landed: false, counter: false, missed: false, walk: 0,
      stun: 0, guard: false, block: 0, parry: 0, parryLock: 0, wasGuard: false, broke:false,
      dash: 0, dashDir: 0, dashLock: 0, queue: '', ttl: 0, combo: 0, comboDamage: 0, lastHit: -100,
      flash: 0, dry: 0, landing: 0, ammo:cast[id].shells, banner: 0, title: "", attackId: 0, trace: "", traceTime: 0
    };
  }

  class Duel {
    constructor(first = 0, cpu = true, difficulty = 1, random = Math.random, rival = first===0 ? 1 : 0, training = false) {
      if (!cast[first] || !cast[rival] || first===rival) throw new RangeError('Escolha dois lutadores diferentes.');
      this.first = first;
      this.rival = rival;
      this.training = training;
      this.cpu = training || cpu;
      this.difficulty = difficulty;
      this.random = random;
      this.wins = [0, 0];
      this.round = 0;
      this.events = [];
      this.startRound();
    }

    startRound() {
      this.round++;
      this.fighters = [actor(0, this.first), actor(1, this.rival)];
      this.shots = [];
      this.fields = [];
      this.phase = this.training ? 'fight' : 'intro';
      this.elapsed = 0;
      this.time = this.training ? Infinity : 60 * TICKS;
      if (this.training) {
        this.fighters[0].x = 556;
        this.fighters[1].x = 724;
        for (const p of this.fighters) p.energy = 100;
      }
      this.tick = 0;
      this.freeze = 0;
      this.winner = -1;
      this.brain = { wait: 0, input: empty(), lastMove:'', repeats:0, lastStart:-100 };
      this.emit('round');
    }

    emit(type, values = {}) { this.events.push({type, ...values}); }
    drain() { return this.events.splice(0); }
    get seconds() { return Math.ceil(this.time / TICKS); }

    // A CPU reage em intervalos, com decisões limitadas pelo nível.
    decide() {
      if (this.training) return empty();
      const [enemy, me] = this.fighters;
      const b = this.brain, level = this.difficulty, rng = this.random;
      if (b.wait-- > 0) return {dir:b.input.dir};
      const d = Math.abs(enemy.x - me.x), toward = Math.sign(enemy.x - me.x);
      const next = empty(), roll = rng();
      const profile=cast[me.id], boxer=profile.key==='icaro';
      const punish=exposed(enemy) && (d<325 || profile.shells && me.ammo && d<780);
      const aim=moveFor(enemy.id,enemy.move);
      const repeated=b.repeats>=2 && this.tick-b.lastStart<90;
      const zoning=repeated && moveFor(enemy.id,b.lastMove)?.shot;
      const canAct=!me.move && !me.stun && !me.dash && !me.block && !me.y;
      const incoming=this.shots.find(s=>s.owner!==me.i && !s.passed && (me.x-s.x)*s.face>0);
      const unsafeReload=profile.shells && !me.ammo && (incoming || zoning);
      const danger = this.fields.some(z=>z.owner!==me.i && Math.abs(z.x-me.x)<z.radius && z.age<z.delay)
        || (aim && !aim.reload && enemy.frame<=aim.end && d < (aim.reach||245)+50) || (incoming && Math.abs(incoming.x-me.x)<330);
      // A CPU pode saltar sobre um projétil já visível se houver tempo para sair da trajetória.
      const eta=incoming && (Math.abs(incoming.x-me.x)-74)/(moveFor(enemy.id,incoming.kind).speed+6.6);
      b.wait = [20, 11, 6][level] + Math.floor(rng() * [18, 12, 8][level]);
      if (canAct && level && zoning && d<165 && !incoming && roll<(level===2 ? .88 : .6)) {
        next.attack='light';b.wait=5;
      } else if (level && unsafeReload && d>216 && !incoming && canAct && me.energy>=50) {
        next.attack='special';
      } else if (canAct && level && zoning && d>186 && !incoming && roll<(level===2 ? .9 : .68)) {
        // Ao reconhecer tiros repetidos, tenta encurtar a distância antes do próximo.
        next.dir=toward;
        if (profile.shells && me.ammo) next.attack='forwardP';
        else if (d<350 && (!aim || enemy.frame>aim.end)) next.attack='forwardK';
        else if (aim && enemy.frame<aim.start && aim.height<=150 && d<575) next.jump=true;
        else if (!me.dashLock) next.dash=toward;
        b.wait=6;
      } else if (incoming && canAct &&
          eta>10 && eta<32 && incoming.y+28 < 17.4*eta-.365*eta*(eta-1) && roll<[.1,.48,.8][level]) {
        next.jump=true;next.dir=toward;b.wait=16;
      } else if (level && punish && !me.move && !me.stun && me.block<=4 && roll < (level===2 ? .95 : .72)) {
        next.attack=profile.shells && me.ammo && d>205?'forwardP':d<166?'light':boxer?'forwardP':d<211?'heavy':'forwardK';
        b.wait=5;
      } else if (level && me.landed && rng()<level*.35 && ['jab','cross','upP','downK'].includes(me.move)) {
        next.attack=({jab:'light',cross:'upP',upP:'upK',downK:'downP'})[me.move];
      } else if (boxer && level && !me.move && roll<level*.17 && d<183 &&
                 aim && aim.height>=110 && !aim.field) {
        next.attack = 'backP';
      } else if (danger && roll < [0.19, 0.45, 0.72][level]+(level && repeated ? .2 : 0)) {
        next.dir = -toward;
        b.wait = level && zoning ? 6 : 12 + Math.floor(rng()*13);
      } else if (rng() < [0.23, 0.10, 0.03][level]) {
        next.dir = d < 250 ? -toward : 0;
      } else if (unsafeReload && d>216) {
        // Não iniciar recargas em série na trajetória de outro disparo.
        next.dir=toward;b.wait=5;
        if (canAct && !me.dashLock && !danger) next.dash=toward;
      } else if (profile.shells && !me.ammo && d>340) {
        next.attack='forwardP';
      } else if (profile.arcs && d<255 && rng()<[.08,.18,.28][level]) {
        const keys=Object.keys(profile.arcs);
        next.attack=keys[Math.floor(rng()*keys.length)];
      } else if (profile.shells && d>265 && rng()<.68) {
        next.attack=roll<.25?'downP':roll>.68?'fullForwardP':'forwardP';
      } else if (boxer && d>330) {
        next.dir=toward;
        if (!me.dashLock && roll<.55) next.dash=toward;
        else if (this.shots.length && roll>.7) next.jump=true;
      } else if (me.energy >= 50 && d > 155 && (me.id || d < 440) && rng() < 0.38) {
        next.attack = 'special';
      } else if (boxer && d>202) {
        if (roll<.54) next.attack=d>260?'forwardK':'forwardP';
        else next.dir=toward;
      } else if (rng() < [.09,.21,.36][level]) {
        const options = enemy.y>55 && d<220 ? ['upP','upK'] : d>310 ? ['forwardP','backP']
          : ['downK','downP','forwardK','upP','backK'];
        next.attack = options[Math.floor(rng()*options.length)];
      } else if (d > 215) {
        next.dir = toward;
        if (d < 410 && rng() < 0.16) next.jump = true;
        else if (rng() < 0.12) next.dash = toward;
      } else if (d < 162) {
        if (roll < 0.63) next.attack = 'light';
        else if (roll < 0.89) next.attack = 'heavy';
        else next.dir = -toward;
      } else if (roll < 0.63) next.attack = 'heavy';
      else next.dir = toward;
      b.input = next;
      return next;
    }

    attack(p, move) {
      p.move = move;
      p.frame = 0;
      p.landed = false;
      p.counter = false;
      p.broke = false;
      p.missed = false;
      p.queue = '';
      p.guard = false;
      p.walk = 0;
      p.parry = 0;
      const m=moveFor(p.id,move);
      p.attackId++;
      if (this.cpu && !this.training && !p.i) {
        const b=this.brain;
        b.repeats=move===b.lastMove && this.tick-b.lastStart<90 ? b.repeats+1 : 1;
        b.lastMove=move;b.lastStart=this.tick;
      }
      if (m.cost) {
        p.energy -= m.cost;
        this.emit('charge', {i:p.i});
      }
      if (m.technique || m.cost || m.reload) {
        p.title=m.title || cast[p.id].title;
        p.banner=55;
        this.emit('technique',{i:p.i,id:p.id,move,title:p.title});
      }
    }

    command(p) {
      const move = p.queue==='special'?cast[p.id].special:p.queue;
      const m=moveFor(p.id,move);
      if (m?.ammo && p.ammo<m.ammo) {
        this.attack(p,'reload');
        return;
      }
      if (!m || (m.cost && p.energy<m.cost)) {
        p.queue='';p.dry=25;this.emit('empty');return;
      }
      this.attack(p,move);
    }

    queue(p,input) {
      if(input.trace) {p.trace=input.trace;p.traceTime=38;}
      if(input.attack) {
        const moves=cast[p.id].moves;
        // Rael e Maíra continuam aceitando o arco de 180° como atalho.
        const key=input.attack;
        p.queue=moves[key]?key:key.replace(/^fullF/,'f').replace(/^fullB/,'b');
        p.ttl=moves[p.queue]?15:9;
      }
    }

    spawn(p,other,m) {
      const base={kind:p.move,owner:p.i,attackId:p.attackId,face:p.face};
      if (m.reload) p.ammo=cast[p.id].shells;
      if (m.shot) {
        if(m.ammo)p.ammo-=m.ammo;
        if(m.recoil)p.vx=-p.face*m.recoil;
        const offset=m.muzzle||108;
        this.shots.push({...base,x:p.x+p.face*offset,y:p.y+m.height,distance:offset,newborn:true});
      }
      if (m.field) {
        this.fields.push({...base,x:other.x,age:0,delay:17,radius:100,duration:35});
      }
      this.emit(p.move, {i:p.i,x:p.x,y:p.y,id:p.id});
    }

    update(p, other, input) {
      const ground = p.y === 0;
      const profile = cast[p.id];
      const heavy = profile.basics?.hook ? 'hook' : 'kick';
      const dir = input.dir || 0;
      const braced=p.guard && dir===-p.face;
      for (const key of ['stun','parry','parryLock','dashLock','flash','block','landing','dry','banner','traceTime']) {
        if (p[key]) p[key]--;
      }
      p.energy = Math.min(100, p.energy + 0.075);
      if (p.ttl > 0 && --p.ttl === 0) p.queue = '';
      this.queue(p,input);
      if (p.move) {
        const m=moveFor(p.id,p.move);
        if (++p.frame >= m.total+recovery(p,m)) {p.move='';p.frame=0;}
      }
      p.guard = false;
      const free = !p.stun && !p.block && !p.dash;
      if (free && !p.move) {
        p.face = Math.sign(other.x - p.x) || p.face;
        if (profile.moves[p.queue]) {
          this.command(p);
        } else if (ground && input.jump) {
          p.vy = 17.4;
          p.vx = dir * 6.6;
          this.emit('jump', {x:p.x});
        } else if (ground && input.dash && !p.dashLock) {
          p.dash = 10;
          p.dashLock = profile.dashLock ?? 37;
          p.dashDir = input.dash;
          this.emit('dash', {x:p.x});
        } else if (p.queue) {
          if (!ground) this.attack(p,'air');
          else if (p.queue==='light' && profile.shells && ranged(p,other)) {
            p.queue='forwardP';
            this.command(p);
          } else if (p.queue === 'special') this.command(p);
          else this.attack(p, p.queue === 'light' ? 'jab' : heavy);
        }
      } else if (free && p.queue && (p.landed || p.broke) && p.frame > moveFor(p.id,p.move).end) {
        // Cancela a recuperação depois de um acerto, sem permitir ciclos infinitos.
        const basic = ['jab','cross',heavy].includes(p.move);
        const chain = {upP:'upK',downK:'downP',forwardK:'backK'};
        if(p.broke && p.queue==='light') this.attack(p,'jab');
        else if ((basic && profile.moves[p.queue]) || chain[p.move]===p.queue) this.command(p);
        else if (p.queue==='special' && ground && !moveFor(p.id,p.move).cost) this.command(p);
        else if (p.move === 'jab' && p.queue === 'light') this.attack(p,'cross');
        else if (p.move==='fullBackK' && profile.shells && p.queue==='light') this.attack(p,'jab');
        else if (['jab','cross'].includes(p.move) && p.queue === 'heavy') this.attack(p,heavy);
      }

      if (!p.move && free && ground && !p.vy && dir && !braced) {
        const speed = (profile.speed ?? [5.9,4.4])[Number(dir!==p.face)];
        p.x += dir * speed;
        p.backward = dir !== p.face;
        p.walk++;
      } else p.walk = 0;
      if (p.dash) {
        p.x += p.dashDir * (8 + p.dash * 0.95);
        p.dash--;
      }
      if (p.move) {
        const m = moveFor(p.id,p.move);
        if (p.frame < m.start) {
          const room=m.spacing ? Math.max(0,(other.x-p.x)*p.face-m.spacing) : Infinity;
          p.x += p.face * Math.min(m.dash / m.start,room);
        }
        // Passos curtos entre os socos acompanham o recuo, sem perseguir quem escapou.
        if (m.hits && p.landed && p.frame>m.start && p.frame<=m.end) {
          p.x+=p.face*clamp((other.x-p.x)*p.face-m.spacing,0,3);
        }
        if (p.move==='fullBackP' && profile.key==='icaro') {
          if(p.frame<7)p.x-=p.face*12;
          if(p.frame>=9 && p.frame<16)p.x+=p.face*18;
        }
        if (p.move==='fullForwardK' && profile.key==='icaro' && p.frame===6 && ground) p.vy=10.5;
        if (p.move==='backK') {
          if(p.frame<7) p.x-=p.face*10;
          if(p.frame>=10 && p.frame<17) p.x+=p.face*13;
        }
        if (p.move==='upK' && p.frame===6 && ground) p.vy=9;
        if (!ground && (p.move==='downK' || p.move==='downP')) p.vy=Math.min(p.vy,-26);
        if (p.frame===m.start) this.spawn(p,other,m);
        if (p.move === 'burst' && p.frame >= 12 && p.frame < 26 && !p.landed) p.x += p.face*19;
      }
      p.x += p.vx;
      if (ground && p.vy === 0) p.vx *= 0.77;
      else {
        if (!p.stun) p.vx = clamp(p.vx * 0.94 + dir * 0.48, -7.9, 7.9);
        p.y += p.vy;
        p.vy -= 0.73;
        if (p.y <= 0) {
          p.y = p.vy = p.vx = 0;
          p.landing = 5;
          if (p.move === 'air') {p.move=''; p.frame=0;}
          this.emit('land', {x:p.x});
        }
      }
      p.x = clamp(p.x, 91, 1189);
    }

    // Calculada após os dois deslocamentos. O lado correto muda ao cruzar o adversário.
    defend(p,other,dir) {
      const facing=Math.sign(other.x-p.x)||p.face;
      const back=dir===-facing;
      const ready=back && !p.y && !p.vy && !p.dash && !p.move && !p.stun;
      if (ready && !p.wasGuard && !p.parryLock && !p.block) {p.parry=3;p.parryLock=32;}
      if (!ready) p.parry=0;
      p.wasGuard=back;
      if (!ready) return;
      p.face=facing;
      const m=moveFor(other.id,other.move);
      const danger=m && !m.reload && !m.shot && !m.field && !other.missed &&
        (!other.landed || m.hits) && other.frame>=m.start-5 && other.frame<=m.end &&
        Math.abs(p.x-other.x)<=m.reach+32;
      p.guard=Boolean(p.block || danger ||
        this.shots.some(s=>s.owner!==p.i && !s.passed && (s.newborn || (p.x-s.x)*s.face>=-74) && Math.abs(s.x-p.x)<210) ||
        this.fields.some(z=>z.owner!==p.i && z.age>=z.delay-6 && z.age<=z.delay && Math.abs(z.x-p.x)<=z.radius+16));
    }

    separate() {
      const [a,b] = this.fighters.slice().sort((u,v) => u.x - v.x);
      const gap = b.x - a.x;
      if (gap >= 113 || Math.abs(a.y - b.y) > 156) return;
      a.x = clamp(a.x - (113-gap)*0.5, 91, 1076);
      b.x = a.x + 113;
    }

    strike(p, t, kind, m = moveFor(p.id,kind)) {
      const special=!!m.cost;
      const rapid=m.hits && p.frame<m.end;
      const at = {x:t.x + Math.sign(p.x - t.x)*38, y:t.y + clamp((m.contactY ?? (p.y+m.height))-t.y,55,229), id:p.id, i:p.i};
      if (t.guard && t.parry) {
        t.energy = Math.min(100,t.energy + 16);
        t.parry = 0;
        this.freeze = 7;
        if (!m.shot && !m.field) {
          p.move = ''; p.stun = 23; p.vx = -p.face*6; p.queue = '';
        }
        this.emit('parry', at);
        return;
      }
      if (t.guard && m.crush) {
        p.broke=true;t.guard=false;t.stun=27;t.block=0;t.vx=p.face*1.5;t.flash=4;
        this.freeze=6;this.emit('break',at);return;
      }
      const guarding=t.guard;
      if (guarding) {
        t.health = Math.max(0, t.health - (special && !rapid ? 4 : 0));
        t.block = rapid ? 10 : 8;
        t.vx = (Math.sign(t.x-p.x) || p.face) * m.push * 0.34;
        t.energy = Math.min(100, t.energy + 5);
        this.freeze = 3;
        this.emit('block', at);
        return;
      }
      if (p.move===kind && (!m.attackId || m.attackId===p.attackId)) p.landed=true;
      if (cast[p.id].shells && !m.shot) p.ammo=Math.min(cast[p.id].shells,p.ammo+1);
      const punish=exposed(t);
      p.combo = this.tick - p.lastHit < 37 ? p.combo+1 : 1;
      p.lastHit = this.tick;
      t.combo = 0;
      t.move = ''; t.stun = m.stun+(punish?4:0); t.block=0; t.dash = 0; t.guard = false; t.flash = 6;
      t.vx = (Math.sign(t.x-p.x) || p.face) * m.push;
      if (t.y > 0) t.vy = Math.min(3, t.vy);
      const damage=m.damage+(punish?3:0)+(m.slip && p.counter?5:0);
      p.comboDamage = (p.combo===1 ? 0 : p.comboDamage) + damage;
      if (m.launch) t.vy=m.launch;
      t.health = Math.max(0, t.health - damage);
      t.energy = Math.min(100, t.energy + damage*0.81);
      if (!special) p.energy = Math.min(100, p.energy + (m.technique?6:10));
      this.freeze = rapid ? 2 : special ? 8 : m.damage > 9 ? 6 : 4;
      this.emit('hit', {...at, kind, damage, combo:p.combo, punish});
    }

    // A esquiva cobre a linha alta. Ataques no chão e golpes baixos continuam perigosos.
    evade(target, height) {
      const slip = moveFor(target.id,target.move)?.slip;
      if (!slip || target.y || height<110 || target.frame<slip[0] || target.frame>slip[1]) return false;
      if (!target.counter) this.emit('slip',{i:target.i,x:target.x});
      target.counter=true;
      return true;
    }

    collisions() {
      const hits = [];
      for (const p of this.fighters) {
        const t = this.fighters[1-p.i], m = moveFor(p.id,p.move);
        if (!m || m.shot || m.field || p.frame < m.start || p.frame > m.end) continue;
        const pulse=m.hits?.find(hit=>hit.at===p.frame);
        if (m.reload || (m.hits ? !pulse : p.missed)) continue;
        const blow=pulse ? {...m,...pulse} : m;
        const dx = (t.x - p.x) * p.face, dy = p.y + blow.height - t.y;
        if (dx > -20 && dx <= m.reach && dy >= (p.move==='upP' || p.move==='upK' ? -89 : 10) && dy <= 265) {
          if (this.evade(t,dy)) {
            // A mesma extensão de braço não pode acertar depois de passar pela guarda.
            if (!m.hits) p.missed=true;
            continue;
          }
          if (!pulse) p.missed=true;
          hits.push([p,t,p.move,blow]);
        }
      }
      this.shots = this.shots.filter(s => {
        const owner=this.fighters[s.owner], m=moveFor(owner.id,s.kind);
        // O primeiro quadro inclui o trecho entre as mãos e o cano longo.
        const first=s.newborn;
        s.newborn=false;
        const before=first ? s.x-s.face*s.distance : s.x;
        s.x+=s.face*m.speed;
        s.distance+=m.speed;
        const t = this.fighters[1-s.owner];
        const gap=(t.x-s.x)*s.face;
        const distance=s.distance+gap;
        if (!s.passed && gap<74 && (t.x-before)*s.face>=-74 && distance>=0 && distance<=(m.range||Infinity) &&
            t.y<=s.y+28 && s.y<=t.y+259) {
          if (this.evade(t,s.y-t.y)) {s.passed=true;return true;}
          const damage=m.farDamage && distance>420 ? m.farDamage : m.damage;
          hits.push([owner,t,s.kind,{...m,attackId:s.attackId,damage,contactY:s.y}]);return false;
        }
        return s.distance<(m.range||Infinity) && s.x > -90 && s.x < 1370;
      });
      this.fields=this.fields.filter(z=>{
        const t=this.fighters[1-z.owner], p=this.fighters[z.owner];
        z.age++;
        if (z.age===z.delay) {
          this.emit('column',{x:z.x,id:p.id});
          if (Math.abs(t.x-z.x)<=z.radius && t.y<170) {
            hits.push([p,t,z.kind,{...moveFor(p.id,z.kind),attackId:z.attackId}]);
          }
        }
        return z.age<z.duration;
      });
      for (const hit of hits) this.strike(...hit);
    }

    step(left = empty(), right = empty()) {
      if (this.phase === 'over') return;
      if (this.freeze) {
        // Não perder comandos tocados durante a pausa de impacto.
        [left,right].forEach((input,i) => {
          if (!i || !this.cpu) this.queue(this.fighters[i],input);
        });
        this.freeze--;
        return;
      }
      this.elapsed++;
      if (this.phase === 'intro') {
        if (this.elapsed === 56) this.emit('go');
        if (this.elapsed >= 77) { this.phase = 'fight'; this.elapsed = 0; }
        return;
      }
      if (this.phase === 'result') {
        if (this.elapsed >= 121) {
          if (this.wins.includes(2)) {this.phase = 'over'; this.emit('over');}
          else this.startRound();
        }
        return;
      }
      const [a,b] = this.fighters;
      this.tick++;
      const opponent = this.cpu ? this.decide() : right;
      this.update(a,b,left);
      this.update(b,a,opponent);
      this.separate();
      this.defend(a,b,left.dir);
      this.defend(b,a,opponent.dir);
      this.collisions();
      if (this.training) {
        // O alvo mantém recuo, lançamentos e efeitos elementais para testar combos.
        a.energy = b.energy = 100;
        if (a.lastHit >= 0 && this.tick - a.lastHit >= 90 && !b.stun && !b.y) b.health = 100;
        return;
      }
      this.time--;
      if (!a.health || !b.health || this.time <= 0) {
        this.winner = a.health === b.health ? -1 : Number(b.health > a.health);
        if (this.winner >= 0) this.wins[this.winner]++;
        this.phase = 'result'; this.elapsed = 0;
        this.shots.length = this.fields.length = 0;
        this.emit('ko');
      }
    }
  }
  const api = {Duel, MOVES, TICKS, cast, techniques, moveFor, exposed};
  if (typeof module !== 'undefined') module.exports = api;
  else scope.Ruptura = api;
})(globalThis);
