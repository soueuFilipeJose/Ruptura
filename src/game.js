'use strict';
(function({Duel,view,audio,TICKS}){
  const $=id=>document.getElementById(id);
  const game=$('game'), pad=$('pad');
  const findButton=name=>document.querySelector('[data-action="'+name+'"]');
  const mobile=matchMedia('(pointer:coarse), (max-width: 850px)');
  const keys=[
    ['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL'],
    ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit3']
  ];
  let screen='home', previous='home', first=0, cpu=true, difficulty=1, duel=null;
  const held=new Set(), taps=new Map(), pointers=new Map();
  const presses=[{},{}];
  let ready=false, accumulator=0, last=0;
  function clear() {
    held.clear();taps.clear();pointers.clear();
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
    updatePad();
    $('status').textContent=({home:'Menu principal',select:'Escolha seu lutador',fight:'Duelo no Altar do Poente',paused:'Jogo pausado',guide:'Como jogar',result:$('victory').textContent})[screen];
  }
  function select(){
    game.dataset.first=first;
    ['rael','maira'].forEach((name,i)=>{
      const el=findButton(name);
      el.setAttribute('aria-pressed',String(first===i));
      el.querySelector('.badge').textContent=i===first?'J1':cpu?'CPU':'J2';
    });
    $('difficulty').hidden=!cpu;
    $('swap').hidden=cpu;
    $('level').textContent=['Fácil','Normal','Difícil'][difficulty];
    $('pickTitle').textContent=cpu?'Escolha seu lutador':'Escolha o lutador do J1';
  }
  function act(action) {
    if(!ready) return;
    audio.unlock();
    if (action!=='sound'&&action!=='fight') audio.play({type:'select'});
    switch(action) {
      case 'home': duel=null;show('home');break;
      case 'solo':case 'local':case 'choose':
        if(action!=='choose') cpu=action==='solo';
        duel=null; select();show('select');break;
      case 'rael':case 'maira':case 'swap':
        first=action==='swap'?1-first:Number(action==='maira');select();break;
      case 'prev':case 'next':difficulty=(difficulty+(action==='next'?1:2))%3;select();break;
      case 'guide':previous=screen;show('guide');break;
      case 'return':show(previous);break;
      case 'fight':duel=new Duel(first,cpu,difficulty);show('fight');break;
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
  function down(code) {
    if(held.has(code))return;
    held.add(code);
    keys.forEach((mapping,i)=>{
      const index=mapping.indexOf(code);
      if(index<0) return;
      if(index<2) {
        const now=performance.now();
        if(now-(taps.get(code)??-Infinity)<245) {presses[i].dash=index?1:-1;taps.delete(code);}
        else taps.set(code,now);
      }
      if(index===2) presses[i].jump=true;
      if(index>=4) presses[i].attack=['light','heavy','special'][index-4];
    });
  }
  function consume(i) {
    const [left,right,,guard]=keys[i],input=presses[i];
    input.dir=Number(held.has(right))-Number(held.has(left));
    input.guard=held.has(guard);
    presses[i]={};return input;
  }
  function normalize(code){return code.replace(/^Numpad([1-3])$/,'Digit$1');}
  document.addEventListener('keydown',e=>{
    const code=normalize(e.code);
    if(!ready||e.metaKey||e.altKey||e.ctrlKey)return;
    if(code==='Escape'||code==='KeyP'){
      e.preventDefault();if(e.repeat)return;
      const name={guide:'return',paused:'resume',select:'home',fight:'pause',result:'home'}[screen];
      if(name) act(name);return;
    }
    if(screen==='fight'){
      if(keys.some(k=>k.includes(code))) {e.preventDefault(); if(!e.repeat)down(code);}
      return;
    }
    if(e.repeat)return;
    if(screen==='select'&&['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowUp','ArrowDown'].includes(code)){
      e.preventDefault();
      if(code==='ArrowUp'||code==='ArrowDown') act(cpu?(code==='ArrowUp'?'next':'prev'):'swap');
      else act(code==='KeyA'||code==='ArrowLeft'?'rael':'maira');
    }else if(['ArrowDown','ArrowUp'].includes(code)){
      e.preventDefault();
      const opts=Array.from($(screen).querySelectorAll('button'));
      const n=opts.indexOf(document.activeElement);
      opts[(n<0?0:(n+(code==='ArrowUp'?-1:1)+opts.length)%opts.length)]?.focus();
    }else if(['Enter','Space'].includes(code)&&!document.activeElement.matches('button')){
      e.preventDefault();
      act(({home:'solo',select:'fight',paused:'resume',guide:'return',result:'fight'})[screen]);
    }
  });
  document.addEventListener('keyup',e=>held.delete(normalize(e.code)));
  pad.addEventListener('pointerdown',e=>{
    const button=e.target.closest('[data-key]');
    if(!button)return;
    e.preventDefault();button.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,button);button.classList.add('held');down(button.dataset.key);
  });
  function release(e){
    const btn=pointers.get(e.pointerId);pointers.delete(e.pointerId);
    if(btn&&![...pointers.values()].includes(btn)){
      btn.classList.remove('held');held.delete(btn.dataset.key);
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
    if(screen!=='paused'&&screen!=='guide') view.draw(duel,delta*TICKS/1000);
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
