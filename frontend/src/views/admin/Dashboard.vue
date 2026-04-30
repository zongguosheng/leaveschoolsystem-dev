<template>
  <div class="dashboard-page">
    <h1>首页概览</h1>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="icon" style="background: #409EFF;">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="info">
              <div class="number">3,500</div>
              <div class="label">当前批次学生</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="icon" style="background: #67C23A;">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="info">
              <div class="number">1,245</div>
              <div class="label">已办结</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="icon" style="background: #E6A23C;">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="info">
              <div class="number">2,156</div>
              <div class="label">办理中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="icon" style="background: #F56C6C;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="info">
              <div class="number">99</div>
              <div class="label">未开始</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近批次 -->
    <el-card class="recent-batch">
      <template #header>
        <div class="card-header">
          <span>当前批次</span>
          <el-button type="primary" text @click="$router.push('/batch')">
            查看全部
          </el-button>
        </div>
      </template>

      <el-table :data="recentBatches" style="width: 100%">
        <el-table-column prop="name" label="批次名称" />
        <el-table-column prop="startDate" label="开始时间" width="120" />
        <el-table-column prop="endDate" label="结束时间" width="120" />
        <el-table-column prop="studentCount" label="学生人数" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '进行中' : '已归档' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进度" width="200">
          <template #default>
            <el-progress :percentage="35" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getBatchList } from '@/api/batch'

const recentBatches = ref([])

onMounted(async () => {
  try {
    const res = await getBatchList({ page: 1, size: 5 })
    recentBatches.value = res.list.slice(0, 3)
  } catch (error) {
    console.error('获取批次列表失败:', error)
  }
})
</script>

<style scoped lang="scss">
.dashboard-page {
  h1 {
    margin-bottom: 24px;
    font-size: 24px;
    color: #303133;
  }
}

.stat-cards {
  margin-bottom: 24px;

  .stat-item {
    display: flex;
    align-items: center;
    gap: 16px;

    .icon {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 28px;
    }

    .info {
      .number {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
      }

      .label {
        font-size: 14px;
        color: #909399;
        margin-top: 4px;
      }
    }
  }
}

.recent-batch {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
