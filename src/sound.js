// Sons sintetizados localmente. O contexto só abre com a primeira interação.
(function (api) {
  'use strict';
  let context, output, noise, muted=false;
  function unlock() {
    if (!window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      output = context.createGain(); output.gain.value=.38; output.connect(context.destination);
      noise = context.createBuffer(1,context.sampleRate,context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    }
    if (context.state === 'suspended') context.resume().catch(()=>{});
  }
  function tone(start,end,duration,volume,delay=0,kind='sine') {
    const when = context.currentTime + delay;
    const env = context.createGain(), hiss = kind==='noise';
    const source = hiss ? context.createBufferSource() : context.createOscillator();
    let hz;
    if (hiss) {
      const filter = context.createBiquadFilter();filter.type='lowpass';
      source.buffer=noise;source.connect(filter);filter.connect(env);hz=filter.frequency;
    } else {source.type=kind;source.connect(env);hz=source.frequency;}
    hz.setValueAtTime(start,when);hz.exponentialRampToValueAtTime(end,when+duration);
    env.gain.setValueAtTime(.0001,when);
    env.gain.exponentialRampToValueAtTime(volume,when+.009);
    env.gain.exponentialRampToValueAtTime(.0001,when+duration);
    env.connect(output);source.start(when);source.stop(when+duration+.01);
  }
  function play(e) {
    if (!context||muted) return;
    switch (e.type) {
      case 'select': tone(440,550,.12,.26);tone(880,880,.19,.09,.045); break;
      case 'round': tone(196,95,.84,.65);tone(147,147,.97,.16,.15); break;
      case 'go': tone(920,690,.61,.19);tone(95,50,.45,.66);break;
      case 'empty': tone(166,105,.1,.22);break;
      case 'dash':case 'jump':case 'land':tone(890,110,.24,.46,0,'noise');break;
      case 'jab':case 'cross':case 'air':case 'kick':tone(2300,260,.25,.52,0,'noise');break;
      case 'charge':tone(121,518,.38,.17,0,'triangle');break;
      case 'hook':tone(2800,90,.21,.57,0,'noise');tone(146,53,.18,.3);break;
      case 'slip':tone(5200,480,.2,.41,0,'noise');tone(995,1460,.16,.1);break;
      case 'flurry':tone(1350,370,.58,.46,0,'noise');tone(912,912,.52,.12);tone(1819,1819,.34,.06);break;
      case 'wave':tone(3000,170,.82,.63,0,'noise');tone(490,110,.7,.19);break;
      case 'burst':tone(730,45,.59,.83,0,'noise');tone(144,42,.55,.46);break;
      case 'forwardP':case 'forwardK':case 'backK':case 'upP':case 'upK':case 'downK':
        tone(3100,160,.28,.41,0,'noise');tone(190,65,.14,.22);break;
      case 'storm':case 'backP':tone(140,345,.49,.2,0,'triangle');break;
      case 'rain':tone(4100,2000,.68,.25,0,'noise');break;
      case 'column':case 'downP':tone(1300,90,.44,.65,0,'noise');break;
      case 'discharge':tone(1040,144,.16,.24,0,'sawtooth');break;
      case 'thunder':tone(6850,120,.22,.85,0,'noise');tone(185,39,.85,.81);
        tone(520,63,.92,.75,.08,'noise');tone(84,33,.76,.52,.2);break;
      case 'hit':tone(186,34,.31,.87);tone(5900,350,.19,.85,0,'noise');
        if(e.damage>10) tone(90,39,.46,.57,.035);break;
      case 'block':tone(3900,1060,.13,.33,0,'noise');tone(312,187,.13,.26);break;
      case 'parry':tone(950,950,.64,.26);tone(1510,1510,.44,.15);break;
      case 'ko':tone(168,41,.91,.77);tone(1080,63,.78,.82,0,'noise');break;
      case 'over':[196,294,392,494,587].forEach((f,i)=>tone(f,f,.95,.27,i*.104,'triangle'));break;
    }
  }
  api.audio={play,unlock,toggle(){muted=!muted;if(output) output.gain.value=muted?0:.38;return muted;}};
})(window.Ruptura);
