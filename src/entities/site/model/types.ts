export interface SiteComponent {
  id: number;
  componentId: number;
  componentName: string;
  region: string;
  sortOrder: number;
  customCss?: string;
  customConfig?: string;
}

export interface Site {
  id: number;
  name: string;
  description: string;
  domain: string;
  layoutId: number;
  layoutName: string;
  ownerId: number;
  ownerName: string;
  active: boolean;
  components: SiteComponent[];
  createdAt: string;
  updatedAt: string;
}

export interface SiteComponentRequest {
  componentId: number;
  region: string;
  sortOrder: number;
  customCss?: string;
  customConfig?: string;
}

export interface CreateSiteRequest {
  name: string;
  description?: string;
  domain: string;
  layoutId: number;
  components?: SiteComponentRequest[];
}

export interface UpdateSiteRequest {
  name?: string;
  description?: string;
  domain?: string;
  layoutId?: number;
  active?: boolean;
  components?: SiteComponentRequest[];
}
