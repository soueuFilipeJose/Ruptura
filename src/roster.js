// Comandos compartilhados, com nomes, propriedades e ajustes de cada lutador.
(function(scope) {
  'use strict';
  const cast = [
    {
      key:'rael', name:'Rael', special:'burst', title:'Punho de brasa',
      skill:'Avance em chamas para fechar a distância.',
      names:['Centelha','Passo de brasa','Erupção','Isca de fogo','Punho solar','Asa de fênix','Fenda ardente','Rasteira de cinzas'],
      trap:'Marca o chão e faz surgir uma coluna de fogo.',
      stats:{forwardP:{speed:14,damage:10},forwardK:{dash:175},backP:{damage:15},upP:{damage:12},downK:{damage:12}}
    },
    {
      key:'maira', name:'Maíra', special:'wave', title:'Maré crescente',
      skill:'Lance uma onda de longo alcance. O redemoinho puxa o rival para perto.',
      names:['Flecha de água','Surfe de combate','Redemoinho','Ressaca','Nascente','Lua de espuma','Gêiser','Correnteza'],
      trap:'Um redemoinho puxa o rival em sua direção.',
      stats:{forwardP:{speed:18,damage:9},backP:{push:-17,damage:8,stun:27},backK:{reach:258},upK:{reach:220},downP:{launch:9}}
    },
    {
      key:'bento', name:'Bento', special:'cannon', title:'Última chamada',
      light:'Ataque', heavy:'Coronha', speed:[4.65,3.7], dashLock:46, shells:2,
      skill:'Disparo forte de perto. O ataque básico dá coronhadas de perto e atira de longe. Cada pancada que acerta repõe um cartucho. Sem munição, tente atirar para recarregar.',
      names:['Saque rápido','Aríete','Tiro de recuo','Rebate','Alavanca','Coronha alada','Tiro rasteiro','Varredura'],
      basics:{
        jab:{start:9,end:12,total:29,reach:201,height:163,damage:10,stun:18,push:3,dash:15},
        cross:{start:11,end:14,total:35,reach:213,height:160,damage:11,stun:24,push:5,dash:22},
        kick:{start:17,end:21,total:46,reach:226,height:146,damage:18,stun:28,push:13,dash:39},
        air:{start:10,end:16,total:36,reach:192,height:90,damage:14,stun:21,push:8,dash:0},
        reload:{title:'Recarregando',start:32,end:32,total:45,dash:0,reload:true},
        cannon:{start:19,end:22,total:59,shot:true,cost:50,speed:40,range:1110,height:185,muzzle:170,damage:23,farDamage:12,stun:27,push:16,dash:0,recoil:8,launch:8}
      },
      stats:{
        forwardP:{start:6,end:9,total:23,ammo:1,range:1110,speed:48,height:234,muzzle:150,damage:7,farDamage:5,stun:12,push:5,recoil:3,info:'Tiro rápido · 1 cartucho'},
        forwardK:{start:15,end:19,total:43,reach:202,dash:152,damage:14,stun:28,info:'Avanço com a coronha'},
        backP:{field:false,shot:true,ammo:1,start:9,end:12,total:32,range:880,speed:40,height:189,muzzle:169,damage:9,farDamage:6,push:9,recoil:11,info:'Tiro com recuo · 1 cartucho'},
        backK:{start:17,end:21,total:44,reach:230,height:171,damage:17,info:'Recua e dá uma pancada'},
        upP:{start:11,end:15,total:37,reach:185,damage:12,stun:30,info:'Lança com a coronha'},
        upK:{start:10,end:17,total:45,reach:195,damage:14,info:'Golpe ascendente no ar'},
        downP:{shot:true,ammo:1,start:8,end:12,total:29,speed:38,range:780,launch:0,damage:9,farDamage:6,height:92,muzzle:149,recoil:4,info:'Tiro baixo · 1 cartucho'},
        downK:{start:13,end:18,total:38,height:55,reach:216,damage:13,info:'Varre as pernas com o cano'}
      },
      arcs:{
        fullForwardP:{title:'Bala de prata',start:11,end:14,total:36,shot:true,ammo:1,speed:63,range:1110,damage:11,farDamage:8,height:247,muzzle:143,stun:19,push:10,recoil:5,info:'Tiro veloz · 1 cartucho'},
        fullForwardK:{title:'Demolição',start:23,end:27,total:55,reach:223,dash:130,damage:21,height:146,stun:26,push:14,crush:true,info:'Quebra a guarda · siga com J'},
        fullBackP:{title:'Fogo cruzado',start:13,end:17,total:48,shot:true,ammo:2,speed:34,range:385,height:189,muzzle:169,damage:16,stun:22,launch:8,push:12,recoil:6,info:'Lança de perto · 2 cartuchos'},
        fullBackK:{title:'Cavalo de pau',start:17,end:21,total:46,reach:228,height:128,damage:15,stun:26,push:-10,info:'Puxa o rival · siga com J'}
      }
    },
    {
      key:'icaro', name:'Ícaro', special:'flurry', title:'Vendaval',
      skill:'Avance com cinco socos. Use Esquiva de ombro contra um golpe alto ou projétil para somar 5 de dano na resposta.',
      arcs:{
        fullForwardP:{title:'Relâmpago triplo',start:7,end:19,total:39,dash:95,spacing:142,reach:183,push:1,stun:11,
          hits:[{at:7,height:215,damage:4},{at:13,height:184,damage:4},{at:19,height:110,damage:6,push:7,stun:19}],info:'Dois jabs e um golpe no corpo'},
        fullForwardK:{title:'Gazela',start:16,end:20,total:48,dash:191,reach:171,height:163,damage:16,push:12,stun:24,launch:6,info:'Salta sobre golpes baixos'},
        fullBackP:{title:'Sombra',start:16,end:19,total:41,reach:198,damage:12,height:182,stun:22,push:9,slip:[3,14],info:'Recua, desvia e devolve'},
        fullBackK:{title:'Punho giratório',start:21,end:25,total:53,reach:192,dash:68,damage:17,height:185,stun:26,push:12,crush:true,info:'Giro que quebra a guarda'}
      },
      heavy:'Crochê', speed:[7.25,5.55], dashLock:29,
      names:['Jab de encontro','Direto voador','Esquiva de ombro','Passo de volta','Gancho curto','Gancho alado','Golpe no fígado','Pêndulo'],
      basics:{
        jab:{start:3,end:5,total:15,damage:4,stun:12,push:2,reach:158,height:210,dash:14},
        cross:{start:5,end:8,total:21,damage:7,stun:16,push:3,reach:184,height:207,dash:23},
        hook:{start:9,end:13,total:30,damage:11,stun:19,push:9,reach:167,height:186,dash:44},
        air:{start:5,end:15,total:26,damage:9,stun:17,push:6,reach:174,height:72,dash:0},
        // Só o último soco causa dano na guarda. Sem defesa, ele também lança o adversário.
        flurry:{cost:50,start:10,end:32,total:52,reach:186,stun:11,push:1,dash:149,spacing:126,
          hits:[
            {at:10,height:211,damage:3}, {at:15,height:205,damage:3},
            {at:20,height:107,damage:4}, {at:25,height:183,damage:4},
            {at:32,height:218,damage:8,stun:27,push:12,launch:10}
          ]}
      },
      stats:{
        forwardP:{shot:false,start:6,end:9,total:24,damage:8,stun:15,push:3,reach:186,height:208,dash:84,info:'Jab com passo à frente'},
        forwardK:{start:13,end:18,total:36,damage:12,stun:23,push:5,reach:185,height:207,dash:206,spacing:168,info:'Salta para fechar a distância'},
        backP:{field:false,start:12,end:16,total:34,damage:10,stun:20,push:7,reach:179,height:196,dash:22,slip:[1,11],info:'Desvia e responde com direto'},
        backK:{start:16,end:20,total:35,damage:13,stun:19,push:12,reach:197,height:182,info:'Recua e volta com cruzado'},
        upP:{start:6,end:10,total:29,damage:9,stun:27,push:2,reach:164,height:212,dash:37,launch:11,info:'Lança para o gancho alado'},
        upK:{start:9,end:17,total:39,damage:12,stun:22,push:11,reach:175,height:209,dash:56,launch:6,info:'Gancho em salto'},
        downP:{start:10,end:14,total:31,damage:13,stun:23,push:5,reach:159,height:106,dash:27,launch:0,info:'Soco curto no corpo'},
        downK:{start:8,end:12,total:29,damage:8,stun:21,push:2,reach:164,height:93,dash:60,info:'Entra baixo e atinge o corpo'}
      }
    }
  ];
  const techniques = {
    forwardP:{start:10,end:14,total:32,damage:10,stun:16,push:5,shot:true,speed:16,height:130,dash:0,info:'Projétil rápido'},
    forwardK:{start:12,end:18,total:34,damage:13,stun:21,push:5,reach:191,height:143,dash:134,info:'Chute com avanço'},
    backP:{start:11,end:18,total:37,damage:12,stun:20,push:6,field:true,height:138,dash:0,info:'Ataque marcado'},
    backK:{start:16,end:21,total:37,damage:15,stun:20,push:13,reach:232,height:189,dash:0,info:'Recuo e contra-ataque'},
    upP:{start:7,end:12,total:31,damage:10,stun:28,push:2,reach:166,height:196,dash:36,launch:11,info:'Lança o rival ao ar'},
    upK:{start:9,end:18,total:42,damage:13,stun:21,push:11,reach:191,height:198,dash:45,launch:5,info:'Chute antiaéreo'},
    downP:{start:13,end:21,total:38,damage:12,stun:19,push:6,reach:263,height:78,dash:0,launch:5,info:'Coluna no chão'},
    downK:{start:9,end:16,total:32,damage:10,stun:22,push:3,reach:209,height:53,dash:42,info:'Rasteira'}
  };
  for(const person of cast) {
    person.moves=Object.fromEntries(Object.entries(techniques).map(([key,base],i)=>[
      key,{...base,...person.stats[key],title:person.names[i],technique:true}
    ]));
    for (const [key,move] of Object.entries(person.arcs || {})) {
      person.moves[key]={dash:0,technique:true,...move};
    }
  }
  const api={cast,techniques};
  if (typeof module!=='undefined') module.exports=api;
  else scope.Ruptura=api;
})(globalThis);
