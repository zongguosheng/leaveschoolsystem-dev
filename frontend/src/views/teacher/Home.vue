<template>
  <div class="teacher-home">
    <div class="header">
      <div class="welcome">
        <h2>欢迎回来，{{ userInfo.name }}</h2>
        <p>{{ userInfo.department }} {{ userInfo.title }}</p>
      </div>
    </div>

    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-icon" style="background: #409EFF;">
          <el-icon :size="24" color="#fff"><User /></el-icon>
        </div>
        <div class="stat-info">
          <div class="value">{{ stats.totalStudents }}</div>
          <div class="label">所带学生</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #67C23A;">
          <el-icon :size="24" color="#fff"><CircleCheck /></el-icon>
        </div>
        <div class="stat-info">
          <div class="value">{{ stats.completedStudents }}</div>
          <div class="label">已完成</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #E6A23C;">
          <el-icon :size="24" color="#fff"><Timer /></el-icon>
        </div>
        <div class="stat-info">
          <div class="value">{{ stats.processingStudents }}</div>
          <div class="label">办理中</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #F56C6C;">
          <el-icon :size="24" color="#fff"><Warning /></el-icon>
        </div>
        <div class="stat-info">
          <div class="value">{{ stats.pendingStudents }}</div>
          <div class="label">未开始</div>
        </div>
      </div>
    </div>

    <div class="sections">
      <!-- 待办事项 -->
      <div class="section">
        <h3>待办事项</h3>
        <div class="todo-list">
          <div v-for="todo in todoList" :key="todo.id" class="todo-item" @click="handleTodoClick(todo)">
            <div class="todo-icon" :style="{ background: todo.color }">
              <el-icon :size="20" color="#fff"><component :is="todo.icon" /></el-icon>
            </div>
            <div class="todo-info">
              <div class="title">{{ todo.title }}</div>
              <div class="desc">{{ todo.description }}</div>
            </div>
            <el-badge :value="todo.count" :max="99" />
          </div>
        </div>
      </div>

      <!-- 功能入口 -->
      <div class="section">
        <h3>功能入口</h3>
        <div class="feature-grid">
          <div
            v-for="feature in features"
            :key="feature.code"
            class="feature-item"
            @click="handleFeatureClick(feature)"
          >
            <el-icon :size="28"><component :is="feature.icon" /></el-icon>
            <span>{{ feature.name }}</span>
          </div>
        </div>
      </div>

      <!-- 快捷搜索 -->
      <div class="section">
        <h3>学生查询</h3>
        <div class="search-box">
          <el-input
            v-model="searchKeyword"
            placeholder="输入学号或姓名查询"
            size="large"
          >
            <template #append>
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
        </div>
        <div class="quick-actions">
          <el-button @click="handleScan">
            <el-icon><FullScreen /></el-icon>扫码查询
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const searchKeyword = ref('')

const userInfo = reactive({
  name: '张老师',
  department: '计算机学院',
  title: '辅导员'
})

const stats = reactive({
  totalStudents: 120,
  completedStudents: 45,
  processingStudents: 60,
  pendingStudents: 15
})

const todoList = ref([
  { id: 1, title: '退寝待审核', description: '有学生申请退寝待审核', count: 5, icon: 'House', color: '#409EFF' },
  { id: 2, title: '信息待确认', description: '学生信息确认待审核', count: 3, icon: 'User', color: '#67C23A' },
  { id: 3, title: '异常待处理', description: '离校异常待处理', count: 2, icon: 'Warning', color: '#F56C6C' }
])

const features = ref([
  { code: 'checkout', name: '退寝办理', icon: 'House' },
  { code: 'search', name: '学生查询', icon: 'Search' },
  { code: 'report', name: '报表统计', icon: 'TrendCharts' },
  { code: 'delay', name: '延迟离校', icon: 'Clock' },
  { code: 'issue', name: '问题记录', icon: 'Document' },
  { code: 'batch', name: '批量办理', icon: 'Files' }
])

const handleTodoClick = (todo: any) => {
  ElMessage.info(`查看: ${todo.title}`)
}

const handleFeatureClick = (feature: any) => {
  const pathMap: Record<string, string> = {
    checkout: '/teacher/checkout',
    search: '/teacher/search',
    report: '/teacher/report',
    delay: '/teacher/delay'
  }
  const path = pathMap[feature.code]
  if (path) {
    router.push(path)
  } else {
    ElMessage.info(`功能开发中: ${feature.name}`)
  }
}

const handleSearch = () => {
  if (!searchKeyword.value) {
    ElMessage.warning('请输入学号或姓名')
    return
  }
  router.push({
    path: '/teacher/search',
    query: { keyword: searchKeyword.value }
  })
}

const handleScan = () => {
  ElMessage.info('扫码功能开发中')
}
</script>

<style scoped lang="scss">
.teacher-home {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;

  .header {
    margin-bottom: 20px;

    .welcome {
      h2 {
        margin: 0 0 4px;
        font-size: 22px;
      }

      p {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }
  }

  .stats-overview {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;

    .stat-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: #fff;
      border-radius: 12px;

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .stat-info {
        .value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
        }

        .label {
          font-size: 13px;
          color: #909399;
        }
      }
    }
  }

  .sections {
    .section {
      margin-bottom: 24px;

      h3 {
        margin: 0 0 16px;
        font-size: 16px;
        color: #303133;
      }

      .todo-list {
        .todo-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: #fff;
          border-radius: 12px;
          margin-bottom: 12px;
          cursor: pointer;

          &:hover {
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
          }

          .todo-icon {
            width: 44px;
            height: 44px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .todo-info {
            flex: 1;

            .title {
              font-size: 15px;
              font-weight: 500;
              margin-bottom: 4px;
            }

            .desc {
              font-size: 13px;
              color: #909399;
            }
          }
        }
      }

      .feature-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;

        .feature-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 20px;
          background: #fff;
          border-radius: 12px;
          cursor: pointer;

          &:hover {
            box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
          }

          span {
            font-size: 13px;
            color: #606266;
          }
        }
      }

      .search-box {
        margin-bottom: 12px;
      }

      .quick-actions {
        display: flex;
        gap: 12px;
      }
    }
  }
}
</style>
