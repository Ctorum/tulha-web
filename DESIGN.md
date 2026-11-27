---
name: Tulha
description: A despensa da casa, compartilhada pela família.
colors:
  enamel-blue: "oklch(0.42 0.14 264)"
  enamel-rim: "oklch(0.33 0.11 264)"
  enamel-night: "oklch(0.27 0.08 264)"
  enamel-bright: "oklch(0.5 0.15 264)"
  enamel-haze: "oklch(0.88 0.04 264)"
  enamel-mist: "oklch(0.94 0.02 264)"
  label-paper: "oklch(0.985 0.008 92)"
  kitchen-cream: "oklch(0.965 0.012 92)"
  folded-paper: "oklch(0.93 0.018 90)"
  pencil-line: "oklch(0.86 0.022 88)"
  recipe-ink: "oklch(0.24 0.04 264)"
  faded-ink: "oklch(0.38 0.035 264)"
  pencil-gray: "oklch(0.5 0.025 264)"
  mustard: "oklch(0.82 0.14 82)"
  mustard-deep: "oklch(0.6 0.13 70)"
  mustard-wash: "oklch(0.95 0.05 88)"
  brick: "oklch(0.5 0.16 32)"
  brick-wash: "oklch(0.95 0.03 32)"
  illustration-red: "oklch(0.63 0.16 32)"
  illustration-leaf: "oklch(0.72 0.1 140)"
  illustration-bread: "oklch(0.78 0.1 72)"
typography:
  display:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Young Serif, Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.2
  title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.08em"
  caption:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "10px"
  md: "16px"
  lg: "28px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.enamel-blue}"
    textColor: "{colors.label-paper}"
    typography: "{typography.title}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.enamel-bright}"
  button-secondary:
    backgroundColor: "{colors.enamel-mist}"
    textColor: "{colors.enamel-rim}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.enamel-haze}"
  button-quiet:
    textColor: "{colors.faded-ink}"
    padding: "0 12px"
    height: "44px"
  chip:
    backgroundColor: "{colors.label-paper}"
    textColor: "{colors.faded-ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.enamel-blue}"
    textColor: "{colors.label-paper}"
  stepper:
    backgroundColor: "{colors.folded-paper}"
    textColor: "{colors.enamel-blue}"
    rounded: "{rounded.pill}"
    height: "44px"
  input:
    backgroundColor: "{colors.label-paper}"
    textColor: "{colors.recipe-ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "48px"
  page-header:
    backgroundColor: "{colors.label-paper}"
    textColor: "{colors.enamel-blue}"
    typography: "{typography.display}"
    padding: "32px 20px 16px"
  stats-strip:
    backgroundColor: "{colors.kitchen-cream}"
    textColor: "{colors.recipe-ink}"
    typography: "{typography.headline}"
    padding: "8px 12px"
  thumb:
    backgroundColor: "{colors.kitchen-cream}"
    rounded: "12px"
    size: "48px"
  tag:
    backgroundColor: "{colors.enamel-mist}"
    textColor: "{colors.enamel-rim}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "0 8px"
  nav-bar:
    backgroundColor: "{colors.enamel-rim}"
    textColor: "{colors.enamel-haze}"
    height: "72px"
  nav-add:
    backgroundColor: "{colors.mustard}"
    textColor: "{colors.enamel-night}"
    rounded: "{rounded.pill}"
  nav-sidebar:
    backgroundColor: "{colors.kitchen-cream}"
    textColor: "{colors.faded-ink}"
    width: "256px"
  nav-sidebar-active:
    backgroundColor: "{colors.enamel-mist}"
    textColor: "{colors.enamel-rim}"
    rounded: "{rounded.sm}"
    height: "44px"
  toast:
    backgroundColor: "{colors.recipe-ink}"
    textColor: "{colors.label-paper}"
    rounded: "{rounded.md}"
    padding: "8px 8px 8px 16px"
---

# Design System: Tulha

## 1. Overview: O Caderno da Cozinha

**Creative North Star: "O Caderno da Cozinha"**

O Tulha é o caderno que fica pendurado ao lado da geladeira: papel creme, títulos escritos com capricho, cada pote com sua etiqueta, e a capa num azul de esmalte de panela de ágata, com as pintinhas brancas e a borda escura. A página é calma e legível de pé, com uma mão; a capa é o que dá identidade e calor. O app é *"caseiro, calmo, afetuoso"* (PRODUCT.md), adulto o bastante para um casal usar todo dia, com um toque lúdico que vem de ilustração e forma, nunca de enfeite.

A cor é firme na marca e contida no miolo: o azul-esmalte escreve os títulos, segura a ação principal, marca o estado ativo e veste a barra do celular; o resto é papel claro. A estrutura é de painel arrumado: barra lateral clara no desktop, faixa de resumo com quatro números que levam a uma ação e linhas de item com a miniatura desenhada da seção do mercado e colunas de Validade e Estoque. Itens são linhas separadas por traço fino, não cartões. A densidade é confortável: cada linha tem pelo menos 64px de altura (76px no desktop) e todo controle tem alvo de 44px ou mais. O movimento é responsivo e curto (120ms a 320ms, ease-out exponencial), só para mudança de estado; nada coreografado.

O sistema rejeita, nominalmente: a **planilha ou ERP de almoxarifado** (tabela cinza densa, códigos, colunas de "qtd"), **emojis como identidade visual**, o **dashboard SaaS com métricas em destaque** e o **app de mercado ou delivery** com banners e urgência.

**Key Characteristics:**
- Página em Papel de Etiqueta; superfícies de apoio (barra lateral, faixa de resumo, miniaturas) em Creme de Cozinha.
- Títulos em serifa caseira (Young Serif); todo o resto em Atkinson Hyperlegible Next.
- Linhas com miniatura da seção do mercado e, a partir de 760px, colunas de Validade e Estoque com divisórias finas.
- Faixa de resumo com quatro números clicáveis, sem gradiente nem número gigante.
- Mostarda só para "vence logo" e para o Adicionar do celular; tijolo só para "já venceu".
- Celular primeiro: navegação inferior azul com Adicionar em destaque; no desktop, barra lateral clara a partir de 960px.
- Ilustrações próprias de utensílios esmaltados nos estados vazios e nas miniaturas.

## 2. Colors: A Paleta de Esmalte e Papel

Um azul de esmalte saturado vestindo um caderno de papel creme, com mostarda e tijolo reservados para o tempo (validade).

### Primary
- **Azul-Esmalte** (enamel-blue): a capa. Título da página, botão primário, Adicionar da barra lateral, chip selecionado, segmento ativo, títulos de prateleira e seus sublinhados, checkbox marcado, marca.
- **Borda de Esmalte** (enamel-rim): a borda escura da caneca. Barra de navegação do celular, faixa inferior do botão primário e do ícone da marca (2px a 3px), texto do item ativo da barra lateral e da etiqueta "na lista".
- **Esmalte Noturno** (enamel-night): traço das ilustrações e texto sobre mostarda.
- **Esmalte Vivo** (enamel-bright): hover do primário, item ativo da barra do celular, anel de foco.
- **Névoa de Esmalte** (enamel-haze) e **Bruma de Esmalte** (enamel-mist): botões secundários, hover do stepper, item ativo da barra lateral, etiqueta "na lista", selo da Lista, anel de foco da busca.

### Secondary
- **Mostarda** (mustard): selo de Vence logo na navegação, Adicionar da barra do celular, botão "Desfazer" no aviso.
- **Mostarda Escura** (mustard-deep): texto e ícone de "vence em até 3 dias" e o número "Vencem em 7 dias" da faixa de resumo, sobre papel (contraste AA).
- **Lavado de Mostarda** (mustard-wash): fundo do aviso de armazenamento indisponível.

### Tertiary
- **Tijolo** (brick): "já venceu", erros de formulário, Excluir. Nunca decorativo.
- **Lavado de Tijolo** (brick-wash): fundo reservado para estados de erro.
- **Vermelho de Maçã, Folha e Casca de Pão** (illustration-red, illustration-leaf, illustration-bread): só dentro das miniaturas desenhadas. Nunca em texto, fundo ou controle.

### Neutral
- **Papel de Etiqueta** (label-paper): fundo da página e superfícies que se tocam (busca, inputs, chips, gaveta); texto sobre o azul.
- **Creme de Cozinha** (kitchen-cream): superfícies de apoio: barra lateral do desktop, faixa de resumo, fundo das miniaturas.
- **Papel Dobrado** (folded-paper): stepper, trilho do controle segmentado, área "No carrinho", skeleton, traço fino entre linhas e divisórias das colunas.
- **Traço de Lápis** (pencil-line): bordas de input, chip e busca; divisórias da faixa de resumo; alça da gaveta.
- **Tinta de Receita** (recipe-ink): texto principal e fundo do aviso.
- **Tinta Desbotada** (faded-ink): texto secundário e metadados.
- **Cinza de Lápis** (pencil-gray): placeholders, contadores, itens que acabaram.

### Named Rules
**The Capa e Miolo Rule.** O azul é a capa: títulos, ação principal, estado ativo, marca e a barra do celular. O papel é o miolo. Linhas de item, faixa de resumo e cabeçalho nunca recebem fundo azul.

**The Relógio Rule.** Mostarda e tijolo falam de tempo e de perigo. Mostarda = vence logo; tijolo = já venceu ou destrutivo. Usá-los como decoração é proibido.

**The Tinta Tingida Rule.** Nenhum neutro é cinza puro e nada é `#000` ou `#fff`. Toda tinta puxa para o azul (hue 264); todo papel puxa para o creme (hue 88 a 92).

## 3. Typography

**Display Font:** Young Serif (com Georgia, serif)
**Body Font:** Atkinson Hyperlegible Next (com system-ui, sans-serif)

**Character:** A serifa é a letra caprichada do título de receita, calorosa e um pouco antiquada; a Atkinson é legível de longe, de pé, com pressa, e foi desenhada para baixa visão. Uma escreve o nome da prateleira; a outra conta quanto tem.

### Hierarchy
- **Display** (400, 2.25rem, 1.05): título da página no topo, em Azul-Esmalte ("Despensa", "Vence logo"). Um por tela.
- **Headline** (400, 1.375rem, 1.2): nome da prateleira (Armário, Geladeira, Freezer), título de estado vazio. O título da gaveta usa 1.75rem. Os números da faixa de resumo usam o mesmo tamanho, mas em Atkinson 700 tabular.
- **Title** (600, 1.0625rem, 1.5): nome do item, rótulos de botão.
- **Body** (400, 1.0625rem, 1.5): texto corrido. Parágrafos de estado vazio limitados a 34ch.
- **Body small** (400, 0.9375rem): metadados e seção do item, resumo sob o título, rótulos da faixa de resumo.
- **Label** (700, 0.9375rem, 0.08em, CAIXA ALTA): cabeçalhos temporais e de seção do mercado ("HOJE", "MERCEARIA").
- **Caption** (600, 0.8125rem): rótulos da navegação inferior, contadores, dicas de campo, rótulos de coluna ("Validade", "Estoque"), unidades.

### Named Rules
**The Serifa Só no Título Rule.** Young Serif aparece só em títulos de página, prateleira, estado vazio, gaveta e na marca. Nunca em botão, rótulo, número ou campo.

**The Número Alinhado Rule.** Quantidades e contadores usam `font-variant-numeric: tabular-nums`, para os steppers não pularem de largura.

## 4. Elevation

O Tulha é plano. A profundidade vem da **borda de esmalte**: uma faixa sólida mais escura na base dos elementos que "seguram" (botão primário, Adicionar da barra lateral, ícone da marca), como a borda escura de uma caneca esmaltada. As camadas de papel se separam por tom (papel de etiqueta da página, creme de cozinha das superfícies de apoio, papel dobrado) e por traço fino, não por sombra. Sombra existe só para o que flutua acima da página.

### Shadow Vocabulary
- **Borda de esmalte** (`box-shadow: inset 0 -3px 0 enamel-rim` no botão primário e no Adicionar da barra lateral; `-2px` no ícone da marca): base sólida dos elementos-âncora.
- **Gaveta** (`box-shadow: 0 -8px 40px oklch(0.24 0.04 264 / 0.18)`): a gaveta de adicionar ou editar, que sobe do rodapé.
- **Aviso** (`box-shadow: 0 8px 24px oklch(0.24 0.04 264 / 0.25)`): o aviso com Desfazer.

### Named Rules
**The Borda Não Sombra Rule.** Elemento parado na página ganha borda sólida, nunca sombra difusa. Se dá para ver uma sombra borrada sob uma linha ou um chip, está errado.

## 5. Components

### Buttons
Robustos e amigáveis: pílulas grandes que afundam levemente ao toque (`scale(0.97)`, 120ms).
- **Shape:** pílula completa (999px), altura de 48px; 44px na variante pequena; 56px no botão de bloco ("Guardar na despensa").
- **Primary:** Azul-Esmalte com texto Papel de Etiqueta, peso 700, padding horizontal de 24px, borda de esmalte de 3px embaixo.
- **Hover / Focus:** hover (só em dispositivos com hover) troca para Esmalte Vivo; foco visível com contorno de 3px em Esmalte Vivo e afastamento de 2px.
- **Secondary:** Bruma de Esmalte com texto Borda de Esmalte ("Usei 1", "Usei tudo").
- **Quiet:** sem fundo, texto Tinta Desbotada ("Voltar", "Joguei fora"). A variante de perigo usa Tijolo ("Excluir").

### Chips
- **Style:** pílula de 44px, fundo Papel de Etiqueta, borda de 1.5px em Traço de Lápis, texto Tinta Desbotada 600 com contador em caption.
- **State:** selecionado vira Azul-Esmalte cheio com texto papel. São filtros de escolha única (`role="radio"`) e rolam na horizontal sem barra.

### Cards / Containers
- **Corner Style:** cartões não existem como padrão. O único contêiner é a área "No carrinho" (16px de raio, Papel Dobrado, 24px e 16px de padding).
- **Background:** linhas de item ficam direto no Papel de Etiqueta.
- **Shadow Strategy:** nenhuma (ver Elevation).
- **Border:** traço sólido de 1px em Papel Dobrado entre linhas; sublinhado sólido de 1.5px em Azul-Esmalte sob o título da prateleira e dos cabeçalhos temporais.

### Inputs / Fields
- **Style:** 48px de altura, raio de 10px, borda de 1.5px em Traço de Lápis, fundo Papel de Etiqueta. Rótulo sempre visível acima, em 700 / 0.9375rem.
- **Focus:** contorno de 3px em Esmalte Vivo e a borda passa para Azul-Esmalte.
- **Error / Disabled:** erro com borda Tijolo e mensagem abaixo em Tijolo 600, ligada por `aria-describedby`; desabilitado em Papel Dobrado.
- **Busca no cabeçalho:** 48px, raio de 10px, Papel de Etiqueta com borda de 1.5px em Traço de Lápis; no foco a borda vira Azul-Esmalte com anel de 3px em Névoa de Esmalte. No desktop fica à direita do título, com até 400px.
- **Controle segmentado:** trilho Papel Dobrado com 4px de respiro; a opção ativa é uma pílula Azul-Esmalte de 44px.

### Navigation
- **Mobile:** barra fixa inferior de 72px em Borda de Esmalte com 4 colunas (Despensa, Vence logo, Adicionar, Lista). Ícone de traço 1.75 em 22px dentro de uma pílula de 56×32 que vira Esmalte Vivo quando ativa; rótulo em caption. Selo de Vence logo em Mostarda; selo da Lista em Papel de Etiqueta.
- **Adicionar:** círculo Mostarda que sobe 22px acima da barra, com anel de 5px na cor da barra.
- **Desktop (960px ou mais):** barra lateral fixa de 256px em Creme de Cozinha, com traço fino à direita. Marca: ícone do pote (36px, raio de 10px, borda de esmalte) e "Tulha" em Young Serif Azul-Esmalte. Adicionar é um botão Azul-Esmalte de largura total no topo, raio de 10px. Links de 44px em Tinta Desbotada; o ativo ganha Bruma de Esmalte com texto Borda de Esmalte 700, e o hover, Papel Dobrado. Selos à direita: Mostarda para Vence logo, Bruma de Esmalte para Lista.

### Stepper (signature)
O controle mais tocado do app. Pílula Papel Dobrado com dois botões circulares de 44px (− e +) em Azul-Esmalte e o valor no meio em 700 tabular, com a unidade em caption ("2 pct"). O − de uma linha da despensa é "usar 1": ao chegar a zero, o item entra na lista e aparece o aviso com Desfazer. Desabilitado em zero, com o ícone em Traço de Lápis.

### Cabeçalho da página
Sem fundo próprio: fica no papel da página. Data em body small Cinza de Lápis, título em Display Azul-Esmalte e a busca, abaixo no celular e à direita no desktop (a partir de 960px). Em Vence logo e Lista, o resumo de uma linha vai sob o título.

### Faixa de resumo (signature)
Só na Despensa. Faixa de largura total em Creme de Cozinha, com traço fino em cima e embaixo. Quatro números em colunas separadas por divisória de 1px em Traço de Lápis: Em casa, Vencem em 7 dias, Acabando ou acabou, Na lista. Rótulo em body small Tinta Desbotada; valor em 1.375rem 700 tabular, com a unidade em caption. Os três últimos são links para a tela que resolve; "Vencem em 7 dias" fica em Mostarda Escura, com relógio, quando há itens. No celular a faixa rola na horizontal, com colunas de no mínimo 148px.

### Linha da despensa (signature)
Miniatura de 48px (raio de 12px, Creme de Cozinha, traço fino) com o desenho da seção do mercado e o nome em title. No celular, validade e estoque viram uma linha de metadados sob o nome e só aparecem quando dizem algo (tem data, está acabando ou acabou). A partir de 760px a linha vira uma grade de cinco colunas: miniatura, nome com a seção, Validade, Estoque e stepper. Cada coluna de dado tem rótulo em caption Cinza de Lápis e divisória de 1px à esquerda. "na lista" é uma etiqueta Bruma de Esmalte. Item que acabou fica com o nome riscado e a miniatura a 50%.

### Miniaturas de seção
Nove desenhos de 40×40 (maçã, pão, caixa de leite, ovos, pote, garrafa, gelo, borrifador, sabonete), com traço de 1.75 em Esmalte Noturno e preenchimento da paleta e das cores de ilustração. Na Lista aparecem em 32px no título de cada seção, não em cada linha.

### Item Sheet (gaveta)
`<dialog>` nativo. No celular sobe do rodapé (320ms ease-out-expo) com alça e cantos superiores de 28px; a partir de 640px vira painel centralizado de 540px. Título em serifa na cor Azul-Esmalte; opções avançadas escondidas num `<details>`.

### Toast
Tinta de Receita com texto papel, raio de 16px, acima da barra de navegação. "Desfazer" em Mostarda 700. Some em 5s. É a alternativa a diálogos de confirmação.

## 6. Do's and Don'ts

### Do:
- **Do** manter o azul-esmalte firme onde ele significa algo: títulos, ação principal, estado ativo, marca e a barra do celular.
- **Do** separar itens com traço de 1px em Papel Dobrado e as colunas de dado com divisória de 1px.
- **Do** começar cada linha de item com a miniatura desenhada da seção, nunca com emoji ou foto.
- **Do** dar a todo controle tocável no mínimo 44×44px; linhas de item com no mínimo 64px de altura.
- **Do** sinalizar validade com ícone e texto juntos ("vence amanhã", "venceu ontem"), nunca só com cor.
- **Do** usar Desfazer no aviso em vez de diálogo de confirmação para baixa, exclusão e "joguei fora".
- **Do** usar ilustrações de utensílios esmaltados (pote, panela, cesta) nos estados vazios, sempre com uma ação clara.
- **Do** escrever como alguém da casa: "O iogurte vence quinta", "Acabou o café. Está na lista."
- **Do** respeitar `prefers-reduced-motion` e manter as transições entre 120ms e 320ms com ease-out exponencial.

### Don't:
- **Don't** parecer **planilha ou ERP de almoxarifado**: nada de "tabela cinza densa, códigos, colunas de 'qtd', cara de sistema de estoque". A linha da despensa tem só duas colunas de dado (Validade e Estoque), escritas em português da casa.
- **Don't** usar **emojis como identidade visual**. "O lado fofo vem de ilustração e forma, nunca de emoji espalhado na interface."
- **Don't** montar **dashboard SaaS com métricas em destaque**: número gigante com rótulo pequeno e gradiente é proibido. A faixa de resumo usa números de 1.375rem, e cada um leva a uma ação.
- **Don't** imitar **app de mercado ou delivery**: verde-limão, banners de oferta, contagem regressiva, urgência vermelha.
- **Don't** colocar itens em cartões, nem em grade de cartões iguais. Cartão dentro de cartão é proibido.
- **Don't** usar borda lateral colorida (`border-left` ou `border-right` maior que 1px) como acento em linha, aviso ou alerta.
- **Don't** usar sombra difusa em elementos parados; a profundidade é borda de esmalte.
- **Don't** usar Young Serif em botões, rótulos, números ou campos.
- **Don't** usar mostarda ou tijolo como decoração; os dois falam só de tempo e de perigo.
- **Don't** usar texto em gradiente, glassmorphism ou `#000` e `#fff`.
