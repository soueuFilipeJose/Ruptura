// Teclado e direcional de toque usam a mesma roda de oito direções.
// A numeração corresponde ao teclado numérico, com 5 para a posição neutra.
(function(scope) {
  'use strict';
  const wheel = [6,9,8,7,4,1,2,3];
  const signs = ['→','↗','↑','↖','←','↙','↓','↘'];
  const axes = ['forward','up','back','down'];
  const dir8 = (x,y) => x||y ? wheel[(Math.round(Math.atan2(y,x)*4/Math.PI)+8)%8] : 5;
  const mark = code => signs[wheel.indexOf(code)] || '';
  const guide = [
    {axis:'forward', title:'Frente', arc:'236', full:'41236'},
    {axis:'back', title:'Trás', arc:'214', full:'63214'},
    {axis:'up', title:'Cima', arc:'698', full:'23698'},
    {axis:'down', title:'Baixo', arc:'632', full:'89632'}
  ];
  function arrows(sequence,face=1) {
    return Array.from(sequence,n=>mark(face===1?+n: +n+2*(1-(+n-1)%3))).join(' ');
  }

  class Motion {
    constructor(){this.reset();}
    reset(){
      this.path=[];this.current=5;this.jumpDue=0;this.lastTap=null;this.dash=0;
    }
    change(x,y,now) {
      const code=dir8(x,y), last=this.current;
      if(code===last) return;
      this.current=code;
      if(code===5) return;
      this.path=this.path.filter(p=>now-p.time<=540);
      if(this.path.at(-1)?.code===code) this.path.pop();
      this.path.push({code,time:now});
      if(this.path.length>7) this.path.shift();
      if ([4,6].includes(code) && last===5) {
        if(this.lastTap?.code===code && now-this.lastTap.time<240) {
          this.dash=code===6?1:-1;
          this.lastTap=null;
        } else this.lastTap={code,time:now};
      } else this.lastTap=null;
      // Quem já vinha girando o direcional tem tempo para fechar o arco antes do salto.
      if (code>=7 && last<7) this.jumpDue=now+(this.path.length>1?155:32);
      if (code===8 && this.match(1,now))this.jumpDue=now+185;
      if (code<7 && this.path.length>=3 && this.match(1,now)) this.jumpDue=0;
    }
    match(face,now) {
      const points=this.path.filter(p=>now-p.time<=540);
      if(points.length<3 || now-points.at(-1).time>185) return '';
      // Só considerar o arco longo se os cinco passos girarem no mesmo sentido.
      const [a,b,c]=points.slice(-3);
      if(c.time-a.time>395 || c.time-b.time>220 || b.time-a.time>240) return '';
      const steps=[a,b,c].map(p=>wheel.indexOf(p.code));
      const delta=(steps[1]-steps[0]+8)%8;
      if(steps[2]%2 || ![1,7].includes(delta) || (steps[2]-steps[1]+8)%8!==delta) return '';
      const end=steps[2]/2;
      const axis=axes[face<0 && end%2===0?(end+2)%4:end];
      if (points.length>=5 && end%2===0) {
        const path=points.slice(-5);
        if(path.every((p,i)=>!i || (p.time-path[i-1].time<=240 &&
            (wheel.indexOf(p.code)-wheel.indexOf(path[i-1].code)+8)%8===delta))) {
          return axis==='forward'?'fullForward':'fullBack';
        }
      }
      return axis;
    }
    press(button,face,now) {
      const axis=this.match(face,now);
      if(!axis || button==='special') return button;
      this.jumpDue=0;this.dash=0;this.path=[];this.lastTap=null;
      return axis+(button==='light'?'P':'K');
    }
    consume(now) {
      const jump=!!this.jumpDue && now>=this.jumpDue;
      if(jump)this.jumpDue=0;
      const dash=this.dash;this.dash=0;
      return {jump,dash};
    }
  }
  const api={Motion,guide,dir8,arrows,mark};
  if(typeof module!=='undefined')module.exports=api;
  else Object.assign(scope.Ruptura,api);
})(globalThis);
