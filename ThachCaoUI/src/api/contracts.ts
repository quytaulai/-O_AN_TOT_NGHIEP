// src/api/contracts.ts
export type Contract = {
  id: string; jobId: string; jobTitle: string;
  homeownerId: string; homeownerName: string;
  workerId: string; workerName: string;
  price: number; platformFee: number; workerReceives: number;
  timeline: string; status: 'pending_payment' | 'active' | 'completed' | 'disputed';
  createdAt: string; terms: string;
};
const DUMMY_CONTRACT: Contract = {
  id: 'c1', jobId: '1', jobTitle: 'Trần thạch cao phòng khách 30m²',
  homeownerId: 'h1', homeownerName: 'Trần Thị B',
  workerId: 'w1', workerName: 'Nguyễn Văn Thợ',
  price: 4500000, platformFee: 225000, workerReceives: 4275000,
  timeline: '5 ngày', status: 'active', createdAt: '2024-06-22',
  terms: 'Hợp đồng có hiệu lực khi chủ nhà thanh toán vào hệ thống escrow. Thợ cam kết hoàn thành đúng tiến độ và chất lượng như mô tả. Tiền chỉ được giải phóng sau khi chủ nhà xác nhận hoàn thành.',
};
export const getContract = async (_id: string): Promise<Contract> => {
  // TODO: call API → GET /api/contracts/:id
  return DUMMY_CONTRACT;
};
export const getActiveContract = async (): Promise<Contract | null> => {
  // TODO: call API → GET /api/contracts/active
  return DUMMY_CONTRACT;
};
export const signContract = async (_id: string) => {
  // TODO: call API → POST /api/contracts/:id/sign
  return { success: true };
};
