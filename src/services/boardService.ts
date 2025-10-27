import { CreateBoardRequest, UpdateBoardRequest, BoardListResponse, CategoriesResponse } from '../types/board';
import { api } from './api';

export const boardService = {
  getBoards: (page: number = 0, size: number = 10): Promise<{ data: BoardListResponse }> => {
    return api.get(`/boards?page=${page}&size=${size}`);
  },

  getBoard: (id: number): Promise<{ data: any }> => {
    return api.get(`/boards/${id}`);
  },

 // boardService.ts (only the two functions)
createBoard: (boardData: CreateBoardRequest): Promise<{ data: { id: number } }> => {
  const formData = new FormData();

  // make request part a JSON blob (so the part has type application/json)
  const jsonBlob = new Blob([JSON.stringify({
    title: boardData.title,
    content: boardData.content,
    category: boardData.category
  })], { type: "application/json" });

  formData.append('request', jsonBlob);

  if (boardData.file) {
    formData.append('file', boardData.file);
  }

  // Do NOT set explicit Content-Type; let the browser set multipart boundary
  return api.post('/boards', formData, {
    headers: {
      'Content-Type': undefined
    }
  });
},
updateBoard: (id: number, boardData: UpdateBoardRequest): Promise<any> => {
  const formData = new FormData();

  // Make the 'request' part a JSON Blob so its part type is application/json
  const payload = {
    ...(boardData.title !== undefined && { title: boardData.title }),
    ...(boardData.content !== undefined && { content: boardData.content }),
    ...(boardData.category !== undefined && { category: boardData.category ?? 'NOTICE' }),
  };

  const jsonBlob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  formData.append('request', jsonBlob);

  if (boardData.file) {
    formData.append('file', boardData.file);
  }

  // DO NOT set Content-Type here. Let the browser set the multipart boundary.
  return api.patch(`/boards/${id}`, formData);
},



  deleteBoard: (id: number): Promise<any> => {
    return api.delete(`/boards/${id}`);
  },

  getCategories: (): Promise<{ data: CategoriesResponse }> => {
    return api.get('/boards/categories');
  },
};