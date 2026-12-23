// Arte da seleção em coordenadas da tela. Os botões HTML usam os mesmos limites.
(function(api) {
  'use strict';
  const {cast,view}=api;
  const {portraits,arena,faces}=view.art;
  const canvas=document.getElementById('matchup'), ctx=canvas.getContext('2d');
  const ink='#0c1020', paper='#fff2cf', gold='#ffd081';
  const colors=['#ff683a','#43eddc','#ff9769','#ffbf32'];
  const sides=['#ff673f','#56dbff'];
  let w,h,tall,button;

  function region(name,x,y,width,height) {
    Object.assign(button(name).style,{
      left:(x-width/2)/w*100+'%',top:(y-height/2)/h*100+'%',
      width:width/w*100+'%',height:height/h*100+'%'
    });
  }
  function box(x,y,width,height,color) {
    ctx.fillStyle=color;ctx.fillRect(x,y,width,height);
  }
  function poly(points,color) {
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function gradient(x,y,xx,yy,stops) {
    const g=ctx.createLinearGradient(x,y,xx,yy);
    for(const [offset,color] of stops)g.addColorStop(offset,color);
    return g;
  }
  function type(text,x,y,size,color=paper,outline=0,italic=true) {
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=(italic?'italic ':'')+'700 '+size+'px Barlow, sans-serif';
    ctx.lineJoin='round';ctx.lineWidth=outline;ctx.strokeStyle=ink;
    if(outline)ctx.strokeText(text.toUpperCase(),x,y);
    ctx.fillStyle=color;ctx.fillText(text.toUpperCase(),x,y);
    ctx.restore();
  }
  function brush(x,y,width,height,color,angle=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(width/100,height/50);ctx.translate(-50,-25);
    poly([[0,7],[20,4],[9,2],[84,1],[76,4],[100,2],[96,9],[99,8],[94,31],[97,28],[92,42],[98,43],[79,46],[25,47],[31,44],[0,49],[4,38],[1,40],[6,14],[2,17],[10,7]],color);
    box(13,49,45,.7,color);box(4,3,29,.9,color);box(93,42,7,1,color);
    ctx.restore();
  }
  function backdrop() {
    box(0,0,w,h,ink);
    const scale=Math.max(w/arena.width,h/arena.height);
    ctx.save();ctx.globalAlpha=.32;
    ctx.drawImage(arena,(w-arena.width*scale)/2,0,arena.width*scale,arena.height*scale);ctx.restore();
    box(0,0,w,h,gradient(0,0,0,h,[[0,'#0b1121d9'],[.37,'#0c112151'],[1,'#060a17f5']]));
    // Ranhuras e tinta atravessam as laterais, deixando o miolo livre.
    for (let i=0;i<100;i++) {
      const x=(i*167)%w,y=(i*271)%h,l=(i*101)%327;
      poly([[x,y],[x+l,y-l*.28],[x+34,y-4]],i%3?'#ffdb9510':'#090d2533');
    }
  }
  function hero(id,right,eyeX,eyeY,zoom) {
    // Pontos de referência nos olhos. Os dois lados olham para o centro.
    const [x,y,sx,sw,scale]=[[454,259,0,753,1],[1150,309,768,768,1],[409,261,0,1086,.79],[451,284,0,1086,.98]][id];
    const img=portraits[id];
    ctx.save();ctx.translate(eyeX,eyeY);
    ctx.scale((right===(id===1)?1:-1)*zoom*scale,zoom*scale);
    const height=img.naturalHeight||img.height;
    ctx.drawImage(img,sx,0,sw,height,sx-x,-y,sw,height);
    ctx.restore();
  }
  function side(id,index,second) {
    const right=Boolean(index), tone=colors[id], end=tall?h*.54:h;
    const mid=tall?360:640;
    ctx.save();
    if(right){ctx.translate(w,0);ctx.scale(-1,1);}
    ctx.beginPath();ctx.rect(0,0,mid,end);ctx.clip();
    const g=ctx.createRadialGradient(mid*.28,end*.41,5,mid*.28,end*.41,mid*.8);
    g.addColorStop(0,tone+'e6');g.addColorStop(1,tone+'00');
    box(0,0,mid,end,g);
    for(let i=0;i<33;i++) {
      const y=(i*107)%end;
      poly([[0,y],[mid*(.39+i%8*.08),y-70-i%7*19],[0,y+i%6*5]],i%2?tone+'44':ink+'35');
    }
    ctx.restore();
    ctx.save();
    ctx.beginPath();ctx.rect(right?mid:0,0,mid,end);ctx.clip();
    const x=tall?171:241;
    hero(id,right,right?w-x:x,tall?h*.23:244,tall?Math.min(.91,h/(h<1100?1620:1410)):1.18);
    if(right){ctx.translate(w,0);ctx.scale(-1,1);}
    box(0,0,mid,end,gradient(0,0,mid,0,[[0,'#0c102000'],[tall ? .77 : .54,'#0c102000'],[1,ink]]));
    box(0,0,mid,end,gradient(0,0,0,end,[[0,'#0c1020a8'],[.22,'#0c102000'],[.6,'#0c102000'],[.94,'#0c1020f2'],[1,ink]]));
    for(let i=0;i<36;i++) {
      const x=(i*113)%mid,y=(i*163)%end;
      if(y<end*.63||i%2)continue;
      poly([[x,y],[x+14,y-8],[x+3,y+1]],i%3?tone:gold);
    }
    ctx.restore();
    const nameX=right?w-(tall?177:211):(tall?177:211), y=tall?h*.416:569;
    const size=tall?Math.min(86,h*.076):105;
    brush(nameX,y+size*.29,size*3.4,size*.22,tone,-.089);
    brush(nameX,y-size*.66,90,size*.39,sides[index],-.03);
    type(right?second:'J1',nameX,y-size*.66,Math.min(29,size*.34),ink);
    type(cast[id].name,nameX,y,size,'#fff9e9',9);
    type(cast[id].title,nameX,y+size*.63,tall?Math.min(28,h*.025):29,tone,4);
  }
  function versus(x,y,size) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.095);ctx.scale(size/100,size/100);
    poly([[-69,55],[80,-67],[52,-26],[81,-44],[-80,71],[-56,44]],'#eb3b1a');
    poly([[-78,53],[6,-8],[-57,44]],'#ffce63');
    poly([[26,-5],[101,-62],[49,-17]],'#ffce63');
    ctx.transform(1,0,-.13,1,0,0);
    type('VS',0,0,108,gradient(0,-45,0,40,[[0,'#fff8d8'],[.55,'#ffdd8b'],[1,'#ff942e']]),8);
    ctx.restore();
  }
  function tile(id,x,y,size,state) {
    const index=id===state.first?0:id===state.rival?1:-1;
    const active=index===state.slot, color=sides[index]||'#7f8192';
    const r=size/2;
    ctx.save();ctx.translate(x,y);
    ctx.shadowColor=active?color:'#060812';ctx.shadowBlur=active?25:12;
    box(-r-3,-r-3,size+6,size+6,index<0?'#171c2a':color);
    ctx.shadowBlur=0;
    box(-r,-r,size,size,ink);
    box(-r+3,-r+3,size-6,size-6,gradient(-r,-r,r,r,[[0,ink],[1,colors[id]]]));
    ctx.drawImage(portraits[id],...faces[id],-r+3,-r+3,size-6,size-6);
    if(index<0)box(-r,-r,size,size,'#07082335');
    if(active){
      ctx.lineWidth=3;ctx.strokeStyle='#fff7de';ctx.strokeRect(-r+1,-r+1,size-2,size-2);
      for(const sign of [-1,1]){
        ctx.save();ctx.scale(sign,sign);
        poly([[-r-8,-r-8],[-r+28,-r-8],[-r+22,-r-3],[-r-3,-r-3],[-r-3,-r+22],[-r-8,-r+28]],paper);
        ctx.restore();
      }
    }
    if(index>=0){
      const tag=index?state.second:'J1';
      const tw=tag==='CPU'?size*.53:size*.37,th=size*.24,tx=(index?1:-1)*(r-tw/2);
      brush(tx,r-4,tw,th,color);type(tag,tx,r-4,th*.83,ink);
    }
    ctx.restore();region(cast[id].key,x,y,size,size);
  }
  function tabs(state,y,width,height) {
    const x=w/2, distance=width*.5+height*.77;
    for(const i of [0,1]) {
      const mid=x+(i?distance:-distance),selected=state.slot===i;
      brush(mid,y,width+6,height+5,sides[i]);
      brush(mid,y,width,height,selected?sides[i]:ink);
      type(i?state.second:'J1',mid,y,height*.67,selected?ink:paper);
      region(i?'pick2':'pick1',mid,y,width,height);
    }
    ctx.save();ctx.translate(x,y);ctx.scale(height/52,height/52);
    for(let i=0;i<2;i++){
      poly([[-20,-8],[8,-8],[8,-15],[21,-6],[8,2],[8,-4],[-20,-4]],paper);
      ctx.rotate(Math.PI);
    }
    ctx.restore();region('swap',x,y,height*1.28,height);
  }
  function action(name,title,x,y,width,height,primary) {
    brush(x,y,width+6,height+6,primary?'#ffb456':'#a59f91');
    brush(x,y,width,height,primary?'#db2c11':ink);
    type(title,x,y,height*.56,primary?'white':paper);
    region(name,x,y,width,height);
  }
  function select(state) {
    const x=w/2, {first,rival,second,training,cpu,level,order}=state;
    side(first,0,second);side(rival,1,second);
    if(tall)box(0,h*.54,w,h*.46,ink);
    const mode=training?'Treino':cpu?'Contra a CPU':'Dois jogadores';
    const header=tall?112:60;
    brush(x,header+20,tall?465:504,14,'#d83117',-.04);
    type('Seleção de lutadores',x,header,tall?51:54,paper,7);
    type(mode,x,tall?47:108,tall?32:25,gold,5);
    versus(x,tall?h*.264:187,tall?74:100);
    tabs(state,tall?h*.557:275,tall?178:126,tall?Math.min(75,h*.066):47);
    const gap=tall?19:18;
    const size=Math.min(tall?h*.158:126,((tall?674:508)-gap*(order.length-1))/order.length);
    order.forEach((id,i)=>tile(id,x+(i-(order.length-1)/2)*(size+gap),tall?h*.694:393,size,state));
    if(cpu) {
      const y=tall?h*.836:531, font=tall?Math.min(43,h*.037):32;
      type('Dificuldade',x,y-font*1.04,font*.68,gold);
      type(level,x,y,font);
      if(!training)for(const sign of [-1,1]){
        const cx=x+sign*font*3.15;
        ctx.save();ctx.translate(cx,y);ctx.scale(sign*font/32,font/32);
        poly([[-6,-13],[9,0],[-6,13],[-11,13],[0,0],[-11,-13]],gold);ctx.restore();
        region(sign<0?'prev':'next',cx,y,font*2,font*1.8);
      }
    } else type('Teclado compartilhado',x,tall?h*.83:520,tall?35:25,gold);
    const dx=tall?151:117, bw=tall?274:211, bh=tall?Math.min(96,h*.085):70;
    action('techs','Golpes',x-dx,tall?h*.93:625,bw,bh,false);
    action('fight',training?'Treinar':'Lutar',x+dx,tall?h*.93:625,bw,bh,true);
  }
  function arcade() {
    const x=tall?360:353,y=tall?h*.685:352;
    const bg=gradient(0,0,w,h,[[0,'#161429'],[.6,'#77381aab'],[1,'#ff982855']]);
    box(0,0,w,h,bg);
    for(let i=0;i<41;i++){
      const d=(i*97)%h;
      poly([[w,d],[w*.12,d+160],[w,d+4+i%9*6]],i%2?'#ab552055':'#ffe1b128');
    }
    hero(2,true,tall?445:957,tall?h*.228:296,tall?Math.min(1.10,h/1200):1.32);
    box(0,0,w,h,gradient(0,0,tall?0:w,tall?h:0,[[0,tall?'#090f2040':ink],[.32,tall?'#090f2000':'#0c1020d9'],[.62,tall?ink:'#0c102000'],[1,tall?ink:'#0c102000']]));
    const titleY=tall?h*.506:154;
    brush(x,titleY+34,432,30,'#d2331d',-.07);
    type('Arcade',x,titleY,tall?110:122,paper,8);
    action('train','Treino',x,y,tall?470:420,tall?108:105,true);
    type('CPU parada',x,y+108,tall?39:38,gold,5);
    type('Tempo livre e energia infinita',x,y+153,tall?32:30,paper,4,false);
    type('Use R ou o botão de reinício para recomeçar.',x,y+208,tall?26:24,'#bdc9e1',4,false);
  }
  function draw(state,findButton) {
    button=findButton;
    const rect=canvas.getBoundingClientRect();
    tall=rect.height>rect.width;
    w=tall?720:1280;
    h=tall?Math.round(w*rect.height/rect.width):720;
    const density=Math.min(2,Math.max(1,rect.width*(window.devicePixelRatio||1)/w));
    canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);
    ctx.scale(canvas.width/w,canvas.height/h);
    ctx.imageSmoothingQuality='high';
    backdrop();
    if(state.screen==='arcade')arcade();
    else select(state);
  }
  api.menu={draw};
})(window.Ruptura);
