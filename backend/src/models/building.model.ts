// backend/src/models/building.model.ts

export enum BuildingType {
  MALE = 1,
  FEMALE = 2,
  MIXED = 3
}

export enum BuildingStatus {
  DISABLED = 0,
  ENABLED = 1
}

export interface Building {
  id: number;
  name: string;
  code: string;
  campus?: string;
  type: BuildingType;
  address?: string;
  longitude?: number;
  latitude?: number;
  managerName?: string;
  managerPhone?: string;
  managerUserId?: number;
  totalDorms: number;
  totalBeds: number;
  occupiedBeds: number;
  status: BuildingStatus;
  createUser?: number;
  createTime: string;
  updateTime: string;
  deleted: number;
}

export enum DormitoryStatus {
  EMPTY = 0,
  FULL = 1,
  AVAILABLE = 2
}

export interface Dormitory {
  id: number;
  buildingId: number;
  roomNo: string;
  floor?: number;
  capacity: number;
  occupiedCount: number;
  status: DormitoryStatus;
  createUser?: number;
  createTime: string;
  updateTime: string;
  deleted: number;
}

export enum StudentDormStatus {
  OCCUPIED = 0,
  CHECKED_OUT = 1
}

export enum CheckOutType {
  STUDENT_APPLY = 1,
  ADMIN_HANDLE = 2
}

export interface StudentDorm {
  id: number;
  studentId: number;
  studentNo: string;
  studentName?: string;
  dormitoryId: number;
  checkInDate: string;
  checkOutDate?: string;
  checkOutType?: CheckOutType;
  checkOutOperator?: number;
  status: StudentDormStatus;
  createUser?: number;
  createTime: string;
  updateTime: string;
  deleted: number;
}

export interface BuildingQueryParams {
  page?: number;
  size?: number;
  keyword?: string;
  campus?: string;
  type?: BuildingType;
  status?: BuildingStatus;
}

export interface DormitoryQueryParams {
  page?: number;
  size?: number;
  buildingId?: number;
  floor?: number;
  status?: DormitoryStatus;
  keyword?: string;
}

export interface StudentDormQueryParams {
  page?: number;
  size?: number;
  buildingId?: number;
  dormitoryId?: number;
  studentNo?: string;
  status?: StudentDormStatus;
}
