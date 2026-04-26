import axios from 'axios';
import env from './env.params';

const axiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

const handleError = (error) => {
  if (error.response?.data) {
    return Promise.reject(error.response.data);
  }
  return Promise.reject(error.message || 'API request failed.');
};

export const apiGet = (url, params) =>
  axiosInstance
    .get(url, { params })
    .then((response) => response.data)
    .catch(handleError);

export const apiPost = (url, data) =>
  axiosInstance
    .post(url, data)
    .then((response) => response.data)
    .catch(handleError);

export const apiPut = (url, data) =>
  axiosInstance
    .put(url, data)
    .then((response) => response.data)
    .catch(handleError);

export const apiDelete = (url) =>
  axiosInstance
    .delete(url)
    .then((response) => response.data)
    .catch(handleError);
