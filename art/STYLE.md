# Ícones do Tulha: guia de estilo

Pixel art 32×32, desenhado no Aseprite, exportado e ampliado para 1024×1024 sem suavização.
Todos os ícones precisam parecer da mesma mão. Siga isto à risca.

## Arquivos

- Fonte: `art/items/<slug>.aseprite` (seções: `art/sections/<slug>.aseprite`, app: `art/app/icon.aseprite`)
- PNG 32px: `art/png/items/<slug>.png` (idem `sections/`, `app/`)
- Final 1024: `public/icons/items/<slug>.png` (idem `sections/`), gerado com
  `magick art/png/items/<slug>.png -filter point -resize 1024x1024 public/icons/items/<slug>.png`
- Sempre caminhos absolutos nas ferramentas do Aseprite. Camada única chamada `Layer 1` (a padrão), fundo transparente.

## Paleta (só estas cores; a letra é a sugestão de legenda no draw_rows)

| Letra | Cor | Uso |
|---|---|---|
| K | #12244d | contorno (tinta de esmalte), sempre |
| B | #17306d | sombra do azul |
| E | #244698 | azul-esmalte |
| e | #365db8 | azul vivo, luz no azul |
| h | #cad8f3 | azul névoa, vidro, brilho frio |
| g | #e4ebf9 | vidro claro |
| W | #fcfaf4 | papel, branco, luz pontual |
| w | #ece8db | papel sombra |
| q | #d7d0c1 | sombra no chão, papel escuro |
| Y | #f1ba4b | mostarda, amarelo |
| y | #b17000 | sombra do amarelo |
| T | #dfad6d | pão, grão, madeira clara |
| N | #865634 | marrom (café, carne assada, madeira) |
| n | #56331f | marrom escuro, sombra do marrom |
| C | #f5ecc6 | creme (ovo, queijo claro, farinha) |
| O | #eb883b | laranja |
| R | #d85d47 | vermelho |
| r | #ab331f | vermelho escuro, sombra do vermelho |
| p | #eda9a8 | rosa (carne crua, presunto, luz no vermelho) |
| L | #c6de78 | verde-limão claro, luz no verde |
| G | #83b478 | verde folha |
| D | #417843 | verde escuro, sombra do verde |
| V | #723c7e | roxo (berinjela, uva, açaí, vinho) |
| S | #989fab | metal, cinza azulado |

Nada de preto puro, branco puro ou cores fora da tabela.

## Regras de desenho

1. **Moldura**: objeto ocupa uma caixa de no máximo 26×26, centralizado na horizontal, com 2–3 px de margem. A base do objeto fica na linha y=28.
2. **Sombra no chão**: uma elipse achatada em `q` nas linhas y=29 e y=30, com ~60% da largura do objeto, centralizada. Todo ícone tem.
3. **Contorno**: 1 px em `K` em volta de toda a silhueta, sem buracos. Linhas internas (separação de partes, tampa, rótulo) em `K` ou no tom de sombra do material.
4. **Luz** vem de cima à esquerda: um realce de 1–3 px no tom mais claro do material (ou `W`) no alto à esquerda; sombra de um tom mais escuro na borda direita e na base. Nada de "pillow shading" (luz no centro, anel escuro em volta). Sem dithering, sem anti-aliasing.
5. **Leitura**: 2 a 4 cores por material, 8 a 12 cores no ícone inteiro. A forma precisa ser reconhecível pela silhueta. Detalhe pequeno (folhinha, tampa, bico) é desenhado pixel a pixel com draw_rows.
6. **Embalagem**: produtos industrializados (pacote, caixa, lata, garrafa, pote) mostram a embalagem genérica com um rótulo simples em `W`/`C` e um símbolo do conteúdo (gota, grão, folha). Nada de marca, logotipo ou texto. O azul-esmalte é a cor "da casa": use em tampas, rótulos e utensílios quando não houver cor natural.
7. **Bordas limpas**: diagonais em degraus iguais (1-1-1, 2-2-2), curvas em degraus graduais, sem pixel solto, sem "L" duplo em linha de 1 px.

## Verificação (obrigatória por ícone)

- `view_sprite` depois de cada passada; corrija antes de seguir.
- `lint_sprite`: zero `detached` e zero `lone_pixels` (fora brilho intencional).
- `get_color_stats`: só cores da paleta.
- Exportar o PNG de 32 px, ampliar com o comando acima e conferir com `magick identify` que ficou 1024x1024.
