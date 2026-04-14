# Layout de referencia — FastFeet (Figma)

Protótipo HTML/CSS/JS para **apresentação ao cliente**, inspirado no arquivo da comunidade no Figma (paleta roxo `#4C33CC`, amarelo `#FFC042`, tipografia e fluxo mobile).

## Arquivos

- `reference-layout/index.html` — estrutura das telas
- `reference-layout/styles.css` — estilos e componentes
- `reference-layout/app.js` — navegação e dados mock

## Como abrir

1. Com a API rodando: `http://localhost:3333/` (arquivos servidos pelo Fastify)
2. Ou abra `reference-layout/index.html` direto no navegador

## Telas

| Tela | Conteúdo |
|------|----------|
| Splash | Logo, toque ou tempo para seguir |
| Login | CPF, senha, lembrar-me, link esqueci senha |
| Esqueci senha | Texto de segurança + endereço da central |
| Entregas | Hero com mapa ilustrado, abas Pendentes/Feitas, cards, tab bar |
| Detalhes | Destinatário, endereço, situação, timeline, botões de ação |

Barra **Apresentação** abaixo do celular permite saltar entre telas durante a demo.

## Relação com a API

O protótipo usa **dados fictícios no navegador**. A API REST do repositório é o backend real; integração via `fetch` pode ser feita depois se desejado.
