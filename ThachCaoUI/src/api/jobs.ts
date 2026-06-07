// src/api/jobs.ts
export type Job = {
  id: string; title: string; type: string; area: number; address: string;
  budget: number; deadline: string; description: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  bidsCount: number; postedAt: string; images: string[];
  homeownerId: string; homeownerName: string;
};

export const DUMMY_JOBS: Job[] = [
  { id: '1', title: 'Trần thạch cao phòng khách 30m²', type: 'Trần thạch cao', area: 30, address: '123 Lê Lợi, Q.1, TP.HCM', budget: 5000000, deadline: '2024-07-15', description: 'Cần làm trần thạch cao phẳng cho phòng khách. Chiều cao 2.8m. Yêu cầu hoàn thiện bả sơn.', status: 'open', bidsCount: 3, postedAt: '2024-06-20', images: [], homeownerId: 'h1', homeownerName: 'Trần Thị B' },
  { id: '2', title: 'Vách ngăn phòng ngủ và phòng làm việc', type: 'Vách ngăn', area: 15, address: '456 Nguyễn Huệ, Q.3, TP.HCM', budget: 3500000, deadline: '2024-07-20', description: 'Cần làm vách ngăn thạch cao dày 10cm chia phòng. Có cửa đi 80cm.', status: 'open', bidsCount: 5, postedAt: '2024-06-19', images: [], homeownerId: 'h2', homeownerName: 'Lê Văn C' },
  { id: '3', title: 'Ốp tường phào chỉ trang trí phòng khách', type: 'Phào chỉ trang trí', area: 20, address: '789 Điện Biên Phủ, Bình Thạnh, TP.HCM', budget: 4000000, deadline: '2024-07-25', description: 'Ốp phào chỉ xung quanh phòng khách, 4 mặt tường, cao 2.7m.', status: 'in_progress', bidsCount: 2, postedAt: '2024-06-18', images: [], homeownerId: 'h3', homeownerName: 'Nguyễn Thị D' },
  { id: '4', title: 'Sơn bả tường toàn bộ căn hộ 65m²', type: 'Sơn bả', area: 65, address: '321 Hoàng Văn Thụ, Tân Bình, TP.HCM', budget: 8000000, deadline: '2024-08-01', description: 'Bả trét + sơn 2 nước cho toàn bộ tường trong nhà. Khoảng 8 phòng.', status: 'completed', bidsCount: 7, postedAt: '2024-06-10', images: [], homeownerId: 'h1', homeownerName: 'Trần Thị B' },
  { id: '5', title: 'Vách kính kết hợp thạch cao', type: 'Vách ngăn', area: 12, address: '555 CMT8, Q.10, TP.HCM', budget: 6000000, deadline: '2024-07-30', description: 'Làm vách ngăn kết hợp kính cường lực và thạch cao, dài 4m.', status: 'open', bidsCount: 0, postedAt: '2024-06-21', images: [], homeownerId: 'h4', homeownerName: 'Phạm Văn E' },
];

export const getJobs = async (filters?: any): Promise<Job[]> => {
  // TODO: call API → GET /api/jobs
  if (filters?.type && filters.type !== 'Tất cả') {
    return DUMMY_JOBS.filter(j => j.type === filters.type);
  }
  return DUMMY_JOBS;
};
export const getJobDetail = async (id: string): Promise<Job> => {
  // TODO: call API → GET /api/jobs/:id
  return DUMMY_JOBS.find(j => j.id === id) ?? DUMMY_JOBS[0];
};
export const postJob = async (data: any): Promise<Job> => {
  // TODO: call API → POST /api/jobs
  return { ...DUMMY_JOBS[0], ...data, id: Date.now().toString() };
};
export const getMyJobs = async (): Promise<Job[]> => {
  // TODO: call API → GET /api/jobs/my
  return DUMMY_JOBS;
};
export const cancelJob = async (_id: string) => {
  // TODO: call API → DELETE /api/jobs/:id
  return { success: true };
};
