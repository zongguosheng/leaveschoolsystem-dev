<template>
  <view class="teacher-process">
    <!-- 顶部搜索区 -->
    <view class="process-header">
      <view class="search-bar">
        <input
          class="search-input"
          v-model="searchCode"
          placeholder="输入学号/姓名查询"
          @confirm="handleSearch"
          confirm-type="search"
        />
        <view class="scan-btn" @click="handleScan">
          <text class="scan-icon">📷</text>
        </view>
      </view>
    </view>

    <!-- 搜索结果（内联显示） -->
    <view class="search-result-section" v-if="searchResult">
      <view class="student-card card" @click="goToStudentDetail(searchResult)">
        <view class="student-row">
          <view class="student-basic">
            <text class="name">{{ searchResult.name }}</text>
            <text class="student-no">{{ searchResult.studentNo }}</text>
          </view>
          <view class="status-tag" :class="searchResult.status">
            {{ getStatusText(searchResult.status) }}
          </view>
        </view>
        <view class="student-meta">
          <text class="meta-item">{{ searchResult.department }}</text>
          <text class="meta-item">{{ searchResult.dormitory }}</text>
        </view>
        <!-- 可办理环节 -->
        <view class="processable-nodes" v-if="searchResult.processNodes?.length">
          <view
            class="node-item"
            v-for="node in processableNodes"
            :key="node.nodeId"
            @click.stop="goToProcessHandler(node, searchResult)"
          >
            <text class="node-name">{{ node.nodeName }}</text>
            <view class="process-btn">办理 ›</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 搜索空状态 -->
    <view class="search-empty" v-else-if="hasSearched">
      <text class="empty-text">未找到该学生</text>
      <text class="empty-tip">请检查输入的学号或姓名</text>
    </view>

    <!-- 默认内容：模块+待办 -->
    <template v-if="!searchResult && !hasSearched">
      <!-- 模块列表 -->
      <view class="modules-card card">
        <view class="card-header">
          <text class="title">办理模块</text>
        </view>
        <view class="modules-grid">
          <view
            class="module-item"
            v-for="(mod, index) in moduleList"
            :key="index"
            @click="goToModuleList(mod)"
          >
            <view class="module-icon" :style="{ background: mod.bgColor }">
              <text class="icon">{{ mod.icon }}</text>
            </view>
            <text class="module-name">{{ mod.name }}</text>
            <view class="module-badge" v-if="mod.pendingCount">
              <text class="badge-text">{{ mod.pendingCount }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 待办学生 -->
      <view class="pending-card card">
        <view class="card-header">
          <text class="title">待办学生</text>
        </view>
        <view class="pending-list" v-if="pendingList.length">
          <view
            class="pending-item"
            v-for="(item, index) in pendingList"
            :key="index"
            @click="goToStudentDetail(item)"
          >
            <view class="student-info">
              <text class="name">{{ item.name }}</text>
              <text class="student-no">{{ item.studentNo }}</text>
            </view>
            <view class="pending-modules">
              <text
                class="module-tag"
                v-for="(m, i) in item.pendingModules"
                :key="i"
              >
                {{ m }}
              </text>
            </view>
            <text class="arrow">›</text>
          </view>
        </view>
        <view class="empty-pending" v-else>
          <text class="empty-text">暂无待办学生</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useScan } from '@/composables/use-scan'
import { teacherApi } from '@/api/teacher'
import type { StudentSearchResult } from '@/api/teacher'

const searchCode = ref('')
const hasSearched = ref(false)
const searchResult = ref<StudentSearchResult | null>(null)
const isSearching = ref(false)

const { scanAndRoute } = useScan()

const moduleList = ref([
  { name: '信息确认', code: 'INFO_CONFIRM', icon: '✏️', bgColor: '#e6f7ff', pendingCount: 0 },
  { name: '财务清算', code: 'FINANCE', icon: '💰', bgColor: '#f6ffed', pendingCount: 20 },
  { name: '图书归还', code: 'LIBRARY', icon: '📚', bgColor: '#fff7e6', pendingCount: 30 },
  { name: '宿舍退宿', code: 'DORM_CHECKOUT', icon: '🏠', bgColor: '#f9f0ff', pendingCount: 15 },
  { name: '离校办结', code: 'COMPLETION', icon: '🎓', bgColor: '#fff2f0', pendingCount: 0 }
])

const pendingList = ref<Array<{
  name: string
  studentNo: string
  pendingModules: string[]
}>>([])

const processableNodes = computed(() => {
  if (!searchResult.value?.processNodes) return []
  return searchResult.value.processNodes.filter(n => n.canProcess)
})

onMounted(() => {
  fetchPendingData()
})

onShow(() => {
  // Refresh on tab switch
  if (!searchResult.value) {
    fetchPendingData()
  }
})

const fetchPendingData = async () => {
  try {
    const data = await teacherApi.getOverview()
    // Map pending modules to module list
    if (data.pendingModules) {
      data.pendingModules.forEach(pm => {
        const mod = moduleList.value.find(m => m.code === pm.moduleCode)
        if (mod) mod.pendingCount = pm.count
      })
    }
  } catch {
    // Keep defaults
  }
}

const handleScan = () => {
  scanAndRoute({
    onError: (error) => {
      uni.showToast({ title: error, icon: 'none' })
    }
  })
}

const handleSearch = async () => {
  if (!searchCode.value.trim()) {
    uni.showToast({ title: '请输入搜索内容', icon: 'none' })
    return
  }

  isSearching.value = true
  hasSearched.value = true
  searchResult.value = null

  try {
    const data = await teacherApi.searchStudent(searchCode.value.trim())
    searchResult.value = data
  } catch {
    searchResult.value = null
  } finally {
    isSearching.value = false
  }
}

const clearSearch = () => {
  searchCode.value = ''
  hasSearched.value = false
  searchResult.value = null
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'NOT_STARTED': '未开始',
    'IN_PROGRESS': '办理中',
    'COMPLETED': '已完成'
  }
  return map[status] || '办理中'
}

const goToStudentDetail = (item: { studentNo: string }) => {
  uni.navigateTo({
    url: `/pages/teacher/student-detail/index?code=${item.studentNo}`
  })
}

const goToProcessHandler = (node: { nodeCode: string; nodeId: number }, student: StudentSearchResult) => {
  const routeMap: Record<string, string> = {
    'LIBRARY': '/pages/teacher/process-handlers/library/index',
    'FINANCE': '/pages/teacher/process-handlers/finance/index',
    'DORM_CHECKOUT': '/pages/teacher/checkout/detail',
    'COMPLETION': '/pages/teacher/process-handlers/completion/index'
  }

  const path = routeMap[node.nodeCode] || '/pages/teacher/process-handlers/generic/index'
  uni.navigateTo({
    url: `${path}?studentNo=${student.studentNo}&nodeId=${node.nodeId}&moduleCode=${node.nodeCode}`
  })
}

const goToModuleList = (mod: { code: string; name: string }) => {
  // 根据模块代码跳转到对应页面
  const routeMap: Record<string, string> = {
    'DORM_CHECKOUT': '/pages/teacher/checkout/index',
    'LIBRARY': '/pages/teacher/process-handlers/library/index',
    'FINANCE': '/pages/teacher/process-handlers/finance/index',
    'COMPLETION': '/pages/teacher/process-handlers/completion/index',
    'INFO_CONFIRM': '/pages/teacher/process-handlers/info-confirm/index'
  }

  const path = routeMap[mod.code]
  if (path) {
    uni.navigateTo({ url: path })
  } else {
    uni.showToast({ title: `查看${mod.name}待办`, icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.teacher-process {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.process-header {
  background: linear-gradient(135deg, #07c160 0%, #05b057 100%);
  padding: 80rpx 32rpx 32rpx;

  .search-bar {
    display: flex;
    align-items: center;
    gap: 16rpx;

    .search-input {
      flex: 1;
      height: 80rpx;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 40rpx;
      padding: 0 32rpx;
      font-size: 28rpx;
    }

    .scan-btn {
      width: 80rpx;
      height: 80rpx;
      background: rgba(255, 255, 255, 0.25);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .scan-icon {
        font-size: 40rpx;
      }
    }
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24rpx;

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }
  }
}

// Search result
.search-result-section {
  .student-card {
    .student-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .student-basic {
        .name {
          font-size: 36rpx;
          font-weight: 600;
          color: #333;
          margin-right: 16rpx;
        }

        .student-no {
          font-size: 26rpx;
          color: #999;
        }
      }

      .status-tag {
        padding: 8rpx 20rpx;
        border-radius: 8rpx;
        font-size: 24rpx;

        &.IN_PROGRESS { background: rgba(24, 144, 255, 0.1); color: #1890ff; }
        &.COMPLETED { background: rgba(7, 193, 96, 0.1); color: #07c160; }
        &.NOT_STARTED { background: rgba(153, 153, 153, 0.1); color: #999; }
      }
    }

    .student-meta {
      display: flex;
      gap: 24rpx;
      margin-bottom: 20rpx;

      .meta-item {
        font-size: 26rpx;
        color: #666;
      }
    }

    .processable-nodes {
      .node-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20rpx 0;
        border-top: 1rpx solid #f5f5f5;

        .node-name {
          font-size: 28rpx;
          color: #333;
        }

        .process-btn {
          padding: 8rpx 24rpx;
          background: #07c160;
          color: #fff;
          border-radius: 8rpx;
          font-size: 26rpx;
        }
      }
    }
  }
}

.search-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 32rpx;

  .empty-text {
    font-size: 32rpx;
    color: #333;
    margin-bottom: 16rpx;
  }

  .empty-tip {
    font-size: 26rpx;
    color: #999;
  }
}

// Module grid
.modules-card {
  .modules-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16rpx;

    .module-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16rpx 0;
      position: relative;

      .module-icon {
        width: 88rpx;
        height: 88rpx;
        border-radius: 20rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 12rpx;

        .icon { font-size: 40rpx; }
      }

      .module-name {
        font-size: 24rpx;
        color: #333;
      }

      .module-badge {
        position: absolute;
        top: 8rpx;
        right: 8rpx;
        min-width: 32rpx;
        height: 32rpx;
        background: #ee0a24;
        border-radius: 16rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 8rpx;

        .badge-text {
          font-size: 20rpx;
          color: #fff;
        }
      }
    }
  }
}

// Pending list
.pending-card {
  .pending-list {
    .pending-item {
      display: flex;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child { border-bottom: none; }

      .student-info {
        width: 200rpx;

        .name {
          font-size: 30rpx;
          color: #333;
          margin-bottom: 8rpx;
        }

        .student-no {
          font-size: 24rpx;
          color: #999;
        }
      }

      .pending-modules {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 8rpx;
        margin-right: 16rpx;

        .module-tag {
          padding: 6rpx 14rpx;
          background: rgba(24, 144, 255, 0.1);
          color: #1890ff;
          border-radius: 8rpx;
          font-size: 22rpx;
        }
      }

      .arrow {
        font-size: 28rpx;
        color: #ccc;
      }
    }
  }

  .empty-pending {
    padding: 48rpx 0;
    text-align: center;

    .empty-text {
      font-size: 28rpx;
      color: #999;
    }
  }
}
</style>
