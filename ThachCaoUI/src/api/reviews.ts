// src/api/reviews.ts
export type Review = { id: string; fromId: string; fromName: string; fromAvatar: string; toId: string; qualityRating: number; timelinessRating: number; attitudeRating: number; overallRating: number; comment: string; images: string[]; createdAt: string; };
const DUMMY_REVIEWS: Review[] = [
  { id: 'r1', fromId: 'h1', fromName: 'Trần Thị B', fromAvatar: '', toId: 'w1', qualityRating: 5, timelinessRating: 5, attitudeRating: 5, overallRating: 5, comment: 'Thợ làm rất chuyên nghiệp, sạch sẽ, đúng hẹn. Rất hài lòng!', images: [], createdAt: '2024-06-28' },
  { id: 'r2', fromId: 'h2', fromName: 'Lê Văn C', fromAvatar: '', toId: 'w1', qualityRating: 4, timelinessRating: 5, attitudeRating: 5, overallRating: 4.7, comment: 'Làm việc nhanh, gọn, thái độ tốt. Sẽ thuê lại lần sau.', images: [], createdAt: '2024-06-15' },
];
export const getWorkerReviews = async (_workerId: string): Promise<Review[]> => {
  // TODO: call API → GET /api/workers/:workerId/reviews
  return DUMMY_REVIEWS;
};
export const submitReview = async (data: any): Promise<Review> => {
  // TODO: call API → POST /api/reviews
  return { ...DUMMY_REVIEWS[0], ...data, id: Date.now().toString() };
};
