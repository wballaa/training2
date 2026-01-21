import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: async (data: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
  }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (data: { username: string; password: string }) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  getProfile: async (userId: number) => {
    const response = await api.get(`/auth/profile/${userId}`);
    return response.data;
  },
};

export const listApi = {
  getLists: async (params?: {
    category?: string;
    userId?: number;
    tag?: string;
    sort?: 'recent' | 'popular' | 'trending';
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/lists', { params });
    return response.data;
  },
  getList: async (id: number) => {
    const response = await api.get(`/lists/${id}`);
    return response.data;
  },
  createList: async (data: any) => {
    const response = await api.post('/lists', data);
    return response.data;
  },
  updateList: async (id: number, data: any) => {
    const response = await api.put(`/lists/${id}`, data);
    return response.data;
  },
  deleteList: async (id: number) => {
    const response = await api.delete(`/lists/${id}`);
    return response.data;
  },
};

export const socialApi = {
  voteOnItem: async (itemId: number, value: 1 | -1) => {
    const response = await api.post(`/social/items/${itemId}/vote`, { value });
    return response.data;
  },
  likeList: async (listId: number) => {
    const response = await api.post(`/social/lists/${listId}/like`);
    return response.data;
  },
  addComment: async (listId: number, content: string, parentId?: number) => {
    const response = await api.post(`/social/lists/${listId}/comments`, {
      content,
      parentId,
    });
    return response.data;
  },
  getComments: async (listId: number) => {
    const response = await api.get(`/social/lists/${listId}/comments`);
    return response.data;
  },
  deleteComment: async (commentId: number) => {
    const response = await api.delete(`/social/comments/${commentId}`);
    return response.data;
  },
  followUser: async (userId: number) => {
    const response = await api.post(`/social/users/${userId}/follow`);
    return response.data;
  },
  getFollowers: async (userId: number) => {
    const response = await api.get(`/social/users/${userId}/followers`);
    return response.data;
  },
  getFollowing: async (userId: number) => {
    const response = await api.get(`/social/users/${userId}/following`);
    return response.data;
  },
};

export default api;
