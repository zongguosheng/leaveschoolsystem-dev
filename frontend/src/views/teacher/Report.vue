<template>
  <div class="teacher-report">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>统计报表</h2>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-select v-model="filter.batch" placeholder="选择批次" style="width: 150px;">
        <el-option label="2026届毕业生" value="2026" />
        <el-option label="2025届毕业生" value="2025" />
      </el-select>
      <el-select v-model="filter.department" placeholder="选择院系" style="width: 150px;">
        <el-option label="计算机学院" value="cs" />
        <el-option label="管理学院" value="management" />
      </el-select>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="handleExport">导出报表</el-button>
    </div>

    <!-- 统计概览 -->
    <div class="stats-overview">
      <div class="stat-card">
        <div class="stat-label">所带学生</div>
        <div class="stat-value">{{ stats.total }}</div>
      </div>
      <div class="stat-card success">
        <div class="stat-label">已完成</div>
        <div class="stat-value">{{ stats.completed }}</div>
      </div>
      <div class="stat-card warning">
        <div class="stat-label">办理中</div>
        <div class="stat-value">{{ stats.processing }}</div>
      </div>
      <div class="stat-card info">
        <div class="stat-label">未开始</div>
        <div class="stat-value">{{ stats.pending }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">完成率</div>
        <div class="stat-value">{{ stats.rate }}%</div>
      </div>
    </div>

    <!-- 图表 -->
    <div class="charts-section">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-card>
            <template #header>办理进度分布</template>
            <div class="chart-placeholder">
              <el-progress type="dashboard" :percentage="stats.rate" />
            </div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>各环节完成情况</template>
            <div class="chart-placeholder bar-chart">
              <div v-for="node in nodeStats" :key="node.name" class="bar-item">
                <span class="label">{{ node.name }}</span>
                <el-progress :percentage="node.rate" :color="node.color" />
                <span class="value">{{ node.completed }}/{{ node.total }}</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 明细表格 -->
    <el-card class="detail-table">
      <template #header>
        <div class="table-header">
          <span>学生办理明细</span>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="completed">已完成</el-radio-button>
            <el-radio-button value="processing">办理中</el-radio-button>
            <el-radio-button value="pending">未开始</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <DataTable
        :columns="columns"
        :data="filteredStudents"
        :loading="loading"
        :pagination="pagination"
        @page-change="handlePageChange"
      >
        <template #progress="{ row }">
          <el-progress :percentage="row.progress" :status="row.progress === 100 ? 'success' : ''" />
        </template>

        <template #action="{ row }">
          <el-button link type="primary" @click="handleViewDetail(row)">查看</el-button>
        </template>
      </DataTable>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DataTable from '@/components/common/DataTable.vue'

const router = useRouter()
const loading = ref(false)
const viewMode = ref('all')

const filter = reactive({
  batch: '2026',
  department: ''
})

const stats = reactive({
  total: 120,
  completed: 45,
  processing: 60,
  pending: 15,
  rate: 37.5
})

const nodeStats = ref([
  { name: '信息确认', completed: 120, total: 120, rate: 100, color: '#67C23A' },
  { name: '财务缴费', completed: 115, total: 120, rate: 96, color: '#67C23A' },
  { name: '图书归还', completed: 98, total: 120, rate: 82, color: '#E6A23C' },
  { name: '退寝办理', completed: 45, total: 120, rate: 38, color: '#409EFF' },
  { name: '办结单', completed: 45, total: 120, rate: 38, color: '#909399' }
])

const columns = [
  { key: 'studentNo', title: '学号', width: 120 },
  { key: 'name', title: '姓名', width: 100 },
  { key: 'major', title: '专业', width: 150 },
  { key: 'className', title: '班级', width: 120 },
  { key: 'progress', title: '进度', slot: 'progress', width: 150 },
  { key: 'lastUpdate', title: '最后更新', width: 150 },
  { key: 'action', title: '操作', slot: 'action', width: 80 }
]

const students = ref([
  { studentNo: '2022010001', name: '张三', major: '软件工程', className: '软工2201', progress: 100, lastUpdate: '2026-04-17 10:00' },
  { studentNo: '2022010002', name: '李四', major: '计算机科学', className: '计科2201', progress: 80, lastUpdate: '2026-04-17 09:30' },
  { studentNo: '2022010003', name: '王五', major: '软件工程', className: '软工2201', progress: 60, lastUpdate: '2026-04-16 16:00' },
  { studentNo: '2022010004', name: '赵六', major: '网络工程', className: '网工2201', progress: 40, lastUpdate: '2026-04-16 14:00' },
  { studentNo: '2022010005', name: '钱七', major: '软件工程', className: '软工2201', progress: 0, lastUpdate: '-' }
])

const filteredStudents = computed(() => {
  if (viewMode.value === 'all') return students.value
  if (viewMode.value === 'completed') return students.value.filter(s => s.progress === 100)
  if (viewMode.value === 'processing') return students.value.filter(s => s.progress > 0 && s.progress < 100)
  if (viewMode.value === 'pending') return students.value.filter(s => s.progress === 0)
  return students.value
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 120
})

const goBack = () => {
  router.back()
}

const handleQuery = () => {
  ElMessage.success('查询成功')
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handlePageChange = (page: number, size: number) => {
  pagination.page = page
  pagination.size = size
}

const handleViewDetail = (row: any) => {
  ElMessage.info(`查看学生: ${row.name}`)
}
</script>

<style scoped lang="scss">
.teacher-report {
  padding: 16px;
  max-width: 1000px;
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

  .filter-section {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
  }

  .stats-overview {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
    margin-bottom: 20px;

    .stat-card {
      background: #fff;
      padding: 20px;
      border-radius: 12px;
      text-align: center;
      border-top: 4px solid #909399;

      &.success { border-top-color: #67C23A; }
      &.warning { border-top-color: #E6A23C; }
      &.info { border-top-color: #909399; }

      .stat-label {
        font-size: 13px;
        color: #909399;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
      }
    }
  }

  .charts-section {
    margin-bottom: 20px;

    .chart-placeholder {
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;

      &.bar-chart {
        flex-direction: column;
        height: auto;
        padding: 20px;

        .bar-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          margin-bottom: 12px;

          .label {
            width: 80px;
            font-size: 13px;
          }

          .el-progress {
            flex: 1;
          }

          .value {
            width: 80px;
            text-align: right;
            font-size: 13px;
            color: #909399;
          }
        }
      }
    }
  }

  .detail-table {
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>
