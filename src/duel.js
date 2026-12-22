// Simulação a 60 Hz, sem dependência do navegador. Distâncias em unidades da arena.
(function (scope) {
  'use strict';
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const TICKS = 60;
  const MOVES = {
    jab:   { start: 5,  end:  9, total: 19, reach: 160, height: 183, damage: 6,  stun: 15, push: 3, dash: 13 },
    cross: { start: 7,  end: 12, total: 26, reach: 177, height: 165, damage: 8,  stun: 19, push: 4, dash: 22 },
    kick:  { start: 12, end: 18, total: 36, reach: 224, height: 202, damage: 13, stun: 22, push: 12, dash: 19 },
    air:   { start: 6,  end: 19, total: 30, reach: 188, height: 88,  damage: 10, stun: 18, push: 7, dash: 0 },
    burst: { start: 15, end: 26, total: 43, reach: 186, height: 140, damage: 20, stun: 28, push: 15, dash: 0 },
    wave:  { start: 17, end: 23, total: 44, damage: 17, stun: 24, push: 13, dash: 0 }
  };
  const empty = () => ({ dir: 0, guard: false, jump: false, attack: '', dash: 0 });
  function actor(i, id) {
    return {
      i, id, x: i ? 914 : 366, y: 0, vx: 0, vy: 0, face: i ? -1 : 1,
      health: 100, energy: 50, move: '', frame: 0, landed: false, walk: 0,
      stun: 0, guard: false, block: 0, parry: 0, parryLock: 0, wasGuard: false,
      dash: 0, dashDir: 0, dashLock: 0, queue: '', ttl: 0, combo: 0, lastHit: -100,
      flash: 0, dry: 0, landing: 0
    };
  }

  class Duel {
    constructor(first = 0, cpu = true, difficulty = 1, random = Math.random) {
      this.first = first;
      this.cpu = cpu;
      this.difficulty = difficulty;
      this.random = random;
      this.wins = [0, 0];
      this.round = 0;
      this.events = [];
      this.startRound();
    }

    startRound() {
      this.round++;
      this.fighters = [actor(0, this.first), actor(1, 1 - this.first)];
      this.shots = [];
      this.phase = 'intro';
      this.elapsed = 0;
      this.time = 60 * TICKS;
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
      const [enemy, me] = this.fighters;
      const b = this.brain, level = this.difficulty, rng = this.random;
      if (b.wait-- > 0) return {dir: b.input.dir, guard: b.input.guard};
      const d = Math.abs(enemy.x - me.x), toward = Math.sign(enemy.x - me.x);
      const next = empty(), roll = rng();
      const danger = (enemy.move && d < 236) || this.shots.some(s => s.owner !== me.i && Math.abs(s.x - me.x) < 330);
      b.wait = [20, 11, 6][level] + Math.floor(rng() * [18, 12, 8][level]);
      if (danger && roll < [0.19, 0.45, 0.72][level]) {
        next.guard = true;
        b.wait = 12 + Math.floor(rng()*13);
      } else if (rng() < [0.23, 0.10, 0.03][level]) {
        next.dir = d < 250 ? -toward : 0;
      } else if (me.energy >= 50 && d > 155 && (me.id || d < 440) && rng() < 0.38) {
        next.attack = 'special';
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
      p.queue = '';
      p.guard = false;
      p.walk = 0;
      p.parry = 0;
      if (move === 'burst' || move === 'wave') {
        p.energy -= 50;
        this.emit('charge', {i:p.i});
      }
    }

    update(p, other, input) {
      const ground = p.y === 0;
      const dir = input.dir || 0;
      for (const key of ['stun','parry','parryLock','dashLock','flash','block','landing','dry']) {
        if (p[key]) p[key]--;
      }
      p.energy = Math.min(100, p.energy + 0.075);
      if (p.ttl > 0 && --p.ttl === 0) p.queue = '';
      if (input.attack) { p.queue = input.attack; p.ttl = 9; }
      if (p.move && ++p.frame >= MOVES[p.move].total) { p.move = ''; p.frame = 0; }
      p.guard = false;
      const free = !p.stun && !p.block && !p.dash;
      if (free && !p.move) {
        p.face = Math.sign(other.x - p.x) || p.face;
        if (ground && input.guard) {
          p.guard = true;
          if (!p.wasGuard && !p.parryLock) { p.parry = 6; p.parryLock = 32; }
          p.queue = '';
        } else if (ground && input.jump) {
          p.vy = 17.4;
          p.vx = dir * 6.6;
          this.emit('jump', {x:p.x});
        } else if (ground && input.dash && !p.dashLock) {
          p.dash = 10;
          p.dashLock = 37;
          p.dashDir = input.dash;
          this.emit('dash', {x:p.x});
        } else if (p.queue) {
          if (!ground) this.attack(p,'air');
          else if (p.queue === 'special') {
            if (p.energy >= 50) this.attack(p, p.id ? 'wave' : 'burst');
            else { p.queue = ''; p.dry = 25; this.emit('empty'); }
          } else this.attack(p, p.queue === 'light' ? 'jab' : 'kick');
        }
      } else if (free && p.queue && p.landed && p.frame > MOVES[p.move].end && ground) {
        // Uma sequência exige contato. Um golpe no vazio mantém a recuperação.
        if (p.move === 'jab' && p.queue === 'light') this.attack(p,'cross');
        else if (['jab','cross'].includes(p.move) && p.queue === 'heavy') this.attack(p,'kick');
      }
      p.wasGuard = Boolean(input.guard);
      if ((!p.move && free && !p.guard && ground && !p.vy) && dir) {
        const speed = dir === p.face ? 5.9 : 4.4;
        p.x += dir * speed;
        p.backward = dir !== p.face;
        p.walk++;
      } else p.walk = 0;
      if (p.dash) {
        p.x += p.dashDir * (8 + p.dash * 0.95);
        p.dash--;
      }
      if (p.move) {
        const m = MOVES[p.move];
        if (p.frame < m.start) p.x += p.face * m.dash / m.start;
        if (p.frame === m.start) {
          if (p.move === 'wave') this.shots.push({x:p.x+p.face*108, y:125, owner:p.i, face:p.face});
          this.emit(p.move, {i:p.i, x:p.x, y:p.y});
        }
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

    strike(p, t, kind) {
      const m = MOVES[kind];
      const special = kind === 'burst' || kind === 'wave';
      const at = {x:t.x + Math.sign(p.x - t.x)*38, y:t.y + (kind === 'wave' ? 125 : clamp(p.y + m.height - t.y, 61, 223)), id:p.id, i:p.i};
      if (t.guard && t.parry) {
        t.energy = Math.min(100,t.energy + 16);
        t.parry = 0;
        this.freeze = 7;
        if (kind !== 'wave') {
          p.move = ''; p.stun = 23; p.vx = -p.face*6; p.queue = '';
        }
        this.emit('parry', at);
        return;
      }
      const guarding = t.guard || t.block;
      if (guarding) {
        t.health = Math.max(0, t.health - (special ? 4 : 0));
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
      t.health = Math.max(0, t.health - m.damage);
      t.energy = Math.min(100, t.energy + m.damage*0.81);
      if (!special) p.energy = Math.min(100, p.energy + 10);
      this.freeze = special ? 8 : m.damage > 9 ? 6 : 4;
      this.emit('hit', {...at, kind, damage:m.damage, combo:p.combo});
    }

    collisions() {
      const hits = [];
      for (const p of this.fighters) {
        const t = this.fighters[1-p.i], m = MOVES[p.move];
        if (!m || p.move === 'wave' || p.landed || p.frame < m.start || p.frame > m.end) continue;
        const dx = (t.x - p.x) * p.face, dy = p.y + m.height - t.y;
        if (dx > -20 && dx <= m.reach && dy >= 10 && dy <= 265) {
          p.landed = true;
          hits.push([p,t,p.move]);
        }
      }
      this.shots = this.shots.filter(s => {
        s.x += s.face * 12;
        const t = this.fighters[1-s.owner];
        if (Math.abs(t.x-s.x) < 74 && t.y < 153) {
          hits.push([this.fighters[s.owner], t, 'wave']);
          return false;
        }
        return s.x > -90 && s.x < 1370;
      });
      for (const hit of hits) this.strike(...hit);
    }

    step(left = empty(), right = empty()) {
      if (this.phase === 'over') return;
      if (this.freeze) {
        // Não perder comandos tocados durante a pausa de impacto.
        [left,right].forEach((input,i) => {
          if (input.attack) {this.fighters[i].queue = input.attack; this.fighters[i].ttl = 9;}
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
      this.time--;
      if (!a.health || !b.health || this.time <= 0) {
        this.winner = a.health === b.health ? -1 : Number(b.health > a.health);
        if (this.winner >= 0) this.wins[this.winner]++;
        this.phase = 'result'; this.elapsed = 0;
        this.shots.length = 0;
        this.emit('ko');
      }
    }
  }
  const api = {Duel, MOVES, TICKS};
  if (typeof module !== 'undefined') module.exports = api;
  else scope.Ruptura = api;
})(globalThis);
