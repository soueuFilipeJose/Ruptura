'use strict';
(function({Duel,view,menu,audio,TICKS,Motion,cast,guide,arrows,mark}){
  const $=id=>document.getElementById(id);
  const game=$('game'), pad=$('pad');
  const findButton=name=>document.querySelector('[data-action="'+name+'"]');
  const mobile=matchMedia('(pointer:coarse), (max-width: 850px)');
  const keys=[
    ['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL'],
    ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit3']
  ];
  let screen='home', previous='home', first=2, rival=3, slot=0, bookId=2, facing=1, fullArc=false, cpu=true, training=false, difficulty=1, duel=null;
  const held=new Set(), pointers=new Map(), paths=[new Motion(),new Motion()];
  const stick=$('stick'), thumb=$('thumb');
  let padFinger=null, stickX=0, stickY=0;
  const order=[0,2,1,3];
  const presses=[{},{}];
  let ready=false, accumulator=0, last=0;
  function clear() {
    held.clear();pointers.clear();paths.forEach(path=>path.reset());
    padFinger=null;stickX=stickY=0;thumb.style.transform='';
    presses[0]={};presses[1]={};
    pad.querySelectorAll('.held').forEach(btn=>btn.classList.remove('held'));
  }
  function updatePad(){pad.hidden=screen!=='fight'||!cpu||(!mobile.matches&&!navigator.maxTouchPoints);}
  function show(target){
    screen=target; clear();
    document.activeElement?.blur();
    game.dataset.screen=target;
    document.querySelectorAll('#menus>section').forEach(el=>el.hidden=el.id!==target);
    findButton('pause').hidden=target!=='fight';
    findButton('reset').hidden=target!=='fight'||!training;
    $('again').textContent=training?'Reiniciar treino':'Reiniciar duelo';
    if(target==='fight'){
      $('lightPad').textContent=cast[first].light || 'Soco';
      $('heavyPad').textContent=cast[first].heavy || 'Chute';
    }
    $('changeFighter').hidden=!training;
    updatePad();
    $('status').textContent=({home:'Menu principal',arcade:'Arcade. Treino com CPU parada',select:'Escolha seu lutador',fight:training?'Treino com CPU parada':'Duelo no Altar do Poente',paused:'Jogo pausado',guide:'Como jogar',book:'Golpes e combos',result:$('victory').textContent})[screen];
    if (target==='select'||target==='arcade') select();
  }
  function select(){
    const second=cpu?'CPU':'J2';
    const level=training?'CPU parada':['Fácil','Normal','Difícil'][difficulty];
    menu.draw({screen,first,rival,slot,cpu,training,level,second,order},findButton);
    if (screen==='arcade') return;
    cast.forEach(({key,name},i)=>{
      const el=findButton(key);
      el.setAttribute('aria-pressed',String((slot?rival:first)===i));
      el.setAttribute('aria-label',name+(i===first?' · J1':i===rival?' · '+second:''));
    });
    findButton('pick1').setAttribute('aria-label','Escolher J1 · '+cast[first].name);
    findButton('pick2').setAttribute('aria-label','Escolher '+second+' · '+cast[rival].name);
    findButton('pick1').setAttribute('aria-pressed',String(!slot));
    findButton('pick2').setAttribute('aria-pressed',String(!!slot));
    findButton('prev').hidden=findButton('next').hidden=!cpu||training;
    findButton('fight').setAttribute('aria-label',training?'Treinar':'Lutar');
    $('status').textContent='J1 · '+cast[first].name+'. '+second+' · '+cast[rival].name+'. '+(cpu?level+'. ':'')+'Escolha para '+(slot?second:'J1');
  }
  window.addEventListener('resize',()=>{
    if(screen==='select'||screen==='arcade') select();
  });
  function pick(id){
    if (id===(slot?first:rival)) [first,rival]=[rival,first];
    else if (slot) rival=id;
    else first=id;
    select();
  }
  function book(){
    const entry=cast[bookId];
    $('lightName').textContent=entry.light || 'Soco';
    $('heavyName').textContent=entry.heavy || 'Chute';
    cast.forEach((person,id)=>findButton('list'+id).setAttribute('aria-pressed',String(id===bookId)));
    $('mirror').textContent='Olhando à '+(facing===1?'direita':'esquerda')+' ⇄';
    findButton('length').textContent=fullArc?'Arco completo · 180°':'Arco curto · 90°';
    $('commands').innerHTML=guide.map(({axis,arc,full,title})=>{
      const cell=button=>{
        const long=axis==='forward'?'fullForward':'fullBack';
        const m=fullArc && (axis==='forward'||axis==='back') && entry.arcs ? entry.moves[long+button] : entry.moves[axis+button];
        return '<td>'+m.title+'<small>'+m.info+'</small></td>';
      };
      return '<tr><td>'+title+'<strong>'+arrows(fullArc?full:arc,facing)+'</strong></td>'+cell('P')+cell('K')+'</tr>';
    }).join('');
    $('unique').innerHTML='<em>'+entry.title+' · L / 3</em> &nbsp;'+entry.skill+(bookId===0?' '+entry.trap:'');
    const up=arrows(fullArc?'23698':'698',facing), down=arrows(fullArc?'89632':'632',facing);
    const second=entry.arcs?'J → J → K → L':down+' + K → '+down+' + J';
    $('chain').innerHTML='<em>Combos</em> &nbsp; J → J → ('+up+' + J) → ('+up+' + K)<br>'+second+' &nbsp; · &nbsp; Encadeie os golpes ao acertar.';
  }
  function act(action) {
    if(!ready) return;
    audio.unlock();
    if (action!=='sound'&&action!=='fight') audio.play({type:'select'});
    switch(action) {
      case 'leave':duel=null;show(training?'arcade':'home');break;
      case 'home':case 'arcade':duel=null;training=false;show(action);break;
      case 'solo':case 'local':case 'choose':case 'train':
        if(action!=='choose') {
          cpu=action!=='local';
          training=action==='train';
        }
        duel=null;slot=0;show('select');break;
      case 'pick1':case 'pick2':slot=Number(action==='pick2');select();break;
      case 'swap':[first,rival]=[rival,first];select();break;
      case 'rael':case 'maira':case 'bento':case 'icaro':pick(cast.findIndex(f=>f.key===action));break;
      case 'moves':case 'techs':
        if(screen!=='guide')previous=screen;
        bookId=screen==='select' && slot?rival:first;
        facing=duel?.fighters[0].face||1;
        book();show('book');break;
      case 'basics':show('guide');break;
      case 'length':fullArc=!fullArc;book();break;
      case 'flip':facing*=-1;book();break;
      case 'list0':case 'list1':case 'list2':case 'list3':bookId=Number(action.at(-1));book();break;
      case 'prev':case 'next':if(training||!cpu)break;difficulty=(difficulty+(action==='next'?1:2))%3;select();break;
      case 'guide':previous=screen;show('guide');break;
      case 'return':show(previous);break;
      case 'reset':case 'fight':
        if(action==='reset' && (!training||screen!=='fight')) break;
        duel=new Duel(first,cpu,difficulty,Math.random,rival,training);
        view.fx({type:'round'});
        accumulator=0;
        show('fight');break;
      case 'pause':if(screen==='fight') show('paused');break;
      case 'resume':if(screen==='paused'){last=performance.now();show('fight');}break;
      case 'sound':{
        const off=audio.toggle();
        findButton('sound').querySelector('use').setAttribute('href',off?'#mute':'#volume');
        findButton('sound').setAttribute('aria-label',off?'Ativar som':'Desativar som');
        if(!off) audio.play({type:'select'});break;
      }
      case 'full':
        if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
        else document.documentElement.requestFullscreen().catch(()=>{ findButton('full').hidden=true; });
        break;
    }
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if(button) act(button.dataset.action);
  });
  if(!document.fullscreenEnabled) findButton('full').hidden=true;
  document.addEventListener('fullscreenchange',()=>findButton('full').setAttribute('aria-label',document.fullscreenElement?'Sair da tela cheia':'Tela cheia'));
  function axis(i) {
    const [left,right,up,down]=keys[i];
    const x=Number(held.has(right))-Number(held.has(left));
    const y=Number(held.has(up))-Number(held.has(down));
    return [i?x:stickX||x,i?y:stickY||y];
  }
  function direction(i) {
    const [x,y]=axis(i), path=paths[i], now=performance.now();
    path.change(x,y,now);
    if(path.current!==5)presses[i].trace=path.path.slice(-5).map(step=>mark(step.code)).join(' ');
  }
  function keyChange(code,on) {
    if(held.has(code)===on)return;
    if(on) held.add(code); else held.delete(code);
    keys.forEach((mapping,i)=>{
      const index=mapping.indexOf(code);
      if(index<0 || (cpu && i)) return;
      if(index<4)direction(i);
      else if(on) {
        const button=['light','heavy','special'][index-4];
        const fighter=duel.fighters[i];
        const face=fighter.face;
        presses[i].attack=paths[i].press(button,face,performance.now());
      }
    });
  }
  function consume(i) {
    const [dir]=axis(i), input=presses[i];
    presses[i]={};
    return {...input,...paths[i].consume(performance.now()),dir};
  }
  function normalize(code){return code.replace(/^Numpad([1-3])$/,'Digit$1');}
  document.addEventListener('keydown',e=>{
    const code=normalize(e.code);
    if(!ready||e.metaKey||e.altKey||e.ctrlKey)return;
    if(code==='Escape'||code==='KeyP'){
      e.preventDefault();if(e.repeat)return;
      const name={guide:'return',book:'return',paused:'resume',select:'leave',arcade:'home',fight:'pause',result:'home'}[screen];
      if(name) act(name);return;
    }
    if(screen==='fight'){
      if(training&&code==='KeyR'){e.preventDefault();if(!e.repeat)act('reset');return;}
      if(keys.some(k=>k.includes(code))) {e.preventDefault(); if(!e.repeat)keyChange(code,true);}
      return;
    }
    if(e.repeat)return;
    if(screen==='select'&&['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowUp','ArrowDown','KeyW','KeyS'].includes(code)){
      e.preventDefault();
      document.activeElement?.blur();
      if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(code)) act(slot?'pick1':'pick2');
      else {
        const offset=code==='KeyA'||code==='ArrowLeft'?-1:1;
        act(cast[order[(order.indexOf(slot?rival:first)+offset+order.length)%order.length]].key);
      }
    }else if(['ArrowDown','ArrowUp'].includes(code)){
      e.preventDefault();
      const opts=Array.from($(screen).querySelectorAll('button:not([hidden])'));
      const n=opts.indexOf(document.activeElement);
      opts[(n<0?0:(n+(code==='ArrowUp'?-1:1)+opts.length)%opts.length)]?.focus();
    }else if(['Enter','Space'].includes(code)&&!document.activeElement.matches('button')){
      e.preventDefault();
      act(({home:'solo',arcade:'train',select:'fight',paused:'resume',guide:'return',book:'return',result:'fight'})[screen]);
    }
  });
  document.addEventListener('keyup',e=>keyChange(normalize(e.code),false));
  function moveStick(e) {
    if (padFinger!==e.pointerId) return;
    const r=stick.getBoundingClientRect(), dx=e.clientX-r.left-r.width/2, dy=e.clientY-r.top-r.height/2;
    const len=Math.hypot(dx,dy),limit=r.width*.32;
    const scale=len>limit ? limit/len : 1;
    thumb.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
    const a=Math.atan2(-dy,dx);
    stickX=len<r.width*.112?0:Math.abs(Math.cos(a))<.38268?0:Math.sign(dx);
    stickY=len<r.width*.112?0:Math.abs(Math.sin(a))<.38268?0:-Math.sign(dy);
    direction(0);
  }
  stick.addEventListener('pointerdown',e=>{
    if(padFinger!==null)return;
    e.preventDefault();padFinger=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);
  });
  stick.addEventListener('pointermove',moveStick);
  pad.addEventListener('pointerdown',e=>{
    const button=e.target.closest('[data-key]');
    if(!button)return;
    e.preventDefault();button.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,button);button.classList.add('held');keyChange(button.dataset.key,true);
  });
  function release(e){
    if(e.pointerId===padFinger){
      padFinger=null;stickX=stickY=0;thumb.style.transform='';direction(0);return;
    }
    const btn=pointers.get(e.pointerId);pointers.delete(e.pointerId);
    if(btn&&![...pointers.values()].includes(btn)){
      btn.classList.remove('held');keyChange(btn.dataset.key,false);
    }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture']) pad.addEventListener(event,release);
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  function blur(){clear();if(screen==='fight')show('paused');}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) blur();});
  mobile.addEventListener('change',updatePad);

  function loop(now) {
    const delta=Math.min(100,Math.max(0,now-last));last=now;
    if (screen==='fight'){
      accumulator+=delta;
      while (accumulator>=1000/TICKS && screen==='fight'){
        duel.step(consume(0),consume(1));
        for(const event of duel.drain()){
          view.fx(event); audio.play(event);
          if(event.type==='over'){
            const winner=duel.fighters[duel.winner];
            $('victory').textContent=view.names[winner.id]+' venceu!';
            $('score').textContent=duel.wins.join(' × ');
            show('result');
          }
        }
        accumulator-=1000/TICKS;
      }
    } else accumulator=0;
    if(screen==='home'||screen==='fight'||screen==='result') view.draw(duel,delta*TICKS/1000);
    requestAnimationFrame(loop);
  }
  view.load().then(()=>{
    ready=true;
    $('loading').hidden=true;
    show('home');last=performance.now();requestAnimationFrame(loop);
  }).catch(err=>{
    console.error(err);
    $('loading').textContent='Não foi possível carregar a arena. Reabra o jogo com a pasta art ao lado do index.html.';
  });
})(window.Ruptura);
