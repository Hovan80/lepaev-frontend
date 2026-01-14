import axios from 'axios';
import type { NewsItem, CreateNewsDto } from '../types/news';

const API_BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const newsApi = {
  // Получить все новости
  getAllNews: async (): Promise<NewsItem[]> => {
    const response = await api.get<NewsItem[]>('/news');
    return response.data;
  },

  // Создать новость
  createNews: async (data: CreateNewsDto): Promise<NewsItem> => {
    const response = await api.post<NewsItem>('/news', data);
    return response.data;
  },

  // Удалить новость
  deleteNews: async (id: number): Promise<void> => {
    await api.delete(`/news/${id}`);
  },
};