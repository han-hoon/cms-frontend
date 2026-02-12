export interface Layout {
  id: number;
  name: string;
  description: string;
  htmlTemplate: string;
  cssContent: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLayoutRequest {
  name: string;
  description?: string;
  htmlTemplate: string;
  cssContent?: string;
}

export interface UpdateLayoutRequest {
  name?: string;
  description?: string;
  htmlTemplate?: string;
  cssContent?: string;
  active?: boolean;
}
