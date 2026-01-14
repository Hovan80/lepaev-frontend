export interface NewsItem {
  id: number;
  username: string;
  content: string;
  createdAt: string;
}

export interface CreateNewsDto {
  username: string;
  content: string;
}