import { api } from './request'

// ============ 通用类型 ============

export interface TeacherOverview {
  totalStudents: number
  completedStudents: number
  inProgressStudents: number
  completionRate: number
  pendingModules: Array<{
    moduleCode: string
    moduleName: string
    count: number
  }>
}

export interface RecentRecord {
  recordId: number
  studentName: string
  studentNo: string
  nodeName: string
  moduleCode: string
  processTime: string
}

// 邮寄信息
export interface MailInfo {
  recipient: string
  phone: string
  address: string
}

// 代领人信息
export interface AgentInfo {
  name: string
  idCard: string
  phone: string
}

// 损坏物品项
export interface DamageItem {
  itemName: string
  damageLevel: 'minor' | 'moderate' | 'severe'
  compensationAmount: number
  photos?: string[]
}

// 办理记录
export interface ProcessRecord {
  recordId: number
  nodeName: string
  operator: string
  processTime: string
  remark?: string
}

// 学生搜索结果
export interface StudentSearchResult {
  studentNo: string
  name: string
  department: string
  major: string
  className: string
  dormitory: string
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
  completionRate: number
  processNodes: Array<{
    nodeId: number
    nodeCode: string
    nodeName: string
    groupName: string
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'LOCKED'
    canProcess: boolean
  }>
}

// 学生进度详情
export interface StudentProgress {
  studentNo: string
  name: string
  department: string
  major: string
  className: string
  dormitory: string
  overallStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
  completionRate: number
  groups: Array<{
    groupId: number
    groupName: string
    groupOrder: number
    nodes: Array<{
      nodeId: number
      nodeCode: string
      nodeName: string
      status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'LOCKED'
      canProcess: boolean
      processTime?: string
      operator?: string
      remark?: string
    }>
  }>
}

// 退寝统计
export interface CheckoutStats {
  totalRooms: number
  checkedOut: number
  pending: number
  delayed: number
  buildings: Array<{
    buildingName: string
    total: number
    checkedOut: number
    pending: number
  }>
}

// 待退寝学生
export interface PendingCheckoutStudent {
  studentNo: string
  name: string
  dormitory: string
  building: string
  room: string
}

// ============ 请求类型 ============

// 档案转接请求
export interface ArchiveProcessRequest {
  studentNo: string
  destination: string
  mailInfo?: MailInfo
  receiverInfo?: {
    organization: string
    address: string
  }
  materials?: string[]
  remark?: string
}

// 证书领取请求
export interface CertificateProcessRequest {
  studentNo: string
  certificates: string[]
  pickupMethod: 'self' | 'agent'
  agentInfo?: AgentInfo
  remark?: string
}

// 离校办结请求
export interface CompletionProcessRequest {
  studentNo: string
  remark?: string
}

// 批量退寝请求
export interface BatchCheckoutRequest {
  studentNos: string[]
  remark?: string
}

// 延迟离校登记请求
export interface DelayRegisterRequest {
  studentNo: string
  delayDate: string
  reason: string
  attachments?: string[]
}

// 损坏记录请求
export interface DamageRecordRequest {
  studentNo: string
  items: DamageItem[]
  remark?: string
}

// 通用环节办理请求
export interface GenericProcessRequest {
  studentNo: string
  batchId: number
  nodeId: number
  moduleCode: string
  formData: Record<string, any>
  checkedItems: string[]
  remark?: string
}

// ============ API ============

export const teacherApi = {
  // ===== 工作台 =====
  getOverview: () => {
    return api.get<TeacherOverview>('/teacher/overview')
  },

  getRecentRecords: () => {
    return api.get<RecentRecord[]>('/teacher/recent-records')
  },

  // ===== 办理中心 =====
  searchStudent: (code: string) => {
    return api.post<StudentSearchResult>('/teacher/student/search', { code })
  },

  // ===== 学生详情 =====
  getStudentProgress: (studentId: number) => {
    return api.get<StudentProgress>(`/process/progress/${studentId}`)
  },

  canProcessNode: (studentId: number, nodeId: number) => {
    return api.get<{ canProcess: boolean; reason?: string }>(`/process/can-process/${studentId}/${nodeId}`)
  },

  updateNodeStatus: (studentId: number, nodeId: number, data: { status: string; remark?: string }) => {
    return api.post(`/process/status/${studentId}/${nodeId}`, data)
  },

  // ===== 退寝管理 =====
  getCheckoutStats: () => {
    return api.get<CheckoutStats>('/teacher/checkout/stats')
  },

  getPendingCheckoutStudents: (building?: string) => {
    return api.get<PendingCheckoutStudent[]>('/teacher/checkout/pending', { building })
  },

  batchCheckout: (data: BatchCheckoutRequest) => {
    return api.post('/teacher/checkout/batch', data)
  },

  registerDelay: (data: DelayRegisterRequest) => {
    return api.post('/teacher/checkout/delay', data)
  },

  recordDamage: (data: DamageRecordRequest) => {
    return api.post('/teacher/checkout/damage', data)
  },

  // ===== 环节办理 =====
  processArchive: (data: ArchiveProcessRequest) => {
    return api.post('/teacher/process/archive', data)
  },

  processCertificate: (data: CertificateProcessRequest) => {
    return api.post('/teacher/process/certificate', data)
  },

  processCompletion: (data: CompletionProcessRequest) => {
    return api.post('/teacher/process/completion', data)
  },

  processGeneric: (data: GenericProcessRequest) => {
    return api.post('/teacher/process/generic', data)
  },

  // ===== 办理记录 =====
  getStudentProcessRecords: (studentNo: string) => {
    return api.get<ProcessRecord[]>(`/teacher/student/${studentNo}/records`)
  }
}
