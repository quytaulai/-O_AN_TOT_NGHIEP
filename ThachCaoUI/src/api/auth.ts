// src/api/auth.ts
export const login = async (email: string, _password: string) => {
  // TODO: call API → POST /api/auth/login
  return { user: 
    { id: '1',
      name: 'Nguyễn Văn A', 
      email, phone: '0901234567', 
      avatar: '' 
    }, 
    token: 'mock-token', 
    role: 'homeowner' as 'homeowner' | 'worker' };
};
export const register = async (_data: any) => {
  // TODO: call API → POST /api/auth/register
  return { success: true };
};
export const verifyOtp = async (_phone: string, _otp: string) => {
  // TODO: call API → POST /api/auth/verify-otp
  return { success: true };
};
export const forgotPassword = async (_email: string) => {
  // TODO: call API → POST /api/auth/forgot-password
  return { success: true };
};
export const resetPassword = async (_token: string, _password: string) => {
  // TODO: call API → POST /api/auth/reset-password
  return { success: true };
};
