(function (api) {
  'use strict';
  const floor = 601, names = api.cast.map(f=>f.name), tau = Math.PI * 2;
  const palettes = [
    ['#ff3c17','#ff9024','#fff89c','#852016'],
    ['#0986be','#3ce9ee','#ecffff','#14428b'],
    ['#595cfc','#8bcaff','#f6fcff','#253386'],
    ['#ff9522','#ffd441','#fffbcc','#714016']
  ];
  // Recorte, eixo horizontal do corpo e escala por desenho. O último pixel é o chão.
  const frames = [
    [
      [40,0,261,311,156],[374,13,564,311,463],[650,18,898,312,771],[965,33,1240,311,1125],
      [30,316,268,616,151],[339,317,604,616,462],[624,334,966,615,806],[990,313,1232,617,1109],
      [50,622,245,934,148],[309,623,609,935,415],[622,624,950,860,749],[1010,619,1190,860,1111],
      [25,960,291,1248,157],[301,951,622,1248,464],[630,944,905,1248,790],[916,1150,1254,1249,1095],
      [37,0,294,315,162],[366,0,534,316,464],[667,0,912,315,783],[990,0,1168,316,1095],
      [11,325,270,625,166],[394,324,579,625,469],[634,319,934,620,782],[994,321,1194,625,1088],
      [34,698,266,940,149],[365,622,540,940,465],[645,625,932,890,777],[995,703,1205,940,1098],
      [37,983,268,1254,144],[315,956,590,1254,475],[600,972,928,1195,743],[982,940,1212,1254,1096]
    ],
    [
      [27,0,264,311,149],[337,9,559,311,459],[643,9,875,310,769],[946,24,1248,308,1113],
      [19,316,261,622,139],[322,318,594,622,445],[600,325,930,622,755],[966,320,1218,622,1087],
      [21,624,224,938,126],[284,626,600,939,408],[609,624,943,860,746],[986,624,1181,859,1092],
      [0,953,270,1244,129],[283,949,599,1243,451],[605,943,884,1244,767],[886,1127,1254,1242,1084,.91],
      [48,0,301,321,163],[366,0,561,321,471],[663,0,921,321,785],[996,0,1186,321,1104],
      [11,331,325,613,172],[369,331,579,615,479],[632,332,942,617,788],[993,331,1203,620,1094],
      [24,686,251,940,136],[335,621,555,937,451],[655,621,924,882,772],[991,686,1215,940,1090],
      [65,969,260,1249,145],[321,947,578,1254,476],[592,966,943,1185,754],[986,941,1211,1254,1106]
    ],
    api.blueFrames.frames,
    api.icaroFrames.frames
  ];
  frames[0].push([69,0,283,357,175,.85],[376,32,661,357,491,.89],[714,125,1064,358,832,.86],[1135,0,1377,358,1249,.85]);
  frames[1].push([66,357,300,714,183,.83],[365,385,657,716,482,.86],[700,479,1062,719,814,.85],[1113,358,1381,716,1257,.83]);
  const image = path => {
    const img = new Image();
    img.src = 'art/' + path + '.webp';
    return img;
  };
  const arena = image('altar'), elements = image('elementos'), portrait = document.querySelector('#portrait');
  const sky=image('tempestade'), blue=image('blue'), tech=image('tecnicas');
  const sheets = [
    [image('rael'),image('rael-extra'),tech],
    [image('maira'),image('maira-extra'),tech],
    api.blueFrames.sheets.map(image),
    api.icaroFrames.sheets.map(image)
  ];
  const portraits=[portrait,portrait,blue,image('icaro')];
  const faces=[[264,93,319,319],[1010,134,314,314],[242,98,342,342],[222,89,337,337]];
  // Posição visual dos punhos e botas a partir do eixo no chão. O alcance
  // usado na colisão continua em duel.js e roster.js.
  const impacts={5:[102,187],6:[133,165],9:[157,193],10:[149,103],32:[67,251],33:[124,225],34:[153,49]};
  const blueImpacts={5:[113,201],6:[131,188],9:[165,224],10:[171,111],32:[63,287],33:[145,204],34:[166,16]};
  const ctx = document.querySelector('#stage').getContext('2d',{alpha:false});
  const wind = document.querySelector('#wind').getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a,b) => a+Math.random()*(b-a);
  const particles = [], signs = [];
  let clock = 0, shake = 0, white = 0;
  const motes = Array.from({length:54},(_,i) => ({
    x:rand(0,1370), y:rand(0,780), v:rand(.4,1.2), a:rand(0,tau), leaf:i%4===0
  }));
  function air(dt, menu) {
    wind.clearRect(0,0,1280,720);
    if (reduced) return;
    for (const p of motes) {
      p.x = (p.x + dt*p.v*(p.leaf ? 2.5 : 1.1)) % 1370;
      p.y = (p.y + 780 + dt*p.v*(p.leaf ? 1.01 : -.7)) % 780;
      const a = clock*.035*p.v+p.a;
      wind.save();
      wind.translate(p.x-45+Math.sin(a)*22, p.y-30+Math.sin(a*1.1)*26);
      wind.rotate(a);
      wind.globalAlpha = (menu ? .88 : .62)*p.v;
      if (p.leaf) {
        wind.scale(p.v, Math.cos(a*1.3)*p.v);
        wind.fillStyle = p.v > .9 ? '#bd3018' : '#f2751e';
        wind.beginPath();wind.moveTo(-9,0);wind.quadraticCurveTo(-1,-6,10,-1);
        wind.lineTo(4,3);wind.lineTo(2,2);wind.lineTo(0,4);wind.closePath();wind.fill();
      } else {
        wind.fillStyle = '#fff0a2';
        wind.fillRect(0,0,2.5*p.v,4*p.v);
      }
      wind.restore();
    }
  }
  function fx(e) {
    const hit = ['hit','block','parry'].includes(e.type);
    const dust = ['land','jump','dash'].includes(e.type);
    if (hit || dust) {
      const n = dust ? 9 : (e.damage || 6) + 12;
      for (let i=0;i<n;i++) {
        const a = dust ? rand(Math.PI,tau) : rand(0,tau);
        const speed = dust ? rand(2,6) : rand(4,21);
        const life = rand(10,24);
        particles.push({x:e.x,y:floor-(e.y||0),vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
          life, max:life, dust, color:dust ? '#fff1cc' : e.type !== 'hit' ? '#fffadc' : palettes[e.id][i%3]});
      }
      if (hit) {
        shake = reduced ? 0 : (e.damage || 5)*.62;
        if (e.damage >= 15 && !reduced) white = .22;
        signs.push({...e,life:14});
      }
    }
    if (e.type==='round') {particles.length = 0; signs.length = 0; shake = white = 0;}
  }
  function paintFX(dt) {
    for (let k=particles.length-1;k>=0;k--) {
      const p = particles[k];
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=.26*dt; p.life-=dt;
      if (p.life<=0) {particles.splice(k,1); continue;}
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.globalAlpha = Math.min(1,p.life/10)*(p.dust?.55:1);
      ctx.fillStyle = p.color; ctx.beginPath();
      if (p.dust) ctx.ellipse(0,0,11,4,0,0,tau);
      else {ctx.moveTo(-p.life*1.4,0);ctx.lineTo(0,2.4);ctx.lineTo(4,0);ctx.lineTo(0,-2.4);}
      ctx.fill();ctx.restore();
    }
    for (let k=signs.length-1;k>=0;k--) {
      const s=signs[k];
      s.life-=dt;
      if (s.life<=0) {signs.splice(k,1);continue;}
      ctx.save();ctx.translate(s.x,floor-s.y);
      ctx.globalAlpha=Math.min(1,s.life/8);
      ctx.strokeStyle='#fff7cd';ctx.lineWidth=s.life*.44;
      ctx.beginPath();ctx.arc(0,0,90-s.life*4,0,tau);ctx.stroke();
      if (s.type==='hit') {
        ctx.rotate(.25);ctx.fillStyle='#fffbea';ctx.beginPath();
        for(let i=0;i<20;i++) {
          const r=i%2 ? s.life*1.45 : s.life*(i%4?5:7);
          ctx.lineTo(Math.cos(i*Math.PI/10)*r,Math.sin(i*Math.PI/10)*r);
        }
        ctx.fill();
      } else if (s.type==='parry') label('Aparou!',0,-104,34,'#fff0a0');
      if(s.discharge) label('Descarga +5',0,-136,29,'#b7f1ff');
      ctx.restore();
    }
    if (white>0) {ctx.fillStyle='rgba(255,246,207,'+white+')';ctx.fillRect(0,0,1280,720);white-=dt*.045;}
    shake = Math.max(0,shake-1.25*dt);
  }
  function pose(p,duel) {
    if(p.id===2)return api.blueFrames.pose(p,duel);
    if(p.id===3)return api.icaroFrames.pose(p,duel);
    const f=p.frame;
    if (duel.phase==='result'||duel.phase==='over') {
      if (duel.winner<0) return 0;
      if (p.i===duel.winner) return duel.elapsed>23 ? 31 : 0;
      return duel.elapsed<6 ? 14 : duel.elapsed<23 ? 30 : 15;
    }
    if (p.stun) return p.stun>20 ? 29 : p.stun>9 ? 14 : 28;
    if (p.guard || p.block) return 7;
    if(p.y && (p.move==='downK'||p.move==='downP')) return 26;
    switch (p.move) {
      case 'backP':return f<5?1:f<10?12:f<29?35:4;
      case 'forwardP':return f<3?4:f<9?12:f<21?13:1;
      case 'forwardK':return f<4?3:f<9?8:f<21?10:f<27?8:2;
      case 'backK':return f<7?2:f<15?8:f<24?9:f<30?8:1;
      case 'upP':return f<4?24:f<6?4:f<18?32:f<23?8:1;
      case 'upK':return f<4?1:f<8?8:f<23?33:f<31?26:27;
      case 'downP':return f<6?4:f<12?12:f<29?24:27;
      case 'downK':return f<5?1:f<8?24:f<21?34:f<28?24:2;
    }
    if (p.move==='jab') return f<4?4:f<11?5:f<15?4:1;
    if (p.move==='cross') return f<4?4:f<6?5:f<15?6:f<20?5:2;
    if (p.move==='kick') return f<4?1:f<11?8:f<22?9:f<29?8:1;
    if (p.move==='air') return f<5?11:f<22?10:26;
    if (p.move==='wave') return f<4?4:f<16?12:f<34?13:2;
    if (p.move==='burst') return f<3?1:f<11?12:f<14?3:f<30?6:2;
    if (p.y>0) return p.vy>12?25:p.vy>-7?11:26;
    if (p.landing) return p.landing>2?27:24;
    if (p.dash) return 3;
    if (p.walk) return (p.backward ? 16 : 20) + Math.floor(p.walk/(p.backward?7:5))%4;
    const beat=(duel.tick+duel.round*8+p.i*23)%69;
    return beat<35 ? 0 : 1;
  }
  function body(p,frame,x,y,opacity=1) {
    const [l,t,r,b,pivot,scale=1]=frames[p.id][frame];
    const unit = p.id>=2 ? scale : scale*(p.id===0 ? .935 : .902);
    const sheet = p.id===2 ? api.blueFrames.sheetIndex[frame] : frame>>4;
    ctx.save();
    ctx.translate(x,floor-y);
    ctx.scale(p.face,1);
    ctx.globalAlpha = opacity;
    if (p.flash>2 && frame!==15 && !reduced) ctx.filter='brightness(1.95) saturate(.55)';
    ctx.drawImage(sheets[p.id][sheet],l,t,r-l,b-t,(l-pivot)*unit,(t-b)*unit,(r-l)*unit,(b-t)*unit);
    if(p.id===2 && opacity===1 && frame!==15) sparks(frame,pivot,b,unit);
    ctx.restore();
  }
  // Coordenadas locais do antebraço, com origem no punho. O espelhamento
  // acompanha o corpo e os ramos se renovam em intervalos curtos.
  function sparks(frame,pivot,base,unit) {
    const time=reduced?4:clock;
    const charging=(frame>=35 && frame<=39)||(frame>=72 && frame<=79);
    const power=charging?1.18:1;
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    ctx.filter='none';
    for(const [ex,ey,hx,hy] of api.blueFrames.arms[frame]){
      const phase=time*.17+hx*.013, pulse=.5+.5*Math.sin(phase);
      const length=Math.hypot(hx-ex,hy-ey)*unit;
      ctx.save();
      ctx.translate((hx-pivot)*unit,(hy-base)*unit);
      ctx.rotate(Math.atan2(hy-ey,hx-ex));
      ctx.globalAlpha=.54+.46*pulse;
      glow(0,0,(17+9*pulse)*power,'#209fffad');
      const beat=Math.floor(time*.25)+hx, sign=Math.sin(beat)>0?1:-1;
      const drift=Math.cos(phase*.7)*3;
      // Faísca longa pelo metal e um arco menor saltando dos dedos.
      ctx.beginPath();
      ctx.moveTo(-length,3*sign);
      for(let i=1;i<9;i++){
        const t=i/9;
        const noise=Math.sin(beat*12.5+i*2.98);
        ctx.lineTo(-length+(length+8)*t+2.5*noise,
          sign*(9*Math.sin(t*4.3)+noise*4.8+drift));
      }
      ctx.lineTo(12,-sign*7);
      ctx.moveTo(-14,-sign*9);
      ctx.lineTo(-6,-sign*(12+drift));
      ctx.lineTo(-9,-sign*8);
      ctx.lineTo(1,-sign*10);
      if(pulse>.55) {
        ctx.moveTo(3,sign*7);ctx.lineTo(8,sign*(13+drift));
        ctx.lineTo(11,sign*10);ctx.lineTo(18,sign*(16+drift));
      }
      for(const [width,color] of [[5,'#153dff88'],[2.7,'#006aff'],[1.2,'#89eaff'],[.63,'#efffff']]){
        ctx.lineWidth=width*power;ctx.strokeStyle=color;ctx.stroke();
      }
      if(pulse>.42){
        ctx.translate(9+2*drift,-sign*8);
        poly([[-4,0],[-1,-1],[0,-5],[1,-1],[4,0],[1,1],[0,5],[-1,1]],'#e1ffff');
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function glow(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  // O centro da frente de cada efeito coincide com o ponto de contato.
  function comet(id,x,y,face,size) {
    const colors=palettes[id], phase=clock*.43;
    ctx.save();ctx.translate(x,floor-y);ctx.scale(face*size,size);
    glow(0,0,94,colors[1]+'a0');
    const dx=id ? -174 : -148;
    if(id===2)ctx.drawImage(sky,768,0,768,445,dx,-59,228,127);
    else ctx.drawImage(elements,768*id,0,768,512,dx,-80, id?239:210, 148);
    for (let i=0;i<14;i++) {
      const t=(clock*5+i*33)%169;
      ctx.fillStyle=colors[i%3];
      ctx.beginPath();ctx.ellipse(15-t,Math.sin(i*6.87+phase*.19)*(38+t*.17),8-t*.04,3,.2*Math.cos(i),0,tau);ctx.fill();
    }
    ctx.restore();
  }
  function drizzle(x,top,width,height,count) {
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<count;i++){
      const dx=x+width*((i*.618)%1-.5), dy=top+(i*57+clock*(9+i%5))%height;
      ctx.strokeStyle=i%3?'#b1eeffe0':'#82c6ff';
      ctx.lineWidth=i%2?1.6:2.4;ctx.beginPath();ctx.moveTo(dx+2,dy);
      ctx.lineTo(dx-1,dy+11+i%8);ctx.stroke();
    }
    ctx.restore();
  }
  function bolt(x,y,tx,ty,width) {
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    const steps=Math.max(5,Math.ceil(Math.hypot(tx-x,ty-y)/26));
    const path=[];
    for(let i=0;i<=steps;i++) {
      const t=i/steps, off=(i===0||i===steps)?0:Math.sin(i*23.38+(reduced?0:Math.floor(clock*.28))*327)*width*4;
      path.push([x+(tx-x)*t+off,y+(ty-y)*t+off*.4]);
    }
    ctx.beginPath();
    for(const [a,b] of path) ctx.lineTo(a,b);
    for(let i=2;i<steps-1;i+=4){
      const [a,b]=path[i],dir=i%3?1:-1;
      ctx.moveTo(a,b);ctx.lineTo(a+width*4*dir,b+10);
      ctx.lineTo(a+width*3*dir,b+18);ctx.lineTo(a+width*7*dir,b+30);
    }
    for(const [factor,color] of [[4,'#466aff66'],[2,'#99afff'],[.82,'#ffffff']]){
      ctx.lineWidth=width*factor;ctx.strokeStyle=color;ctx.stroke();
    }
    ctx.restore();
  }
  function column(id,x,base,alpha,scale) {
    ctx.save();ctx.translate(x,base);ctx.scale(scale,scale);ctx.globalAlpha*=alpha;
    glow(0,-38,117,palettes[id][1]+'bf');
    if (id===2) ctx.drawImage(sky,768,450,768,574,-160,-216,320,228);
    else {
      ctx.rotate(-Math.PI/2);
      ctx.drawImage(elements,id*768,0,768,512,-18,-110,265,212);
    }
    ctx.restore();
  }
  function field(z,id) {
    ctx.save();
    const t=z.age-z.delay, color=palettes[id][1];
    ctx.globalAlpha=Math.min(1,z.age/5,(z.duration-z.age)/8);
    ctx.fillStyle=palettes[id][3]+'7a';ctx.strokeStyle=color;ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(z.x,floor-7,z.radius,14,0,0,tau);ctx.fill();ctx.stroke();
    if(t<0) {
      ctx.strokeStyle='#fff8cb';ctx.beginPath();
      ctx.ellipse(z.x,floor-7,z.radius-5,11,0,-Math.PI/2,tau*z.age/z.delay-Math.PI/2);ctx.stroke();
    }
    if(z.rain || z.thunder){
      const top=113+(reduced?0:4*Math.sin(clock*.1));
      const w=z.thunder?408:342;
      ctx.drawImage(sky,0,0,768,445,z.x-w/2,top,w,166);
      drizzle(z.x,top+116,z.radius*1.89,350,z.thunder?55:82);
      if(z.thunder&&t<0){
        glow(z.x,top+116,61, '#a4c7ffad');
        bolt(z.x-72,top+100,z.x+51,top+105,2.8);
      }
    } else if(t>=0)column(id,z.x,floor,1,1.25);
    else glow(z.x,floor-7,53,color+'bd');
    ctx.restore();
  }
  // As fitas de vento acompanham a luva de cada desenho e o arco do golpe.
  function boxingFX(p,fr,x,y) {
    if(!p.move) return;
    const [,,,,,unit,gx,gy,angle]=frames[p.id][fr];
    const rush=p.move==='flurry', heavy=rush || p.counter || p.move==='forwardK';
    ctx.save();
    ctx.translate(x,floor-y);
    if(p.counter) {
      label('Esquiva!',0,-287,27,'#ffde70');
    }
    ctx.scale(p.face,1);
    if(rush && p.frame<40 && !reduced) {
      // Espirais em torno do tronco durante a série de socos.
      for(let j=0;j<3;j++){
        const a=p.frame*.39+j*tau/3;
        ctx.beginPath();
        ctx.ellipse(12,-142,164-j*6,47,-.41,a,a+1.94);
        ctx.strokeStyle=['#fff6caa8','#fca52489','#ffdd6888'][j];
        ctx.lineWidth=2+j*1.5;ctx.stroke();
      }
    }
    if(gx!==undefined) {
      ctx.translate(gx*unit,-gy*unit);ctx.rotate(angle);
      const move=api.moveFor(p.id,p.move);
      const strength=Math.max(0,1-Math.max(0,p.frame-move.end)*.18);
      ctx.globalAlpha=strength;
      glow(4,0,heavy?63:36,heavy?'#ffb027df':'#ffd34395');
      if (!reduced) {
        const len=heavy?166:91;
        for(let i=0;i<3;i++){
          const sign=i===1?-1:1;
          const r=15+i*5, tail=-len*(1-i*.15);
          ctx.beginPath();ctx.moveTo(tail,sign*(r+16));
          ctx.quadraticCurveTo(10,sign*r*.52,27,sign*5);
          ctx.quadraticCurveTo(3,sign*(r+10),tail,sign*(r+16));
          ctx.fillStyle=['#ffbf1bd4','#fffce1dc','#fff5c689'][i];ctx.fill();
        }
        ctx.strokeStyle='#fff9da';ctx.lineWidth=heavy?3:1.5;
        ctx.beginPath();ctx.arc(0,0,28+p.frame%4,-1.22,1.22);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function sprite(p,d) {
    const fr=pose(p,d), end=d.phase==='result'||d.phase==='over';
    const boxer=p.id===3;
    let y=p.y, x=p.x;
    if (end) {
      y=Math.max(0,p.y-d.elapsed*10);
      const falling=boxer?fr===58:fr===30;
      if (falling) y+=Math.sin((d.elapsed-5)/(boxer?14:18)*Math.PI)*108;
      if (falling||fr===15||boxer&&fr===59) x=Math.min(1119,Math.max(161,p.x-p.face*75));
    } else if (p.walk && !p.backward && !p.landing && !p.stun) {
      if(p.id===2)y+=Math.max(0,Math.sin((p.walk-4)*Math.PI/6))*7;
      else if(boxer)y+=fr===19?6:0;
      else y+=[1,12,2,15][fr-20]||0;
    }
    if (!end && p.move==='forwardK'){
      if(p.id===2)y+=Math.min(42,Math.max(0,Math.min(p.frame-5,26-p.frame))*7);
      else if(boxer && fr===42)y+=39;
      else if(fr===10)y+=42;
    }
    const dash=!end && (p.dash || (p.move==='forwardK' && p.frame>=5 && p.frame<=15) || (p.move==='burst'&&p.frame>12&&p.frame<29));
    if (dash || (!end && p.move==='flurry' && p.frame<11 && !reduced)) {
      const dir=p.dash?p.dashDir:p.face;
      body(p,fr,x-dir*76,y,.12);body(p,fr,x-dir*43,y,.29);
    }
    body(p,fr,x,y);
    if (end) return;
    const c=palettes[p.id];
    if (p.wet) drizzle(x,floor-y-243,152,229,18);
    if (p.guard||p.block) {
      ctx.save();ctx.translate(p.x,p.y*-1+floor-151);ctx.scale(p.face,1);
      ctx.strokeStyle=p.parry?'#ffffee':c[1];ctx.lineWidth=p.block?11:4;
      ctx.beginPath();ctx.arc(-8,0,113,-1.13,1.13);ctx.stroke();
      ctx.globalAlpha=.16;ctx.fillStyle=c[1];ctx.fill();ctx.restore();
    }
    if(boxer) return boxingFX(p,fr,x,y);
    const move=api.moveFor(p.id,p.move);
    if (p.move==='downP' && p.frame>=12 && p.frame<=29) {
      column(p.id,p.x+p.face*163,floor-y,Math.min(1,(30-p.frame)/6),1);
    }
    if (fr===35 && p.id!==2) glow(x+80*p.face,floor-y-247,64,c[1]+'c9');
    const contact=(p.id===2?blueImpacts:impacts)[fr];
    if (p.move==='burst'||p.move==='wave'||p.move==='forwardP') {
      if (fr===12) {
        const [offset,height]=p.id===2?[53,145]:[77,134];
        comet(p.id,p.x-offset*p.face,y+height,p.face,.25+p.frame*.035);
      }
      if (fr===6) comet(0,p.x+124*p.face,164,p.face,1.03);
    } else if (contact) {
      const kick=[9,10,33,34].includes(fr);
      const [reach,height]=contact;
      const alpha=Math.max(0,1-(p.frame-move.start)*.085);
      ctx.save();ctx.translate(x,floor-y-height);ctx.scale(p.face,1);
      ctx.globalAlpha=Math.min(1,alpha);
      glow(reach,0,kick?63:48,c[1]+'ca');
      const width=kick?206:135, fxHeight=kick?119:74;
      ctx.translate(reach,0);
      if(fr===32||fr===33)ctx.rotate(fr===32?-1.25:-.92);
      if(p.id===2){
        ctx.scale(-1,1);
        ctx.drawImage(sky,0,512,768,512,-width*.22,-fxHeight*.5,width,fxHeight);
        if(move.electric)bolt(-24,20,140,-25,2);
      } else ctx.drawImage(elements,p.id*768,512,768,512,-width*.79,-fxHeight*.5,width,fxHeight);
      ctx.restore();
    }
  }
  function label(str,x,y,size,color='#fff4d3',align='center',outline=5) {
    ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font='italic 700 '+size+'px Barlow, sans-serif';ctx.lineJoin='round';
    ctx.strokeStyle='#101423';ctx.lineWidth=outline;
    if (outline) ctx.strokeText(str.toUpperCase(),x,y);
    ctx.fillStyle=color;ctx.fillText(str.toUpperCase(),x,y);
    ctx.restore();
  }
  function poly(points,fill) {
    ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  function hud(d) {
    const g=ctx.createLinearGradient(0,0,0,155);
    g.addColorStop(0,'#0a101ce3');g.addColorStop(1,'#0a101c00');
    ctx.fillStyle=g;ctx.fillRect(0,0,1280,155);
    for (const p of d.fighters) {
      const c=palettes[p.id], mirror=p.i;
      ctx.save();
      if (mirror) {ctx.translate(1280,0);ctx.scale(-1,1);}
      poly([[82,49],[590,49],[571,85],[79,85]],'#fff1c1');
      poly([[82,51],[586,51],[569,83],[79,83]],'#141427');
      ctx.save();
      poly([[84,54],[580,54],[566,80],[84,80]],'#522433');
      ctx.clip();
      const w=470*p.health/100;
      ctx.fillStyle=p.health<21?'#fe3a25':'#ffb734';
      ctx.fillRect(105,53,w,31);ctx.fillStyle=p.health<21?'#ff825c':'#ffe898';ctx.fillRect(105,53,w,14);
      ctx.restore();
      for(let j=0;j<2;j++) {
        const x=103+j*131;
        poly([[x,88],[x+129,88],[x+122,103],[x-6,103]],'#101527');
        ctx.fillStyle=p.dry && p.dry%10>4?'#fff':c[1];
        ctx.fillRect(x+2,91,Math.max(0,Math.min(1,p.energy/50-j))*117,8);
        if(p.energy>=(j+1)*50) {ctx.fillStyle=c[2];ctx.fillRect(x+2,91,117,3);}
        if(d.training)continue;
        const dx=548-j*29;
        poly([[dx,89],[dx+11,100],[dx,111],[dx-11,100]],'#151424');
        poly([[dx,93],[dx+7,100],[dx,107],[dx-7,100]],j<d.wins[p.i]?'#ffcd65':'#465063');
      }
      ctx.beginPath();ctx.arc(69,65,51,0,tau);ctx.fillStyle='#101624';ctx.fill();
      ctx.beginPath();ctx.arc(69,65,46,0,tau);ctx.fillStyle=c[3];ctx.fill();
      ctx.lineWidth=3;ctx.strokeStyle=c[1];ctx.stroke();ctx.clip();
      if (p.id===1) {ctx.translate(138,0);ctx.scale(-1,1);}
      ctx.drawImage(portraits[p.id],...faces[p.id],19,15,100,100);
      ctx.restore();
      const align=mirror?'right':'left';
      label(names[p.id],mirror?1155:125,29,37,'#fff6da',align);
      label(mirror?(d.training?'CPU parada':d.cpu?'CPU':'J2'):'J1',mirror?736:544,31,23,c[1],mirror?'left':'right');
      if(p.wet) label('Molhado · '+Math.ceil(p.wet/60)+'s',mirror?892:388,97,19,'#9bdeff',align);
      if(p.banner && !p.dry && d.phase==='fight') label(p.title,mirror?1230:50,145,30,c[2],align,6);
      if(p.traceTime && d.phase==='fight') {
        ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='bold 24px sans-serif';
        ctx.strokeStyle='#0b0f24';ctx.lineWidth=5;ctx.fillStyle='#fff8da';
        ctx.strokeText(p.trace,mirror?1040:240,30);ctx.fillText(p.trace,mirror?1040:240,30);ctx.restore();
      }
      if (p.dry) label('Sem energia',mirror?1168:112,124,22,'#fff3cc',align);
      if (p.combo>1 && d.tick-p.lastHit<49 && d.phase==='fight') {
        label(p.combo+' acertos',mirror?1230:50,205,43,c[2],align,8);
      }
    }
    if(d.training) {
      const p=d.fighters[0];
      poly([[581,45],[699,45],[686,90],[594,90]],'#0b1023');
      label('Treino',640,67,28,'#ffcf74');
      const hits=p.combo===1?'1 acerto':p.combo+' acertos';
      label(hits+'   ·   '+p.comboDamage+' de dano',640,639,27,'#ffe3a1');
      return;
    }
    ctx.fillStyle='#0c1021';
    ctx.beginPath();ctx.arc(640,58,51,0,tau);ctx.fill();
    ctx.strokeStyle='#f4ca74';ctx.lineWidth=2.3;
    ctx.beginPath();ctx.arc(640,58,46,-Math.PI/2,Math.PI*2*d.time/3600-Math.PI/2);ctx.stroke();
    label(String(d.seconds).padStart(2,'0'),638,56,59,d.seconds<11?'#ff8755':'#fff4d3');
    if (d.phase==='intro'||(d.phase==='fight'&&d.elapsed<9)||d.phase==='result') {
      const end=d.phase==='result';
      const title=end?(d.winner<0?'Empate':d.time<=0?'Tempo!':'K.O.!'):d.phase==='intro'&&d.elapsed<56?'Round '+d.round:'Lute!';
      const y=end?246:288;
      if(end && d.elapsed>80) ctx.globalAlpha=Math.max(0,1-(d.elapsed-80)/35);
      ctx.save();ctx.translate(640,y);ctx.rotate(-.045);
      poly([[-189,-22],[-50,-38],[225,-44],[183,-19],[204,-20],[161,21],[205,22],[-209,47],[-171,27],[-223,32]],'#11131edb');
      poly([[-210,57],[145,32],[233,33],[82,45],[135,46]],'#d93119');
      label(title,0,0,94,'#fff1cc','center',10);ctx.restore();
      if(!end && d.phase==='intro' && d.elapsed<56) label('Altar do Poente',640,y+83,26);
      if(end && d.winner>=0) label(names[d.fighters[d.winner].id]+' venceu',640,y+81,33);
      ctx.globalAlpha=1;
    }
  }
  function draw(d,dt) {
    clock+=dt;ctx.save();
    if (!d) shake = 0;
    if (shake>0) ctx.translate(rand(-shake,shake),rand(-shake,shake));
    ctx.drawImage(arena,-14,-8,1308,736);
    if (d) {
      for (const p of d.fighters) {
        ctx.fillStyle='rgba(35,19,32,'+(.51-p.y/650)+')';
        ctx.beginPath();ctx.ellipse(p.x,floor-6,114-p.y*.22,13,0,0,tau);ctx.fill();
      }
      d.fields.forEach(z=>field(z,d.fighters[z.owner].id));
      const order=d.fighters[1].stun||d.fighters[0].move?[1,0]:[0,1];
      order.forEach(i=>sprite(d.fighters[i],d));
      d.shots.forEach(s=>comet(d.fighters[s.owner].id,s.x,s.y,s.face,s.kind==='wave'?1.1:.82));
      d.fields.forEach(z=>{
        if(z.thunder && z.age>=z.delay && z.age<z.delay+13){
          ctx.save();ctx.globalAlpha=Math.min(1,(z.delay+13-z.age)/7);
          bolt(z.x,221,z.x,floor,6);column(2,z.x,floor,1,.89);ctx.restore();
        }
      });
      paintFX(dt);
    }
    ctx.restore();
    if (d) hud(d);
    air(dt,!d);
  }
  async function load() {
    await Promise.all([arena,elements,...new Set(portraits),sky,...sheets.flat(),document.querySelector('#logo')].map(i=>i.decode()));
    await Promise.all(['italic 700 40px Barlow','700 40px Barlow'].map(f=>document.fonts.load(f)));
  }
  api.view={load,draw,fx,names,art:{arena,blue,portrait,portraits,faces}};
})(window.Ruptura);
