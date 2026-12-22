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
    storm: { start: 12, end: 24, total: 45, damage: 19, stun: 27, push: 10, dash: 0, height: 151, field: true, electric:true, cost:50 },
    wave:  { shot:true, height:125, speed:12, cost:50, start: 17, end: 23, total: 44, damage: 17, stun: 24, push: 13, dash: 0 }
  };
  const moveFor = (id,key) => cast[id].moves[key] || cast[id].basics?.[key] || MOVES[key];
  const empty = () => ({ dir: 0, guard: false, jump: false, attack: '', dash: 0 });
  function actor(i, id) {
    return {
      i, id, x: i ? 914 : 366, y: 0, vx: 0, vy: 0, face: i ? -1 : 1,
      health: 100, energy: 50, move: '', frame: 0, landed: false, counter: false, missed: false, walk: 0,
      stun: 0, guard: false, block: 0, parry: 0, parryLock: 0, wasGuard: false,
      dash: 0, dashDir: 0, dashLock: 0, queue: '', ttl: 0, combo: 0, comboDamage: 0, lastHit: -100,
      flash: 0, dry: 0, landing: 0, wet: 0, banner: 0, title: "", attackId: 0, trace: "", traceTime: 0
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
      this.brain = { wait: 0, input: empty() };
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
      if (b.wait-- > 0) return {dir: b.input.dir, guard: b.input.guard};
      const d = Math.abs(enemy.x - me.x), toward = Math.sign(enemy.x - me.x);
      const next = empty(), roll = rng();
      const boxer = cast[me.id].key==='icaro';
      const danger = this.fields.some(z=>z.owner!==me.i && Math.abs(z.x-me.x)<z.radius && z.age<z.delay)
        || (enemy.move && d < 236) || this.shots.some(s => s.owner !== me.i && Math.abs(s.x - me.x) < 330);
      b.wait = [20, 11, 6][level] + Math.floor(rng() * [18, 12, 8][level]);
      if (level && me.landed && rng()<level*.35 && ['jab','cross','upP','downK'].includes(me.move)) {
        next.attack=({jab:'light',cross:'upP',upP:'upK',downK:'downP'})[me.move];
      } else if (boxer && level && !me.move && roll<level*.17 && d<183 &&
                 enemy.move && moveFor(enemy.id,enemy.move).height>=110 && !moveFor(enemy.id,enemy.move).field) {
        next.attack = 'backP';
      } else if (danger && roll < [0.19, 0.45, 0.72][level]) {
        next.guard = true;
        b.wait = 12 + Math.floor(rng()*13);
      } else if (rng() < [0.23, 0.10, 0.03][level]) {
        next.dir = d < 250 ? -toward : 0;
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
          : enemy.wet ? ['upP','forwardK','backK'] : ['downK','downP','forwardK','upP','backK'];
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
      p.missed = false;
      p.queue = '';
      p.guard = false;
      p.walk = 0;
      p.parry = 0;
      const m=moveFor(p.id,move);
      p.attackId++;
      if (m.cost) {
        p.energy -= m.cost;
        this.emit('charge', {i:p.i});
      }
      if (m.technique || m.cost) {
        p.title=m.title || cast[p.id].title;
        p.banner=55;
        this.emit('technique',{i:p.i,id:p.id,move,title:p.title});
      }
    }

    command(p) {
      const move = p.queue==='special'?cast[p.id].special:p.queue;
      const m=moveFor(p.id,move);
      if (!m || (m.cost && p.energy<m.cost)) {
        p.queue='';p.dry=25;this.emit('empty');return;
      }
      this.attack(p,move);
    }

    queue(p,input) {
      if(input.trace) {p.trace=input.trace;p.traceTime=38;}
      if(input.attack) {
        p.queue=input.attack;
        p.ttl=techniques[p.queue]?15:10;
      }
    }

    spawn(p,other,m) {
      const base={kind:p.move,owner:p.i,attackId:p.attackId,face:p.face};
      if (m.shot) this.shots.push({...base,x:p.x+p.face*108,y:p.y+m.height});
      if (m.field) {
        const rain=p.id===2 && p.move==='backP', thunder=p.move==='storm';
        const delay=thunder?29:rain?13:17;
        this.fields.push({...base,x:other.x,age:0,rain,thunder,delay,
          radius:thunder?89:rain?130:100, duration:delay+(rain?36:18)});
      }
      this.emit(p.move, {i:p.i,x:p.x,y:p.y,id:p.id});
    }

    update(p, other, input) {
      const ground = p.y === 0;
      const profile = cast[p.id];
      const heavy = profile.basics?.hook ? 'hook' : 'kick';
      const dir = input.dir || 0;
      for (const key of ['stun','parry','parryLock','dashLock','flash','block','landing','dry','wet','banner','traceTime']) {
        if (p[key]) p[key]--;
      }
      p.energy = Math.min(100, p.energy + 0.075);
      if (p.ttl > 0 && --p.ttl === 0) p.queue = '';
      this.queue(p,input);
      if (p.move && ++p.frame >= moveFor(p.id,p.move).total) { p.move = ''; p.frame = 0; }
      p.guard = false;
      const free = !p.stun && !p.block && !p.dash;
      if (free && !p.move) {
        p.face = Math.sign(other.x - p.x) || p.face;
        if (techniques[p.queue]) {
          this.command(p);
        } else if (ground && input.guard) {
          p.guard = true;
          if (!p.wasGuard && !p.parryLock) { p.parry = 6; p.parryLock = 32; }
          p.queue = '';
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
          else if (p.queue === 'special') this.command(p);
          else this.attack(p, p.queue === 'light' ? 'jab' : heavy);
        }
      } else if (free && p.queue && p.landed && p.frame > moveFor(p.id,p.move).end) {
        // Cancela a recuperação depois de um acerto, sem permitir ciclos infinitos.
        const basic = ['jab','cross',heavy].includes(p.move);
        const chain = {upP:'upK',downK:'downP',forwardK:'backK'};
        if ((basic && techniques[p.queue]) || chain[p.move]===p.queue) this.command(p);
        else if (p.queue==='special' && ground && !moveFor(p.id,p.move).cost) this.command(p);
        else if (p.move === 'jab' && p.queue === 'light') this.attack(p,'cross');
        else if (['jab','cross'].includes(p.move) && p.queue === 'heavy') this.attack(p,heavy);
      }
      p.wasGuard = Boolean(input.guard);
      if ((!p.move && free && !p.guard && ground && !p.vy) && dir) {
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
      const at = {x:t.x + Math.sign(p.x - t.x)*38, y:t.y + clamp(p.y+m.height-t.y,55,222), id:p.id, i:p.i};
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
      const guarding = t.guard || t.block;
      if (guarding) {
        t.health = Math.max(0, t.health - (special && !rapid ? 4 : 0));
        t.block = special ? 17 : 10;
        t.vx = (Math.sign(t.x-p.x) || p.face) * m.push * 0.62;
        t.energy = Math.min(100, t.energy + 5);
        this.freeze = 3;
        this.emit('block', at);
        return;
      }
      p.combo = this.tick - p.lastHit < 37 ? p.combo+1 : 1;
      p.lastHit = this.tick;
      t.combo = 0;
      t.move = ''; t.stun = m.stun; t.dash = 0; t.guard = false; t.flash = 6;
      t.vx = (Math.sign(t.x-p.x) || p.face) * m.push;
      if (t.y > 0) t.vy = Math.min(3, t.vy);
      const discharge=!!(m.electric && t.wet);
      const damage=m.damage+(discharge?5:0)+(m.slip && p.counter?5:0);
      p.comboDamage = (p.combo===1 ? 0 : p.comboDamage) + damage;
      if (m.water) t.wet=240;
      if (discharge) { t.wet=0; this.emit('discharge',at); }
      if (m.launch) t.vy=m.launch;
      t.health = Math.max(0, t.health - damage);
      t.energy = Math.min(100, t.energy + damage*0.81);
      if (!special) p.energy = Math.min(100, p.energy + (m.technique?6:10));
      this.freeze = rapid ? 2 : special ? 8 : m.damage > 9 ? 6 : 4;
      this.emit('hit', {...at, kind, damage, combo:p.combo, discharge});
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
        if (m.hits ? !pulse : p.landed || p.missed) continue;
        const blow=pulse ? {...m,...pulse} : m;
        const dx = (t.x - p.x) * p.face, dy = p.y + blow.height - t.y;
        if (dx > -20 && dx <= m.reach && dy >= (p.move==='upP' || p.move==='upK' ? -89 : 10) && dy <= 265) {
          if (this.evade(t,dy)) {
            // A mesma extensão de braço não pode acertar depois de passar pela guarda.
            if (!m.hits) p.missed=true;
            continue;
          }
          p.landed = true;
          hits.push([p,t,p.move,blow]);
        }
      }
      this.shots = this.shots.filter(s => {
        const owner=this.fighters[s.owner], m=moveFor(owner.id,s.kind);
        s.x += s.face * m.speed;
        const t = this.fighters[1-s.owner];
        if (!s.passed && Math.abs(t.x-s.x)<74 && t.y<=s.y+28 && s.y<=t.y+259) {
          if (this.evade(t,s.y-t.y)) {s.passed=true;return true;}
          if (owner.attackId===s.attackId && owner.move===s.kind) owner.landed=true;
          hits.push([owner,t,s.kind]);return false;
        }
        return s.x > -90 && s.x < 1370;
      });
      this.fields=this.fields.filter(z=>{
        const t=this.fighters[1-z.owner], p=this.fighters[z.owner];
        z.age++;
        if (z.age===z.delay || (z.rain && z.age===z.delay+18)) {
          this.emit(z.thunder?'thunder':z.rain?'rain':'column',{x:z.x,id:p.id});
          if (Math.abs(t.x-z.x)<=z.radius && (z.rain || z.thunder || t.y<170)) {
            if (p.attackId===z.attackId && p.move===z.kind) p.landed=true;
            hits.push([p,t,z.kind]);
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
  const api = {Duel, MOVES, TICKS, cast, techniques, moveFor};
  if (typeof module !== 'undefined') module.exports = api;
  else scope.Ruptura = api;
})(globalThis);
