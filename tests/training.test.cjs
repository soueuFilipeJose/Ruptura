const {test} = require('node:test');
const assert = require('node:assert/strict');
const {Duel,TICKS,MOVES} = require('../src/duel.js');

function treino(first=2,rival=0) {
  return new Duel(first,true,2,()=>assert.fail('A CPU parada não deve tomar decisões'),rival,true);
}

test('O treino começa em alcance de soco, sem limite de tempo nem comandos do rival',()=>{
  for (const [first,rival] of [[2,0],[1,2],[0,1],[3,2],[0,3]]) {
    const d=treino(first,rival);
    const [a,b]=d.fighters;
    const initial=b.x;
    assert.equal(d.phase,'fight');
    assert.ok(b.x-a.x<=MOVES.jab.reach+MOVES.jab.dash);
    for (let i=0;i<65*TICKS;i++) d.step({}, {dir:-1,dash:-1,jump:true,attack:'special',guard:true});
    assert.equal(d.seconds,Infinity);
    assert.equal(b.x,initial);
    assert.equal(b.y,0);
    assert.equal(b.guard,false);
    assert.equal(b.attackId,0);
    assert.equal(d.round,1);
    assert.equal(d.phase,'fight');
    assert.deepEqual(d.wins,[0,0]);
  }
});

test('O alvo recebe combos mesmo ao zerar a vida e se recupera no intervalo',()=>{
  const d=treino(), [a,b]=d.fighters, start=b.x;
  b.health=5;
  d.step({attack:'light'});
  for(let i=0;i<5;i++) d.step();
  assert.equal(b.health,0);
  assert.equal(a.comboDamage,6);
  assert.ok(d.freeze>0);
  d.step({attack:'light'},{attack:'heavy'});
  for(let i=0;i<25;i++) d.step();
  assert.equal(a.combo,2);
  assert.equal(a.comboDamage,14);
  assert.equal(b.attackId,0);
  assert.equal(d.phase,'fight');
  assert.equal(b.health,0);
  for(let i=0;i<100;i++) d.step();
  assert.equal(b.health,100);
  assert.ok(b.x>start);
  assert.equal(d.winner,-1);
  assert.equal(d.drain().some(e=>e.type==='ko'||e.type==='over'),false);
  d.step({attack:'special'});
  for(let i=0;i<50;i++) d.step();
  assert.equal(a.combo,1);
  assert.equal(a.comboDamage,19);
});

test('Chuva e descarga funcionam com energia infinita no treino',()=>{
  const d=treino(),[a,b]=d.fighters;
  d.step({attack:'backP'});
  for(let i=0;i<54;i++) d.step();
  assert.ok(b.wet);
  assert.equal(b.health,90);
  d.step({attack:'special'});
  assert.equal(a.energy,100);
  for(let i=0;i<50;i++) d.step();
  assert.equal(b.health,66);
  assert.equal(b.wet,0);
  assert.equal(a.comboDamage,24);
  assert.equal(a.energy,100);
});

test('Um duelo normal continua com introdução, energia finita, tempo e nocaute',()=>{
  const d=new Duel(2,false),[a,b]=d.fighters;
  assert.equal(d.training,false);
  assert.equal(d.phase,'intro');
  assert.equal(d.seconds,60);
  assert.equal(a.energy,50);
  while(d.phase==='intro')d.step();
  b.health=5;
  d.step({attack:'special'});
  assert.ok(a.energy<1);
  for(let i=0;i<41;i++) d.step();
  assert.equal(d.phase,'result');
  assert.equal(d.winner,0);
});
