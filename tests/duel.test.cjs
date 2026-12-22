const {test} = require('node:test');
const assert = require('node:assert/strict');
const {Duel} = require('../src/duel.js');

function setup(dist=130, first=0) {
  const d=new Duel(first,false);
  for(let i=0;i<77;i++) d.step();
  assert.equal(d.phase,'fight');
  d.fighters[0].x=400;d.fighters[1].x=400+dist;d.drain();
  return d;
}
function step(d,n,a={},b={}) {for(let i=0;i<n;i++) d.step(a,b);}
test('soco perde alcance e causa dano uma única vez',()=>{
  for (const [dist,hp] of [[130,94],[207,100]]) {
    const d=setup(dist);
    d.step({attack:'light'});step(d,35);
    assert.equal(d.fighters[1].health,hp);
  }
});
test('uma sequência de soco, soco e chute encaixa com comandos durante o impacto',()=>{
  const d=setup();
  d.step({attack:'light'});step(d,5);
  d.step({attack:'light'});step(d,15);
  d.step({attack:'heavy'});step(d,42);
  assert.deepEqual(d.drain().filter(e=>e.type==='hit').map(h=>h.kind),['jab','cross','kick']);
  assert.equal(d.fighters[1].health,73);
});
test('guarda, aparo e defesa do especial têm efeitos distintos',()=>{
  const d=setup();
  step(d,12,{}, {guard:true});
  d.step({attack:'heavy'},{guard:true});step(d,23,{}, {guard:true});
  assert.equal(d.fighters[1].health,100);
  assert.ok(d.drain().some(e=>e.type==='block'));
  const ii=setup();
  ii.step({attack:'light'});step(ii,3);step(ii,4,{},{guard:true});
  assert.ok(ii.drain().some(e=>e.type==='parry'));
  assert.ok(ii.fighters[0].stun>0);
  const iii=setup(380,1);
  iii.step({attack:'special'});step(iii,73,{}, {guard:true});
  assert.equal(iii.fighters[1].health,96);
});
test('fogo avança, água atinge à distância e faltando energia o especial falha',()=>{
  for (const [id,dist,hp] of [[0,400,80],[0,660,100],[1,660,83]]) {
    const d=setup(dist,id);d.step({attack:'special'});step(d,76);
    assert.equal(d.fighters[1].health,hp);
    const x=d.fighters[0].x;
    assert.equal(x>400,id===0);
    d.step({attack:'special'});
    assert.equal(d.fighters[0].move,'');
    assert.ok(d.fighters[0].dry>0);
  }
});
test('salto ultrapassa a onda e o lutador volta ao chão',()=>{
  const d=setup(449,1);
  d.step({attack:'special'});step(d,17);d.step({},{jump:true});step(d,60);
  assert.equal(d.fighters[1].health,100);assert.equal(d.fighters[1].y,0);
});
test('os personagens podem trocar de lado por cima e se viram',()=>{
  const d=setup();
  d.step({dir:1,jump:true});step(d,54,{dir:1});
  assert.ok(d.fighters[0].x>d.fighters[1].x);
  assert.equal(d.fighters[0].face,-1);
  assert.equal(d.fighters[1].face,1);
});
test('tempo, empate, reinício de round e vitória por dois rounds',()=>{
  const d=setup();
  step(d,3600);
  assert.equal(d.winner,-1);assert.deepEqual(d.wins,[0,0]);
  for(let n=1;n<=2;n++) {
    step(d,121+77);assert.equal(d.fighters[0].health,100);
    d.fighters[0].health=33;d.time=1;d.step();
    assert.equal(d.winner,1);assert.equal(d.wins[1],n);
  }
  step(d,121);assert.equal(d.phase,'over');
});
test('nocaute duplo simultâneo não atribui ponto a ninguém',()=>{
  const d=setup();
  for(const p of d.fighters) p.health=5;
  d.step({attack:'light'},{attack:'light'});step(d,6);
  assert.equal(d.phase,'result');assert.equal(d.winner,-1);assert.deepEqual(d.wins,[0,0]);
});
test('a CPU fecha duelos em todos os níveis com os dois lutadores',()=>{
  let seed=2201;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for (const first of [0,1]) for(const difficulty of [0,1,2]){
    const d=new Duel(first,true,difficulty,rand);
    for(let i=0;i<8500&&d.phase!=='over';i++){
      d.step(); d.drain();
      for(const p of d.fighters){
        assert.ok(p.x>=91&&p.x<=1189&&p.y>=0);
        assert.ok(p.energy>=0&&p.energy<=100&&p.health>=0&&p.health<=100);
      }
    }
    assert.equal(d.phase,'over');assert.equal(d.wins[1],2);
  }
});
test('a arrancada respeita as bordas da arena e tem tempo de recuperação',()=>{
  const d=setup();
  d.step({dash:-1});step(d,9);
  const p=d.fighters[0], x=p.x;
  assert.ok(x<300);
  d.step({dash:-1});
  assert.equal(p.x,x);
  step(d,65,{dir:-1});
  assert.equal(p.x,91);
});
test('o duelo local termina com pontuação de 2 a 1 e sem interferência da CPU',()=>{
  const d=setup();
  for(const side of [0,1,0]){
    d.fighters[0].x=400;d.fighters[1].x=550;
    d.fighters[1-side].health=10;
    const kick={attack:'heavy'};
    d.step(side===0?kick:{},side===1?kick:{});
    step(d,20);assert.equal(d.winner,side);
    step(d,201);
  }
  assert.equal(d.phase,'over');assert.deepEqual(d.wins,[2,1]);
});
