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

Apos `npm run dev`, a API fica em **`http://localhost:3333`** (porta padrao; altere com a variavel `PORT` no `.env`).

Abrir **`http://localhost:3333/`** no navegador carrega o **prototipo de login** (arquivos em `reference-layout/` servidos pelo Fastify). Os assets usam as mesmas rotas relativas (`/styles.css`, `/app.js`).

Voce tambem pode abrir `reference-layout/index.html` direto do disco se preferir nao subir o servidor.

## Scripts uteis

- `npm run dev` - inicia API em modo desenvolvimento
- `npm run build` - compila TypeScript
- `npm test` - executa testes
- `npm run test:watch` - executa testes em watch mode
- `npm run test:coverage` - cobertura de codigo em `src/` (HTML em `coverage/`)

Os testes incluem `test/api.integration.spec.ts` (fluxo admin + entregador, JWT, CRUD e regras principais). A cobertura de statements em `src/` fica em torno de **90%+** ao rodar `npm run test:coverage` (varia conforme exclusoes do relatório).

## Como testar

Ha **duas coisas diferentes** no projeto:

| O que | Para que serve |
| ----- | ---------------- |
| **`http://localhost:3333/`** | Pagina HTML do **prototipo** (fluxo visual simulado no navegador). **Nao** chama a API automaticamente; e so referencia de UX. |
| **Endpoints REST** (`/sessions`, `/admin/...`, etc.) | **Backend real**: e aqui que voce valida login, CRUD, regras de negocio. |

### 1) Testes automaticos (recomendado no dia a dia)

```bash
npm test
```

Roda testes unitarios e E2E (ex.: seed + login).

### 2) Testar a API manualmente (curl)

Com o servidor em execucao (`npm run dev`), use o terminal.

**Criar admin (seed)** — so precisa uma vez (ou ate ja existir):

```bash
curl -s -X POST http://localhost:3333/seed-admin
```

**Login e obter token** (guarde o `token` da resposta):

```bash
curl -s -X POST http://localhost:3333/sessions \
  -H "Content-Type: application/json" \
  -d '{"cpf":"00000000000","password":"123456"}'
```

**Chamar rota protegida de admin** (substitua `SEU_TOKEN`):

```bash
curl -s http://localhost:3333/admin/deliverymen \
  -H "Authorization: Bearer SEU_TOKEN"
```

Fluxo tipico para exercitar tudo: `seed-admin` → login como admin → `POST /admin/recipients`, `POST /admin/deliveries`, `PATCH .../awaiting-pickup` → criar entregador com `POST /admin/deliverymen` → login com CPF do entregador → `GET /deliveryman/deliveries`, `PATCH .../withdraw`, `PATCH .../deliver` com `photoPath`, etc.

### 3) Postman, Insomnia ou Bruno

Importe a base URL `http://localhost:3333`, crie uma variavel `token` e use no header:

`Authorization: Bearer {{token}}`

Facilita repetir o mesmo fluxo sem redigitar curl.

### 4) Se quiser o prototipo chamando a API de verdade

Hoje o JS em `reference-layout/app.js` usa dados **mockados**. Para o navegador conversar com o backend seria preciso implementar `fetch` para `/sessions` e demais rotas (CORS ja nao e problema se tudo vem do mesmo host `localhost:3333`).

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

## Prototipo de referencia (Figma)

Interface navegavel para **apresentacao ao cliente**, alinhada ao arquivo Figma da comunidade (cores, hierarquia, fluxo do entregador):

- `reference-layout/index.html`
- `reference-layout/styles.css`
- `reference-layout/app.js`
- `docs/layout-referencia.md`

### Como visualizar

Com a API rodando (`npm run dev`), abra **`http://localhost:3333/`** no navegador (o Fastify serve esta pasta na raiz).

Alternativa: abra `reference-layout/index.html` direto do disco.

### Telas incluidas

- **Splash** — marca (animacao leve) e atalho para login
- **Login** — headline, campos CPF/senha, lembrar-me, esqueci senha
- **Esqueci minha senha** — mensagem e endereco da central (como no Figma)
- **Entregas** — mapa ilustrado no topo, abas **Pendentes** / **Feitas**, cards de encomenda, tab bar inferior
- **Detalhes** — dados do destinatario, situacao, timeline, acoes (retirar / confirmar / devolver)

Controles extras sob o celular (**Splash / Login / Entregas / Detalhes**) facilitam a demonstracao.

### O que o prototipo simula (dados mock)

- Fluxo entre telas e mudanca de estado das entregas no detalhe
- **Nao** chama a API automaticamente; o contrato REST continua documentado acima

## Estrutura principal

- `src/routes` - rotas da API
- `src/services` - servicos de dominio (status/notificacao)
- `prisma/schema.prisma` - modelagem do banco
- `test` - testes unitarios e E2E
