import { api } from './api.js';

export const getLists = () => api.get('/lists');
export const getList = (id) => api.get(`/lists/${id}`);
export const createList = (name) => api.post('/lists', { name });
export const renameList = (id, name) => api.patch(`/lists/${id}`, { name });
export const deleteList = (id) => api.delete(`/lists/${id}`);
export const addListItem = (id, contentId) => api.post(`/lists/${id}/items`, { contentId });
export const removeListItem = (id, contentId) => api.delete(`/lists/${id}/items/${contentId}`);
export const reorderListItems = (id, contentIds) => api.put(`/lists/${id}/items/order`, { contentIds });
