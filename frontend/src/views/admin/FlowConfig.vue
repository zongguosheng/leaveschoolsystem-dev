<template>
  <div class="flow-config">
    <div class="page-header">
      <h1>流程配置</h1>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon> 新建流程
      </el-button>
    </div>

    <!-- 流程列表 -->
    <el-row :gutter="20">
      <el-col v-for="flow in flowList" :key="flow.id" :span="12">
        <el-card class="flow-card">
          <div class="flow-header">
            <div class="flow-title">
              <h3>{{ flow.name }}</h3>
              <el-tag size="small" :type="flow.studentType === 'undergraduate' ? 'primary' : 'success'">
                {{ flow.studentType === 'undergraduate' ? '本科生' : '研究生' }}
              </el-tag>
            </div>
            <div class="flow-actions">
              <el-button type="primary" link @click="handleEdit(flow)">编辑</el-button>
              <el-button type="danger" link @click="handleDelete(flow)">删除</el-button>
            </div>
          </div>

          <!-- 流程分组 -->
          <div class="flow-groups">
            <div v-for="(group, gIndex) in flow.groups" :key="group.id" class="group-item">
              <div class="group-header">
                <span class="group-number">{{ gIndex + 1 }}</span>
                <span class="group-name">{{ group.name }}</span>
              </div>
              <div class="group-nodes">
                <el-tag
                  v-for="node in group.nodes"
                  :key="node.id"
                  size="small"
                  :type="node.isRequired ? 'danger' : 'info'"
                  effect="plain"
                >
                  {{ node.name }}
                </el-tag>
              </div>
              <div v-if="gIndex < flow.groups.length - 1" class="group-arrow">
                <el-icon><ArrowDown /></el-icon>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 编辑流程弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="编辑流程"
      width="1000px"
    >
      <div v-if="currentFlow" class="flow-editor">
        <el-form :model="currentFlow" label-width="100px">
          <el-form-item label="流程名称">
            <el-input v-model="currentFlow.name" />
          </el-form-item>
          <el-form-item label="学生类型">
            <el-radio-group v-model="currentFlow.studentType">
              <el-radio-button value="undergraduate">本科生</el-radio-button>
              <el-radio-button value="postgraduate">研究生</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-form>

        <div class="groups-editor">
          <div class="groups-header">
            <h4>流程分组</h4>
            <el-button type="primary" plain size="small" @click="addGroup">
              <el-icon><Plus /></el-icon> 添加分组
            </el-button>
          </div>
          <div v-for="(group, gIndex) in currentFlow.groups" :key="group.id" class="group-edit-item">
            <div class="group-edit-header">
              <div class="group-info">
                <span class="group-edit-number">{{ gIndex + 1 }}</span>
                <el-input v-model="group.name" placeholder="分组名称" style="width: 200px" />
              </div>
              <el-button type="danger" link @click="removeGroup(gIndex)">删除分组</el-button>
            </div>
            <div class="nodes-edit-list">
              <div
                v-for="(node, nIndex) in group.nodes"
                :key="node.id"
                class="node-tag-item"
                :class="{ required: node.isRequired }"
              >
                <el-icon><component :is="node.icon" /></el-icon>
                <span>{{ node.name }}</span>
                <el-tag size="small" :type="node.isRequired ? 'danger' : 'info'" effect="plain">
                  {{ node.isRequired ? '必填' : '选填' }}
                </el-tag>
                <el-switch
                  v-model="node.isRequired"
                  size="small"
                  inline-prompt
                  active-text="必填"
                  inactive-text="选填"
                  style="margin-left: 8px;"
                />
                <el-icon class="remove-icon" @click="removeNode(group, nIndex)"><Close /></el-icon>
              </div>
              <el-button type="primary" link @click="openNodeSelector(group)">
                <el-icon><Plus /></el-icon> 选择节点
              </el-button>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 节点选择器弹窗 -->
    <el-dialog
      v-model="nodeSelectorVisible"
      title="选择流程节点"
      width="700px"
    >
      <div class="node-selector">
        <div class="selector-header">
          <el-input
            v-model="nodeSearchKeyword"
            placeholder="搜索节点"
            clearable
            style="width: 300px;"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-radio-group v-model="nodeFilterType" size="small">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="required">常用</el-radio-button>
            <el-radio-button value="optional">可选</el-radio-button>
          </el-radio-group>
        </div>

        <div class="node-categories">
          <div v-for="category in filteredCategories" :key="category.code" class="node-category">
            <h5>{{ category.name }}</h5>
            <div class="node-list">
              <div
                v-for="node in category.nodes"
                :key="node.code"
                class="node-option"
                :class="{ selected: isNodeSelected(node), disabled: isNodeInCurrentGroup(node) }"
                @click="toggleNodeSelection(node)"
              >
                <div class="node-icon" :style="{ backgroundColor: node.color }">
                  <el-icon color="#fff"><component :is="node.icon" /></el-icon>
                </div>
                <div class="node-info">
                  <div class="node-name">{{ node.name }}</div>
                  <div class="node-desc">{{ node.description }}</div>
                </div>
                <div class="node-check">
                  <el-icon v-if="isNodeSelected(node)" class="check-icon"><CircleCheck /></el-icon>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="selector-footer">
          <span class="selected-count">已选择 {{ selectedNodes.length }} 个节点</span>
          <div class="footer-actions">
            <el-button @click="nodeSelectorVisible = false">取消</el-button>
            <el-button type="primary" @click="confirmNodeSelection">确定</el-button>
          </div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProcessList, saveProcess } from '@/api/process'

interface FlowNode {
  id: string
  code: string
  name: string
  isRequired: boolean
  icon: string
}

interface FlowGroup {
  id: string
  name: string
  order: number
  nodes: FlowNode[]
}

interface FlowConfig {
  id: number
  name: string
  studentType: 'undergraduate' | 'postgraduate'
  status: number
  groups: FlowGroup[]
}

const flowList = ref<FlowConfig[]>([])
const dialogVisible = ref(false)
const currentFlow = ref<FlowConfig | null>(null)
const currentEditingGroup = ref<FlowGroup | null>(null)

// 节点选择器相关
const nodeSelectorVisible = ref(false)
const nodeSearchKeyword = ref('')
const nodeFilterType = ref('all')
const selectedNodes = ref<any[]>([])

// 预定义节点库
const nodeLibrary = ref([
  {
    code: 'basic',
    name: '基础信息',
    nodes: [
      { code: 'info_confirm', name: '信息确认', description: '学生确认个人基础信息', icon: 'User', color: '#409EFF', isRequired: true },
      { code: 'photo_upload', name: '照片上传', description: '上传毕业照片', icon: 'Camera', color: '#67C23A', isRequired: false },
      { code: 'survey', name: '毕业调查', description: '填写毕业调查问卷', icon: 'DocumentChecked', color: '#909399', isRequired: false }
    ]
  },
  {
    code: 'finance',
    name: '财务相关',
    nodes: [
      { code: 'tuition', name: '学费清缴', description: '缴纳学费及相关费用', icon: 'Money', color: '#E6A23C', isRequired: true },
      { code: 'accommodation_fee', name: '住宿费', description: '缴纳住宿费用', icon: 'House', color: '#E6A23C', isRequired: true },
      { code: 'library_fine', name: '图书罚款', description: '缴纳图书逾期罚款', icon: 'Reading', color: '#E6A23C', isRequired: true },
      { code: 'other_fees', name: '其他费用', description: '缴纳其他各类费用', icon: 'Wallet', color: '#909399', isRequired: false }
    ]
  },
  {
    code: 'assets',
    name: '资产归还',
    nodes: [
      { code: 'library_books', name: '图书归还', description: '归还图书馆借阅图书', icon: 'Collection', color: '#67C23A', isRequired: true },
      { code: 'lab_equipment', name: '实验设备', description: '归还实验室设备', icon: 'FirstAidKit', color: '#67C23A', isRequired: false },
      { code: 'sports_equipment', name: '体育器材', description: '归还体育器材', icon: 'Basketball', color: '#67C23A', isRequired: false },
      { code: 'id_card', name: '校园卡', description: '归还校园卡', icon: 'CreditCard', color: '#909399', isRequired: false }
    ]
  },
  {
    code: 'dormitory',
    name: '宿舍相关',
    nodes: [
      { code: 'checkout', name: '退寝办理', description: '办理宿舍退宿手续', icon: 'House', color: '#F56C6C', isRequired: true },
      { code: 'furniture_check', name: '家具检查', description: '检查宿舍家具设备', icon: 'Box', color: '#F56C6C', isRequired: true },
      { code: 'key_return', name: '钥匙归还', description: '归还宿舍钥匙', icon: 'Key', color: '#F56C6C', isRequired: true },
      { code: 'delay_checkout', name: '延迟退寝', description: '申请延迟退寝', icon: 'Clock', color: '#909399', isRequired: false }
    ]
  },
  {
    code: 'academic',
    name: '学业相关',
    nodes: [
      { code: 'thesis', name: '论文提交', description: '提交毕业论文', icon: 'Document', color: '#409EFF', isRequired: true },
      { code: 'grade_check', name: '成绩确认', description: '确认学业成绩', icon: 'TrendCharts', color: '#409EFF', isRequired: true },
      { code: 'certificate', name: '证书领取', description: '领取毕业证书', icon: 'Medal', color: '#409EFF', isRequired: true },
      { code: 'archive', name: '档案转递', description: '办理档案转递', icon: 'Folder', color: '#909399', isRequired: false }
    ]
  },
  {
    code: 'other',
    name: '其他',
    nodes: [
      { code: 'party_relation', name: '党团关系', description: '转接党团组织关系', icon: 'UserFilled', color: '#909399', isRequired: false },
      { code: 'insurance', name: '医疗保险', description: '处理医疗保险相关', icon: 'FirstAidKit', color: '#909399', isRequired: false },
      { code: 'network', name: '网络账号', description: '注销校园网络账号', icon: 'Connection', color: '#909399', isRequired: false },
      { code: 'alumni', name: '校友联络', description: '登记校友联络信息', icon: 'ChatDotRound', color: '#909399', isRequired: false }
    ]
  }
])

// 过滤后的节点分类
const filteredCategories = computed(() => {
  let categories = nodeLibrary.value

  if (nodeFilterType.value === 'required') {
    categories = categories.map(cat => ({
      ...cat,
      nodes: cat.nodes.filter(n => n.isRequired)
    })).filter(cat => cat.nodes.length > 0)
  } else if (nodeFilterType.value === 'optional') {
    categories = categories.map(cat => ({
      ...cat,
      nodes: cat.nodes.filter(n => !n.isRequired)
    })).filter(cat => cat.nodes.length > 0)
  }

  if (nodeSearchKeyword.value) {
    const keyword = nodeSearchKeyword.value.toLowerCase()
    categories = categories.map(cat => ({
      ...cat,
      nodes: cat.nodes.filter(n =>
        n.name.toLowerCase().includes(keyword) ||
        n.description.toLowerCase().includes(keyword)
      )
    })).filter(cat => cat.nodes.length > 0)
  }

  return categories
})

// 获取流程列表
const fetchFlowList = async () => {
  try {
    const res = await getProcessList()
    flowList.value = res
  } catch (error) {
    console.error('获取流程列表失败:', error)
  }
}

// 新建流程
const handleCreate = () => {
  currentFlow.value = {
    id: Date.now(),
    name: '新流程',
    studentType: 'undergraduate',
    status: 1,
    groups: [
      {
        id: 'g' + Date.now(),
        name: '新分组',
        order: 1,
        nodes: []
      }
    ]
  }
  dialogVisible.value = true
}

// 编辑流程
const handleEdit = (flow: FlowConfig) => {
  currentFlow.value = JSON.parse(JSON.stringify(flow))
  dialogVisible.value = true
}

// 删除流程
const handleDelete = async (flow: FlowConfig) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除流程"${flow.name}"吗？`,
      '提示',
      { type: 'warning' }
    )
    ElMessage.success('删除成功')
    fetchFlowList()
  } catch {
    // 取消
  }
}

// 添加分组
const addGroup = () => {
  if (!currentFlow.value) return
  currentFlow.value.groups.push({
    id: 'g' + Date.now(),
    name: '新分组',
    order: currentFlow.value.groups.length + 1,
    nodes: []
  })
}

// 删除分组
const removeGroup = (index: number) => {
  if (!currentFlow.value) return
  currentFlow.value.groups.splice(index, 1)
}

// 删除节点
const removeNode = (group: FlowGroup, index: number) => {
  group.nodes.splice(index, 1)
}

// 打开节点选择器
const openNodeSelector = (group: FlowGroup) => {
  currentEditingGroup.value = group
  selectedNodes.value = []
  nodeSearchKeyword.value = ''
  nodeFilterType.value = 'all'
  nodeSelectorVisible.value = true
}

// 判断节点是否已选择
const isNodeSelected = (node: any) => {
  return selectedNodes.value.some(n => n.code === node.code)
}

// 判断节点是否已在当前分组中
const isNodeInCurrentGroup = (node: any) => {
  if (!currentEditingGroup.value) return false
  return currentEditingGroup.value.nodes.some(n => n.code === node.code)
}

// 切换节点选择
const toggleNodeSelection = (node: any) => {
  if (isNodeInCurrentGroup(node)) {
    ElMessage.warning('该节点已存在于当前分组中')
    return
  }

  const index = selectedNodes.value.findIndex(n => n.code === node.code)
  if (index > -1) {
    selectedNodes.value.splice(index, 1)
  } else {
    selectedNodes.value.push({ ...node })
  }
}

// 确认节点选择
const confirmNodeSelection = () => {
  if (!currentEditingGroup.value) return

  selectedNodes.value.forEach(node => {
    currentEditingGroup.value!.nodes.push({
      id: 'n' + Date.now() + Math.random().toString(36).substr(2, 9),
      code: node.code,
      name: node.name,
      isRequired: node.isRequired,
      icon: node.icon
    })
  })

  ElMessage.success(`成功添加 ${selectedNodes.value.length} 个节点`)
  nodeSelectorVisible.value = false
  selectedNodes.value = []
}

// 保存
const handleSave = async () => {
  if (!currentFlow.value) return
  try {
    await saveProcess(currentFlow.value)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchFlowList()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

onMounted(() => {
  fetchFlowList()
})
</script>

<style scoped lang="scss">
.flow-config {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h1 {
      font-size: 24px;
      color: #303133;
    }
  }

  .flow-card {
    margin-bottom: 20px;

    .flow-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid #ebeef5;

      .flow-title {
        display: flex;
        align-items: center;
        gap: 12px;

        h3 {
          font-size: 16px;
          color: #303133;
        }
      }
    }

    .flow-groups {
      .group-item {
        margin-bottom: 12px;

        .group-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;

          .group-number {
            width: 24px;
            height: 24px;
            background: #409EFF;
            color: #fff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
          }

          .group-name {
            font-size: 14px;
            color: #606266;
            font-weight: 500;
          }
        }

        .group-nodes {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding-left: 32px;
        }

        .group-arrow {
          text-align: center;
          color: #c0c4cc;
          margin-top: 8px;
          padding-left: 32px;
        }
      }
    }
  }
}

.flow-editor {
  .groups-editor {
    margin-top: 24px;

    .groups-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      h4 {
        color: #303133;
        margin: 0;
      }
    }

    .group-edit-item {
      background: #f5f7fa;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;

      .group-edit-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .group-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .group-edit-number {
          width: 28px;
          height: 28px;
          background: #409EFF;
          color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }
      }

      .nodes-edit-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding-left: 40px;

        .node-tag-item {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: #fff;
          border: 1px solid #dcdfe6;
          border-radius: 4px;
          font-size: 13px;

          &.required {
            border-color: #f56c6c;
            background: #fef0f0;
          }

          .remove-icon {
            margin-left: 4px;
            cursor: pointer;
            color: #909399;

            &:hover {
              color: #f56c6c;
            }
          }
        }
      }
    }
  }
}

.node-selector {
  .selector-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .node-categories {
    max-height: 500px;
    overflow-y: auto;

    .node-category {
      margin-bottom: 20px;

      h5 {
        font-size: 14px;
        color: #303133;
        margin: 0 0 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid #ebeef5;
      }

      .node-list {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;

        .node-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border: 2px solid #e4e7ed;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s;

          &:hover:not(.disabled) {
            border-color: #409eff;
            background: #f0f9ff;
          }

          &.selected {
            border-color: #409eff;
            background: #f0f9ff;
          }

          &.disabled {
            opacity: 0.5;
            cursor: not-allowed;
            background: #f5f7fa;
          }

          .node-icon {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .node-info {
            flex: 1;

            .node-name {
              font-size: 14px;
              font-weight: 500;
              color: #303133;
            }

            .node-desc {
              font-size: 12px;
              color: #909399;
              margin-top: 2px;
            }
          }

          .node-check {
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;

            .check-icon {
              font-size: 20px;
              color: #409eff;
            }
          }
        }
      }
    }
  }
}

.selector-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .selected-count {
    color: #606266;
    font-size: 14px;
  }

  .footer-actions {
    display: flex;
    gap: 12px;
  }
}
</style>
