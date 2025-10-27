export interface Board {
  id: number;
  title: string;
  content: string;
  category: BoardCategory;
  imageUrl?: string;
  createdAt: string;
  author?: string;
}

export interface BoardListResponse {
  content: Board[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export type BoardCategory = 'NOTICE' | 'FREE' | 'QNA' | 'ETC';

export interface CreateBoardRequest {
  title: string;
  content: string;
  category: BoardCategory;
  file?: File;
}

export interface UpdateBoardRequest {
  title?: string;
  content?: string;
  category?: BoardCategory;
  file?: File;
}

export interface CategoriesResponse {
  NOTICE: string;
  FREE: string;
  QNA: string;
  ETC: string;
}