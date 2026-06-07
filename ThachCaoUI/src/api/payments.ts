// src/api/payments.ts
export const createPayment = async (_contractId: string, _method: string) => {
  // TODO: call API → POST /api/payments
  return { paymentUrl: 'https://sandbox.vnpay.vn/pay?token=mock', orderId: 'ORD' + Date.now() };
};
export const confirmPayment = async (_orderId: string) => {
  // TODO: call API → POST /api/payments/confirm
  return { success: true };
};
