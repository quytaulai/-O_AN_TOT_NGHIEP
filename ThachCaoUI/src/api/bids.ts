// src/api/bids.ts
export type Bid = {
  id: string; jobId: string; workerId: string; workerName: string;
  workerAvatar: string; workerRating: number; price: number;
  timeline: string; note: string; status: 'pending' | 'accepted' | 'rejected'; createdAt: string;
};
const DUMMY_BIDS: Bid[] = [
  { id: 'b1', jobId: '1', workerId: 'w1', workerName: 'Nguyễn Văn Thợ', workerAvatar: '', workerRating: 4.8, price: 4500000, timeline: '5 ngày', note: 'Tôi có 5 năm kinh nghiệm làm trần thạch cao, đã hoàn thành 50+ công trình tại TP.HCM. Cam kết chất lượng và đúng tiến độ.', status: 'pending', createdAt: '2024-06-21' },
  { id: 'b2', jobId: '1', workerId: 'w2', workerName: 'Trần Minh Tuấn', workerAvatar: '', workerRating: 4.5, price: 5000000, timeline: '7 ngày', note: 'Chuyên thi công trần thạch cao cao cấp, có đội nhóm 3 người.', status: 'pending', createdAt: '2024-06-21' },
  { id: 'b3', jobId: '2', workerId: 'w1', workerName: 'Nguyễn Văn Thợ', workerAvatar: '', workerRating: 4.8, price: 3200000, timeline: '3 ngày', note: 'Vách ngăn là chuyên môn của tôi.', status: 'accepted', createdAt: '2024-06-20' },
];
export const getBidsForJob = async (jobId: string): Promise<Bid[]> => {
  // TODO: call API → GET /api/jobs/:jobId/bids
  return DUMMY_BIDS.filter(b => b.jobId === jobId);
};
export const getMyBids = async (): Promise<Bid[]> => {
  // TODO: call API → GET /api/bids/my
  return DUMMY_BIDS;
};
export const submitBid = async (data: any): Promise<Bid> => {
  // TODO: call API → POST /api/bids
  return { ...DUMMY_BIDS[0], ...data, id: Date.now().toString() };
};
export const acceptBid = async (_bidId: string) => ({ success: true });
export const rejectBid = async (_bidId: string) => ({ success: true });
export const withdrawBid = async (_bidId: string) => ({ success: true });
