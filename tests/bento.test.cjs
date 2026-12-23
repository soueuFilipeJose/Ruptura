const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Duel,cast,moveFor,exposed}=require('../src/duel.js');
const {frames,sheets,pose,muzzleAt}=require('../src/bento.js');
const sheriff=cast.findIndex(c=>c.key==='bento');
function match(gap=155){
  const d=new Duel(sheriff,false,1,Math.random,3);
  d.phase='fight';
  d.fighters[0].x=300;d.fighters[1].x=300+gap;
  return d;
}
function wait(d,n,a={},b={}){for(let i=0;i<n;i++)d.step(a,b);}
test('o ataque básico escolhe a coronhada ou o tiro na entrada e o dano diminui com a distância',()=>{
  const run=(dist,attack='light')=>{
    const d=match(dist);
    d.step({attack});wait(d,83);
    const hits=d.drain().filter(e=>e.type==='hit');
    assert.equal(hits.length,1);
    return [hits[0].kind,hits[0].damage,d.fighters[0].ammo];
  };
  assert.deepEqual(run(150),['jab',10,2]);
  assert.deepEqual(run(210),['jab',10,2]);
  assert.deepEqual(run(218),['forwardP',7,1]);
  assert.deepEqual(run(700),['forwardP',5,1]);
  assert.deepEqual(run(165,'heavy'),['kick',18,2]);
  assert.deepEqual(run(165,'special'),['cannon',23,2]);
  assert.deepEqual(run(670,'special'),['cannon',12,2]);
  const shot=moveFor(sheriff,'forwardP'),swing=moveFor(sheriff,'kick');
  assert.ok(shot.start<swing.start && shot.total<swing.total);
});
test('contato físico repõe um cartucho e a defesa impede a reposição',()=>{
  for(const guard of [false,true]){
    const d=match(121),p=d.fighters[0],other=guard?{dir:1}:{};
    p.ammo=0;d.step({attack:'light'},other);wait(d,40,{},other);
    assert.equal(p.ammo,Number(!guard));
  }
});
test('o rival pode punir e interromper a recarga antes de ela repor os cartuchos',()=>{
  const d=match(148),[p]=d.fighters;
  p.ammo=0;d.step({attack:'forwardP'});
  assert.equal(p.move,'reload');assert.ok(exposed(p));
  d.step({dir:-1},{attack:'light'});wait(d,60);
  assert.ok(d.drain().some(e=>e.punish && e.damage===7));
  assert.equal(p.ammo,0);assert.equal(p.move,'');
});
test('o tiro rasteiro vence a esquiva alta e pode ser evitado pulando',()=>{
  const d=match(175);
  d.step({attack:'downP'},{attack:'backP'});wait(d,40);
  assert.equal(d.fighters[1].health,91);
  const far=match(620);
  far.step({attack:'downP'},{jump:true});wait(far,65);
  assert.equal(far.fighters[1].health,100);
});
test('Cavalo de pau puxa para perto e emenda uma coronhada antes da recuperação',()=>{
  const d=match(214);
  d.step({attack:'fullBackK'});wait(d,17);
  d.step({attack:'light'});wait(d,40);
  assert.deepEqual(d.drain().filter(e=>e.type==='hit').map(e=>e.kind),['fullBackK','jab']);
});
test('as 64 poses cabem nas folhas e a boca do cano coincide com cada disparo',()=>{
  assert.equal(frames.length,64);
  const sizes=sheets.map(name=>{
    const file=fs.readFileSync(require.resolve('../art/'+name+'.webp'));
    assert.equal(file.toString('ascii',12,16),'VP8X');
    return [1+file.readUIntLE(24,3),1+file.readUIntLE(27,3)];
  });
  for(const [i,[l,t,r,b,pivot,scale]] of frames.entries()){
    const [w,h]=sizes[i>>4];
    assert.ok(l>=0 && l<pivot && pivot<r && r<=w && t>=0 && t<b && b<=h && scale>0);
  }
  const d=match(),p=d.fighters[0];
  for(const [key,m] of Object.entries({...cast[sheriff].moves,...cast[sheriff].basics})){
    p.move=key;
    for(p.frame=0;p.frame<m.total;p.frame++){
      const frame=frames[pose(p,d)];
      assert.ok(frame);
      if(m.shot && p.frame===m.start){
        const tip=muzzleAt(pose(p,d));
        assert.equal(Math.round(tip.x),m.muzzle,key);
        assert.equal(Math.round(tip.y),m.height,key);
        assert.equal(tip.angle,0);
      }
    }
  }
});
test('Bento usa tiros e recarrega sem cartuchos negativos nos três níveis da CPU',()=>{
  for(const rival of [0,1,3])for(const level of [0,1,2]){
    let seed=127;
    const d=new Duel(rival,true,level,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),sheriff);
    let shots=0,reloads=0;
    for(let i=0;i<8500 && d.phase!=='over';i++){
      d.step();
      for(const e of d.drain()){
        if(e.type==='reload')reloads++;
        if(e.i===1 && moveFor(sheriff,e.type)?.shot)shots++;
      }
      assert.ok([0,1,2].includes(d.fighters[1].ammo));
    }
    assert.ok(shots>0 && reloads>0);
    assert.deepEqual(d.wins,[0,2]);
    assert.equal(d.phase,'over');
  }
});
