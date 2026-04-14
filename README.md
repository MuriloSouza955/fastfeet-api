# FastFeet API

API backend da transportadora ficticia FastFeet com autenticação JWT, RBAC e fluxo completo de encomendas.

## Requisitos implementados

- Login com CPF e senha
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

## Seed de admin

- Endpoint: `POST /seed-admin`
- CPF padrao: `00000000000`
- Senha padrao: `123456`

## Endpoints principais

### Auth
- `POST /sessions`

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
