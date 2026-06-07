import api from './api';

export const getMyWallet = async () => {
  const response = await api.get('/wallets/my-wallet');
  return response.data;
};

export const createDepositUrl = async (amount) => {
  const response = await api.post('/wallets/create-deposit-url', { amount });
  return response.data;
};

export const requestWithdraw = async (withdrawData) => {
  // withdrawData: { amount, bankName, accountNumber, accountName }
  const response = await api.post('/wallets/withdraw', withdrawData);
  return response.data;
};
