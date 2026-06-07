// src/api/chat.ts
export type ChatMessage = { id: string; senderId: string; text: string; image?: string; createdAt: string; };
export type ChatRoom = { id: string; partnerId: string; partnerName: string; partnerAvatar: string; lastMessage: string; unreadCount: number; jobTitle: string; };
const DUMMY_ROOMS: ChatRoom[] = [
  { id: 'room1', 
    partnerId: 'w1', 
    partnerName: 'Nguyễn Văn Thợ', 
    partnerAvatar: '', 
    lastMessage: 'Tôi sẽ bắt đầu ngày mai sáng sớm', 
    unreadCount: 2, 
    jobTitle: 'Trần thạch cao phòng khách' 
  },
  { 
    id: 'room2', 
    partnerId: 'w2', 
    partnerName: 'Trần Minh Tuấn', 
    partnerAvatar: '', 
    lastMessage: 'Bạn có thể cho tôi xem ảnh phòng không?', 
    unreadCount: 0, 
    jobTitle: 'Vách ngăn phòng ngủ' },
];
const DUMMY_MESSAGES: ChatMessage[] = [
  { 
    id: 'm1', 
    senderId: 'w1', 
    text: 'Chào bạn, tôi vừa nhận được yêu cầu công việc của bạn.', 
    createdAt: '2024-06-22T08:00:00' 
  },
  { 
    id: 'm2', 
    senderId: 'h1', 
    text: 'Chào thợ, bạn có thể bắt đầu ngay không?', 
    createdAt: '2024-06-22T08:05:00' 
  },
  { 
    id: 'm3', 
    senderId: 'w1', 
    text: 'Tôi sẽ bắt đầu ngày mai sáng sớm', 
    createdAt: '2024-06-22T08:10:00' 
  },
];
export const getChatRooms = async (): Promise<ChatRoom[]> => {
  // TODO: call API → GET /api/chats
  return DUMMY_ROOMS;
};
export const getMessages = async (_roomId: string): Promise<ChatMessage[]> => {
  // TODO: call API → GET /api/chats/:roomId/messages
  return DUMMY_MESSAGES;
};
export const sendMessage = async (_roomId: string, text: string): Promise<ChatMessage> => {
  // TODO: call API → POST /api/chats/:roomId/messages
  return { 
    id: Date.now().toString(), 
    senderId: 'me', 
    text, 
    createdAt: new Date().toISOString() 
  };
};
