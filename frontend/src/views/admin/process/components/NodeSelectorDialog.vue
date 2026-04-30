<template>
  <el-dialog
    v-model="visible"
    title="选择流程节点"
    width="800px"
    :close-on-click-modal="false"
  >
    <div class="node-selector-dialog">
      <!-- 搜索和筛选 -->
      <div class="selector-header">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索节点名称或描述"
          clearable
          style="width: 300px;"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-radio-group v-model="filterType" size="small">
          <el-radio-button value="all">全部节点</el-radio-button>
          <el-radio-button value="required">常用节点</el-radio-button>
          <el-radio-button value="optional">可选节点</el-radio-button>
        </el-radio-group>
      </div>

      <!-- 已选节点 -->
      <div v-if="selectedNodes.length > 0" class="selected-section">
        <span class="label">已选择：</span>
        <el-tag
          v-for="node in selectedNodes"
          :key="node.code"
          closable
          @close="toggleNodeSelection(node)"
        >
          {{ node.name }}
        </el-tag>
      </div>

      <!-- 节点分类列表 -->
      <div class="node-categories">
        <el-collapse v-model="activeCategories">
          <el-collapse-item
            v-for="category in filteredCategories"
            :key="category.code"
            :title="category.name"
            :name="category.code"
          >
            <div class="node-grid">
              <div
                v-for="node in category.nodes"
                :key="node.code"
                class="node-card"
                :class="{
                  selected: isSelected(node),
                  disabled: isDisabled(node)
                }"
                @click="toggleNodeSelection(node)"
              >
                <div class="node-card-header">
                  <div class="node-icon" :style="{ backgroundColor: node.color }">
                    <el-icon color="#fff"><component :is="node.icon" /></el-icon>
                  </div>
                  <el-checkbox :model-value="isSelected(node)" />
                </div>
                <div class="node-card-body">
                  <div class="node-name">{{ node.name }}</div>
                  <div class="node-desc">{{ node.description }}</div>
                </div>
                <div class="node-card-footer">
                  <el-tag :type="node.isRequired ? 'danger' : 'info'" size="small">
                    {{ node.isRequired ? '必填' : '选填' }}
                  </el-tag>
                </div>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>

    <template #footer>
      <div class="footer-content">
        <span class="selected-count">已选择 {{ selectedNodes.length }} 个节点</span>
        <div class="footer-actions">
          <el-button @click="visible = false">取消</el-button>
          <el-button type="primary" @click="confirmSelection" :disabled="selectedNodes.length === 0">
            确定添加
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Props {
  modelValue: boolean
  selectedNodes?: any[]
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'confirm'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const searchKeyword = ref('')
const filterType = ref('all')
const activeCategories = ref<string[]>(['basic', 'finance', 'assets', 'dormitory'])
const selectedNodes = ref<any[]>([])

const nodeLibrary = ref([
  {
    code: 'basic',
    name: '基础信息',
    nodes: [
      { code: 'info_confirm', name: '信息确认', description: '学生确认个人基础信息', icon: 'User', color: '#409EFF', isRequired: true },
      { code: 'photo_upload', name: '照片上传', description: '上传毕业照片', icon: 'Camera', color: '#67C23A', isRequired: false },
      { code: 'survey', name: '毕业调查', description: '填写毕业调查问卷', icon: 'DocumentChecked', color: '#909399', isRequired: false },
      { code: 'contact_update', name: '联系方式更新', description: '更新联系方式', icon: 'Phone', color: '#909399', isRequired: false }
    ]
  },
  {
    code: 'finance',
    name: '财务相关',
    nodes: [
      { code: 'tuition', name: '学费清缴', description: '缴纳学费及相关费用', icon: 'Money', color: '#E6A23C', isRequired: true },
      { code: 'accommodation_fee', name: '住宿费', description: '缴纳住宿费用', icon: 'House', color: '#E6A23C', isRequired: true },
      { code: 'library_fine', name: '图书罚款', description: '缴纳图书逾期罚款', icon: 'Reading', color: '#E6A23C', isRequired: true },
      { code: 'network_fee', name: '网络费', description: '缴纳网络使用费', icon: 'Connection', color: '#909399', isRequired: false },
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
      { code: 'id_card', name: '校园卡', description: '归还校园卡', icon: 'CreditCard', color: '#909399', isRequired: false },
      { code: 'laptop', name: '笔记本电脑', description: '归还借用的笔记本电脑', icon: 'Monitor', color: '#909399', isRequired: false }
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
      { code: 'thesis_defense', name: '论文答辩', description: '通过论文答辩', icon: 'Mic', color: '#409EFF', isRequired: true },
      { code: 'grade_check', name: '成绩确认', description: '确认学业成绩', icon: 'TrendCharts', color: '#409EFF', isRequired: true },
      { code: 'certificate', name: '证书领取', description: '领取毕业证书', icon: 'Medal', color: '#409EFF', isRequired: true },
      { code: 'archive', name: '档案转递', description: '办理档案转递', icon: 'Folder', color: '#909399', isRequired: false },
      { code: 'degree', name: '学位申请', description: '申请学位证书', icon: 'Trophy', color: '#409EFF', isRequired: true }
    ]
  },
  {
    code: 'other',
    name: '其他',
    nodes: [
      { code: 'party_relation', name: '党团关系', description: '转接党团组织关系', icon: 'UserFilled', color: '#909399', isRequired: false },
      { code: 'insurance', name: '医疗保险', description: '处理医疗保险相关', icon: 'FirstAidKit', color: '#909399', isRequired: false },
      { code: 'network', name: '网络账号', description: '注销校园网络账号', icon: 'Connection', color: '#909399', isRequired: false },
      { code: 'alumni', name: '校友联络', description: '登记校友联络信息', icon: 'ChatDotRound', color: '#909399', isRequired: false },
      { code: 'employment', name: '就业去向', description: '登记就业去向', icon: 'OfficeBuilding', color: '#909399', isRequired: false },
      { code: 'loan', name: '助学贷款', description: '确认助学贷款还款计划', icon: 'Wallet', color: '#909399', isRequired: false }
    ]
  }
])

const filteredCategories = computed(() => {
  let categories = nodeLibrary.value

  // 过滤类型
  if (filterType.value === 'required') {
    categories = categories.map(cat => ({
      ...cat,
      nodes: cat.nodes.filter(n => n.isRequired)
    })).filter(cat => cat.nodes.length > 0)
  } else if (filterType.value === 'optional') {
    categories = categories.map(cat => ({
      ...cat,
      nodes: cat.nodes.filter(n => !n.isRequired)
    })).filter(cat => cat.nodes.length > 0)
  }

  // 搜索过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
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

const isSelected = (node: any) => {
  return selectedNodes.value.some(n => n.code === node.code)
}

const isDisabled = (node: any) => {
  return props.selectedNodes?.some(n => n.code === node.code) || false
}

const toggleNodeSelection = (node: any) => {
  if (isDisabled(node)) return

  const index = selectedNodes.value.findIndex(n => n.code === node.code)
  if (index > -1) {
    selectedNodes.value.splice(index, 1)
  } else {
    selectedNodes.value.push({ ...node })
  }
}

const confirmSelection = () => {
  emit('confirm', selectedNodes.value)
  visible.value = false
  selectedNodes.value = []
}

watch(() => visible.value, (val) => {
  if (val) {
    selectedNodes.value = []
  }
})
</script>

<style scoped lang="scss">
.node-selector-dialog {
  .selector-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .selected-section {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 12px;
    background: #f5f7fa;
    border-radius: 8px;
    margin-bottom: 16px;

    .label {
      color: #606266;
      font-size: 13px;
    }
  }

  .node-categories {
    max-height: 400px;
    overflow-y: auto;

    .node-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding: 12px;

      .node-card {
        border: 2px solid #e4e7ed;
        border-radius: 8px;
        padding: 12px;
        cursor: pointer;
        transition: all 0.3s;

        &:hover:not(.disabled) {
          border-color: #409eff;
          box-shadow: 0 2px 12px rgba(64, 158, 255, 0.2);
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

        .node-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;

          .node-icon {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }

        .node-card-body {
          margin-bottom: 8px;

          .node-name {
            font-weight: 500;
            font-size: 14px;
            margin-bottom: 4px;
          }

          .node-desc {
            font-size: 12px;
            color: #909399;
            line-height: 1.4;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        }

        .node-card-footer {
          display: flex;
          justify-content: flex-end;
        }
      }
    }
  }
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;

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
