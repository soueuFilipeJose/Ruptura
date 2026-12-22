const {test} = require('node:test');
const assert = require('node:assert/strict');
const {Motion,guide,arrows,dir8} = require('../src/motion.js');
const {Duel,cast,techniques} = require('../src/duel.js');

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
      assert.equal(path.press(button,1,t),axis+suffix);
      assert.equal(path.press(button,1,t),button);
      assert.equal(path.consume(t+200).jump,false);
      const mirror=({forward:'back',back:'forward'})[axis]||axis;
      assert.equal(arc(sequence).press(button,-1,t),mirror+suffix);
    }
  }
  for(const [sequence,axis] of Object.entries({896:'forward',874:'back',478:'up',412:'down',47896:'forward',69874:'back',21478:'up',87412:'down'})) {
    assert.equal(arc(sequence).press('light',1,sequence.length*51),axis+'P');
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

test('as 24 técnicas atingem um alvo e os seis confrontos funcionam nos dois lados',()=>{
  for(const [id,fighter] of cast.entries())for(const side of [0,1]){
    const rival=(id+1)%3;
    assert.equal(new Set(Object.values(fighter.moves).map(m=>m.title)).size,8);
    for(const attack of Object.keys(techniques)) {
      const d=side?setup(rival,id):setup(id,rival);
      d.step(side?{}:{attack},side?{attack}:{});
      step(d,87);
      const events=d.drain(), hits=events.filter(e=>e.type==='hit');
      assert.equal(hits.length,attack==='backP'&&id===2?2:1,fighter.name+' / '+attack);
      assert.equal(hits[0].kind,attack);
      assert.equal(events.find(e=>e.type==='technique').title,fighter.moves[attack].title);
      assert.equal(d.fighters[side].health,100);
      assert.ok(d.fighters[1-side].health<100);
    }
  }
});
test('os três lutadores conectam quatro ataques com gancho e chute aéreo, e duas outras sequências',()=>{
  for(const id of [0,1,2]){
    for(const order of [['light','light','upP','upK'],['downK','downP'],['forwardK','backK']]){
      const d=setup(id,(id+1)%3);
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
test('molhado é aplicado pela chuva, dura até 4 s e uma descarga consome o bônus uma única vez',()=>{
  const d=setup(2,1,460);
  d.step({attack:'backP'});step(d,62);
  const target=d.fighters[1];
  assert.ok(target.wet>200);assert.equal(target.health,90);
  d.step({attack:'special'});step(d,55);
  assert.equal(target.wet,0);assert.equal(target.health,66);
  assert.equal(d.drain().filter(e=>e.type==='discharge').length,1);
  d.fighters[0].energy=50;
  d.step({attack:'special'});step(d,59);
  assert.equal(target.health,47);
  const second=setup();second.step({attack:'forwardP'});step(second,20);
  assert.ok(second.fighters[1].wet>0);
  step(second,240);assert.equal(second.fighters[1].wet,0);
});
test('é possível abandonar a área do raio, defender ou aparar a chuva',()=>{
  const d=setup(2,1,305);d.step({attack:'special'});step(d,13);
  const {x,radius}=d.fields[0];
  step(d,55,{},{dir:1});assert.ok(d.fighters[1].x>x+radius);
  assert.equal(d.fighters[1].health,100);assert.equal(d.fields.length,0);
  const guard=setup();guard.step({attack:'backP'});step(guard,19);step(guard,48,{},{guard:true});
  assert.equal(guard.fighters[1].health,100);assert.equal(guard.fighters[1].wet,0);
  assert.ok(guard.drain().some(e=>e.type==='parry'));
});
test('o raio custa 50, falha sem energia e os efeitos não atravessam o intervalo entre rounds',()=>{
  const d=setup();d.fighters[0].energy=49;
  d.step({attack:'special'});assert.equal(d.fighters[0].move,'');assert.ok(d.fighters[0].dry);
  d.fighters[0].energy=50;d.step({attack:'special'});
  assert.ok(d.fighters[0].energy<1);
  step(d,13);assert.equal(d.fields.length,1);
  d.time=1;d.step();assert.equal(d.fields.length,0);
  step(d,121);assert.equal(d.fighters[0].id,2);assert.equal(d.fighters[1].id,0);
  assert.equal(d.fighters[0].energy,50);assert.equal(d.fighters[1].wet,0);
});
test('CPU com Blue usa técnicas de meia-lua e conclui a partida',()=>{
  let seed=137;
  const d=new Duel(0,true,2,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),2);
  const moves=new Set();
  for(let t=0;t<9700&&d.phase!=='over';t++){
    d.step();for(const e of d.drain())if(e.type==='technique' && techniques[e.move])moves.add(e.move);
  }
  assert.ok(moves.size>=2);assert.deepEqual(d.wins,[0,2]);
});

test('As 40 poses da Blue têm manoplas dentro dos recortes e a invocação conserva a altura da guarda',()=>{
  const {frames,arms}=require('../src/blue.js');
  assert.equal(frames.length,40);
  assert.equal(arms.length,frames.length);
  for(const [i,[l,t,r,b,pivot,scale]] of frames.entries()){
    assert.ok(l>=0 && t>=0 && l<pivot && pivot<r && t<b && scale>0);
    assert.ok(r<=(i<32?1254:1774) && b<=(i<32?1254:887));
    assert.ok(arms[i].length>0);
    for(const [ex,ey,hx,hy] of arms[i]){
      assert.ok([ex,hx].every(x=>x>=l && x<r),'Posição horizontal na pose '+i);
      assert.ok([ey,hy].every(y=>y>=t && y<b),'Posição vertical na pose '+i);
    }
  }
  // Medições dos desenhos, sem contar o braço levantado.
  const height=(index,top)=>(frames[index][3]-top)*frames[index][5];
  for(const [i,top] of [[35,23],[36,469],[37,469],[38,469],[39,469]]){
    assert.ok(Math.abs(height(i,top)-height(0,11))<1);
  }
});
