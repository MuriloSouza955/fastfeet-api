import { DeliveryStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

const statusMessage: Record<DeliveryStatus, string> = {
  PENDING: "Encomenda criada e pendente.",
  AWAITING_PICKUP: "Encomenda aguardando retirada.",
  PICKED_UP: "Encomenda retirada pelo entregador.",
  DELIVERED: "Encomenda entregue com sucesso.",
  RETURNED: "Encomenda devolvida para a transportadora.",
};

export async function registerDeliveryStatusChange(
  deliveryId: string,
  status: DeliveryStatus,
  changedById?: string,
) {
  const delivery = await prisma.delivery.update({
    where: { id: deliveryId },
    data: { status },
    include: { recipient: true },
  });

  await prisma.deliveryStatusHistory.create({
    data: {
      deliveryId,
      status,
      changedById,
    },
  });

  await prisma.notification.create({
    data: {
      deliveryId,
      recipientId: delivery.recipientId,
      message: `${delivery.recipient.name}: ${statusMessage[status]}`,
    },
  });

  return delivery;
}
