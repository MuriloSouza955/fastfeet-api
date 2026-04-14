# FastFeet API

API backend da transportadora ficticia FastFeet com autenticacao JWT, RBAC e fluxo completo de encomendas.

## Stack

- Node.js + TypeScript
- Fastify
- Prisma + SQLite
- Vitest (unitario e E2E)

## Requisitos implementados

- Login com CPF e senha
- Dois tipos de usuario (`ADMIN` e `DELIVERYMAN`)
- CRUD de entregadores (admin)
- CRUD de destinatarios (admin)
- CRUD de encomendas (admin)
- Mudanca de status: aguardando retirada, retirada, entregue e devolvida
- Foto obrigatoria na entrega
- Apenas o entregador que retirou pode marcar como entregue/devolvida
- Alteracao de senha apenas por admin
- Entregador lista apenas as proprias entregas
- Listagem de encomendas proximas por geolocalizacao
- Notificacao do destinatario a cada alteracao de status

## Setup

```bash
npm install
npm run prisma:migrate -- --name init
npm run prisma:generate
npm run dev
```

## Scripts uteis

- `npm run dev` - inicia API em modo desenvolvimento
- `npm run build` - compila TypeScript
- `npm test` - executa testes
- `npm run test:watch` - executa testes em watch mode

## Seed de admin

- Endpoint: `POST /seed-admin`
- CPF padrao: `00000000000`
- Senha padrao: `123456`

## Endpoints principais

### Auth
- `POST /sessions`
- `POST /seed-admin`

### Admin (`role=ADMIN`)
- `GET/POST /admin/deliverymen`
- `PUT/DELETE /admin/deliverymen/:id`
- `PATCH /admin/users/:id/password`
- `GET/POST /admin/recipients`
- `PUT/DELETE /admin/recipients/:id`
- `GET/POST /admin/deliveries`
- `PUT/DELETE /admin/deliveries/:id`
- `PATCH /admin/deliveries/:id/awaiting-pickup`

### Entregador (`role=DELIVERYMAN`)
- `GET /deliveryman/deliveries`
- `GET /deliveryman/nearby-deliveries?latitude=&longitude=&radiusKm=`
- `PATCH /deliveryman/deliveries/:id/withdraw`
- `PATCH /deliveryman/deliveries/:id/deliver` (body: `photoPath`)
- `PATCH /deliveryman/deliveries/:id/return`

## Prototipo de referencia (Figma + endpoints)

Foi criado um layout navegavel para demonstrar como os endpoints seriam consumidos no app mobile:

- `reference-layout/index.html`
- `reference-layout/styles.css`
- `reference-layout/app.js`
- `docs/layout-referencia.md`

### Como visualizar

Abra `reference-layout/index.html` no navegador.

### O que o prototipo simula

- Navegacao entre telas de Login, Lista e Detalhes
- Filtro de entregas por estado
- Mudanca de estado da entrega:
  - `pendente` -> `retirado`
  - `retirado` -> `entregue`
  - `retirado` -> `devolvido`
- Timeline visual do fluxo no detalhe da entrega

## Estrutura principal

- `src/routes` - rotas da API
- `src/services` - servicos de dominio (status/notificacao)
- `prisma/schema.prisma` - modelagem do banco
- `test` - testes unitarios e E2E
