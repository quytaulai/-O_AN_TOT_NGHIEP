import api from './api';

export const getPublicRequests = async (params) => {
  // params: { status, provinceCode, pageIndex, pageSize }
  const query = new URLSearchParams();
  if (params.status !== undefined) query.append('status', params.status);
  if (params.provinceCode) query.append('provinceCode', params.provinceCode);
  if (params.pageIndex) query.append('pageIndex', params.pageIndex);
  if (params.pageSize) query.append('pageSize', params.pageSize);
  
  const response = await api.get(`/marketplace/requests?${query.toString()}`);
  return response.data;
};

export const buyLead = async (requestId) => {
  const response = await api.post(`/marketplace/requests/${requestId}/buy`);
  return response.data;
};
