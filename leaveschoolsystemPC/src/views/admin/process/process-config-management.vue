<template>
  <div class="process-config-management">
    <!-- 左侧配置列表 -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h3>流程配置列表</h3>
        <el-button type="primary" size="small" @click="handleCreate">
          <el-icon><Plus /></el-icon> 新建
        </el-button>
      </div>
      <div class="process-list">
        <div
          v-for="config in tableData"
          :key="config.id"
          class="process-item"
          :class="{ active: currentConfig?.id === config.id }"
          @click="selectProcess(config)"
        >
          <div class="process-item-header">
            <span class="process-name">{{ config.name }}</span>
            <el-tag :type="config.studentType === 'undergraduate' ? 'primary' : 'success'" size="small">
              {{ studentTypeMap[config.studentType] }}
            </el-tag>
          </div>
          <div class="process-info">
            <span>{{ config.batchName }}</span>
            <span>{{ config.groups?.length || 0 }}个分组</span>
          </div>
          <div class="process-actions">
            <el-button type="primary" link @click.stop="handleEdit(config)">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button type="danger" link @click.stop="handleDelete(config)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </aside>

    <!-- 右侧编辑区 -->
    <main class="content">
      <!-- 空状态 -->
      <div v-if="!currentConfig" class="empty-state">
        <el-empty description="请从左侧选择一个流程配置，或创建新的配置" />
      </div>

      <!-- 配置编辑区 -->
      <div v-else class="config-form">
        <!-- 头部操作 -->
        <div class="form-header">
          <h2>{{ currentConfig.name }}</h2>
          <div class="header-actions">
            <el-button @click="handlePreview">
              <el-icon><View /></el-icon> 预览流程
            </el-button>
            <el-button type="primary" @click="handleSave">
              <el-icon><Check /></el-icon> 保存配置
            </el-button>
          </div>
        </div>

        <!-- 基本信息 -->
        <el-card class="section-card">
          <template #header>
            <div class="section-header">
              <span>基本信息</span>
              <el-switch v-model="currentConfig.status" :active-value="1" :inactive-value="0" />
            </div>
          </template>
          <el-form :model="currentConfig" label-width="100px">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="流程名称">
                  <el-input v-model="currentConfig.name" placeholder="请输入流程名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="学生类型">
                  <el-select v-model="currentConfig.studentType" placeholder="选择学生类型" style="width: 100%">
                    <el-option label="本科生" value="undergraduate" />
                    <el-option label="研究生" value="postgraduate" />
                    <el-option label="博士生" value="doctor" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="所属批次">
                  <el-select v-model="currentConfig.batchId" placeholder="选择批次" style="width: 100%">
                    <el-option label="2024届毕业生离校" :value="1" />
                    <el-option label="2023届毕业生离校" :value="2" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="流程描述">
              <el-input v-model="currentConfig.description" type="textarea" :rows="2" placeholder="请输入流程描述" />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 流程分组与节点 -->
        <el-card class="section-card">
          <template #header>
            <div class="section-header">
              <span>流程分组与节点</span>
              <el-button type="primary" size="small" @click="addGroup">
                <el-icon><Plus /></el-icon> 添加分组
              </el-button>
            </div>
          </template>

          <div class="groups-container">
            <template v-for="(group, groupIndex) in currentConfig.groups" :key="group.id">
              <!-- 分组卡片 -->
              <div class="group-card">
                <div class="group-header">
                  <div class="group-title">
                    <span class="group-number">{{ groupIndex + 1 }}</span>
                    <el-input v-model="group.name" placeholder="分组名称" class="group-name-input" />
                  </div>
                  <el-button type="danger" link size="small" @click="deleteGroup(groupIndex)">
                    <el-icon><Delete /></el-icon> 删除分组
                  </el-button>
                </div>

                <!-- 节点列表 -->
                <div class="nodes-list">
                  <div
                    v-for="(node, nodeIndex) in group.nodes"
                    :key="node.id"
                    class="node-item"
                    draggable="true"
                    @dragstart="handleDragStart($event, groupIndex, nodeIndex)"
                    @dragover.prevent
                    @drop="handleDrop($event, groupIndex, nodeIndex)"
                  >
                    <div class="node-header">
                      <div class="node-icon">{{ getNodeIcon(node.moduleCode) }}</div>
                      <div class="node-actions">
                        <el-button type="primary" link @click="editNode(groupIndex, nodeIndex)">
                          <el-icon><Edit /></el-icon>
                        </el-button>
                        <el-button type="danger" link @click="deleteNode(groupIndex, nodeIndex)">
                          <el-icon><Delete /></el-icon>
                        </el-button>
                      </div>
                    </div>
                    <div class="node-name">{{ node.name }}</div>
                    <div class="node-code">{{ node.moduleCode }}</div>
                    <div class="node-meta">
                      <el-tag :type="node.isRequired ? 'danger' : 'success'" size="small">
                        {{ node.isRequired ? '必填' : '可选' }}
                      </el-tag>
                      <el-tag :type="getProcessTypeTagType(node.processType)" size="small">
                        {{ getProcessTypeText(node.processType) }}
                      </el-tag>
                    </div>
                  </div>

                  <!-- 添加节点按钮 -->
                  <div class="add-node-btn" @click="showAddNodeDialog(groupIndex)">
                    <el-icon><Plus /></el-icon> 添加节点
                  </div>
                </div>
              </div>

              <!-- 分组连接线 -->
              <div v-if="groupIndex < currentConfig.groups.length - 1" class="group-connector">
                <div class="connector-line" />
              </div>
            </template>
          </div>
        </el-card>
      </div>
    </main>

    <!-- 新建流程配置弹窗 -->
    <el-dialog v-model="showCreateDialog" title="新建流程配置" width="500px" destroy-on-close>
      <el-form :model="newConfigForm" label-width="100px">
        <el-form-item label="流程名称" required>
          <el-input v-model="newConfigForm.name" placeholder="请输入流程名称" />
        </el-form-item>
        <el-form-item label="所属批次" required>
          <el-select v-model="newConfigForm.batchId" placeholder="选择批次" style="width: 100%">
            <el-option label="2024届毕业生离校" :value="1" />
            <el-option label="2023届毕业生离校" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="学生类型" required>
          <el-select v-model="newConfigForm.studentType" placeholder="选择学生类型" style="width: 100%">
            <el-option label="本科生" value="undergraduate" />
            <el-option label="研究生" value="postgraduate" />
            <el-option label="博士生" value="doctor" />
          </el-select>
        </el-form-item>
        <el-form-item label="流程描述">
          <el-input v-model="newConfigForm.description" type="textarea" :rows="3" placeholder="请输入流程描述（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmCreate">创建</el-button>
      </template>
    </el-dialog>

    <!-- 添加节点弹窗 -->
    <el-dialog v-model="showAddNodeDialogVisible" title="添加流程节点" width="650px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="选择模块">
          <div class="module-grid">
            <div
              v-for="module in availableModules"
              :key="module.moduleCode"
              class="module-item"
              :class="{ selected: selectedModule?.moduleCode === module.moduleCode }"
              @click="selectModule(module)"
            >
              <div class="module-icon">{{ module.icon }}</div>
              <div class="module-name">{{ module.moduleName }}</div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="是否必填">
          <el-switch v-model="newNodeForm.isRequired" active-text="是" inactive-text="否" />
        </el-form-item>
        <el-form-item label="办理方式">
          <el-radio-group v-model="newNodeForm.processType">
            <el-radio :value="1">自动办理</el-radio>
            <el-radio :value="2">学生自办</el-radio>
            <el-radio :value="3">后台办理</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 自动办理配置 -->
        <template v-if="newNodeForm.processType === 1">
          <el-form-item label="自动判定规则">
            <el-select v-model="newNodeForm.autoRule" style="width: 100%">
              <el-option label="对接系统接口查询" value="api" />
              <el-option label="数据表查询" value="table" />
              <el-option label="自定义SQL" value="sql" />
            </el-select>
          </el-form-item>
          <el-form-item label="通过条件">
            <el-input v-model="newNodeForm.passCondition" placeholder="如：debt = 0" />
          </el-form-item>
        </template>

        <!-- 学生自办配置 -->
        <template v-if="newNodeForm.processType === 2">
          <el-form-item label="办理说明">
            <el-input v-model="newNodeForm.description" type="textarea" :rows="2" placeholder="请输入办理说明" />
          </el-form-item>
          <el-form-item label="需要上传材料">
            <el-switch v-model="newNodeForm.requireUpload" />
          </el-form-item>
          <el-form-item label="上传材料说明" v-if="newNodeForm.requireUpload">
            <el-input v-model="newNodeForm.uploadDesc" placeholder="请上传XXX证明文件" />
          </el-form-item>
        </template>

        <!-- 后台办理配置 -->
        <template v-if="newNodeForm.processType === 3">
          <el-form-item label="办理部门">
            <el-select v-model="newNodeForm.department" style="width: 100%">
              <el-option label="教务处" value="academic" />
              <el-option label="图书馆" value="library" />
              <el-option label="宿管中心" value="dormitory" />
              <el-option label="财务处" value="finance" />
              <el-option label="网络中心" value="network" />
            </el-select>
          </el-form-item>
          <el-form-item label="办理地点">
            <el-input v-model="newNodeForm.location" placeholder="如：图书馆一楼大厅" />
          </el-form-item>
          <el-form-item label="联系电话">
            <el-input v-model="newNodeForm.phone" placeholder="办理咨询电话" />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="showAddNodeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddNode">添加</el-button>
      </template>
    </el-dialog>

    <!-- 预览弹窗 -->
    <el-dialog v-model="showPreviewDialog" title="流程预览" width="500px" destroy-on-close>
      <div v-if="currentConfig" class="preview-content">
        <h4>{{ currentConfig.name }}</h4>
        <div v-for="(group, index) in currentConfig.groups" :key="index" class="preview-group">
          <div class="preview-group-title">【分组{{ index + 1 }}】{{ group.name }}</div>
          <div v-for="node in group.nodes" :key="node.id" class="preview-node">
            <span>{{ getNodeIcon(node.moduleCode) }}</span>
            <span>{{ node.name }}</span>
            <el-tag :type="node.isRequired ? 'danger' : 'success'" size="small">
              {{ node.isRequired ? '必填' : '可选' }}
            </el-tag>
            <el-tag :type="getProcessTypeTagType(node.processType)" size="small">
              {{ getProcessTypeText(node.processType) }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 编辑节点弹窗 -->
    <el-dialog v-model="showEditNodeDialog" title="编辑节点" width="650px" destroy-on-close>
      <el-form :model="editNodeForm" label-width="100px">
        <el-form-item label="选择模块">
          <div class="module-grid">
            <div
              v-for="module in availableModules"
              :key="module.moduleCode"
              class="module-item"
              :class="{ selected: editNodeForm.moduleCode === module.moduleCode }"
              @click="selectEditModule(module)"
            >
              <div class="module-icon">{{ module.icon }}</div>
              <div class="module-name">{{ module.moduleName }}</div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="节点名称">
          <el-input v-model="editNodeForm.name" placeholder="请输入节点名称" />
        </el-form-item>
        <el-form-item label="是否必填">
          <el-switch v-model="editNodeForm.isRequired" active-text="是" inactive-text="否" />
        </el-form-item>
        <el-form-item label="办理方式">
          <el-radio-group v-model="editNodeForm.processType">
            <el-radio :value="1">自动办理</el-radio>
            <el-radio :value="2">学生自办</el-radio>
            <el-radio :value="3">后台办理</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 自动办理配置 -->
        <template v-if="editNodeForm.processType === 1">
          <el-form-item label="自动判定规则">
            <el-select v-model="editNodeForm.autoRule" style="width: 100%">
              <el-option label="对接系统接口查询" value="api" />
              <el-option label="数据表查询" value="table" />
              <el-option label="自定义SQL" value="sql" />
            </el-select>
          </el-form-item>
          <el-form-item label="通过条件">
            <el-input v-model="editNodeForm.passCondition" placeholder="如：debt = 0" />
          </el-form-item>
        </template>

        <!-- 学生自办配置 -->
        <template v-if="editNodeForm.processType === 2">
          <el-form-item label="办理说明">
            <el-input v-model="editNodeForm.description" type="textarea" :rows="2" placeholder="请输入办理说明" />
          </el-form-item>
          <el-form-item label="需要上传材料">
            <el-switch v-model="editNodeForm.requireUpload" />
          </el-form-item>
          <el-form-item label="上传材料说明" v-if="editNodeForm.requireUpload">
            <el-input v-model="editNodeForm.uploadDesc" placeholder="请上传XXX证明文件" />
          </el-form-item>
        </template>

        <!-- 后台办理配置 -->
        <template v-if="editNodeForm.processType === 3">
          <el-form-item label="办理部门">
            <el-select v-model="editNodeForm.department" style="width: 100%">
              <el-option label="教务处" value="academic" />
              <el-option label="图书馆" value="library" />
              <el-option label="宿管中心" value="dormitory" />
              <el-option label="财务处" value="finance" />
              <el-option label="网络中心" value="network" />
            </el-select>
          </el-form-item>
          <el-form-item label="办理地点">
            <el-input v-model="editNodeForm.location" placeholder="如：图书馆一楼大厅" />
          </el-form-item>
          <el-form-item label="联系电话">
            <el-input v-model="editNodeForm.phone" placeholder="办理咨询电话" />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="showEditNodeDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmEditNode">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Edit,
  Delete,
  View,
  Check
} from '@element-plus/icons-vue'

interface ProcessNode {
  id: string
  moduleCode: string
  name: string
  isRequired: boolean
  processType: number
  // 自动办理配置
  autoRule?: string
  passCondition?: string
  // 学生自办配置
  description?: string
  requireUpload?: boolean
  uploadDesc?: string
  // 后台办理配置
  department?: string
  location?: string
  phone?: string
}

interface ProcessGroup {
  id: string
  name: string
  order: number
  nodes: ProcessNode[]
}

interface ProcessConfig {
  id: number
  name: string
  batchId: number
  batchName: string
  studentType: string
  status: number
  description: string
  groups: ProcessGroup[]
}

interface AvailableModule {
  moduleCode: string
  moduleName: string
  icon: string
  isRequired: boolean
}

// 学生类型映射
const studentTypeMap: Record<string, string> = {
  undergraduate: '本科',
  postgraduate: '研究生',
  doctor: '博士'
}

// 12个默认模块（来自模块配置）
const defaultModules: AvailableModule[] = [
  { moduleCode: 'LIBRARY', moduleName: '图书馆', icon: '📚', isRequired: true },
  { moduleCode: 'DORMITORY', moduleName: '退寝办理', icon: '🏠', isRequired: true },
  { moduleCode: 'CERTIFICATE', moduleName: '证书领取', icon: '📜', isRequired: true },
  { moduleCode: 'PARTY', moduleName: '党团关系', icon: '🚩', isRequired: false },
  { moduleCode: 'HOUSEHOLD', moduleName: '户口迁移', icon: '🏠', isRequired: false },
  { moduleCode: 'CARD', moduleName: '校园卡', icon: '💳', isRequired: false },
  { moduleCode: 'STUDENT_ID', moduleName: '学生证', icon: '🎓', isRequired: false },
  { moduleCode: 'SPORTS', moduleName: '体育器材', icon: '⚽', isRequired: false },
  { moduleCode: 'LAB', moduleName: '实验设备', icon: '🔬', isRequired: false },
  { moduleCode: 'ALUMNI', moduleName: '校友联络', icon: '🏥', isRequired: false },
  { moduleCode: 'ARCHIVE', moduleName: '档案转递', icon: '📁', isRequired: true },
  { moduleCode: 'INTERNSHIP', moduleName: '实习就业', icon: '💼', isRequired: false }
]

// 3个固定模块（流程中必须存在）
const fixedModules: AvailableModule[] = [
  { moduleCode: 'INFO_CONFIRM', moduleName: '信息确认', icon: '👤', isRequired: true },
  { moduleCode: 'FINANCE', moduleName: '财务清算', icon: '💰', isRequired: true },
  { moduleCode: 'COMPLETION', moduleName: '离校办结', icon: '✅', isRequired: true }
]

// 可用模块列表 = 12个默认模块 + 3个固定模块
const availableModules: AvailableModule[] = [...defaultModules, ...fixedModules]

// 流程配置列表
const tableData = ref<ProcessConfig[]>([
  {
    id: 1,
    name: '本科生离校流程',
    batchId: 1,
    batchName: '2024届毕业生离校',
    studentType: 'undergraduate',
    status: 1,
    description: '2024届本科生离校办理流程',
    groups: [
      {
        id: 'g1',
        name: '基础确认',
        order: 1,
        nodes: [
          { id: 'n1', moduleCode: 'INFO_CONFIRM', name: '信息确认', isRequired: true, processType: 2 },
          { id: 'n2', moduleCode: 'FINANCE', name: '财务清算', isRequired: true, processType: 1, autoRule: 'api', passCondition: 'debt = 0' }
        ]
      },
      {
        id: 'g2',
        name: '清算办理',
        order: 2,
        nodes: [
          { id: 'n3', moduleCode: 'LIBRARY', name: '图书馆', isRequired: true, processType: 1, autoRule: 'api', passCondition: 'book_borrowed = 0' },
          { id: 'n4', moduleCode: 'DORMITORY', name: '退寝办理', isRequired: true, processType: 3, department: 'dormitory', location: '宿管中心', phone: '0571-88888888' }
        ]
      },
      {
        id: 'g3',
        name: '最终办理',
        order: 3,
        nodes: [
          { id: 'n5', moduleCode: 'CERTIFICATE', name: '证书领取', isRequired: true, processType: 3, department: 'academic', location: '教务处大厅', phone: '0571-88888887' },
          { id: 'n6', moduleCode: 'COMPLETION', name: '离校办结', isRequired: true, processType: 1, autoRule: 'api', passCondition: 'all_cleared = 1' }
        ]
      }
    ]
  },
  {
    id: 2,
    name: '研究生离校流程',
    batchId: 1,
    batchName: '2024届毕业生离校',
    studentType: 'postgraduate',
    status: 1,
    description: '2024届研究生离校办理流程',
    groups: [
      {
        id: 'g4',
        name: '基础确认',
        order: 1,
        nodes: [
          { id: 'n7', moduleCode: 'INFO_CONFIRM', name: '信息确认', isRequired: true, processType: 2 },
          { id: 'n8', moduleCode: 'FINANCE', name: '财务清算', isRequired: true, processType: 1, autoRule: 'api', passCondition: 'debt = 0' },
          { id: 'n9', moduleCode: 'LAB', name: '实验设备', isRequired: true, processType: 2, description: '请确认实验设备已归还' }
        ]
      },
      {
        id: 'g5',
        name: '最终办理',
        order: 2,
        nodes: [
          { id: 'n10', moduleCode: 'CERTIFICATE', name: '证书领取', isRequired: true, processType: 3, department: 'academic', location: '教务处大厅', phone: '0571-88888887' },
          { id: 'n11', moduleCode: 'COMPLETION', name: '离校办结', isRequired: true, processType: 1, autoRule: 'api', passCondition: 'all_cleared = 1' }
        ]
      }
    ]
  }
])

// 当前选中的配置
const currentConfig = ref<ProcessConfig | null>(null)

// 弹窗控制
const showCreateDialog = ref(false)
const showAddNodeDialogVisible = ref(false)
const showPreviewDialog = ref(false)
const showEditNodeDialog = ref(false)
const currentGroupIndex = ref(-1)
const selectedModule = ref<AvailableModule | null>(null)

// 添加节点表单
const newNodeForm = reactive({
  isRequired: true,
  processType: 2,
  // 自动办理
  autoRule: 'api',
  passCondition: '',
  // 学生自办
  description: '',
  requireUpload: false,
  uploadDesc: '',
  // 后台办理
  department: '',
  location: '',
  phone: ''
})

// 编辑节点表单
const editNodeForm = reactive({
  groupIndex: -1,
  nodeIndex: -1,
  name: '',
  moduleCode: '',
  isRequired: true,
  processType: 2,
  // 自动办理
  autoRule: 'api',
  passCondition: '',
  // 学生自办
  description: '',
  requireUpload: false,
  uploadDesc: '',
  // 后台办理
  department: '',
  location: '',
  phone: ''
})

// 获取办理方式文本
const getProcessTypeText = (processType?: number) => {
  const typeMap: Record<number, string> = {
    1: '自动',
    2: '自办',
    3: '后台'
  }
  return typeMap[processType || 2] || '自办'
}

// 获取办理方式标签类型
const getProcessTypeTagType = (processType?: number) => {
  const typeMap: Record<number, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    1: 'success',
    2: 'primary',
    3: 'warning'
  }
  return typeMap[processType || 2] || 'primary'
}

// 新建表单
const newConfigForm = reactive({
  name: '',
  batchId: null as number | null,
  studentType: 'undergraduate',
  description: ''
})

// 拖拽相关
let dragSource: { groupIndex: number; nodeIndex: number } | null = null

// 获取节点图标
const getNodeIcon = (moduleCode: string) => {
  const module = availableModules.find(m => m.moduleCode === moduleCode)
  return module?.icon || '📄'
}

// 选择流程配置
const selectProcess = (config: ProcessConfig) => {
  currentConfig.value = JSON.parse(JSON.stringify(config))
}

// 创建流程配置
const handleCreate = () => {
  newConfigForm.name = ''
  newConfigForm.batchId = null
  newConfigForm.studentType = 'undergraduate'
  newConfigForm.description = ''
  showCreateDialog.value = true
}

const confirmCreate = () => {
  if (!newConfigForm.name) {
    ElMessage.error('请输入流程名称')
    return
  }
  if (!newConfigForm.batchId) {
    ElMessage.error('请选择所属批次')
    return
  }

  const newConfig: ProcessConfig = {
    id: Date.now(),
    name: newConfigForm.name,
    batchId: newConfigForm.batchId,
    batchName: newConfigForm.batchId === 1 ? '2024届毕业生离校' : '2023届毕业生离校',
    studentType: newConfigForm.studentType,
    status: 1,
    description: newConfigForm.description,
    groups: []
  }

  tableData.value.push(newConfig)
  selectProcess(newConfig)
  showCreateDialog.value = false
  ElMessage.success('创建成功')
}

// 编辑流程配置
const handleEdit = (config: ProcessConfig) => {
  selectProcess(config)
}

// 删除流程配置
const handleDelete = async (config: ProcessConfig) => {
  try {
    await ElMessageBox.confirm(`确定要删除流程配置 "${config.name}" 吗？`, '警告', {
      type: 'warning'
    })
    tableData.value = tableData.value.filter(c => c.id !== config.id)
    if (currentConfig.value?.id === config.id) {
      currentConfig.value = null
    }
    ElMessage.success('删除成功')
  } catch {
    // 取消
  }
}

// 添加分组
const addGroup = () => {
  if (!currentConfig.value) return
  currentConfig.value.groups.push({
    id: 'g' + Date.now(),
    name: '新分组',
    order: currentConfig.value.groups.length + 1,
    nodes: []
  })
}

// 删除分组
const deleteGroup = async (index: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个分组吗？分组内的节点也会被删除。', '警告', {
      type: 'warning'
    })
    currentConfig.value!.groups = currentConfig.value!.groups.filter((_, idx) => idx !== index)
    currentConfig.value!.groups.forEach((g, i) => {
      g.order = i + 1
    })
    ElMessage.success('删除成功')
  } catch {
    // 取消
  }
}

// 显示添加节点弹窗
const showAddNodeDialog = (groupIndex: number) => {
  currentGroupIndex.value = groupIndex
  selectedModule.value = null
  // 重置表单
  newNodeForm.isRequired = true
  newNodeForm.processType = 2
  newNodeForm.autoRule = 'api'
  newNodeForm.passCondition = ''
  newNodeForm.description = ''
  newNodeForm.requireUpload = false
  newNodeForm.uploadDesc = ''
  newNodeForm.department = ''
  newNodeForm.location = ''
  newNodeForm.phone = ''
  showAddNodeDialogVisible.value = true
}

// 选择模块
const selectModule = (module: AvailableModule) => {
  selectedModule.value = module
}

// 确认添加节点
const confirmAddNode = () => {
  if (!selectedModule.value) {
    ElMessage.error('请选择模块')
    return
  }

  const group = currentConfig.value!.groups[currentGroupIndex.value]
  const newNode: ProcessNode = {
    id: 'n' + Date.now(),
    moduleCode: selectedModule.value.moduleCode,
    name: selectedModule.value.moduleName,
    isRequired: newNodeForm.isRequired,
    processType: newNodeForm.processType
  }

  // 根据办理方式添加对应配置
  if (newNodeForm.processType === 1) {
    // 自动办理
    newNode.autoRule = newNodeForm.autoRule
    newNode.passCondition = newNodeForm.passCondition
  } else if (newNodeForm.processType === 2) {
    // 学生自办
    newNode.description = newNodeForm.description
    newNode.requireUpload = newNodeForm.requireUpload
    newNode.uploadDesc = newNodeForm.uploadDesc
  } else if (newNodeForm.processType === 3) {
    // 后台办理
    newNode.department = newNodeForm.department
    newNode.location = newNodeForm.location
    newNode.phone = newNodeForm.phone
  }

  group.nodes.push(newNode)
  showAddNodeDialogVisible.value = false
  ElMessage.success('添加成功')
}

// 编辑节点
const editNode = (groupIndex: number, nodeIndex: number) => {
  const node = currentConfig.value!.groups[groupIndex].nodes[nodeIndex]
  editNodeForm.groupIndex = groupIndex
  editNodeForm.nodeIndex = nodeIndex
  editNodeForm.name = node.name
  editNodeForm.moduleCode = node.moduleCode
  editNodeForm.isRequired = node.isRequired
  editNodeForm.processType = node.processType || 2
  // 加载自动办理配置
  editNodeForm.autoRule = node.autoRule || 'api'
  editNodeForm.passCondition = node.passCondition || ''
  // 加载学生自办配置
  editNodeForm.description = node.description || ''
  editNodeForm.requireUpload = node.requireUpload || false
  editNodeForm.uploadDesc = node.uploadDesc || ''
  // 加载后台办理配置
  editNodeForm.department = node.department || ''
  editNodeForm.location = node.location || ''
  editNodeForm.phone = node.phone || ''
  showEditNodeDialog.value = true
}

// 选择编辑模块
const selectEditModule = (module: AvailableModule) => {
  editNodeForm.moduleCode = module.moduleCode
  editNodeForm.name = module.moduleName
}

// 确认编辑节点
const confirmEditNode = () => {
  const node = currentConfig.value!.groups[editNodeForm.groupIndex].nodes[editNodeForm.nodeIndex]
  node.name = editNodeForm.name
  node.moduleCode = editNodeForm.moduleCode
  node.isRequired = editNodeForm.isRequired
  node.processType = editNodeForm.processType

  // 根据办理方式保存对应配置
  if (editNodeForm.processType === 1) {
    // 自动办理
    node.autoRule = editNodeForm.autoRule
    node.passCondition = editNodeForm.passCondition
    // 清除其他类型的配置
    delete node.description
    delete node.requireUpload
    delete node.uploadDesc
    delete node.department
    delete node.location
    delete node.phone
  } else if (editNodeForm.processType === 2) {
    // 学生自办
    node.description = editNodeForm.description
    node.requireUpload = editNodeForm.requireUpload
    node.uploadDesc = editNodeForm.uploadDesc
    // 清除其他类型的配置
    delete node.autoRule
    delete node.passCondition
    delete node.department
    delete node.location
    delete node.phone
  } else if (editNodeForm.processType === 3) {
    // 后台办理
    node.department = editNodeForm.department
    node.location = editNodeForm.location
    node.phone = editNodeForm.phone
    // 清除其他类型的配置
    delete node.autoRule
    delete node.passCondition
    delete node.description
    delete node.requireUpload
    delete node.uploadDesc
  }

  showEditNodeDialog.value = false
  ElMessage.success('更新成功')
}

// 删除节点
const deleteNode = async (groupIndex: number, nodeIndex: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个节点吗？', '警告', {
      type: 'warning'
    })
    const group = currentConfig.value!.groups[groupIndex]
    group.nodes = group.nodes.filter((_, idx) => idx !== nodeIndex)
    ElMessage.success('删除成功')
  } catch {
    // 取消
  }
}

// 拖拽处理
const handleDragStart = (e: DragEvent, groupIndex: number, nodeIndex: number) => {
  dragSource = { groupIndex, nodeIndex }
  ;(e.target as HTMLElement).classList.add('dragging')
}

const handleDrop = (e: DragEvent, groupIndex: number, nodeIndex: number) => {
  e.preventDefault()
  ;(e.target as HTMLElement).classList.remove('dragging')

  if (!dragSource) return
  if (dragSource.groupIndex !== groupIndex) return

  const nodes = currentConfig.value!.groups[groupIndex].nodes
  const movedNode = nodes[dragSource.nodeIndex]
  const newNodes = nodes.filter((_, idx) => idx !== dragSource!.nodeIndex)
  newNodes.splice(nodeIndex, 0, movedNode)
  currentConfig.value!.groups[groupIndex].nodes = newNodes

  dragSource = null
}

// 预览流程
const handlePreview = () => {
  if (!currentConfig.value) {
    ElMessage.warning('请先选择一个流程配置')
    return
  }
  showPreviewDialog.value = true
}

// 保存配置
const handleSave = () => {
  if (!currentConfig.value) return

  const index = tableData.value.findIndex(c => c.id === currentConfig.value!.id)
  if (index > -1) {
    tableData.value[index] = JSON.parse(JSON.stringify(currentConfig.value))
  }

  ElMessage.success('保存成功')
}

onMounted(() => {
  if (tableData.value.length > 0) {
    selectProcess(tableData.value[0])
  }
})
</script>

<style scoped>
.process-config-management {
  display: flex;
  height: calc(100vh - 100px);
  background: var(--bg-page);
}

.process-config-management .sidebar {
  width: 320px;
  background: var(--bg-card);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.process-config-management .sidebar .sidebar-header {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.process-config-management .sidebar .sidebar-header h3 {
  margin: 0;
  font-size: var(--font-size-base);
  font-weight: 600;
}

.process-config-management .sidebar .process-list {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-sm);
}

.process-config-management .sidebar .process-list .process-item {
  padding: 12px var(--spacing-md);
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: var(--spacing-sm);
  border: 2px solid transparent;
  transition: all var(--transition-base);
  position: relative;
}

.process-config-management .sidebar .process-list .process-item:hover {
  background: var(--bg-hover);
}

.process-config-management .sidebar .process-list .process-item:hover .process-actions {
  display: flex;
}

.process-config-management .sidebar .process-list .process-item.active {
  background: var(--color-neutral-50);
  border-color: var(--color-primary);
}

.process-config-management .sidebar .process-list .process-item .process-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.process-config-management .sidebar .process-list .process-item .process-item-header .process-name {
  font-weight: 500;
  font-size: var(--font-size-sm);
}

.process-config-management .sidebar .process-list .process-item .process-info {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  display: flex;
  gap: var(--spacing-md);
}

.process-config-management .sidebar .process-list .process-item .process-actions {
  position: absolute;
  right: var(--spacing-sm);
  top: 50%;
  transform: translateY(-50%);
  display: none;
  gap: 4px;
}

.process-config-management .content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
}

.process-config-management .content .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--color-text-tertiary);
}

.process-config-management .content .config-form .form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.process-config-management .content .config-form .form-header h2 {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: 600;
}

.process-config-management .content .config-form .form-header .header-actions {
  display: flex;
  gap: 12px;
}

.process-config-management .content .config-form .section-card {
  margin-bottom: var(--spacing-lg);
}

.process-config-management .content .config-form .section-card .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.process-config-management .groups-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.process-config-management .groups-container .group-card {
  background: var(--bg-hover);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-medium);
  padding: var(--spacing-md);
}

.process-config-management .groups-container .group-card .group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.process-config-management .groups-container .group-card .group-header .group-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.process-config-management .groups-container .group-card .group-header .group-title .group-number {
  width: 28px;
  height: 28px;
  background: var(--color-primary);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--font-size-sm);
}

.process-config-management .groups-container .group-card .group-header .group-title .group-name-input {
  width: 200px;
}

.process-config-management .groups-container .group-card .nodes-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.process-config-management .groups-container .group-card .nodes-list .node-item {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  cursor: move;
  transition: all var(--transition-base);
  position: relative;
}

.process-config-management .groups-container .group-card .nodes-list .node-item:hover {
  box-shadow: var(--shadow-hover);
  border-color: var(--color-primary);
}

.process-config-management .groups-container .group-card .nodes-list .node-item.dragging {
  opacity: 0.5;
}

.process-config-management .groups-container .group-card .nodes-list .node-item .node-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.process-config-management .groups-container .group-card .nodes-list .node-item .node-header .node-icon {
  width: 32px;
  height: 32px;
  background: var(--color-neutral-50);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
  font-size: var(--font-size-base);
}

.process-config-management .groups-container .group-card .nodes-list .node-item .node-header .node-actions {
  display: flex;
  gap: 4px;
  opacity: 1;
  transition: opacity var(--transition-base);
}

.process-config-management .groups-container .group-card .nodes-list .node-item .node-name {
  font-weight: 500;
  font-size: var(--font-size-sm);
}

.process-config-management .groups-container .group-card .nodes-list .node-item .node-code {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}

.process-config-management .groups-container .group-card .nodes-list .node-item .node-meta {
  display: flex;
  gap: var(--spacing-sm);
  align-items: center;
  flex-wrap: wrap;
}

.process-config-management .groups-container .group-card .nodes-list .add-node-btn {
  border: 1px dashed var(--border-color);
  background: var(--bg-card);
  padding: 12px;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  transition: all var(--transition-base);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
}

.process-config-management .groups-container .group-card .nodes-list .add-node-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.process-config-management .groups-container .group-connector {
  display: flex;
  justify-content: center;
  padding: var(--spacing-sm) 0;
}

.process-config-management .groups-container .group-connector .connector-line {
  width: 2px;
  height: 24px;
  background: var(--color-primary);
  position: relative;
}

.process-config-management .module-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.process-config-management .module-grid .module-item {
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: var(--spacing-md);
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-base);
}

.process-config-management .module-grid .module-item:hover {
  border-color: var(--color-primary);
  background: var(--color-neutral-50);
}

.process-config-management .module-grid .module-item.selected {
  border-color: var(--color-primary);
  background: var(--color-neutral-50);
}

.process-config-management .module-grid .module-item .module-icon {
  font-size: var(--font-size-xl);
  margin-bottom: var(--spacing-sm);
}

.process-config-management .module-grid .module-item .module-name {
  font-size: var(--font-size-sm);
}

.process-config-management .preview-content h4 {
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-base);
}

.process-config-management .preview-content .preview-group {
  margin-bottom: var(--spacing-md);
}

.process-config-management .preview-content .preview-group .preview-group-title {
  font-weight: 600;
  margin-bottom: var(--spacing-sm);
  color: var(--color-text-primary);
}

.process-config-management .preview-content .preview-group .preview-node {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  padding-left: var(--spacing-md);
  border-bottom: 1px solid var(--border-color-light);
  flex-wrap: wrap;
}
</style>
