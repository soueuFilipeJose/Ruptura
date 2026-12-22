<p align="center"><img src="art/ruptura.webp" width="460" alt="Ruptura"></p>

# Ruptura

Jogo de luta 2D em português. No Altar do Poente, três lutadores disputam duelos de até 60 segundos por round. Vence quem conquistar dois rounds. Empates não dão ponto.

Abra **index.html** com as pastas **art** e **src** ao lado. O jogo funciona offline. Na seleção, toque em **J1**, **J2** ou **CPU** e escolha um rosto no centro. As ilustrações laterais mostram a dupla escolhida. As setas laterais escolhem o personagem. As verticais mudam o jogador em edição. O botão ⇄ troca os lados.

## Arcade

**Treino** é a única opção do Arcade. Selecione seu lutador e o alvo e pressione **Treinar**. Na dificuldade **CPU parada**, o alvo recebe golpes e pode ser lançado ao ar, mas nunca anda, ataca ou se defende por conta própria.

O tempo é livre, a energia fica cheia e a luta continua mesmo com a barra de vida zerada. Após 1,5 s sem acertos, o alvo no chão recupera a vida. O placar abaixo dos lutadores mostra os acertos e o dano da última sequência.

Pressione **R** ou toque no botão de reinício para limpar a arena e voltar às posições iniciais. Para mudar a dupla, pause e escolha **Trocar lutadores**. Os modos **Contra a CPU** e **Dois jogadores** ficam no menu principal.

## Lutadores

- **Blue** invoca chuva, controla água e descarrega raios. Gota Cortante, Nuvem de Chuva, Fonte Pluvial e Rasteira de Maré molham o adversário por 4 s. A próxima descarga soma 5 de dano e remove o efeito. O especial **Juízo da Tempestade** marca o chão antes de atingir a área. Saia do círculo para escapar.
- **Rael** ganha terreno com fogo. **Punho de Brasa** percorre parte da arena em velocidade. Use Erupção para pressionar quem espera à distância.
- **Maíra** luta a distância com **Maré Crescente**. Redemoinho puxa o rival para perto, permitindo emendar um golpe curto.

O retrato de seleção da Blue está disponível em [PNG com fundo transparente](art/selecao/Blue.png) e no [WebP usado pelo jogo](art/blue.webp).

## Controles

| Ação | J1 | J2 |
|---|---|---|
| Mover | A / D | ← / → |
| Pular | W | ↑ |
| Defender | S | ↓ |
| Soco | J | 1 |
| Chute | K | 2 |
| Especial | L | 3 |

Os números funcionam na fileira superior e no teclado numérico. Use **Esc** ou **P** para pausar. A lista de golpes fica na seleção, na pausa e em **Como jogar**. No celular, deslize o direcional de oito posições e ataque com o outro polegar. O modo local para dois jogadores usa um teclado compartilhado.

Toque duas vezes na mesma direção para arrancar. Defenda no instante do contato para aparar. Uma defesa comum corta todo o dano dos golpes normais e das técnicas, mas deixa passar 4 de dano dos especiais. Cada especial consome 50 de energia. Ela volta com o tempo e ao trocar golpes.

## Meias-luas

Complete o arco e toque em soco ou chute. As técnicas de meia-lua não gastam energia. A tabela mostra o personagem olhando para a direita. Inverta esquerda e direita após cruzar o rival. No jogo, use os botões de direção e de tamanho do arco para consultar as duas formas.

| Final | Arco curto | Arco completo | Soco | Chute |
|---|---|---|---|---|
| Frente | ↓ ↘ → | ← ↙ ↓ ↘ → | Projétil | Avanço |
| Trás | ↓ ↙ ← | → ↘ ↓ ↙ ← | Marca o alvo no chão | Recua e contra-ataca |
| Cima | → ↗ ↑ | ↓ ↘ → ↗ ↑ | Gancho | Chute antiaéreo |
| Baixo | → ↘ ↓ | ↑ ↗ → ↘ ↓ | Coluna elemental | Rasteira |

Para fazer **↓ ↘ → + soco** no J1, segure S, pressione D com S ainda apertado, solte S e pressione J. O jogo mostra a sequência de direções no topo da tela e o nome do golpe reconhecido.

| Comando | Rael | Maíra | Blue |
|---|---|---|---|
| Frente + soco | Centelha | Flecha de Água | Gota Cortante |
| Frente + chute | Passo de Brasa | Surfe de Combate | Passo de Raio |
| Trás + soco | Erupção | Redemoinho | Nuvem de Chuva |
| Trás + chute | Isca de Fogo | Ressaca | Arco Voltaico |
| Cima + soco | Punho Solar | Nascente | Trovão Ascendente |
| Cima + chute | Asa de Fênix | Lua de Espuma | Chute de Tormenta |
| Baixo + soco | Fenda Ardente | Gêiser | Fonte Pluvial |
| Baixo + chute | Rasteira de Cinzas | Correnteza | Rasteira de Maré |

## Combos para treinar

Comece perto do rival. Pressione o próximo comando assim que o golpe anterior acertar. Um ataque no vazio precisa terminar antes do próximo.

- **Quatro acertos** — J, J, → ↗ ↑ + J, → ↗ ↑ + K. O gancho lança o oponente e o chute o alcança no ar.
- **Rasteira e coluna** — → ↘ ↓ + K, → ↘ ↓ + J.
- **Avanço e retorno** — ↓ ↘ → + K, ↓ ↙ ← + K.
- **Preparação da Blue** — ↓ ↙ ← + J para chamar a chuva. Enquanto o indicador de alvo molhado estiver ativo, use ↓ ↘ → + K ou L. O adversário ainda pode se defender.

## Desenvolvimento

A simulação de combate em JavaScript roda a 60 Hz. O jogo usa Canvas 2D e Web Audio. As regras ficam em **src/duel.js**, os perfis e as técnicas em **src/roster.js** e o reconhecimento de meias-luas em **src/motion.js**.

**src/menu.js** desenha a seleção e o Arcade. Rael e Maíra usam 36 desenhos cada. **src/blue.js** organiza as 96 poses de Blue em sete folhas e define quando exibir cada desenho. A respiração usa quatro poses, o avanço e o recuo usam oito cada e o salto usa nove. As transições dos golpes respeitam os tempos de acerto e de cancelamento do combate.

A escala da invocação usa a distância dos pés ao topo do cabelo. **src/render.js** desenha as faíscas sobre as manoplas e a nuvem sobre o alvo, separadamente do corpo da lutadora.

Com Node.js 20 ou superior, rode os testes e gere uma cópia portátil na raiz do projeto.

```sh
node --test tests/*.test.cjs
node tools/portable.cjs
```

O arquivo **Ruptura.html** incorpora o código, as ilustrações e as fontes. Pode ser copiado sozinho. A fonte Barlow Condensed é distribuída sob a [SIL Open Font License 1.1](art/fonts/OFL.txt).
