<template>
  <div class="report-page">
    <div class="page-header">
      <h1>报表统计</h1>
    </div>

    <!-- 报表卡片 -->
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="report-card" @click="activeReport = 'overview'">
          <div class="report-icon" style="background: #409EFF;">
            <el-icon><PieChart /></el-icon>
          </div>
          <h3>办理总览</h3>
          <p>查看离校办理整体进度</p>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="report-card" @click="activeReport = 'department'">
          <div class="report-icon" style="background: #67C23A;">
            <el-icon><School /></el-icon>
          </div>
          <h3>院系统计</h3>
          <p>按院系查看办理情况</p>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="report-card" @click="activeReport = 'checkout'">
          <div class="report-icon" style="background: #E6A23C;">
            <el-icon><House /></el-icon>
          </div>
          <h3>退寝统计</h3>
          <p>查看退寝办理情况</p>
        </el-card>
      </el-col>
    </el-row>

    <!-- 办理总览 -->
    <el-card v-if="activeReport === 'overview'" style="margin-top: 20px;">
      <template #header>
        <span>办理总览</span>
      </template>

      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-value">3,500</div>
            <div class="stat-label">总人数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-value" style="color: #67C23A;">1,245</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-value" style="color: #E6A23C;">2,156</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-value" style="color: #909399;">99</div>
            <div class="stat-label">未开始</div>
          </div>
        </el-col>
      </el-row>

      <h4 style="margin-bottom: 16px;">各环节完成情况</h4>
      <el-table :data="processStats" style="width: 100%">
        <el-table-column prop="name" label="环节名称" />
        <el-table-column prop="total" label="总人数" width="100" />
        <el-table-column prop="completed" label="已完成" width="100" />
        <el-table-column label="完成率" width="200">
          <template #default="{ row }">
            <el-progress :percentage="Math.round(row.completed / row.total * 100)" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 院系统计 -->
    <el-card v-if="activeReport === 'department'" style="margin-top: 20px;">
      <template #header>
        <span>院系统计</span>
      </template>

      <el-table :data="departmentStats" style="width: 100%">
        <el-table-column prop="name" label="院系名称" />
        <el-table-column prop="total" label="总人数" />
        <el-table-column prop="completed" label="已完成" />
        <el-table-column prop="inProgress" label="进行中" />
        <el-table-column prop="notStarted" label="未开始" />
        <el-table-column label="完成率">
          <template #default="{ row }">
            <el-progress :percentage="Math.round(row.completed / row.total * 100)" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 退寝统计 -->
    <el-card v-if="activeReport === 'checkout'" style="margin-top: 20px;">
      <template #header>
        <span>退寝统计</span>
      </template>

      <el-table :data="checkoutStats" style="width: 100%">
        <el-table-column prop="building" label="楼栋" />
        <el-table-column prop="total" label="寝室总数" />
        <el-table-column prop="checked" label="已退寝" />
        <el-table-column prop="pending" label="待退寝" />
        <el-table-column prop="delayed" label="延迟离校" />
        <el-table-column label="完成率">
          <template #default="{ row }">
            <el-progress :percentage="Math.round(row.checked / row.total * 100)" />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const activeReport = ref('overview')

const processStats = [
  { name: '信息确认', total: 3500, completed: 3200 },
  { name: '财务清算', total: 3500, completed: 2800 },
  { name: '图书馆', total: 3500, completed: 3100 },
  { name: '退寝办理', total: 3500, completed: 1245 },
  { name: '离校办结', total: 3500, completed: 1245 }
]

const departmentStats = [
  { name: '计算机学院', total: 800, completed: 320, inProgress: 450, notStarted: 30 },
  { name: '电子工程学院', total: 650, completed: 280, inProgress: 340, notStarted: 30 },
  { name: '机械工程学院', total: 700, completed: 290, inProgress: 380, notStarted: 30 },
  { name: '经济管理学院', total: 600, completed: 200, inProgress: 360, notStarted: 40 }
]

const checkoutStats = [
  { building: '东区1栋', total: 120, checked: 45, pending: 70, delayed: 5 },
  { building: '东区2栋', total: 120, checked: 50, pending: 65, delayed: 5 },
  { building: '西区1栋', total: 100, checked: 40, pending: 55, delayed: 5 },
  { building: '西区2栋', total: 100, checked: 42, pending: 53, delayed: 5 }
]
</script>

<style scoped lang="scss">
.report-page {
  .page-header {
    margin-bottom: 24px;

    h1 {
      font-size: 24px;
      color: #303133;
    }
  }

  .report-card {
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .report-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
      color: #fff;
      font-size: 28px;
    }

    h3 {
      font-size: 18px;
      color: #303133;
      margin-bottom: 8px;
    }

    p {
      color: #909399;
      font-size: 14px;
    }
  }
}

.stat-box {
  text-align: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 4px;

  .stat-value {
    font-size: 28px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 8px;
  }

  .stat-label {
    font-size: 14px;
    color: #909399;
  }
}
</style>
