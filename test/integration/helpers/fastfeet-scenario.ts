import { expect } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../../../src/app.js";
import { prisma } from "../../../src/lib/prisma.js";
import { bearer } from "../../helpers/http.js";
import { uniqueCpf } from "../../helpers/cpf.js";

export type FastFeetCtx = {
  app: FastifyInstance;
  adminToken: string;
  deliverymanToken: string;
  otherDeliverymanToken: string;
  cpfDeliveryman: string;
  cpfOther: string;
  recipientId: string;
  farRecipientId: string;
  deliveryId: string;
  deliveryFarId: string;
  deliverymanId: string;
};

export async function createEmptyCtx(): Promise<FastFeetCtx> {
  const app = await buildApp();
  await app.ready();
  return {
    app,
    adminToken: "",
    deliverymanToken: "",
    otherDeliverymanToken: "",
    cpfDeliveryman: uniqueCpf(),
    cpfOther: uniqueCpf(),
    recipientId: "",
    farRecipientId: "",
    deliveryId: "",
    deliveryFarId: "",
    deliverymanId: "",
  };
}

export async function closeCtx(ctx: FastFeetCtx): Promise<void> {
  await ctx.app.close();
}

export async function runAuthStepStaticHome(ctx: FastFeetCtx): Promise<void> {
  const home = await ctx.app.inject({ method: "GET", url: "/" });
  expect(home.statusCode).toBe(200);
  expect(home.headers["content-type"]).toMatch(/text\/html/);
  expect(home.body).toContain("FastFeet");
}

export async function runAuthStep401WithoutToken(ctx: FastFeetCtx): Promise<void> {
  const noToken = await ctx.app.inject({ method: "GET", url: "/admin/deliverymen" });
  expect(noToken.statusCode).toBe(401);
}

export async function runAuthStepInvalidPassword(ctx: FastFeetCtx): Promise<void> {
  await ctx.app.inject({ method: "POST", url: "/seed-admin" });
  const wrongPass = await ctx.app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: "00000000000", password: "wrongpass" },
  });
  expect(wrongPass.statusCode).toBe(401);
}

export async function runAuthStepUnknownCpf(ctx: FastFeetCtx): Promise<void> {
  const unknownCpf = await ctx.app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: "99988877766", password: "123456" },
  });
  expect(unknownCpf.statusCode).toBe(401);
  expect((unknownCpf.json() as { message: string }).message).toMatch(/inválidos/i);
}

export async function runAuthStepLoginAdmin(ctx: FastFeetCtx): Promise<void> {
  const login = await ctx.app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: "00000000000", password: "123456" },
  });
  expect(login.statusCode).toBe(200);
  const body = login.json() as { token: string };
  expect(body.token).toBeTruthy();
  ctx.adminToken = body.token;
}

export async function runAuthStepZod400(ctx: FastFeetCtx): Promise<void> {
  const zod = await ctx.app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: "123", password: "12" },
  });
  expect(zod.statusCode).toBe(400);
  expect((zod.json() as { message: string }).message).toMatch(/validação/i);
}

/** Autenticação e estático — ordem original da suíte (p.ex. `bootstrapThroughAuth`). */
export async function runAuthSteps(ctx: FastFeetCtx): Promise<void> {
  await runAuthStepStaticHome(ctx);
  await runAuthStep401WithoutToken(ctx);
  await runAuthStepInvalidPassword(ctx);
  await runAuthStepUnknownCpf(ctx);
  await runAuthStepLoginAdmin(ctx);
  await runAuthStepZod400(ctx);
}

export async function runRbacStep(ctx: FastFeetCtx): Promise<void> {
  const { app } = ctx;
  await app.inject({
    method: "POST",
    url: "/admin/deliverymen",
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Entregador Teste",
      cpf: ctx.cpfDeliveryman,
      password: "123456",
    },
  });

  const dmLogin = await app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: ctx.cpfDeliveryman, password: "123456" },
  });
  ctx.deliverymanToken = (dmLogin.json() as { token: string }).token;

  const forbidden = await app.inject({
    method: "GET",
    url: "/admin/deliverymen",
    headers: bearer(ctx.deliverymanToken),
  });
  expect(forbidden.statusCode).toBe(403);
}

export async function runAdminRecipientsAndDeliveriesStep(ctx: FastFeetCtx): Promise<void> {
  const { app } = ctx;

  const rec = await app.inject({
    method: "POST",
    url: "/admin/recipients",
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Diego Fernandes",
      street: "Rua Guilherme Gemballa",
      number: "260",
      city: "Chapecó",
      state: "SC",
      zipCode: "89816000",
      latitude: -27.1,
      longitude: -52.6,
    },
  });
  expect(rec.statusCode).toBe(201);
  ctx.recipientId = (rec.json() as { id: string }).id;

  const recFar = await app.inject({
    method: "POST",
    url: "/admin/recipients",
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Longe",
      street: "Rua X",
      number: "1",
      city: "Natal",
      state: "RN",
      zipCode: "59000000",
      latitude: -5.8,
      longitude: -35.2,
    },
  });
  expect(recFar.statusCode).toBe(201);
  ctx.farRecipientId = (recFar.json() as { id: string }).id;

  const listRec = await app.inject({
    method: "GET",
    url: "/admin/recipients",
    headers: bearer(ctx.adminToken),
  });
  expect(listRec.statusCode).toBe(200);
  expect(Array.isArray(listRec.json())).toBe(true);

  const putRec = await app.inject({
    method: "PUT",
    url: `/admin/recipients/${ctx.recipientId}`,
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Diego Fernandes Atualizado",
      street: "Rua Guilherme Gemballa",
      number: "260",
      city: "Chapecó",
      state: "SC",
      zipCode: "89816000",
      latitude: -27.1,
      longitude: -52.6,
    },
  });
  expect(putRec.statusCode).toBe(200);
  expect((putRec.json() as { name: string }).name).toBe("Diego Fernandes Atualizado");

  const recSozinho = await app.inject({
    method: "POST",
    url: "/admin/recipients",
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Só para excluir",
      street: "Rua Temp",
      number: "1",
      city: "Chapecó",
      state: "SC",
      zipCode: "89816001",
      latitude: -27.11,
      longitude: -52.62,
    },
  });
  expect(recSozinho.statusCode).toBe(201);
  const recSozinhoId = (recSozinho.json() as { id: string }).id;
  const delRec = await app.inject({
    method: "DELETE",
    url: `/admin/recipients/${recSozinhoId}`,
    headers: bearer(ctx.adminToken),
  });
  expect(delRec.statusCode).toBe(204);

  const del = await app.inject({
    method: "POST",
    url: "/admin/deliveries",
    headers: bearer(ctx.adminToken),
    payload: { product: "Apple Watch", recipientId: ctx.recipientId },
  });
  expect(del.statusCode).toBe(201);
  ctx.deliveryId = (del.json() as { id: string }).id;

  const delFar = await app.inject({
    method: "POST",
    url: "/admin/deliveries",
    headers: bearer(ctx.adminToken),
    payload: { product: "Pacote distante", recipientId: ctx.farRecipientId },
  });
  expect(delFar.statusCode).toBe(201);
  ctx.deliveryFarId = (delFar.json() as { id: string }).id;

  const listDel = await app.inject({
    method: "GET",
    url: "/admin/deliveries",
    headers: bearer(ctx.adminToken),
  });
  expect(listDel.statusCode).toBe(200);

  const updated = await app.inject({
    method: "PUT",
    url: `/admin/deliveries/${ctx.deliveryId}`,
    headers: bearer(ctx.adminToken),
    payload: { product: "Apple Watch Series 4" },
  });
  expect(updated.statusCode).toBe(200);

  const awaiting = await app.inject({
    method: "PATCH",
    url: `/admin/deliveries/${ctx.deliveryId}/awaiting-pickup`,
    headers: bearer(ctx.adminToken),
  });
  expect(awaiting.statusCode).toBe(200);
  expect((awaiting.json() as { status: string }).status).toBe("AWAITING_PICKUP");

  await app.inject({
    method: "PATCH",
    url: `/admin/deliveries/${ctx.deliveryFarId}/awaiting-pickup`,
    headers: bearer(ctx.adminToken),
  });
}

export async function runAdminDeliverymenPasswordStep(ctx: FastFeetCtx): Promise<void> {
  const { app } = ctx;

  const list = await app.inject({
    method: "GET",
    url: "/admin/deliverymen",
    headers: bearer(ctx.adminToken),
  });
  expect(list.statusCode).toBe(200);
  const users = list.json() as { id: string; cpf: string }[];
  const dm = users.find((u) => u.cpf === ctx.cpfDeliveryman);
  expect(dm).toBeTruthy();
  ctx.deliverymanId = dm!.id;

  const renamed = await app.inject({
    method: "PUT",
    url: `/admin/deliverymen/${ctx.deliverymanId}`,
    headers: bearer(ctx.adminToken),
    payload: { name: "Entregador Atualizado", cpf: ctx.cpfDeliveryman },
  });
  expect(renamed.statusCode).toBe(200);

  const pass = await app.inject({
    method: "PATCH",
    url: `/admin/users/${ctx.deliverymanId}/password`,
    headers: bearer(ctx.adminToken),
    payload: { password: "654321" },
  });
  expect(pass.statusCode).toBe(204);

  const relogin = await app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: ctx.cpfDeliveryman, password: "654321" },
  });
  expect(relogin.statusCode).toBe(200);
  ctx.deliverymanToken = (relogin.json() as { token: string }).token;
}

export async function runDeliverymanMainFlow(ctx: FastFeetCtx): Promise<void> {
  const { app } = ctx;

  const nearby = await app.inject({
    method: "GET",
    url: "/deliveryman/nearby-deliveries?latitude=-27.1&longitude=-52.6&radiusKm=500",
    headers: bearer(ctx.deliverymanToken),
  });
  expect(nearby.statusCode).toBe(200);
  const nearList = nearby.json() as { id: string }[];
  expect(nearList.some((d) => d.id === ctx.deliveryId)).toBe(true);

  const nearbyEmpty = await app.inject({
    method: "GET",
    url: "/deliveryman/nearby-deliveries?latitude=-27.1&longitude=-52.6&radiusKm=1",
    headers: bearer(ctx.deliverymanToken),
  });
  const farIds = nearbyEmpty.json() as { id: string }[];
  expect(farIds.some((d) => d.id === ctx.deliveryFarId)).toBe(false);

  const badWithdraw = await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${ctx.deliveryId}/withdraw`,
    headers: bearer(ctx.adminToken),
  });
  expect(badWithdraw.statusCode).toBe(403);

  const withdraw = await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${ctx.deliveryId}/withdraw`,
    headers: bearer(ctx.deliverymanToken),
  });
  expect(withdraw.statusCode).toBe(200);

  const mine = await app.inject({
    method: "GET",
    url: "/deliveryman/deliveries",
    headers: bearer(ctx.deliverymanToken),
  });
  expect((mine.json() as { id: string }[]).length).toBeGreaterThanOrEqual(1);

  await app.inject({
    method: "POST",
    url: "/admin/deliverymen",
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Outro entregador",
      cpf: ctx.cpfOther,
      password: "123456",
    },
  });
  const otherLogin = await app.inject({
    method: "POST",
    url: "/sessions",
    payload: { cpf: ctx.cpfOther, password: "123456" },
  });
  ctx.otherDeliverymanToken = (otherLogin.json() as { token: string }).token;

  const forbiddenDeliver = await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${ctx.deliveryId}/deliver`,
    headers: bearer(ctx.otherDeliverymanToken),
    payload: { photoPath: "/uploads/fake.jpg" },
  });
  expect(forbiddenDeliver.statusCode).toBe(403);

  const deliver = await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${ctx.deliveryId}/deliver`,
    headers: bearer(ctx.deliverymanToken),
    payload: { photoPath: "/uploads/prova-entrega.jpg" },
  });
  expect(deliver.statusCode).toBe(200);
  expect((deliver.json() as { status: string }).status).toBe("DELIVERED");

  const rec2 = await app.inject({
    method: "POST",
    url: "/admin/recipients",
    headers: bearer(ctx.adminToken),
    payload: {
      name: "Cliente Devolução",
      street: "Av. Brasil",
      number: "100",
      city: "Chapecó",
      state: "SC",
      zipCode: "89801000",
      latitude: -27.09,
      longitude: -52.61,
    },
  });
  const r2Id = (rec2.json() as { id: string }).id;
  const d2 = await app.inject({
    method: "POST",
    url: "/admin/deliveries",
    headers: bearer(ctx.adminToken),
    payload: { product: "Caixa", recipientId: r2Id },
  });
  const d2Id = (d2.json() as { id: string }).id;
  await app.inject({
    method: "PATCH",
    url: `/admin/deliveries/${d2Id}/awaiting-pickup`,
    headers: bearer(ctx.adminToken),
  });
  await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${d2Id}/withdraw`,
    headers: bearer(ctx.deliverymanToken),
  });

  const returnForbidden = await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${d2Id}/return`,
    headers: bearer(ctx.otherDeliverymanToken),
  });
  expect(returnForbidden.statusCode).toBe(403);
  expect((returnForbidden.json() as { message: string }).message).toMatch(/não pertence/i);

  const returned = await app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${d2Id}/return`,
    headers: bearer(ctx.deliverymanToken),
  });
  expect(returned.statusCode).toBe(200);
  expect((returned.json() as { status: string }).status).toBe("RETURNED");
}

export async function runDeliverymanWithdrawUnavailable(ctx: FastFeetCtx): Promise<void> {
  const res = await ctx.app.inject({
    method: "PATCH",
    url: `/deliveryman/deliveries/${ctx.deliveryId}/withdraw`,
    headers: bearer(ctx.deliverymanToken),
  });
  expect(res.statusCode).toBe(200);
  const body = res.json() as { message?: string };
  expect(body.message).toMatch(/não disponível/i);
}

export async function runAdminCleanup(ctx: FastFeetCtx): Promise<void> {
  const { app } = ctx;

  const dmList = await app.inject({
    method: "GET",
    url: "/admin/deliverymen",
    headers: bearer(ctx.adminToken),
  });
  const other = (dmList.json() as { id: string; cpf: string }[]).find((u) => u.cpf === ctx.cpfOther);
  expect(other).toBeTruthy();

  await app.inject({
    method: "DELETE",
    url: `/admin/deliverymen/${other!.id}`,
    headers: bearer(ctx.adminToken),
  });

  await prisma.notification.deleteMany({ where: { deliveryId: ctx.deliveryFarId } });
  await prisma.deliveryStatusHistory.deleteMany({ where: { deliveryId: ctx.deliveryFarId } });

  const delRes = await app.inject({
    method: "DELETE",
    url: `/admin/deliveries/${ctx.deliveryFarId}`,
    headers: bearer(ctx.adminToken),
  });
  expect(delRes.statusCode).toBe(204);
}

export async function runSeedAdminRecreate(ctx: FastFeetCtx): Promise<void> {
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
  for (const a of admins) {
    await prisma.deliveryStatusHistory.deleteMany({ where: { changedById: a.id } });
  }
  await prisma.user.deleteMany({ where: { role: "ADMIN" } });

  const res = await ctx.app.inject({ method: "POST", url: "/seed-admin" });
  expect(res.statusCode).toBe(201);
  const body = res.json() as { id: string; cpf: string; password: string };
  expect(body.cpf).toBe("00000000000");
  expect(body.password).toBe("123456");
}

export async function bootstrapThroughAuth(): Promise<FastFeetCtx> {
  const ctx = await createEmptyCtx();
  await runAuthSteps(ctx);
  return ctx;
}

export async function bootstrapThroughRbac(): Promise<FastFeetCtx> {
  const ctx = await bootstrapThroughAuth();
  await runRbacStep(ctx);
  return ctx;
}

export async function bootstrapThroughRecipients(): Promise<FastFeetCtx> {
  const ctx = await bootstrapThroughRbac();
  await runAdminRecipientsAndDeliveriesStep(ctx);
  return ctx;
}

export async function bootstrapThroughDeliverymenPassword(): Promise<FastFeetCtx> {
  const ctx = await bootstrapThroughRecipients();
  await runAdminDeliverymenPasswordStep(ctx);
  return ctx;
}

export async function bootstrapThroughDeliverymanMain(): Promise<FastFeetCtx> {
  const ctx = await bootstrapThroughDeliverymenPassword();
  await runDeliverymanMainFlow(ctx);
  return ctx;
}

/** Após fluxo principal do entregador + retirada quando status não permite. */
export async function bootstrapThroughDeliverymanWithdrawRepeat(): Promise<FastFeetCtx> {
  const ctx = await bootstrapThroughDeliverymanMain();
  await runDeliverymanWithdrawUnavailable(ctx);
  return ctx;
}

/** Após limpeza admin (outro entregador + encomenda distante). */
export async function bootstrapThroughAdminCleanup(): Promise<FastFeetCtx> {
  const ctx = await bootstrapThroughDeliverymanWithdrawRepeat();
  await runAdminCleanup(ctx);
  return ctx;
}
