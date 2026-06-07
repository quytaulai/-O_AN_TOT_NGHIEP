// src/api/earnings.ts
export type Transaction = { id: string; type: 'received' | 'fee' | 'withdrawal'; amount: number; description: string; date: string; };
const DUMMY_TRANSACTIONS: Transaction[] = [
  { id: 't1', type: 'received', amount: 4275000, description: 'Nhận tiền: Trần thạch cao phòng khách', date: '2024-06-28' },
  { id: 't2', type: 'fee', amount: -225000, description: 'Phí sàn 5%: Trần thạch cao phòng khách', date: '2024-06-28' },
  { id: 't3', type: 'received', amount: 3040000, description: 'Nhận tiền: Vách ngăn phòng ngủ', date: '2024-06-20' },
  { id: 't4', type: 'withdrawal', amount: -5000000, description: 'Rút tiền về Vietcombank ****1234', date: '2024-06-15' },
  { id: 't5', type: 'received', amount: 7600000, description: 'Nhận tiền: Sơn bả toàn bộ căn hộ', date: '2024-06-10' },
];
export const getEarnings = async () => {
  // TODO: call API → GET /api/earnings
  return { balance: 9690000, monthlyTotal: 7315000, transactions: DUMMY_TRANSACTIONS };
};
export const requestWithdraw = async (_amount: number, _bankAccount: string) => {
  // TODO: call API → POST /api/earnings/withdraw
  return { success: true };
};
