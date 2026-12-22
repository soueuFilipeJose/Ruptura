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
      key:'blue', name:'Blue', special:'storm', title:'Juízo da tempestade',
      skill:'A nuvem lança um raio. Água e chuva molham por 4 s. O próximo golpe elétrico nesse prazo soma 5 de dano e seca o rival.',
      names:['Gota cortante','Passo de raio','Nuvem de chuva','Arco voltaico','Trovão ascendente','Chute de tormenta','Fonte pluvial','Rasteira de maré'],
      trap:'Chove duas vezes no local escolhido e molha o alvo.',
      stats:{forwardP:{water:true},forwardK:{electric:true},backP:{damage:5,water:true,stun:14,push:1},backK:{electric:true},upP:{electric:true},upK:{electric:true},downP:{water:true},downK:{water:true}}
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
  }
  const api={cast,techniques};
  if (typeof module!=='undefined') module.exports=api;
  else scope.Ruptura=api;
})(globalThis);
