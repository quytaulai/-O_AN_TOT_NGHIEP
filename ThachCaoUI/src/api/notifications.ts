// src/api/notifications.ts
export type Notification = { id: string; type: 'bid' | 'accepted' | 'payment' | 'progress' | 'completed' | 'review' | 'dispute'; title: string; body: string; read: boolean; createdAt: string; data?: any; };
const DUMMY_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'bid', title: 'Báo giá mới', body: 'Nguyễn Văn Thợ vừa gửi báo giá 4.500.000₫ cho công việc của bạn', read: false, createdAt: '2024-06-22T09:00:00' },
  { id: 'n2', type: 'accepted', title: 'Báo giá được chọn', body: 'Chúc mừng! Báo giá của bạn đã được chủ nhà chấp nhận', read: false, createdAt: '2024-06-22T10:00:00' },
  { id: 'n3', type: 'payment', title: 'Thanh toán thành công', body: 'Chủ nhà đã thanh toán 4.500.000₫ vào escrow. Bắt đầu thi công ngay!', read: true, createdAt: '2024-06-22T11:00:00' },
  { id: 'n4', type: 'progress', title: 'Cập nhật tiến độ', body: 'Thợ vừa cập nhật tiến độ: Giai đoạn 2 đạt 60%', read: true, createdAt: '2024-06-26T14:00:00' },
  { id: 'n5', type: 'completed', title: 'Công việc hoàn thành', body: 'Công trình đã hoàn thành! Vui lòng kiểm tra và xác nhận để giải phóng tiền cho thợ', read: false, createdAt: '2024-06-28T08:00:00' },
  { id: 'n6', type: 'review', title: 'Đánh giá mới', body: 'Trần Thị B đã để lại đánh giá 5⭐ cho bạn', read: true, createdAt: '2024-06-29T09:00:00' },
];
export const getNotifications = async (): Promise<Notification[]> => {
  // TODO: call API → GET /api/notifications
  return DUMMY_NOTIFICATIONS;
};
export const markAsRead = async (_id: string) => ({ success: true });
export const markAllRead = async () => ({ success: true });
