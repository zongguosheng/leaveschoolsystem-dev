<template>
  <div class="student-process">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>离校流程办理</h2>
    </div>

    <div class="process-overview">
      <div class="progress-info">
        <span class="label">当前环节：</span>
        <span class="value">{{ currentGroupName }}</span>
      </div>
      <el-progress :percentage="overallProgress" :status="overallProgress === 100 ? 'success' : ''" />
    </div>

    <ProcessStep
      :current="currentGroupIndex"
      :groups="groups"
      @module-click="handleModuleClick"
    />

    <div class="module-detail" v-if="currentModule">
      <el-card>
        <template #header>
          <div class="module-header">
            <div class="module-title">
              <el-icon :size="24"><component :is="currentModule.icon" /></el-icon>
              <span>{{ currentModule.name }}</span>
            </div>
            <el-tag :type="getStatusType(currentModule.status)">
              {{ getStatusText(currentModule.status) }}
            </el-tag>
          </div>
        </template>

        <div class="module-content">
          <p class="description">{{ currentModule.description }}</p>

          <!-- 根据模块类型显示不同内容 -->
          <div v-if="currentModule.code === 'finance'" class="finance-content">
            <div class="fee-list">
              <div class="fee-item">
                <span>学费</span>
                <span class="amount paid">已缴清</span>
              </div>
              <div class="fee-item">
                <span>住宿费</span>
                <span class="amount paid">已缴清</span>
              </div>
              <div class="fee-item">
                <span>图书馆欠费</span>
                <span class="amount unpaid">待查询</span>
              </div>
            </div>
          </div>

          <div v-if="currentModule.code === 'library'" class="library-content">
            <div class="book-status">
              <div class="status-item">
                <span>借阅中图书</span>
                <span class="count">0 本</span>
              </div>
              <div class="status-item">
                <span>逾期未还</span>
                <span class="count">0 本</span>
              </div>
              <div class="status-item">
                <span>欠费金额</span>
                <span class="count">0.00 元</span>
              </div>
            </div>
          </div>

          <div v-if="currentModule.code === 'academic'" class="academic-content">
            <el-result icon="success" title="学业审核通过">
              <template #sub-title>
                <p>您已完成所有学业要求，可以办理离校手续</p>
              </template>
            </el-result>
          </div>
        </div>

        <div class="module-actions" v-if="currentModule.status !== 'completed'">
          <el-button type="primary" size="large" @click="handleComplete">
            确认办理
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ProcessStep from '@/components/business/ProcessStep.vue'

const router = useRouter()

const currentGroupIndex = ref(1)
const overallProgress = ref(60)

const currentGroupName = computed(() => groups.value[currentGroupIndex.value]?.name || '')

const groups = ref([
  {
    id: 1,
    name: '基本信息',
    description: '确认个人基本信息',
    status: 'completed',
    modules: [{ code: 'info', name: '信息确认', icon: 'User', status: 'completed', isRequired: true, description: '确认个人基础信息准确无误' }]
  },
  {
    id: 2,
    name: '费用相关',
    description: '处理各类费用',
    status: 'processing',
    modules: [
      { code: 'finance', name: '财务缴费', icon: 'Money', status: 'completed', isRequired: true, description: '查询并缴纳各类费用' }
    ]
  },
  {
    id: 3,
    name: '资产归还',
    description: '归还各类资产',
    status: 'locked',
    modules: [
      { code: 'library', name: '图书归还', icon: 'Reading', status: 'pending', isRequired: true, description: '归还借阅图书并缴纳逾期费用' },
      { code: 'network', name: '网络设备', icon: 'Connection', status: 'pending', isRequired: false, description: '归还网络设备并注销账号' }
    ]
  },
  {
    id: 4,
    name: '离校确认',
    description: '完成离校手续',
    status: 'locked',
    modules: [
      { code: 'checkout', name: '退寝办理', icon: 'House', status: 'pending', isRequired: true, description: '办理宿舍退宿手续' },
      { code: 'completion', name: '办结单', icon: 'DocumentChecked', status: 'pending', isRequired: true, description: '查看并下载电子办结单' }
    ]
  }
])

const currentModule = ref<any>(null)

const handleModuleClick = (module: any) => {
  currentModule.value = module
}

const getStatusType = (status: string) => {
  const map: Record<string, any> = { pending: 'info', processing: 'warning', completed: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = { pending: '未开始', processing: '进行中', completed: '已完成' }
  return map[status] || '未知'
}

const goBack = () => {
  router.back()
}

const handleComplete = () => {
  ElMessage.success('办理成功')
  if (currentModule.value) {
    currentModule.value.status = 'completed'
  }
}
</script>

<style scoped lang="scss">
.student-process {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;

  .page-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;

    .back-btn {
      font-size: 24px;
      cursor: pointer;
      color: #606266;

      &:hover {
        color: #409EFF;
      }
    }

    h2 {
      margin: 0;
      font-size: 20px;
    }
  }

  .process-overview {
    background: #fff;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 20px;

    .progress-info {
      margin-bottom: 12px;

      .label {
        color: #909399;
      }

      .value {
        font-weight: 500;
        color: #409EFF;
      }
    }
  }

  .module-detail {
    margin-top: 24px;

    .module-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .module-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 18px;
        font-weight: 500;
      }
    }

    .module-content {
      .description {
        color: #606266;
        margin-bottom: 20px;
      }

      .finance-content,
      .library-content {
        .fee-list,
        .book-status {
          .fee-item,
          .status-item {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #ebeef5;

            &:last-child {
              border-bottom: none;
            }

            .amount {
              font-weight: 500;

              &.paid {
                color: #67C23A;
              }

              &.unpaid {
                color: #F56C6C;
              }
            }

            .count {
              font-weight: 500;
              color: #303133;
            }
          }
        }
      }
    }

    .module-actions {
      display: flex;
      justify-content: center;
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #ebeef5;
    }
  }
}
</style>
