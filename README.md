<p align="center"><img src="art/ruptura.webp" width="460" alt="Ruptura"></p>

# Ruptura

Jogo de luta 2D em português. No Altar do Poente, quatro lutadores disputam duelos de até 60 segundos por round. Vence quem conquistar dois rounds. Empates não dão ponto.

Abra **index.html** com as pastas **art** e **src** ao lado. O jogo funciona offline. Na seleção, toque em **J1**, **J2** ou **CPU** e escolha um rosto no centro. As ilustrações laterais mostram a dupla escolhida. As setas laterais escolhem o personagem. As verticais mudam o jogador em edição. O botão ⇄ troca os lados.

## Arcade

**Treino** é a única opção do Arcade. Selecione seu lutador e o alvo e pressione **Treinar**. Na dificuldade **CPU parada**, o alvo recebe golpes e pode ser lançado ao ar, mas nunca anda, ataca ou se defende por conta própria.

O tempo é livre, a energia fica cheia e a luta continua mesmo com a barra de vida zerada. Após 1,5 s sem acertos, o alvo no chão recupera a vida. O placar abaixo dos lutadores mostra os acertos e o dano da última sequência.

Pressione **R** ou toque no botão de reinício para limpar a arena e voltar às posições iniciais. Para mudar a dupla, pause e escolha **Trocar lutadores**. Os modos **Contra a CPU** e **Dois jogadores** ficam no menu principal.

## Lutadores

- **Ícaro** é um boxeador rápido. Entre com o Direto Voador, ataque o corpo com o Pêndulo ou use a Esquiva de Ombro para responder a um ataque alto. Seu especial **Vendaval** combina cinco socos e termina em um gancho.
- **Blue** invoca chuva, controla água e descarrega raios. Gota Cortante, Nuvem de Chuva, Fonte Pluvial e Rasteira de Maré molham o adversário por 4 s. A próxima descarga soma 5 de dano e remove o efeito. O especial **Juízo da Tempestade** marca o chão antes de atingir a área. Saia do círculo para escapar.
- **Rael** ganha terreno com fogo. **Punho de Brasa** percorre parte da arena em velocidade. Use Erupção para pressionar quem espera à distância.
- **Maíra** luta a distância com **Maré Crescente**. Redemoinho puxa o rival para perto, permitindo emendar um golpe curto.

Retratos de seleção com fundo transparente — [Ícaro](art/icaro.webp), [Blue em PNG](art/selecao/Blue.png) e [Blue em WebP](art/blue.webp).

### Como jogar com Ícaro

Ícaro anda mais rápido nos dois sentidos e precisa de menos tempo entre arrancadas. Todos os seus golpes são de curta ou média distância. O botão de chute vira **Crochê**, inclusive na tela de toque.

- **Esquiva de Ombro** — faça ↓ ↙ ← + J logo antes de receber um ataque alto ou projétil. Se desviar, o direto de resposta passa de 10 para 15 de dano. Rasteiras, chuva e ataques de área ainda o atingem.
- **Vendaval** — pressione L com pelo menos 50 de energia. Se os cinco socos acertarem, causam 22 de dano. Quem mantém a guarda sofre 4 no último golpe. Um aparo no primeiro contato interrompe a série.

## Controles

| Ação | J1 | J2 |
|---|---|---|
| Mover | A / D | ← / → |
| Pular | W | ↑ |
| Defender | S | ↓ |
| Soco | J | 1 |
| Chute ou crochê de Ícaro | K | 2 |
| Especial | L | 3 |

Os números funcionam na fileira superior e no teclado numérico. Use **Esc** ou **P** para pausar. A lista de golpes fica na seleção, na pausa e em **Como jogar**. No celular, deslize o direcional de oito posições e ataque com o outro polegar. O modo local para dois jogadores usa um teclado compartilhado.

Toque duas vezes na mesma direção para arrancar. Defenda no instante do contato para aparar. Uma defesa comum corta todo o dano dos golpes normais e das técnicas, mas deixa passar 4 de dano dos especiais. Cada especial consome 50 de energia. Ela volta com o tempo e ao trocar golpes.

## Meias-luas

Complete o arco e toque em soco ou chute (crochê para Ícaro). As técnicas de meia-lua não gastam energia. A tabela mostra o personagem olhando para a direita. Inverta esquerda e direita após cruzar o rival. No jogo, use os botões de direção e de tamanho do arco para consultar as duas formas.

| Final | Arco curto | Arco completo | Soco elemental | Chute elemental |
|---|---|---|---|---|
| Frente | ↓ ↘ → | ← ↙ ↓ ↘ → | Projétil | Avanço |
| Trás | ↓ ↙ ← | → ↘ ↓ ↙ ← | Marca o alvo no chão | Recua e contra-ataca |
| Cima | → ↗ ↑ | ↓ ↘ → ↗ ↑ | Gancho | Chute antiaéreo |
| Baixo | → ↘ ↓ | ↑ ↗ → ↘ ↓ | Coluna elemental | Rasteira |

Para fazer **↓ ↘ → + soco** no J1, segure S, pressione D com S ainda apertado, solte S e pressione J. O jogo mostra a sequência de direções no topo da tela e o nome do golpe reconhecido.

| Comando J1 | Rael | Maíra | Blue | Ícaro |
|---|---|---|---|---|
| Frente + J | Centelha | Flecha de Água | Gota Cortante | Jab de Encontro |
| Frente + K | Passo de Brasa | Surfe de Combate | Passo de Raio | Direto Voador |
| Trás + J | Erupção | Redemoinho | Nuvem de Chuva | Esquiva de Ombro |
| Trás + K | Isca de Fogo | Ressaca | Arco Voltaico | Passo de Volta |
| Cima + J | Punho Solar | Nascente | Trovão Ascendente | Gancho Curto |
| Cima + K | Asa de Fênix | Lua de Espuma | Chute de Tormenta | Gancho Alado |
| Baixo + J | Fenda Ardente | Gêiser | Fonte Pluvial | Golpe no Fígado |
| Baixo + K | Rasteira de Cinzas | Correnteza | Rasteira de Maré | Pêndulo |

## Combos para treinar

Comece perto do rival. Pressione o próximo comando assim que o golpe anterior acertar. Um ataque no vazio precisa terminar antes do próximo.

- **Oito acertos de Ícaro** — J, J, K, L. Encaixe jab, direto, crochê e Vendaval para causar 44 de dano. No J2, use 1, 1, 2, 3.
- **Quatro acertos** — J, J, → ↗ ↑ + J, → ↗ ↑ + K. O gancho lança o oponente e o último golpe o alcança no ar.
- **Rasteira e coluna** — → ↘ ↓ + K, → ↘ ↓ + J.
- **Avanço e retorno** — ↓ ↘ → + K, ↓ ↙ ← + K.
- **Preparação da Blue** — ↓ ↙ ← + J para chamar a chuva. Enquanto o indicador de alvo molhado estiver ativo, use ↓ ↘ → + K ou L. O adversário ainda pode se defender.

## Desenvolvimento

A simulação de combate em JavaScript roda a 60 Hz. O jogo usa Canvas 2D e Web Audio. As regras ficam em **src/duel.js**, os perfis e as técnicas em **src/roster.js** e o reconhecimento de meias-luas em **src/motion.js**.

**src/menu.js** desenha a seleção e o Arcade. Rael e Maíra usam 36 desenhos cada. **src/blue.js** organiza as 96 poses de Blue em sete folhas e define quando exibir cada desenho. A respiração usa quatro poses, o avanço e o recuo usam oito cada e o salto usa nove. As transições dos golpes respeitam os tempos de acerto e de cancelamento do combate.

A escala da invocação usa a distância dos pés ao topo do cabelo. **src/render.js** desenha as faíscas sobre as manoplas e a nuvem sobre o alvo, separadamente do corpo da lutadora.

**src/icaro.js** organiza as 64 poses do boxeador em quatro folhas. Os recortes indicam a posição e o ângulo da luva para alinhar as fitas de vento a cada soco. Os cinco impactos do Vendaval têm tempos e alturas próprios em **src/roster.js**.

Com Node.js 20 ou superior, rode os testes e gere uma cópia portátil na raiz do projeto.

```sh
node --test tests/*.test.cjs
node tools/portable.cjs
```

O arquivo **Ruptura.html** incorpora o código, as ilustrações e as fontes. Pode ser copiado sozinho. A fonte Barlow Condensed é distribuída sob a [SIL Open Font License 1.1](art/fonts/OFL.txt).
