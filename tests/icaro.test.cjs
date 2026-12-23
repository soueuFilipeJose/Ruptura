const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Duel,moveFor,cast}=require('../src/duel.js');
const {sheets,frames,pose}=require('../src/icaro.js');

const boxer=cast.findIndex(c=>c.key==='icaro');
function setup(distance=168,opponent=2){
  const d=new Duel(boxer,false,1,Math.random,opponent);
  d.phase='fight';
  d.fighters[0].x=320;
  d.fighters[1].x=320+distance;
  d.drain();
  return d;
}
function wait(d,n,left={},right={}) {
  for(let i=0;i<n;i++)d.step(left,right);
}

test('Ícaro encurta a distância e pode voltar a arrancar antes de Rael',()=>{
  const d=setup(600,0);
  const [p,r]=d.fighters;
  wait(d,10,{dir:1},{dir:-1});
  assert.ok(p.x-320>920-r.x);
  d.step({dash:1},{dash:-1});
  assert.ok(p.dashLock<r.dashLock);
  assert.ok(moveFor(boxer,'jab').start<moveFor(0,'jab').start);
});

test('J, J, K, L encaixa oito acertos com um único gasto de energia nos dois lados',()=>{
  for(const side of [0,1]){
    const d=side?new Duel(0,false,1,Math.random,boxer):setup();
    d.phase='fight';
    d.fighters[0].x=400;d.fighters[1].x=568;
    const p=d.fighters[side],target=d.fighters[1-side];
    const buttons=['light','light','heavy','special'];
    const hits=[];
    let attack=buttons.shift(),charges=0;
    for(let i=0;i<125;i++){
      d.step(side?{}:{attack},side?{attack}:{});
      attack='';
      for(const event of d.drain()){
        if(event.type==='charge')charges++;
        if(event.type!=='hit')continue;
        hits.push(event.kind);
        assert.equal(event.combo,hits.length);
        assert.equal(event.i,side);
        if(hits.length===8)assert.ok(target.vy>0);
        attack=buttons.shift();
      }
    }
    assert.deepEqual(hits,['jab','cross','hook',...Array(5).fill('flurry')]);
    assert.equal(charges,1);
    assert.equal(p.comboDamage,44);
    assert.equal(target.health,56);
    assert.ok(p.energy>=30 && p.energy<50);
  }
});

test('Vendaval respeita alcance, energia, defesa contínua e aparo no primeiro soco',()=>{
  const far=setup(440);
  far.step({attack:'special'});wait(far,80);
  assert.equal(far.fighters[1].health,100);
  const low=setup();low.fighters[0].energy=49;
  low.step({attack:'special'});
  assert.ok(low.fighters[0].dry);
  assert.equal(low.fighters[0].move,'');
  const block=setup(270);
  block.step({attack:'special'},{dir:1});wait(block,80,{},{dir:1});
  assert.equal(block.fighters[1].health,96);
  assert.equal(block.drain().filter(e=>e.type==='block').length,5);
  const parry=setup();
  parry.step({attack:'special'});wait(parry,8);wait(parry,2,{},{dir:1});
  assert.ok(parry.fighters[0].stun);assert.equal(parry.fighters[0].move,'');
  wait(parry,65);assert.equal(parry.fighters[1].health,100);
  assert.ok(parry.drain().some(e=>e.type==='parry'));
});

test('a esquiva evita socos e projéteis altos uma vez, com bônus só no direto de resposta',()=>{
  for(const attack of ['light','forwardP','']){
    const d=setup(150,0);
    d.step({attack:'backP'},{attack});wait(d,60);
    const [a,b]=d.fighters;
    assert.equal(a.health,100);
    assert.equal(b.health,attack==='light'?82:attack?85:90);
    assert.equal(d.drain().filter(e=>e.type==='slip').length,attack?1:0);
    d.step({attack:'backP'});wait(d,25);
    assert.equal(a.counter,false);
    assert.equal(a.comboDamage,10);
  }
});

test('rasteiras e ataques de área atravessam a esquiva e acertar tarde não dá bônus',()=>{
  const low=setup(150,0);
  low.step({attack:'backP'},{attack:'downK'});wait(low,20);
  assert.equal(low.fighters[0].health,88);
  assert.equal(low.fighters[1].health,100);
  const field=setup(150,0);
  field.step({},{attack:'backP'});wait(field,20);
  field.step({attack:'backP'});wait(field,11);
  assert.equal(field.fighters[0].health,85);
  assert.equal(field.fighters[0].counter,false);
  const late=setup(145,0);
  late.step({},{attack:'light'});wait(late,4);
  late.step({attack:'backP'});
  assert.equal(late.fighters[0].health,94);
});

test('a CPU de Ícaro alcança cada rival nos três níveis e fecha os duelos',()=>{
  for(const id of [0,1,2])for(const level of [0,1,2]){
    let seed=31;
    const d=new Duel(id,true,level,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),boxer);
    for(let i=0;i<9000 && d.phase!=='over';i++){
      d.step();d.drain();
      assert.notEqual(d.fighters[1].move,'kick');
    }
    assert.deepEqual(d.wins,[0,2]);
    assert.equal(d.phase,'over');
  }
});

test('os 80 recortes cabem nas folhas e cada impacto tem uma luva animada',()=>{
  assert.equal(frames.length,80);
  const sizes=sheets.map(name=>{
    const file=fs.readFileSync(require.resolve('../art/'+name+'.webp'));
    assert.equal(file.toString('ascii',12,16),'VP8X');
    return [1+file.readUIntLE(24,3),1+file.readUIntLE(27,3)];
  });
  for(const [i,[l,t,r,b,pivot,unit,gx,gy]] of frames.entries()){
    const [width,height]=sizes[i>>4];
    assert.ok(0<=l && l<pivot && pivot<r && r<=width && 0<=t && t<b && b<=height && unit>0);
    if(gx!==undefined) assert.ok(pivot+gx<=r && gy<=b-t);
  }
  const d=setup(), p=d.fighters[0];
  for(const move of [...Object.keys(cast[boxer].moves),...Object.keys(cast[boxer].basics)]){
    const m=moveFor(boxer,move);
    p.move=move;
    for(p.frame=0;p.frame<m.total;p.frame++){
      const frame=frames[pose(p,d)];
      assert.ok(frame);
      if(m.hits?m.hits.some(h=>h.at===p.frame):p.frame===m.start)assert.ok(frame.length===9,move);
    }
  }
});

test('Gazela passa por cima da varredura e Sombra esquiva do tiro nos dois lados',()=>{
  for(const side of [0,1])for(const [move,response,damage] of [['fullForwardK','downK',16],['fullBackP','forwardP',20]]){
    const d=new Duel(side?2:boxer,false,1,Math.random,side?boxer:2);
    d.phase='fight';
    d.fighters[1].x=d.fighters[0].x+171;
    const inputs=[{attack:move},{attack:response}];
    if(side)inputs.reverse();
    d.step(...inputs);wait(d,80);
    const events=d.drain();
    assert.equal(d.fighters[side].health,100);
    assert.equal(d.fighters[1-side].health,100-damage);
    assert.equal(events.some(e=>e.type==='slip'),move==='fullBackP');
    assert.deepEqual(events.filter(e=>e.type==='hit').map(e=>e.kind),[move]);
  }
});
