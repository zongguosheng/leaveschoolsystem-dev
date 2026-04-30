<template>
  <div class="student-home">
    <div class="header">
      <div class="welcome">
        <h2>欢迎回来，{{ userInfo.name }}</h2>
        <p>{{ welcomeMessage }}</p>
      </div>
      <div class="progress-summary" v-if="showProgress">
        <div class="progress-title">离校办理进度</div>
        <el-progress :percentage="progress" :status="progress === 100 ? 'success' : ''" />
        <div class="progress-detail">已完成 {{ completedCount }}/{{ totalCount }} 个环节</div>
      </div>
    </div>

    <div v-if="announcement.title" class="announcement">
      <el-icon><Bell /></el-icon>
      <span>{{ announcement.title }}：{{ announcement.content }}</span>
    </div>

    <div class="services-section">
      <h3>离校服务</h3>
      <div class="services-grid">
        <div
          v-for="service in services"
          :key="service.code"
          class="service-card"
          :class="{ disabled: service.locked }"
          @click="handleServiceClick(service)"
        >
          <div class="service-icon" :style="{ backgroundColor: service.color }">
            <el-icon :size="28" color="#fff">
              <component :is="service.icon" />
            </el-icon>
          </div>
          <div class="service-info">
            <div class="service-name">{{ service.name }}</div>
            <div class="service-desc">{{ service.description }}</div>
          </div>
          <div class="service-status">
            <el-tag v-if="service.status === 'completed'" type="success">已完成</el-tag>
            <el-tag v-else-if="service.status === 'processing'" type="warning">进行中</el-tag>
            <el-tag v-else-if="service.locked" type="info">未解锁</el-tag>
            <el-tag v-else type="info">未开始</el-tag>
          </div>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h3>快速入口</h3>
      <div class="actions-row">
        <el-button size="large" @click="goToChatbot">
          <el-icon><ChatDotRound /></el-icon>离校小助手
        </el-button>
        <el-button size="large" @click="viewCompletion" :disabled="progress < 100">
          <el-icon><DocumentChecked /></el-icon>查看办结单
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const userInfo = ref({
  name: '张三',
  studentNo: '2022010001'
})

const welcomeMessage = ref('欢迎使用离校管理系统，请按需办理相关业务')
const showProgress = ref(true)
const progress = ref(60)
const completedCount = ref(3)
const totalCount = ref(5)

const announcement = ref({
  title: '2026届毕业生离校通知',
  content: '请各位毕业生于6月30日前完成所有离校手续办理'
})

const services = ref([
  {
    code: 'info',
    name: '信息确认',
    description: '确认个人基础信息',
    icon: 'User',
    color: '#409EFF',
    status: 'completed',
    locked: false,
    path: '/student/info-confirm'
  },
  {
    code: 'finance',
    name: '财务缴费',
    description: '查询和缴纳各类费用',
    icon: 'Money',
    color: '#E6A23C',
    status: 'completed',
    locked: false,
    path: '/student/finance'
  },
  {
    code: 'process',
    name: '流程办理',
    description: '办理离校各环节业务',
    icon: 'List',
    color: '#67C23A',
    status: 'processing',
    locked: false,
    path: '/student/process'
  },
  {
    code: 'checkout',
    name: '退寝办理',
    description: '办理宿舍退宿手续',
    icon: 'House',
    color: '#F56C6C',
    status: 'pending',
    locked: false,
    path: '/student/checkout'
  },
  {
    code: 'completion',
    name: '离校办结单',
    description: '查看电子办结凭证',
    icon: 'DocumentChecked',
    color: '#909399',
    status: 'pending',
    locked: true,
    path: '/student/completion'
  }
])

const handleServiceClick = (service: any) => {
  if (service.locked) {
    ElMessage.warning('请先完成前置环节')
    return
  }
  router.push(service.path)
}

const goToChatbot = () => {
  router.push('/student/chatbot')
}

const viewCompletion = () => {
  if (progress.value < 100) {
    ElMessage.warning('请先完成所有离校环节')
    return
  }
  router.push('/student/completion')
}
</script>

<style scoped lang="scss">
.student-home {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;

  .header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    padding: 24px;
    color: #fff;
    margin-bottom: 20px;

    .welcome {
      h2 {
        margin: 0 0 8px;
        font-size: 22px;
      }

      p {
        margin: 0;
        opacity: 0.9;
        font-size: 14px;
      }
    }

    .progress-summary {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.2);

      .progress-title {
        font-size: 14px;
        margin-bottom: 8px;
      }

      .progress-detail {
        margin-top: 8px;
        font-size: 13px;
        opacity: 0.9;
      }
    }
  }

  .announcement {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: #fdf6ec;
    border-radius: 8px;
    margin-bottom: 20px;
    color: #e6a23c;
    font-size: 14px;
  }

  .services-section {
    margin-bottom: 24px;

    h3 {
      margin: 0 0 16px;
      font-size: 18px;
      color: #303133;
    }

    .services-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .service-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
      cursor: pointer;
      transition: all 0.3s;

      &:hover:not(.disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }

      &.disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .service-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .service-info {
        flex: 1;

        .service-name {
          font-size: 16px;
          font-weight: 500;
          color: #303133;
          margin-bottom: 4px;
        }

        .service-desc {
          font-size: 13px;
          color: #909399;
        }
      }
    }
  }

  .quick-actions {
    h3 {
      margin: 0 0 16px;
      font-size: 18px;
      color: #303133;
    }

    .actions-row {
      display: flex;
      gap: 12px;

      .el-button {
        flex: 1;
      }
    }
  }
}
</style>
