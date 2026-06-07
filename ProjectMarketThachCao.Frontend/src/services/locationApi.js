import api from './api';

export const getProvinces = async () => {
  const response = await api.get('/location/provinces');
  return response.data;
};

export const getDistricts = async (provinceCode) => {
  const response = await api.get(`/location/provinces/${provinceCode}/districts`);
  return response.data;
};

export const getWards = async (districtCode) => {
  const response = await api.get(`/location/districts/${districtCode}/wards`);
  return response.data;
};
