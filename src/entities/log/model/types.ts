export interface AccessLog {
  id: number;
  username: string;
  requestUrl: string;
  httpMethod: string;
  ipAddress: string;
  userAgent: string;
  responseStatus: number;
  requestedAt: string;
}

export interface PageViewCount {
  id: number;
  pageUrl: string;
  viewDate: string;
  viewCount: number;
}
