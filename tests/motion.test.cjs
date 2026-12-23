const {test} = require('node:test');
const assert = require('node:assert/strict');
const {Motion,guide,arrows,dir8} = require('../src/motion.js');
const {Duel,cast,techniques,moveFor} = require('../src/duel.js');

function setup(first=2,rival=0,dist=145) {
  const d=new Duel(first,false,1,Math.random,rival);
  d.phase='fight';d.drain();
  d.fighters[0].x=276;d.fighters[1].x=276+dist;
  return d;
}
function step(d,count,left={},right={}) { for(let i=0;i<count;i++) d.step(left,right); }
function arc(sequence,ms=51) {
  const path=new Motion();
  for(const [i,n] of [...sequence].entries()) {
    const x=(n-1)%3-1, y=Math.floor((n-1)/3)-1;
    assert.equal(dir8(x,y),Number(n));
    path.change(x,y,ms*i);
  }
  return path;
}

test('arcos curtos e meias-luas completas nos dois sentidos, espelhados para o J2',()=>{
  for(const {axis,arc:short,full} of guide) for(const sequence of [short,full]) {
    for(const [button,suffix] of [['light','P'],['heavy','K']]) {
      const t=sequence.length*51;
      const path=arc(sequence);
      const complete=sequence.length===5 && ['forward','back'].includes(axis);
      const key=a=>complete?'full'+a[0].toUpperCase()+a.slice(1):a;
      assert.equal(path.press(button,1,t),key(axis)+suffix);
      assert.equal(path.press(button,1,t),button);
      assert.equal(path.consume(t+200).jump,false);
      const mirror=({forward:'back',back:'forward'})[axis]||axis;
      assert.equal(arc(sequence).press(button,-1,t),key(mirror)+suffix);
    }
  }
  for(const [sequence,axis] of Object.entries({896:'forward',874:'back',478:'up',412:'down',47896:'forward',69874:'back',21478:'up',87412:'down'})) {
    assert.equal(arc(sequence).press('light',1,sequence.length*51),(sequence==='47896'?'fullForward':sequence==='69874'?'fullBack':axis)+'P');
  }
  assert.equal(arrows('236',-1),'↓ ↙ ←');
  assert.equal(arrows('632',-1),'← ↙ ↓');
});
test('movimentos incompletos ou antigos não acionam técnica e dois toques ainda arrancam',()=>{
  assert.equal(arc('26').press('heavy',1,140),'heavy');
  assert.equal(arc('236').press('light',1,538),'light');
  assert.equal(arc('236',260).press('heavy',1,531),'heavy');
  assert.equal(arc('656').consume(116).dash,1);
  assert.equal(arc('8').consume(100).jump,true);
  const path=arc('236');path.reset();assert.equal(path.press('light',1,160),'light');
});

test('as 40 técnicas atingem um alvo nos dois lados',()=>{
  for(const [id,fighter] of cast.entries())for(const side of [0,1]){
    const rival=(id+1)%cast.length;
    assert.equal(new Set(Object.values(fighter.moves).map(m=>m.title)).size,fighter.arcs?12:8);
    for(const attack of Object.keys(fighter.moves)) {
      const d=side?setup(rival,id):setup(id,rival);
      d.step(side?{}:{attack},side?{attack}:{});
      step(d,87);
      const events=d.drain(), hits=events.filter(e=>e.type==='hit');
      assert.equal(hits.length,fighter.moves[attack].hits?.length||1,fighter.name+' / '+attack);
      assert.equal(hits[0].kind,attack);
      assert.equal(events.find(e=>e.type==='technique').title,fighter.moves[attack].title);
      assert.equal(d.fighters[side].health,100);
      assert.ok(d.fighters[1-side].health<100);
    }
  }
});
test('os quatro lutadores conectam a sequência aérea e duas outras combinações',()=>{
  for(const id of cast.keys()){
    for(const order of [['light','light','upP','upK'],['downK','downP'],['forwardK','backK']]){
      const d=setup(id,(id+1)%cast.length);
      let attack=order[0],count=0;
      for(let i=0;i<142;i++){
        d.step({attack});attack='';
        for(const e of d.drain())if(e.type==='hit'){
          assert.equal(e.combo,++count);attack=order[count];
        }
      }
      assert.equal(count,order.length);
    }
  }
});
