const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Duel,cast,moveFor,exposed}=require('../src/duel.js');

function match(a=0,b=3,gap=120){
  const d=new Duel(a,false,1,Math.random,b);
  d.phase='fight';
  d.fighters[0].x=380;
  d.fighters[1].x=380+gap;
  d.drain();
  return d;
}
function tick(d,n,a={},b={}){
  for(let i=0;i<n;i++)d.step(a,b);
}
test('os quatro lutadores recuam livremente e só levantam a guarda diante de um ataque',()=>{
  for(const id of cast.keys())for(const side of [0,1]){
    const rival=id?0:1, d=side?match(rival,id):match(id,rival);
    const p=d.fighters[side], back={dir:-p.face}, firstX=p.x;
    const step=(n,other={})=>tick(d,n,side?other:back,side?back:other);
    step(6);
    assert.equal(p.guard,false);assert.ok(p.walk>0 && (p.x-firstX)*p.face<0);
    step(1,{attack:'heavy'});step(8);
    assert.ok(p.guard);
    step(38);
    assert.ok(d.drain().some(e=>e.type==='block'));
    assert.equal(p.health,100);assert.equal(p.guard,false);assert.ok(p.walk);
  }
});
test('neutro, frente, antigo botão de defesa e soltar o direcional deixam o ataque passar',()=>{
  for(const control of [{},{dir:-1},{guard:true},{dir:0,down:true}]){
    const d=match(), [,p]=d.fighters;
    d.step({attack:'light'},{dir:1});
    assert.ok(p.guard);
    tick(d,12,{},control);
    assert.equal(p.health,94);assert.equal(p.guard,false);
  }
});
test('o lado de defesa muda depois do salto sobre o adversário',()=>{
  for(const dir of [-1,1]){
    const d=match(),[a,b]=d.fighters;
    d.step({jump:true,dir:1});tick(d,50,{dir:1});
    assert.ok(a.x>b.x);
    while(a.x-b.x>122) d.step({dir:-1});
    d.step({attack:'light'},{dir});tick(d,9,{},{dir});
    assert.equal(b.health,dir===-1?100:94);
  }
});
test('segurar para trás também protege de tiros, da onda e de ataques de área',()=>{
  for(const [id,attack,dist,loss] of [[2,'forwardP',118,0],[2,'fullForwardP',505,0],[2,'downP',330,0],[1,'special',315,4],[0,'backP',140,0]]){
    const d=match(id,3,dist);
    if(attack==='backP')d.fighters[1].x=1189;
    d.step({attack},{dir:1});tick(d,80,{},{dir:1});
    assert.ok(d.drain().some(e=>e.type==='block'),attack);
    assert.equal(d.fighters[1].health,100-loss);
  }
});
test('soltar a defesa entre dois jabs do Relâmpago triplo permite que os seguintes acertem',()=>{
  const d=match(3,2,159);
  d.step({attack:'fullForwardP'},{dir:1});tick(d,7,{},{dir:1});tick(d,45);
  const log=d.drain();
  assert.equal(log.filter(e=>e.type==='block').length,1);
  assert.equal(log.filter(e=>e.type==='hit').length,2);
});
test('um especial bloqueado ou no vazio não pode ser cancelado em guarda e pode ser punido',()=>{
  for(const block of [false,true]){
    const d=match(3,0,block?170:370),[a,b]=d.fighters;
    d.step({attack:'special'},block?{dir:1}:{});
    for(let i=0;i<80 && !exposed(a);i++)d.step({},block?{dir:1}:{});
    assert.ok(exposed(a));assert.ok(!a.landed);
    assert.equal(b.health,block?96:100);
    d.step({attack:'light',dir:-1},{attack:'forwardK'});tick(d,22,{dir:-1});
    const hit=d.drain().find(e=>e.type==='hit'&&e.i===1);
    assert.ok(hit?.punish);
    assert.equal(hit.damage,moveFor(0,'forwardK').damage+3);
    assert.equal(a.guard,false);assert.equal(a.attackId,1);
  }
});
test('quebrar uma defesa abre a sequência de soco, porém um aparo preciso interrompe o atacante',()=>{
  for(const [id,move] of [[3,'fullBackK'],[2,'fullForwardK']]){
    for(const parry of [true,false]){
      const d=match(id,1,135), [p,t]=d.fighters;
      const start=moveFor(id,move).start;
      d.step({attack:move});tick(d,start-(parry?2:9));tick(d,parry?2:9,{},{dir:1});
      const log=d.drain();
      if(parry){
        assert.ok(log.some(e=>e.type==='parry'));assert.ok(p.stun);assert.equal(p.move,'');
      } else {
        assert.ok(log.some(e=>e.type==='break'));assert.ok(t.stun);assert.ok(p.broke);
        d.step({attack:'light'});tick(d,30);
        assert.ok(d.drain().some(e=>e.kind==='jab' && e.type==='hit'));
      }
    }
  }
});
test('a CPU identifica uma recuperação e pode responder antes de o atacante voltar a defender',()=>{
  const d=match(0,3,130);
  d.step({attack:'heavy'},{dir:1});tick(d,25,{},{dir:1});
  assert.ok(exposed(d.fighters[0]));
  d.cpu=true;d.difficulty=2;d.random=()=>.1;
  tick(d,12,{dir:-1});
  assert.ok(d.drain().some(e=>e.punish && e.i===1));
});
