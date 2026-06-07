// src/api/progress.ts
export type ProgressUpdate = { id: string; contractId: string; stage: number; percentage: number; note: string; images: string[]; createdAt: string; };
const DUMMY_PROGRESS: ProgressUpdate[] = [
  { id: 'p1', contractId: 'c1', stage: 1, percentage: 100, note: 'Đã hoàn thành khung xương và lắp tấm thạch cao', images: [], createdAt: '2024-06-24' },
  { id: 'p2', contractId: 'c1', stage: 2, percentage: 60, note: 'Đang bả trét, chờ khô để sơn', images: [], createdAt: '2024-06-26' },
];
export const getProgress = async (_contractId: string): Promise<ProgressUpdate[]> => {
  // TODO: call API → GET /api/contracts/:contractId/progress
  return DUMMY_PROGRESS;
};
export const updateProgress = async (data: any): Promise<ProgressUpdate> => {
  // TODO: call API → POST /api/progress
  return { ...DUMMY_PROGRESS[0], ...data, id: Date.now().toString() };
};
