import request from '@/utils/request';
import type {
  ProcessConfig,
  CreateProcessConfigRequest,
  UpdateProcessConfigRequest,
  ProcessConfigListResponse,
  StudentProcessStatusResponse,
  CompleteNodeResult
} from '@/types/process-engine';

// 获取流程配置列表
export function getProcessConfigList(params: {
  batchId?: number;
  studentType?: string;
  page?: number;
  size?: number;
}) {
  return request.get<{ data: ProcessConfigListResponse }>('/process/configs', { params });
}

// 获取流程配置详情
export function getProcessConfigById(id: number) {
  return request.get<{ data: ProcessConfig & { groups: any[] } }>(`/process/configs/${id}`);
}

// 创建流程配置
export function createProcessConfig(data: CreateProcessConfigRequest) {
  return request.post<{ data: ProcessConfig }>('/process/configs', data);
}

// 更新流程配置
export function updateProcessConfig(id: number, data: UpdateProcessConfigRequest) {
  return request.put<{ data: ProcessConfig }>(`/process/configs/${id}`, data);
}

// 删除流程配置
export function deleteProcessConfig(id: number) {
  return request.delete(`/process/configs/${id}`);
}

// 获取学生流程状态
export function getStudentProcessStatus(studentId: number, batchId: number) {
  return request.get<{ data: StudentProcessStatusResponse }>(`/process/student/${studentId}/status`, {
    params: { batchId }
  });
}

// 开始办理节点
export function startProcessNode(nodeId: number, studentId: number, batchId: number) {
  return request.post(`/process/nodes/${nodeId}/start`, { studentId, batchId });
}

// 完成节点
export function completeProcessNode(
  nodeId: number,
  studentId: number,
  batchId: number,
  remark?: string
) {
  return request.post<{ data: CompleteNodeResult }>(`/process/nodes/${nodeId}/complete`, {
    studentId,
    batchId,
    remark
  });
}

// 跳过节点
export function skipProcessNode(
  nodeId: number,
  studentId: number,
  batchId: number,
  reason?: string
) {
  return request.post(`/process/nodes/${nodeId}/skip`, { studentId, batchId, reason });
}

// 重置节点
export function resetProcessNode(
  nodeId: number,
  studentId: number,
  batchId: number,
  reason?: string
) {
  return request.post(`/process/nodes/${nodeId}/reset`, { studentId, batchId, reason });
}

// 初始化学生流程
export function initStudentProcess(studentId: number, batchId: number, studentType: string) {
  return request.post('/process/init', { studentId, batchId, studentType });
}
