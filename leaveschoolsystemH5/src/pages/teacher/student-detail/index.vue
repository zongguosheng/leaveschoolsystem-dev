<template>
  <view class="student-detail-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">{{ student?.name || '学生详情' }}</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 加载中 -->
    <view class="loading-state" v-if="isLoading">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 主内容 -->
    <template v-else-if="student">
      <!-- 学生信息 -->
      <view class="student-info-bar">
        <view class="info-main">
          <text class="name">{{ student.name }}</text>
          <text class="student-no">{{ student.studentNo }}</text>
        </view>
        <view class="info-sub">
          <text class="info-item">{{ student.department }} · {{ student.major }}</text>
          <text class="info-item">{{ student.className }}</text>
          <text class="info-item" v-if="student.dormitory">🏠 {{ student.dormitory }}</text>
        </view>
        <view class="progress-bar-wrap">
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: student.completionRate + '%' }"></view>
          </view>
          <text class="progress-text">{{ getStatusText(student.overallStatus) }} {{ student.completionRate }}%</text>
        </view>
      </view>

      <!-- 办理环节（按组显示） -->
      <view class="process-groups">
        <view
          class="group-section"
          v-for="group in student.groups"
          :key="group.groupId"
        >
          <view class="group-header" @click="toggleGroup(group.groupId)">
            <text class="group-name">{{ group.groupName }}</text>
            <text class="group-status">{{ getGroupStatusIcon(group) }}</text>
            <text class="group-toggle">{{ expandedGroups[group.groupId] ? '收起' : '展开' }}</text>
          </view>
          <view class="group-nodes" v-if="expandedGroups[group.groupId] !== false">
            <view
              class="node-item"
              v-for="node in group.nodes"
              :key="node.nodeId"
              @click="handleNodeClick(node)"
            >
              <text class="node-icon">{{ getNodeStatusIcon(node.status) }}</text>
              <text class="node-name">{{ node.nodeName }}</text>
              <text class="node-status" :class="node.status">{{ getNodeStatusText(node.status) }}</text>
              <view class="node-action" v-if="node.canProcess">
                <text class="action-btn">办理</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </template>

    <!-- 空状态 -->
    <view class="empty-state" v-else-if="!isLoading && errorMsg">
      <text class="empty-icon">⚠️</text>
      <text class="empty-text">{{ errorMsg }}</text>
      <view class="btn-retry" @click="loadData">重新加载</view>
    </view>

    <!-- 底部扫码按钮 -->
    <view class="bottom-bar" v-if="student">
      <view class="scan-next-btn" @click="scanNext">
        <text class="btn-text">📷 扫码办理下一个</text>
      </view>
    </view>

    <!-- H5开发模式模拟扫码弹窗 -->
    <MockScanDialog
      :visible="showMockScan"
      @close="showMockScan = false"
      @select="handleMockScanResult"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { teacherApi } from '@/api/teacher'
import type { StudentProgress } from '@/api/teacher'
import { useMockScan } from '@/composables/use-mock-scan'
import MockScanDialog from '@/components/mock-scan-dialog.vue'

interface ProcessNode {
  nodeId: number
  nodeCode: string
  nodeName: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'LOCKED'
  canProcess: boolean
  processTime?: string
  operator?: string
}

interface ProcessGroup {
  groupId: number
  groupName: string
  groupOrder: number
  nodes: ProcessNode[]
}

interface StudentInfo {
  studentNo: string
  name: string
  department: string
  major: string
  className: string
  dormitory: string
  overallStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
  completionRate: number
  groups: ProcessGroup[]
}

const isLoading = ref(false)
const errorMsg = ref('')
const student = ref<StudentInfo | null>(null)
const expandedGroups = reactive<Record<number, boolean>>({})

// Route params
let studentCode = ''
let batchId = 0
let routeType = ''
let moduleCode = ''
let nodeId = 0

const { showMockScan, handleScan: mockHandleScan, handleMockScanResult } = useMockScan()

onLoad((options) => {
  studentCode = options?.code || ''
  batchId = Number(options?.batchId) || 0
  routeType = options?.type || ''
  moduleCode = options?.moduleCode || ''
  nodeId = Number(options?.nodeId) || 0

  if (studentCode) {
    loadData()
  } else {
    errorMsg.value = '缺少学生信息'
  }
})

const loadData = async () => {
  isLoading.value = true
  errorMsg.value = ''

  try {
    const data = await teacherApi.searchStudent(studentCode)
    student.value = {
      studentNo: data.studentNo,
      name: data.name,
      department: data.department,
      major: data.major,
      className: data.className,
      dormitory: data.dormitory,
      overallStatus: data.status,
      completionRate: data.completionRate,
      groups: (data.processNodes || []).reduce((groups: ProcessGroup[], node) => {
        // Simple grouping - if API returns groups use those, otherwise put all in one group
        let group = groups.find(g => g.groupId === 1)
        if (!group) {
          group = { groupId: 1, groupName: '办理环节', groupOrder: 1, nodes: [] }
          groups.push(group)
        }
        group.nodes.push({
          nodeId: node.nodeId,
          nodeCode: node.nodeCode,
          nodeName: node.nodeName,
          status: node.status,
          canProcess: node.canProcess
        })
        return groups
      }, [])
    }

    // Default: expand all groups
    student.value.groups.forEach(g => {
      expandedGroups[g.groupId] = true
    })

    // If came from MODULE QR code, auto-navigate to that handler
    if (routeType === 'MODULE' && moduleCode && nodeId) {
      const targetNode = student.value.groups
        .flatMap(g => g.nodes)
        .find(n => n.nodeCode === moduleCode && n.nodeId === nodeId)
      if (targetNode) {
        navigateToHandler(targetNode)
      }
    }
  } catch {
    // Fallback mock data
    student.value = {
      studentNo: studentCode,
      name: '张三',
      department: '计算机学院',
      major: '计算机科学与技术',
      className: '3班',
      dormitory: '梅苑3栋401',
      overallStatus: 'IN_PROGRESS',
      completionRate: 67,
      groups: [
        {
          groupId: 1,
          groupName: '基础确认',
          groupOrder: 1,
          nodes: [
            { nodeId: 1, nodeCode: 'INFO_CONFIRM', nodeName: '信息确认', status: 'COMPLETED', canProcess: false },
            { nodeId: 2, nodeCode: 'MATERIAL_CHECK', nodeName: '资料核对', status: 'COMPLETED', canProcess: false }
          ]
        },
        {
          groupId: 2,
          groupName: '部门清算',
          groupOrder: 2,
          nodes: [
            { nodeId: 3, nodeCode: 'FINANCE', nodeName: '财务清算', status: 'COMPLETED', canProcess: false },
            { nodeId: 4, nodeCode: 'LIBRARY', nodeName: '图书归还', status: 'IN_PROGRESS', canProcess: true },
            { nodeId: 5, nodeCode: 'DORM_CHECKOUT', nodeName: '退寝办理', status: 'PENDING', canProcess: false },
            { nodeId: 6, nodeCode: 'PARTY', nodeName: '团组织转接', status: 'PENDING', canProcess: false }
          ]
        },
        {
          groupId: 3,
          groupName: '最终办理',
          groupOrder: 3,
          nodes: [
            { nodeId: 7, nodeCode: 'CERTIFICATE', nodeName: '证书领取', status: 'LOCKED', canProcess: false },
            { nodeId: 8, nodeCode: 'COMPLETION', nodeName: '离校办结', status: 'LOCKED', canProcess: false }
          ]
        }
      ]
    }
    student.value.groups.forEach(g => {
      expandedGroups[g.groupId] = true
    })
  } finally {
    isLoading.value = false
  }
}

const toggleGroup = (groupId: number) => {
  expandedGroups[groupId] = expandedGroups[groupId] === false
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'NOT_STARTED': '未开始',
    'IN_PROGRESS': '办理中',
    'COMPLETED': '已完成'
  }
  return map[status] || '办理中'
}

const getNodeStatusIcon = (status: string) => {
  const map: Record<string, string> = {
    'COMPLETED': '✅',
    'IN_PROGRESS': '🔵',
    'PENDING': '⬜',
    'LOCKED': '🔒'
  }
  return map[status] || '⬜'
}

const getNodeStatusText = (status: string) => {
  const map: Record<string, string> = {
    'COMPLETED': '已完成',
    'IN_PROGRESS': '办理中',
    'PENDING': '未开始',
    'LOCKED': '未解锁'
  }
  return map[status] || '未知'
}

const getGroupStatusIcon = (group: ProcessGroup) => {
  if (group.nodes.every(n => n.status === 'COMPLETED')) return '✅'
  if (group.nodes.some(n => n.status === 'IN_PROGRESS')) return '🔵'
  if (group.nodes.some(n => n.status === 'LOCKED')) return '🔒'
  return '⬜'
}

const handleNodeClick = (node: ProcessNode) => {
  if (node.canProcess) {
    navigateToHandler(node)
  }
}

const navigateToHandler = (node: ProcessNode) => {
  const routeMap: Record<string, string> = {
    'LIBRARY': '/pages/teacher/process-handlers/library/index',
    'FINANCE': '/pages/teacher/process-handlers/finance/index',
    'DORM_CHECKOUT': '/pages/teacher/checkout/detail',
    'COMPLETION': '/pages/teacher/process-handlers/completion/index'
  }

  const path = routeMap[node.nodeCode] || '/pages/teacher/process-handlers/generic/index'
  const query = `studentNo=${student.value?.studentNo}&batchId=${batchId}&nodeId=${node.nodeId}&moduleCode=${node.nodeCode}`
  uni.navigateTo({ url: `${path}?${query}` })
}

const scanNext = () => {
  mockHandleScan()
}

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.student-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.page-header {
  background: #fff;
  padding: 32rpx 24rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #f0f0f0;

  .nav-back,
  .nav-placeholder {
    width: 80rpx;
    height: 60rpx;
    display: flex;
    align-items: center;

    .icon {
      font-size: 60rpx;
      color: #333;
      font-weight: 300;
    }
  }

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
}

// Loading
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 200rpx 40rpx;

  .loading-spinner {
    width: 80rpx;
    height: 80rpx;
    border: 6rpx solid #f3f3f3;
    border-top-color: #07c160;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .loading-text {
    margin-top: 32rpx;
    font-size: 28rpx;
    color: #999;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// Student info bar
.student-info-bar {
  background: #fff;
  padding: 32rpx;
  margin: 24rpx;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  .info-main {
    display: flex;
    align-items: baseline;
    gap: 16rpx;
    margin-bottom: 12rpx;

    .name {
      font-size: 40rpx;
      font-weight: 700;
      color: #333;
    }

    .student-no {
      font-size: 28rpx;
      color: #999;
    }
  }

  .info-sub {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    margin-bottom: 20rpx;

    .info-item {
      font-size: 26rpx;
      color: #666;
    }
  }

  .progress-bar-wrap {
    display: flex;
    align-items: center;
    gap: 16rpx;

    .progress-bar {
      flex: 1;
      height: 12rpx;
      background: #e8e8e8;
      border-radius: 6rpx;
      overflow: hidden;

      .progress-fill {
        height: 100%;
        background: #07c160;
        border-radius: 6rpx;
        transition: width 0.3s;
      }
    }

    .progress-text {
      font-size: 24rpx;
      color: #07c160;
      white-space: nowrap;
    }
  }
}

// Process groups
.process-groups {
  .group-section {
    background: #fff;
    border-radius: 16rpx;
    margin: 0 24rpx 16rpx;
    overflow: hidden;
    box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

    .group-header {
      display: flex;
      align-items: center;
      padding: 28rpx 32rpx;
      border-bottom: 1rpx solid #f5f5f5;

      .group-name {
        flex: 1;
        font-size: 30rpx;
        font-weight: 600;
        color: #333;
      }

      .group-status {
        font-size: 32rpx;
        margin-right: 16rpx;
      }

      .group-toggle {
        font-size: 24rpx;
        color: #999;
      }
    }

    .group-nodes {
      .node-item {
        display: flex;
        align-items: center;
        padding: 24rpx 32rpx;
        border-bottom: 1rpx solid #f5f5f5;

        &:last-child { border-bottom: none; }

        .node-icon {
          font-size: 28rpx;
          margin-right: 16rpx;
        }

        .node-name {
          flex: 1;
          font-size: 28rpx;
          color: #333;
        }

        .node-status {
          font-size: 24rpx;
          margin-right: 16rpx;

          &.COMPLETED { color: #07c160; }
          &.IN_PROGRESS { color: #1890ff; }
          &.PENDING { color: #999; }
          &.LOCKED { color: #666; }
        }

        .node-action {
          .action-btn {
            padding: 8rpx 24rpx;
            background: #07c160;
            color: #fff;
            border-radius: 8rpx;
            font-size: 24rpx;
          }
        }
      }
    }
  }
}

// Empty state
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 200rpx 40rpx;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 32rpx;
  }

  .empty-text {
    font-size: 30rpx;
    color: #666;
    margin-bottom: 32rpx;
  }

  .btn-retry {
    padding: 24rpx 48rpx;
    background: #07c160;
    color: #fff;
    border-radius: 44rpx;
    font-size: 30rpx;
  }
}

// Bottom bar
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);

  .scan-next-btn {
    height: 88rpx;
    background: #07c160;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .btn-text {
      font-size: 32rpx;
      font-weight: 500;
      color: #fff;
    }
  }
}
</style>
