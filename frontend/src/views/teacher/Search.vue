<template>
  <div class="teacher-search">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>学生查询</h2>
    </div>

    <div class="search-section">
      <el-input
        v-model="searchKeyword"
        placeholder="输入学号或姓名查询"
        size="large"
        clearable
      >
        <template #append>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>查询
          </el-button>
        </template>
      </el-input>

      <div class="scan-btn">
        <el-button size="large" @click="handleScan">
          <el-icon><FullScreen /></el-icon>扫码查询
        </el-button>
      </div>
    </div>

    <!-- 最近查询 -->
    <div v-if="!hasResult" class="recent-section">
      <h4>最近查询</h4>
      <div class="recent-list">
        <div
          v-for="item in recentList"
          :key="item.studentNo"
          class="recent-item"
          @click="handleRecentClick(item)"
        >
          <el-avatar :size="40">{{ item.name.charAt(0) }}</el-avatar>
          <div class="info">
            <div class="name">{{ item.name }}</div>
            <div class="no">{{ item.studentNo }}</div>
          </div>
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <!-- 查询结果 -->
    <div v-else class="result-section">
      <el-card class="student-card">
        <div class="student-header">
          <el-avatar :size="60">{{ studentResult.name.charAt(0) }}</el-avatar>
          <div class="student-info">
            <div class="name">{{ studentResult.name }}</div>
            <div class="meta">
              <span>{{ studentResult.studentNo }}</span>
              <span>{{ studentResult.department }}</span>
              <span>{{ studentResult.major }}</span>
            </div>
          </div>
          <el-tag :type="getStatusType(studentResult.status)">
            {{ getStatusText(studentResult.status) }}
          </el-tag>
        </div>

        <el-divider />

        <div class="progress-section">
          <div class="progress-header">
            <span>办理进度</span>
            <span>{{ studentResult.progress }}%</span>
          </div>
          <el-progress :percentage="studentResult.progress" :status="studentResult.progress === 100 ? 'success' : ''" />
        </div>

        <el-divider />

        <div class="nodes-section">
          <h4>各环节状态</h4>
          <div class="node-list">
            <div
              v-for="node in studentResult.nodes"
              :key="node.code"
              class="node-item"
              :class="node.status"
            >
              <el-icon :size="20">
                <CircleCheck v-if="node.status === 'completed'" />
                <Clock v-else-if="node.status === 'processing'" />
                <CircleClose v-else />
              </el-icon>
              <span>{{ node.name }}</span>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="actions">
          <el-button type="primary" @click="handleCheckout">
            <el-icon><House /></el-icon>办理退寝
          </el-button>
          <el-button @click="handleViewDetail">
            <el-icon><Document /></el-icon>查看详情
          </el-button>
          <el-button @click="handleContact">
            <el-icon><Phone /></el-icon>联系学生
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 扫码弹窗 -->
    <el-dialog v-model="scanDialogVisible" title="扫码查询" width="400px">
      <div class="scan-area">
        <div class="scan-frame">
          <div class="corner tl"></div>
          <div class="corner tr"></div>
          <div class="corner bl"></div>
          <div class="corner br"></div>
          <div class="scan-line"></div>
        </div>
        <p>将学生二维码放入框内</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()

const searchKeyword = ref((route.query.keyword as string) || '')
const hasResult = ref(false)
const scanDialogVisible = ref(false)

const recentList = ref([
  { studentNo: '2022010001', name: '张三' },
  { studentNo: '2022010002', name: '李四' },
  { studentNo: '2022010003', name: '王五' }
])

const studentResult = reactive({
  studentNo: '2022010001',
  name: '张三',
  department: '计算机学院',
  major: '软件工程',
  className: '软工2201',
  status: 'processing',
  progress: 60,
  nodes: [
    { code: 'info', name: '信息确认', status: 'completed' },
    { code: 'finance', name: '财务缴费', status: 'completed' },
    { code: 'library', name: '图书归还', status: 'processing' },
    { code: 'checkout', name: '退寝办理', status: 'pending' },
    { code: 'completion', name: '办结单', status: 'pending' }
  ]
})

const getStatusType = (status: string) => {
  const map: Record<string, any> = { pending: 'info', processing: 'warning', completed: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = { pending: '未开始', processing: '办理中', completed: '已完成' }
  return map[status] || '未知'
}

const goBack = () => {
  router.back()
}

const handleSearch = () => {
  if (!searchKeyword.value) {
    ElMessage.warning('请输入学号或姓名')
    return
  }
  // 模拟查询
  hasResult.value = true
}

const handleScan = () => {
  scanDialogVisible.value = true
}

const handleRecentClick = (item: any) => {
  searchKeyword.value = item.studentNo
  handleSearch()
}

const handleCheckout = () => {
  router.push('/teacher/checkout')
}

const handleViewDetail = () => {
  ElMessage.info('查看详情')
}

const handleContact = () => {
  ElMessage.info('拨打电话')
}
</script>

<style scoped lang="scss">
.teacher-search {
  padding: 16px;
  max-width: 600px;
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

  .search-section {
    margin-bottom: 24px;

    .scan-btn {
      margin-top: 12px;
      display: flex;
      justify-content: center;
    }
  }

  .recent-section {
    h4 {
      margin: 0 0 12px;
      font-size: 14px;
      color: #909399;
    }

    .recent-list {
      .recent-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        background: #fff;
        border-radius: 8px;
        margin-bottom: 8px;
        cursor: pointer;

        &:hover {
          background: #f5f7fa;
        }

        .info {
          flex: 1;

          .name {
            font-weight: 500;
          }

          .no {
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }
  }

  .result-section {
    .student-card {
      .student-header {
        display: flex;
        align-items: center;
        gap: 16px;

        .student-info {
          flex: 1;

          .name {
            font-size: 18px;
            font-weight: 500;
            margin-bottom: 4px;
          }

          .meta {
            font-size: 13px;
            color: #909399;

            span {
              margin-right: 12px;
            }
          }
        }
      }

      .progress-section {
        .progress-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }
      }

      .nodes-section {
        h4 {
          margin: 0 0 12px;
          font-size: 14px;
        }

        .node-list {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;

          .node-item {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 13px;

            &.completed {
              background: #f0f9eb;
              color: #67c23a;
            }

            &.processing {
              background: #fdf6ec;
              color: #e6a23c;
            }

            &.pending {
              background: #f4f4f5;
              color: #909399;
            }
          }
        }
      }

      .actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }
    }
  }

  .scan-area {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px;

    .scan-frame {
      width: 200px;
      height: 200px;
      position: relative;
      border: 2px solid #e4e7ed;

      .corner {
        position: absolute;
        width: 20px;
        height: 20px;
        border-color: #409EFF;
        border-style: solid;

        &.tl {
          top: -2px;
          left: -2px;
          border-width: 4px 0 0 4px;
        }

        &.tr {
          top: -2px;
          right: -2px;
          border-width: 4px 4px 0 0;
        }

        &.bl {
          bottom: -2px;
          left: -2px;
          border-width: 0 0 4px 4px;
        }

        &.br {
          bottom: -2px;
          right: -2px;
          border-width: 0 4px 4px 0;
        }
      }

      .scan-line {
        position: absolute;
        width: 100%;
        height: 2px;
        background: #409EFF;
        animation: scan 2s linear infinite;
      }
    }

    p {
      margin-top: 20px;
      color: #909399;
    }
  }
}

@keyframes scan {
  0% { top: 0; }
  50% { top: 100%; }
  100% { top: 0; }
}
</style>
