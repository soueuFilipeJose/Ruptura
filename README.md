<p align="center"><img src="art/ruptura.webp" width="460" alt="Ruptura"></p>

# Ruptura

Jogo de luta 2D em português para navegador. Quatro lutadores disputam o Altar do Poente. Cada round dura 60 segundos. Vence o primeiro a ganhar dois rounds. Empates não dão ponto.

Abra **index.html** com as pastas **art** e **src** ao lado. Na seleção, escolha **J1**, **J2** ou **CPU** e toque em um rosto. As ilustrações laterais acompanham a escolha. As setas horizontais mudam o lutador, as verticais mudam o jogador e ⇄ troca os lados.

- **Contra a CPU** oferece os níveis Fácil, Normal e Difícil. Nos níveis mais altos, a CPU procura brechas e reage a padrões repetidos.
- **Dois jogadores** usa um teclado compartilhado.
- **Arcade → Treino** mantém a CPU parada, com tempo livre e energia infinita. O alvo reage aos golpes e recupera a vida após 1,5 segundo sem acertos, quando volta ao chão. Os cartuchos de Bento continuam limitados. Use **R** ou o botão de reinício para voltar às posições iniciais. Para trocar a dupla, pause e escolha **Trocar lutadores**.

## Controles

| Ação | Jogador 1 | Jogador 2 |
|---|---|---|
| Mover | A / D | ← / → |
| Pular | W | ↑ |
| Compor direções para baixo | S | ↓ |
| Recuar e defender | Segure A se o rival estiver à direita, D se estiver à esquerda | Segure a seta oposta ao rival |
| Soco ou ataque de Bento | J | 1 |
| Chute, crochê de Ícaro ou coronha de Bento | K | 2 |
| Especial | L | 3 |

Os números funcionam na fileira superior e no teclado numérico. Use **Esc** ou **P** para pausar. No celular, deslize o direcional com um polegar e ataque com o outro. Dois toques na mesma direção horizontal iniciam uma arrancada.

### Guarda e contra-ataques

Segure **para trás**. Seu lutador recua livremente e levanta a guarda quando o golpe se aproxima. Se o adversário passar por cima de você, inverta a direção. Mantenha o direcional até o último impacto de uma sequência. No ar, em arrancada, durante um golpe ou em recuperação, você fica vulnerável.

- **Bloqueio** evita o dano comum. Especiais bloqueados causam 4 de dano. Cada especial usa 50 de energia.
- **Aparo** acontece ao iniciar o recuo no contato ou até dois quadros antes dele. Ele interrompe ataques corpo a corpo e concede 16 de energia.
- **Quebra de guarda** com Demolição ou Punho giratório permite emendar J. Um aparo no instante certo ainda vence esses golpes.
- **Brecha** aparece na recuperação de um golpe errado ou bloqueado. O atacante perde a opção de encadear o próximo golpe e demora de 4 a 12 quadros adicionais para ficar livre. Acertá-lo nesse período ou durante uma recarga dá **+3 de dano** e mais quatro quadros de atordoamento.

## Lutadores

**[Bento](art/bento.webp)** é um xerife de 52 anos. A curta distância, J bate com a escopeta e K desfere uma coronhada de 18 de dano. De longe, J vira Saque rápido, que dispara em 6 quadros e causa 7 de dano a média distância ou 5 a longa distância. A coronhada pesada leva 17 quadros para atingir o alvo. O especial **Última chamada** causa 23 de perto ou 12 à distância e usa energia.

Os dois cartuchos aparecem ao lado da barra de energia. Um golpe físico que acerta repõe um cartucho. Tentar atirar sem munição suficiente inicia uma recarga de 45 quadros. Se Bento for atingido antes do quadro 32, ele perde a recarga. Aproveite esse intervalo para avançar contra ele.

**[Ícaro](art/icaro.webp)** é um boxeador veloz. O botão K vira um crochê. Esquiva de ombro e Sombra podem evitar golpes altos e projéteis, acrescentando 5 de dano à resposta. Rasteiras e ataques de área continuam perigosos. O especial **Vendaval** encadeia cinco socos e termina em um gancho.

**Rael** usa fogo para fechar a distância. Erupção marca o chão antes de levantar uma coluna de fogo. O especial **Punho de brasa** avança pela arena.

**Maíra** controla a distância com água. Redemoinho puxa o rival para perto e o especial **Maré crescente** atravessa a arena.

## Golpes e combos

Com o lutador olhando para a direita, complete o movimento e aperte J ou K. Inverta as setas horizontais ao trocar de lado. Em **Golpes e combos**, alterne entre **90°** e **180°** e use a opção de espelhar as setas. A escolha no guia só muda a exibição. Todos os comandos estão ativos durante a luta.

| Direcional | Ícaro + J | Ícaro + K | Bento + J | Bento + K |
|---|---|---|---|---|
| ↓ ↘ → | Jab de encontro | Direto voador | Saque rápido | Aríete |
| ↓ ↙ ← | Esquiva de ombro | Passo de volta | Tiro de recuo | Rebate |
| → ↗ ↑ | Gancho curto | Gancho alado | Alavanca | Coronha alada |
| → ↘ ↓ | Golpe no fígado | Pêndulo | Tiro rasteiro | Varredura |
| **← ↙ ↓ ↘ →** | **Relâmpago triplo** | **Gazela** | **Bala de prata** | **Demolição** |
| **→ ↘ ↓ ↙ ←** | **Sombra** | **Punho giratório** | **Fogo cruzado** | **Cavalo de pau** |

Relâmpago triplo alterna alturas, Gazela salta sobre golpes baixos e Sombra recua antes de responder. Bala de prata é o disparo mais veloz de Bento. Fogo cruzado consome dois cartuchos e lança o adversário de perto. Cavalo de pau o puxa para encaixar uma coronhada.

| Direcional | Rael + J | Rael + K | Maíra + J | Maíra + K |
|---|---|---|---|---|
| ↓ ↘ → | Centelha | Passo de brasa | Flecha de água | Surfe de combate |
| ↓ ↙ ← | Erupção | Isca de fogo | Redemoinho | Ressaca |
| → ↗ ↑ | Punho solar | Asa de fênix | Nascente | Lua de espuma |
| → ↘ ↓ | Fenda ardente | Rasteira de cinzas | Gêiser | Correnteza |

Rael e Maíra aceitam as meias-luas completas como atalhos dos respectivos arcos curtos.

### Sequências para experimentar no treino

Pressione o comando seguinte no impacto do anterior. Comece perto do alvo.

- **Ícaro** · J, J, K, L. Oito acertos e 44 de dano em um alvo neutro.
- **Bento** · → ↘ ↓ ↙ ← + K, L. Cavalo de pau aproxima o rival para Última chamada.
- **Qualquer lutador** · J, J, → ↗ ↑ + J, → ↗ ↑ + K. Lance o adversário e complete no ar.
- **Qualquer lutador** · ↓ ↘ → + K, ↓ ↙ ← + K. Avance e volte com um segundo golpe.

## Desenvolvimento

A simulação roda a 60 Hz em JavaScript. O jogo usa Canvas 2D e Web Audio. As regras estão em **src/duel.js**, os golpes em **src/roster.js** e o reconhecimento dos comandos em **src/motion.js**. O arquivo **src/bento.js** organiza as 64 poses do xerife e alinha o clarão à boca do cano. **src/icaro.js** organiza as 80 poses do boxeador e os efeitos nas luvas.

Com Node.js 20 ou superior, rode os testes e gere a versão portátil.

```sh
node --test tests/*.test.cjs
node tools/portable.cjs
```

O arquivo **Ruptura.html** inclui código, ilustrações, sons sintetizados e fontes para jogar offline. A fonte Barlow Condensed é distribuída sob a [SIL Open Font License 1.1](art/fonts/OFL.txt).
