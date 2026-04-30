<template>
  <div class="building-detail">
    <!-- 页面标题 -->
    <div class="page-header">
      <h3 class="page-title">{{ buildingInfo.name }} - 楼栋详情</h3>
      <span class="back-link" @click="$router.back()">← 返回列表</span>
    </div>

    <!-- 详情卡片 -->
    <div class="detail-card">
      <!-- 基本信息 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">基本信息</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">楼栋名称</span>
            <span class="detail-value">{{ buildingInfo.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">校区</span>
            <span class="detail-value">{{ buildingInfo.campus }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">状态</span>
            <span class="detail-value">
              <el-tag :type="buildingInfo.status === 1 ? 'success' : 'danger'">
                {{ buildingInfo.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">管理员</span>
            <span class="detail-value">{{ buildingInfo.managerName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">联系电话</span>
            <span class="detail-value">{{ maskPhone(buildingInfo.managerPhone) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">房间数</span>
            <span class="detail-value">{{ buildingInfo.roomCount }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">学生数</span>
            <span class="detail-value">{{ buildingInfo.studentCount }}</span>
          </div>
          <div class="detail-item detail-item-full-width">
            <span class="detail-label">地址</span>
            <span class="detail-value">{{ buildingInfo.address || '无' }}</span>
          </div>
        </div>
      </div>

      <!-- 统计信息 -->
      <div class="detail-group">
        <div class="group-title">
          <span class="group-title__bar"></span>
          <span class="group-title__text">统计数据</span>
        </div>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">总房间数</span>
            <span class="detail-value">{{ stats.totalRooms }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">已入住</span>
            <span class="detail-value" style="color: var(--color-success);">{{ stats.occupiedRooms }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">空置房间</span>
            <span class="detail-value" style="color: var(--color-warning);">{{ stats.vacantRooms }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">入住学生</span>
            <span class="detail-value" style="color: var(--color-primary);">{{ stats.totalStudents }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="detail-actions">
      <el-button type="primary" @click="handleEdit">编辑</el-button>
      <el-button @click="handleManageRooms">管理寝室</el-button>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <!-- 编辑弹窗 -->
    <building-form-dialog
      v-model:visible="showEditDialog"
      :building-data="buildingInfo"
      is-edit
      @success="fetchBuildingDetail"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BuildingFormDialog from './components/building-form-dialog.vue'

interface BuildingInfo {
  id: number
  name: string
  campus: string
  managerName: string
  managerPhone: string
  roomCount: number
  studentCount: number
  status: number
  address: string
}

interface BuildingStats {
  totalRooms: number
  occupiedRooms: number
  vacantRooms: number
  totalStudents: number
}

const route = useRoute()
const router = useRouter()
const buildingId = Number(route.params.id)

const showEditDialog = ref(false)

const buildingInfo = ref<BuildingInfo>({
  id: buildingId,
  name: 'A栋',
  campus: '主校区',
  managerName: '李阿姨',
  managerPhone: '13800138001',
  roomCount: 120,
  studentCount: 480,
  status: 1,
  address: ''
})

const stats = ref<BuildingStats>({
  totalRooms: 120,
  occupiedRooms: 110,
  vacantRooms: 10,
  totalStudents: 480
})

const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(7)
}

const fetchBuildingDetail = async () => {
  // TODO: 调用API获取楼栋详情
}

const handleEdit = () => {
  showEditDialog.value = true
}

const handleManageRooms = () => {
  router.push(`/room?buildingId=${buildingId}`)
}

onMounted(() => {
  fetchBuildingDetail()
})
</script>

<style scoped>
.building-detail {
  padding: var(--spacing-md);
  background: var(--bg-page);
}

.page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.back-link {
  color: var(--color-primary);
  cursor: pointer;
  font-size: var(--font-size-sm);
}

.back-link:hover {
  color: var(--color-primary-dark);
}

.detail-card {
  background: var(--bg-card);
  padding: var(--spacing-lg);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.detail-group {
  margin-bottom: var(--layout-group-gap);
}

.detail-group:last-of-type {
  margin-bottom: 0;
}

.group-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.group-title__bar {
  width: 4px;
  height: 12px;
  background: var(--color-primary);
  border-radius: 2px;
}

.group-title__text {
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  font-weight: 500;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md) var(--spacing-lg);
  padding: 0 var(--spacing-md);
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-item-full-width {
  grid-column: 1 / -1;
}

.detail-label {
  width: var(--layout-label-width);
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
}

.detail-value {
  flex: 1;
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
}

.detail-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--button-gap);
  margin-top: var(--spacing-md);
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-hover);
}

.detail-actions .el-button {
  width: var(--button-width);
  height: var(--button-height);
}
</style>
