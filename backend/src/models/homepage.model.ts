// backend/src/models/homepage.model.ts

export interface HomepageConfig {
  id: number;
  batchId: number;
  title: string;
  welcome: string;
  showBanner: boolean;
  showProgress: boolean;
  showStats: boolean;
  isDefault: boolean;
  status: number;
  createUser?: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface HomepageService {
  id: number;
  configId: number;
  name: string;
  icon: string;
  description?: string;
  type: 'internal' | 'external';
  link: string;
  visible: boolean;
  sortOrder: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface HomepageAnnouncement {
  id: number;
  configId: number;
  title: string;
  content?: string;
  position: 'top' | 'banner' | 'popup';
  startTime?: string;
  endTime?: string;
  isActive: boolean;
  sortOrder: number;
  createTime?: string;
  updateTime?: string;
  deleted?: number;
}

export interface HomepageFullConfig {
  config: HomepageConfig;
  services: HomepageService[];
  announcements: HomepageAnnouncement[];
}

export interface HomepageQueryParams {
  page?: number;
  size?: number;
  batchId?: number;
  status?: number;
}
