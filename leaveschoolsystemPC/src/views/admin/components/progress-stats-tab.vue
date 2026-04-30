<template>
  <div class="progress-stats-tab">
    <el-row :gutter="16" class="node-stats-row">
      <el-col v-for="node in nodeStats" :key="node.id" :span="4">
        <el-card class="node-stat-card" :class="{ completed: node.completedCount === node.totalCount }">
          <div class="node-name">{{ node.name }}</div>
          <div class="node-progress">
            <span class="completed-count">{{ node.completedCount }}</span>
            <span class="separator">/</span>
            <span class="total-count">{{ node.totalCount }}</span>
          </div>
          <div class="node-rate">{{ Math.round(node.completedCount / node.totalCount * 100) }}%</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="trend-card">
      <template #header>
        <span>每日办理趋势</span>
      </template>
      <div class="chart-placeholder">
        <div v-for="(item, index) in trendData" :key="index" class="trend-bar">
          <div class="bar" :style="{ height: `${item.count / maxCount * 200}px` }">
            <span class="count">{{ item.count }}</span>
          </div>
          <div class="date">{{ item.date }}</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface NodeStat {
  id: number
  name: string
  completedCount: number
  totalCount: number
}

interface TrendItem {
  date: string
  count: number
}

interface Props {
  batchId: number
}

defineProps<Props>()

const nodeStats = ref<NodeStat[]>([
  { id: 1, name: '信息确认', completedCount: 3200, totalCount: 3500 },
  { id: 2, name: '财务缴费', completedCount: 3000, totalCount: 3500 },
  { id: 3, name: '图书归还', completedCount: 3100, totalCount: 3500 },
  { id: 4, name: '退寝办理', completedCount: 2800, totalCount: 3500 },
  { id: 5, name: '办结单', completedCount: 2800, totalCount: 3500 },
  { id: 6, name: '证书领取', completedCount: 2600, totalCount: 3500 }
])

const trendData = ref<TrendItem[]>([
  { date: '06-10', count: 120 },
  { date: '06-11', count: 180 },
  { date: '06-12', count: 250 },
  { date: '06-13', count: 320 },
  { date: '06-14', count: 400 },
  { date: '06-15', count: 450 },
  { date: '06-16', count: 380 },
  { date: '06-17', count: 300 },
  { date: '06-18', count: 280 },
  { date: '06-19', count: 200 }
])

const maxCount = computed(() => {
  return Math.max(...trendData.value.map(item => item.count))
})
</script>

<style scoped>
.progress-stats-tab .node-stats-row {
  margin-bottom: var(--spacing-lg);
}

.progress-stats-tab .node-stat-card {
  text-align: center;
}

.progress-stats-tab .node-stat-card .node-name {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-sm);
}

.progress-stats-tab .node-stat-card .node-progress {
  font-size: var(--font-size-xl);
  font-weight: bold;
  margin-bottom: var(--spacing-xs);
}

.progress-stats-tab .node-stat-card .node-progress .completed-count {
  color: var(--color-primary);
}

.progress-stats-tab .node-stat-card .node-progress .separator {
  color: var(--color-text-placeholder);
  margin: 0 var(--spacing-xs);
}

.progress-stats-tab .node-stat-card .node-progress .total-count {
  color: var(--color-text-tertiary);
}

.progress-stats-tab .node-stat-card .node-rate {
  font-size: var(--font-size-xs);
  color: var(--color-success);
}

.progress-stats-tab .node-stats-row .completed {
  border-color: var(--color-success);
}

.progress-stats-tab .node-stats-row .completed .completed-count {
  color: var(--color-success);
}

.progress-stats-tab .trend-card .chart-placeholder {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 250px;
  padding: var(--spacing-lg);
}

.progress-stats-tab .trend-card .trend-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.progress-stats-tab .trend-card .trend-bar .bar {
  width: 40px;
  background: linear-gradient(to top, var(--color-primary), var(--color-primary-light));
  border-radius: var(--radius-small) var(--radius-small) 0 0;
  position: relative;
  min-height: 20px;
}

.progress-stats-tab .trend-card .trend-bar .bar .count {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
}

.progress-stats-tab .trend-card .trend-bar .date {
  margin-top: var(--spacing-sm);
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}
</style>
