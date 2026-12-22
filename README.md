<p align="center"><img src="art/ruptura.webp" width="460" alt="Ruptura"></p>

# Ruptura

Duelo 2D de artes marciais com dois lutadores e uma arena, o Altar do Poente. Abra **index.html** no navegador com as pastas **art** e **src** ao lado. O jogo funciona offline.

- **Rael** usa o Punho de Brasa para avançar em chamas. Aproxime-se antes de atacar. Do outro lado da arena, o golpe não alcança o rival.
- **Maíra** lança a Maré Crescente. Mantenha distância para ter tempo de reagir caso o rival salte sobre a onda.

## Como jogar

Escolha o modo contra a CPU (fácil, normal ou difícil) ou dois jogadores no mesmo teclado. Selecione o lutador do J1 e confirme em **Lutar**. No celular, há comandos por toque para o J1 contra a CPU. O segundo jogador usa teclado.

| Ação | J1 | J2 |
|---|---|---|
| Mover | A / D | ← / → |
| Pular | W | ↑ |
| Defender | S | ↓ |
| Soco | J | 1 |
| Chute | K | 2 |
| Especial | L | 3 |

Os números funcionam na fileira superior e no teclado numérico. **Esc** ou **P** pausa e retoma o duelo. Os ícones de som e tela cheia ficam disponíveis nos navegadores compatíveis.

- Vença dois rounds. Cada round dura 60 segundos de combate. Em caso de empate, ninguém marca ponto.
- Para arrancar, toque duas vezes na mesma direção. Para uma voadora, ataque no ar.
- Ao acertar um soco, pressione soco outra vez e finalize com chute. Os golpes que erram têm um tempo de recuperação.
- Segure a defesa para bloquear golpes comuns. Um especial bloqueado ainda tira 4 de vida. Defenda no instante do contato para aparar sem dano e recuperar energia.
- Cada especial consome uma das duas divisões de energia. Ela se recupera com o tempo, ao atacar com sucesso e ao receber ou bloquear ataques.

## Desenvolvimento

O jogo usa JavaScript, Canvas 2D e Web Audio. A simulação roda em passos fixos de 60 Hz. A renderização usa 32 desenhos por personagem. Os módulos ficam em **src**. O arquivo **duel.js** concentra regras e CPU, **render.js** controla as animações e o placar, **game.js** controla os menus e entradas, **sound.js** gera o áudio e **style.css** define a interface.

Com Node.js 20 ou superior, execute na raiz do projeto para testar e gerar um HTML portátil.

```sh
node --test tests/*.test.cjs
node tools/portable.cjs
```

O arquivo **Ruptura.html** gerado incorpora o código, as ilustrações e as fontes. Pode ser copiado sozinho. A fonte Barlow Condensed é distribuída sob a [SIL Open Font License 1.1](art/fonts/OFL.txt).
