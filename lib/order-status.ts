export const ORDER_STATUS_LABELS_TH: Record<string, string> = {
  pending: "รอชำระเงิน",
  paid: "ชำระเงินแล้ว",
  shipped: "จัดส่งแล้ว",
  delivered: "ส่งถึงแล้ว",
  cancelled: "ยกเลิกแล้ว",
};

export const PAYMENT_STATUS_LABELS_TH: Record<string, string> = {
  awaiting_review: "รอตรวจสอบการชำระเงิน",
  confirmed: "ยืนยันการชำระเงินแล้ว",
  rejected: "การชำระเงินถูกปฏิเสธ",
};

export const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Allowed status transitions, enforced server-side. */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  // pending → paid only via payment review (reviewPayment), never manual transition.
  pending: ["cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
