export interface Component {
  id: number;
  name: string;
  category: string;
  description: string;
  htmlContent: string;
  cssContent: string;
  jsContent: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateComponentRequest {
  name: string;
  category: string;
  description?: string;
  htmlContent: string;
  cssContent?: string;
  jsContent?: string;
}

export interface UpdateComponentRequest {
  name?: string;
  category?: string;
  description?: string;
  htmlContent?: string;
  cssContent?: string;
  jsContent?: string;
  active?: boolean;
}
