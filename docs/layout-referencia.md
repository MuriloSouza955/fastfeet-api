# Layout de Referencia da FastFeet

O layout evoluiu para um prototipo navegavel, inspirado no Figma, para demonstrar de forma interativa como o app consumiria os endpoints.

## Arquivos

- `reference-layout/index.html`
- `reference-layout/styles.css`
- `reference-layout/app.js`

## Como visualizar

Abra `reference-layout/index.html` no navegador.

## O que foi melhorado com base no Figma

- Paleta alinhada aos tokens vistos no design (`#4C33CC`, `#FFC042`, `#F7F5FA`, `#4C4766`, `#6F6C80`)
- Hierarquia tipografica inspirada nas telas de Login e Detalhes
- Navegacao entre telas (Login, Lista e Detalhes)
- Simulacao de estados da encomenda (`pendente`, `retirado`, `entregue`, `devolvido`)
- Mapeamento direto entre UI e endpoints da API

## Cobertura funcional no layout

- Login via CPF/senha (`POST /sessions`)
- Listagem e filtro de entregas
- Retirada, confirmacao com foto e devolucao simuladas
- Resumo do painel admin para CRUDs e mudanca para aguardando retirada
