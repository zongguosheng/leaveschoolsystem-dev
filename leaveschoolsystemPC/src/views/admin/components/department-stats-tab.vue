<template>
  <div class="department-stats-tab">
    <el-table :data="tableData" style="width: 100%">
      <el-table-column type="index" width="50" />
      <el-table-column prop="department" label="院系" min-width="200" />
      <el-table-column prop="totalStudents" label="总人数" width="100" />
      <el-table-column prop="completedStudents" label="已完成" width="100" />
      <el-table-column prop="processingStudents" label="进行中" width="100" />
      <el-table-column prop="pendingStudents" label="未开始" width="100" />
      <el-table-column prop="completionRate" label="完成率" width="120">
        <template #default="{ row }">
          <el-progress :percentage="row.completionRate" :status="row.completionRate === 100 ? 'success' : ''" />
        </template>
      </el-table-column>
      <el-table-column label="排名" width="80">
        <template #default="{ $index }">
          <el-tag v-if="$index < 3" :type="$index === 0 ? 'danger' : $index === 1 ? 'warning' : 'success'">
            {{ $index + 1 }}
          </el-tag>
          <span v-else>{{ $index + 1 }}</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Props {
  batchId: number
}

const props = defineProps<Props>()

const tableData = ref([
  {
    department: '计算机学院',
    totalStudents: 800,
    completedStudents: 720,
    processingStudents: 60,
    pendingStudents: 20,
    completionRate: 90
  },
  {
    department: '机械学院',
    totalStudents: 600,
    completedStudents: 480,
    processingStudents: 90,
    pendingStudents: 30,
    completionRate: 80
  },
  {
    department: '电子学院',
    totalStudents: 500,
    completedStudents: 400,
    processingStudents: 80,
    pendingStudents: 20,
    completionRate: 80
  },
  {
    department: '经济管理学院',
    totalStudents: 700,
    completedStudents: 560,
    processingStudents: 100,
    pendingStudents: 40,
    completionRate: 80
  },
  {
    department: '外国语学院',
    totalStudents: 400,
    completedStudents: 320,
    processingStudents: 60,
    pendingStudents: 20,
    completionRate: 80
  },
  {
    department: '文学院',
    totalStudents: 500,
    completedStudents: 320,
    processingStudents: 140,
    pendingStudents: 40,
    completionRate: 64
  }
])

onMounted(() => {
  // 按完成率排序
  tableData.value.sort((a, b) => b.completionRate - a.completionRate)
})
</script>

<style scoped>
.department-stats-tab {
  padding: var(--spacing-sm) 0;
}
</style>
