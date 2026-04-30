// backend/src/models/batch.model.ts

/**
 * 批次状态枚举
 */
export enum BatchStatus {
  NOT_STARTED = 0,   // 未开始
  IN_PROGRESS = 1,   // 进行中
  ENDED = 2,         // 已结束
  ARCHIVED = 3       // 已归档
}

/**
 * 学生状态枚举
 */
export enum BatchStudentStatus {
  NOT_STARTED = 0,   // 未开始
  IN_PROGRESS = 1,   // 进行中
  COMPLETED = 2      // 已完成
}

/**
 * 批次基础信息
 */
export interface Batch {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: BatchStatus;
  studentTypes: string[];
  description?: string;
  studentCount: number;
  completedCount: number;
  createUser?: number;
  createTime: string;
  updateTime: string;
  deleted: number;
}

/**
 * 批次与学生关联
 */
export interface BatchStudent {
  id: number;
  batchId: number;
  studentId: number;
  studentNo: string;
  studentName?: string;
  studentType: string;
  department?: string;
  major?: string;
  className?: string;
  status: BatchStudentStatus;
  progress: number;
  createUser?: number;
  createTime: string;
  updateTime: string;
  deleted: number;
}

/**
 * 批次查询参数
 */
export interface BatchQueryParams {
  page?: number;
  size?: number;
  keyword?: string;
  status?: BatchStatus;
  startDateFrom?: string;
  startDateTo?: string;
}

/**
 * 批次统计信息
 */
export interface BatchStatistics {
  totalBatches: number;
  activeBatches: number;
  totalStudents: number;
  completedStudents: number;
  averageProgress: number;
}
