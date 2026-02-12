export interface CommonCode {
  id: number;
  groupCode: string;
  groupName: string;
  code: string;
  codeName: string;
  description: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommonCodeRequest {
  groupCode: string;
  groupName: string;
  code: string;
  codeName: string;
  description?: string;
  sortOrder?: number;
}

export interface UpdateCommonCodeRequest {
  groupName?: string;
  codeName?: string;
  description?: string;
  sortOrder?: number;
  active?: boolean;
}
