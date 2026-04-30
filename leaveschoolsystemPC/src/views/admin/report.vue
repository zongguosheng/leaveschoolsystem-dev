<template>
  <div class="report-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">报表统计</h3>
    </div>

    <!-- 报表卡片 -->
    <div class="report-cards">
      <el-row :gutter="16">
        <el-col :span="8">
          <el-card class="report-card" @click="activeReport = 'overview'">
            <div class="report-icon" style="background: var(--color-primary);">
              <el-icon><PieChart /></el-icon>
            </div>
            <h3 class="report-card-title">数据总览</h3>
            <p class="report-card-desc">查看离校办理整体进度</p>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="report-card" @click="activeReport = 'department'">
            <div class="report-icon" style="background: var(--color-success);">
              <el-icon><School /></el-icon>
            </div>
            <h3 class="report-card-title">院系统计</h3>
            <p class="report-card-desc">按院系查看办理情况</p>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="report-card" @click="activeReport = 'checkout'">
            <div class="report-icon" style="background: var(--color-warning);">
              <el-icon><House /></el-icon>
            </div>
            <h3 class="report-card-title">退寝统计</h3>
            <p class="report-card-desc">查看退寝办理情况</p>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 数据总览 -->
    <div v-if="activeReport === 'overview'" class="report-content">
      <el-card>
        <template #header>
          <span>数据总览</span>
        </template>

        <el-row :gutter="16" class="stats-row">
          <el-col :span="6">
            <div class="stat-box">
              <div class="stat-value">3,500</div>
              <div class="stat-label">总人数</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-box">
              <div class="stat-value" style="color: var(--color-success);">1,245</div>
              <div class="stat-label">已完成</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-box">
              <div class="stat-value" style="color: var(--color-warning);">2,156</div>
              <div class="stat-label">进行中</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-box">
              <div class="stat-value" style="color: var(--color-text-tertiary);">99</div>
              <div class="stat-label">未开始</div>
            </div>
          </el-col>
        </el-row>

        <h4 class="section-title">各环节完成情况</h4>
        <el-table :data="processStats" :border="false" :stripe="false" style="width: 100%">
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
    </div>

    <!-- 院系统计 -->
    <div v-if="activeReport === 'department'" class="report-content">
      <el-card>
        <template #header>
          <span>院系统计</span>
        </template>

        <el-table :data="departmentStats" :border="false" :stripe="false" style="width: 100%">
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
    </div>

    <!-- 退寝统计 -->
    <div v-if="activeReport === 'checkout'" class="report-content">
      <el-card>
        <template #header>
          <span>退寝统计</span>
        </template>

        <el-table :data="checkoutStats" :border="false" :stripe="false" style="width: 100%">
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
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface ProcessStat {
  name: string
  total: number
  completed: number
}

interface DepartmentStat {
  name: string
  total: number
  completed: number
  inProgress: number
  notStarted: number
}

interface CheckoutStat {
  building: string
  total: number
  checked: number
  pending: number
  delayed: number
}

const activeReport = ref('overview')

const processStats: ProcessStat[] = [
  { name: '信息确认', total: 3500, completed: 3200 },
  { name: '财务清算', total: 3500, completed: 2800 },
  { name: '图书馆', total: 3500, completed: 3100 },
  { name: '退寝办理', total: 3500, completed: 1245 },
  { name: '离校办结', total: 3500, completed: 1245 }
]

const departmentStats: DepartmentStat[] = [
  { name: '计算机学院', total: 800, completed: 320, inProgress: 450, notStarted: 30 },
  { name: '电子工程学院', total: 650, completed: 280, inProgress: 340, notStarted: 30 },
  { name: '机械工程学院', total: 700, completed: 290, inProgress: 380, notStarted: 30 },
  { name: '经济管理学院', total: 600, completed: 200, inProgress: 360, notStarted: 40 }
]

const checkoutStats: CheckoutStat[] = [
  { building: '东区1栋', total: 120, checked: 45, pending: 70, delayed: 5 },
  { building: '东区2栋', total: 120, checked: 50, pending: 65, delayed: 5 },
  { building: '西区1栋', total: 100, checked: 40, pending: 55, delayed: 5 },
  { building: '西区2栋', total: 100, checked: 42, pending: 53, delayed: 5 }
]
</script>

<style scoped>
.report-page {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

.page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.page-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.report-cards {
  margin-bottom: var(--spacing-md);
}

.report-card {
  text-align: center;
  cursor: pointer;
  transition: transform var(--transition-base), box-shadow var(--transition-base);
  border-radius: var(--radius-medium);
}

.report-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-popup);
}

.report-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--spacing-md);
  color: #fff;
  font-size: 28px;
}

.report-card-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
}

.report-card-desc {
  color: var(--color-text-tertiary);
  font-size: var(--font-size-sm);
}

.report-content {
  margin-top: var(--spacing-md);
}

.section-title {
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  font-weight: 500;
}

.stats-row {
  margin-bottom: var(--spacing-lg);
}

.stat-box {
  text-align: center;
  padding: var(--spacing-md);
  background: var(--bg-hover);
  border-radius: var(--radius-small);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
}

.stat-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}
</style>
