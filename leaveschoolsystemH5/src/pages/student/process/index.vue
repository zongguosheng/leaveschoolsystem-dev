<template>
  <view class="student-process">
    <!-- 总览卡片 -->
    <view class="overview-card card">
      <view class="card-header">
        <text class="title">办理进度</text>
        <text class="status-tag" :class="processStatus">{{ statusText }}</text>
      </view>
      <view class="progress-section">
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progress + '%' }"></view>
        </view>
        <view class="progress-info">
          <text class="completed">已完成 {{ completedCount }}/{{ totalCount }}</text>
          <text class="percent">{{ progress }}%</text>
        </view>
      </view>
    </view>

    <!-- 环节列表 -->
    <view class="nodes-card card">
      <view class="card-header">
        <text class="title">办理环节</text>
      </view>
      <view class="nodes-list">
        <view
          class="node-item"
          v-for="(node, index) in nodeList"
          :key="index"
          :class="node.status"
          @click="handleNodeClick(node)"
        >
          <view class="node-header">
            <view class="node-icon" :class="node.status">
              <text class="icon">{{ node.icon }}</text>
            </view>
            <view class="node-info">
              <text class="name">{{ node.name }}</text>
              <text class="desc">{{ node.description }}</text>
            </view>
            <view class="node-status">
              <text class="status-text" :class="node.status">{{ node.statusText }}</text>
              <text class="time" v-if="node.time">{{ node.time }}</text>
            </view>
          </view>
          <view class="node-actions" v-if="node.canAction">
            <button class="action-btn" @click.stop="handleAction(node)">
              {{ node.actionText }}
            </button>
          </view>
        </view>
      </view>
    </view>

    <!-- 办结单 -->
    <view class="completion-card card" v-if="showCompletion">
      <view class="card-header">
        <text class="title">🎓 离校办结单</text>
      </view>
      <view class="completion-content">
        <view class="certificate">
          <view class="cert-header">
            <text class="cert-title">离校办结凭证</text>
            <text class="cert-no">No.20240010001</text>
          </view>
          <view class="cert-body">
            <view class="cert-row">
              <text class="label">姓名</text>
              <text class="value">张三</text>
            </view>
            <view class="cert-row">
              <text class="label">学号</text>
              <text class="value">2022010001</text>
            </view>
            <view class="cert-row">
              <text class="label">学院</text>
              <text class="value">计算机学院</text>
            </view>
            <view class="cert-row">
              <text class="label">办理状态</text>
              <text class="value success">已完成</text>
            </view>
            <view class="cert-row">
              <text class="label">办结时间</text>
              <text class="value">2024-06-20</text>
            </view>
          </view>
          <view class="cert-footer">
            <text class="blessing">祝毕业快乐，前程似锦！</text>
          </view>
        </view>
        <button class="btn-primary download-btn" @click="downloadCert">
          下载办结单
        </button>
      </view>
    </view>

    <StudentTabBar current="process" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import StudentTabBar from '@/components/student-tabbar.vue'

interface ProcessNode {
  id: string
  name: string
  icon: string
  description: string
  status: 'completed' | 'processing' | 'pending'
  statusText: string
  time?: string
  canAction: boolean
  actionText: string
}

const nodeList = ref<ProcessNode[]>([
  {
    id: '1',
    name: '信息确认',
    icon: '✏️',
    description: '确认个人基础信息',
    status: 'processing',
    statusText: '进行中',
    canAction: true,
    actionText: '去确认'
  },
  {
    id: '2',
    name: '财务清算',
    icon: '💰',
    description: '查看并清缴欠费',
    status: 'pending',
    statusText: '待办理',
    canAction: false,
    actionText: '去缴费'
  },
  {
    id: '3',
    name: '图书归还',
    icon: '📚',
    description: '归还图书馆借阅图书',
    status: 'pending',
    statusText: '待办理',
    canAction: false,
    actionText: '去归还'
  },
  {
    id: '4',
    name: '宿舍退宿',
    icon: '🏠',
    description: '办理宿舍退宿手续',
    status: 'pending',
    statusText: '待办理',
    canAction: false,
    actionText: '去办理'
  },
  {
    id: '5',
    name: '离校办结',
    icon: '🎓',
    description: '生成电子办结单',
    status: 'pending',
    statusText: '待办理',
    canAction: false,
    actionText: '查看'
  }
])

const completedCount = computed(() => {
  return nodeList.value.filter(n => n.status === 'completed').length
})

const totalCount = computed(() => nodeList.value.length)

const progress = computed(() => {
  return Math.round((completedCount.value / totalCount.value) * 100)
})

const processStatus = computed(() => {
  if (progress.value === 100) return 'success'
  if (progress.value > 0) return 'processing'
  return 'pending'
})

const statusText = computed(() => {
  if (progress.value === 100) return '已完成'
  if (progress.value > 0) return '办理中'
  return '未开始'
})

const showCompletion = computed(() => progress.value === 100)

const handleNodeClick = (node: ProcessNode) => {
  uni.showToast({ title: `查看${node.name}`, icon: 'none' })
}

const handleAction = (node: ProcessNode) => {
  if (node.id === '1') {
    // 跳转到信息确认页面
    uni.navigateTo({ url: '/pages/student/process/info-confirm' })
  } else if (node.id === '2') {
    uni.showModal({
      title: '财务清算',
      content: '是否确认已清缴所有欠费？',
      success: (res) => {
        if (res.confirm) {
          node.status = 'completed'
          node.statusText = '已完成'
          node.time = new Date().toLocaleString()
          node.canAction = false
          // 激活下一步
          const nextNode = nodeList.value.find(n => n.id === '3')
          if (nextNode) {
            nextNode.status = 'processing'
            nextNode.statusText = '进行中'
            nextNode.canAction = true
          }
          uni.showToast({ title: '办理成功', icon: 'success' })
        }
      }
    })
  } else if (node.id === '3') {
    uni.showModal({
      title: '图书归还',
      content: '是否确认图书已全部归还？',
      success: (res) => {
        if (res.confirm) {
          node.status = 'completed'
          node.statusText = '已完成'
          node.time = new Date().toLocaleString()
          node.canAction = false
          // 激活下一步
          const nextNode = nodeList.value.find(n => n.id === '4')
          if (nextNode) {
            nextNode.status = 'processing'
            nextNode.statusText = '进行中'
            nextNode.canAction = true
          }
          uni.showToast({ title: '办理成功', icon: 'success' })
        }
      }
    })
  } else if (node.id === '4') {
    // tabBar 页面必须用 switchTab
    uni.setStorageSync('fromProcess', true)
    uni.switchTab({ url: '/pages/student/checkout/index' })
  } else if (node.id === '5') {
    // 滚动到办结单区域
    uni.pageScrollTo({
      selector: '.completion-card',
      duration: 300
    })
  }
}

const downloadCert = () => {
  uni.showToast({ title: '下载功能开发中', icon: 'none' })
}

// 完成第一步（信息确认）
const completeFirstStep = () => {
  const firstNode = nodeList.value.find(n => n.id === '1')
  const secondNode = nodeList.value.find(n => n.id === '2')

  if (firstNode && firstNode.status !== 'completed') {
    firstNode.status = 'completed'
    firstNode.statusText = '已完成'
    firstNode.time = new Date().toLocaleString()
    firstNode.canAction = false

    // 激活第二步
    if (secondNode) {
      secondNode.status = 'processing'
      secondNode.statusText = '进行中'
      secondNode.canAction = true
    }
  }
}

// 完成第四步（宿舍退宿）
const completeFourthStep = () => {
  const fourthNode = nodeList.value.find(n => n.id === '4')
  const fifthNode = nodeList.value.find(n => n.id === '5')

  if (fourthNode && fourthNode.status !== 'completed') {
    fourthNode.status = 'completed'
    fourthNode.statusText = '已完成'
    fourthNode.time = new Date().toLocaleString()
    fourthNode.canAction = false

    // 完成第五步（离校办结）
    if (fifthNode) {
      fifthNode.status = 'completed'
      fifthNode.statusText = '已完成'
      fifthNode.time = new Date().toLocaleString()
      fifthNode.canAction = true
    }
  }
}

onMounted(() => {
  // 加载数据
})

// 页面显示时检查是否需要刷新
onShow(() => {
  uni.$on('process:completeStep1', () => {
    completeFirstStep()
    uni.$off('process:completeStep1')
  })
  uni.$on('process:completeStep4', () => {
    completeFourthStep()
    uni.$off('process:completeStep4')
  })
  // 检查是否从退宿页面返回并完成了退宿
  const checkoutCompleted = uni.getStorageSync('checkoutCompleted')
  if (checkoutCompleted) {
    uni.removeStorageSync('checkoutCompleted')
    completeFourthStep()
  }
})
</script>

<style lang="scss" scoped>
.student-process {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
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

    .status-tag {
      padding: 8rpx 20rpx;
      border-radius: 8rpx;
      font-size: 24rpx;

      &.success {
        background: rgba(7, 193, 96, 0.1);
        color: #07c160;
      }

      &.processing {
        background: rgba(255, 153, 0, 0.1);
        color: #ff9900;
      }

      &.pending {
        background: rgba(0, 0, 0, 0.05);
        color: #999;
      }
    }
  }
}

.overview-card {
  .progress-section {
    .progress-bar {
      height: 16rpx;
      background: #e8e8e8;
      border-radius: 8rpx;
      overflow: hidden;
      margin-bottom: 20rpx;

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #07c160 0%, #05b057 100%);
        border-radius: 8rpx;
        transition: width 0.3s ease;
      }
    }

    .progress-info {
      display: flex;
      justify-content: space-between;
      font-size: 26rpx;
      color: #666;

      .percent {
        color: #07c160;
        font-weight: 600;
      }
    }
  }
}

.nodes-card {
  .nodes-list {
    .node-item {
      padding: 28rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      &.completed {
        opacity: 0.9;
      }

      &.processing {
        background: rgba(7, 193, 96, 0.02);
      }

      .node-header {
        display: flex;
        align-items: center;

        .node-icon {
          width: 88rpx;
          height: 88rpx;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 24rpx;
          background: #f0f0f0;

          &.completed {
            background: rgba(7, 193, 96, 0.1);
          }

          &.processing {
            background: rgba(255, 153, 0, 0.1);
          }

          .icon {
            font-size: 44rpx;
          }
        }

        .node-info {
          flex: 1;

          .name {
            font-size: 30rpx;
            color: #333;
            margin-bottom: 8rpx;
          }

          .desc {
            font-size: 24rpx;
            color: #999;
          }
        }

        .node-status {
          display: flex;
          flex-direction: column;
          align-items: flex-end;

          .status-text {
            font-size: 26rpx;
            margin-bottom: 8rpx;

            &.completed {
              color: #07c160;
            }

            &.processing {
              color: #ff9900;
            }

            &.pending {
              color: #999;
            }
          }

          .time {
            font-size: 22rpx;
            color: #999;
          }
        }
      }

      .node-actions {
        margin-top: 20rpx;
        padding-left: 112rpx;

        .action-btn {
          padding: 16rpx 32rpx;
          background: #07c160;
          color: #fff;
          border-radius: 8rpx;
          font-size: 28rpx;
          border: none;
        }
      }
    }
  }
}

.completion-card {
  .completion-content {
    .certificate {
      background: linear-gradient(180deg, #fff9e6 0%, #fff 100%);
      border: 2rpx solid #ffd700;
      border-radius: 16rpx;
      padding: 40rpx;
      margin-bottom: 32rpx;

      .cert-header {
        text-align: center;
        margin-bottom: 32rpx;
        border-bottom: 1rpx solid #e8e8e8;
        padding-bottom: 20rpx;

        .cert-title {
          font-size: 36rpx;
          font-weight: 600;
          color: #333;
        }

        .cert-no {
          font-size: 24rpx;
          color: #999;
          margin-top: 12rpx;
        }
      }

      .cert-body {
        .cert-row {
          display: flex;
          justify-content: space-between;
          padding: 16rpx 0;
          border-bottom: 1rpx dashed #e8e8e8;

          .label {
            font-size: 28rpx;
            color: #666;
          }

          .value {
            font-size: 28rpx;
            color: #333;

            &.success {
              color: #07c160;
            }
          }
        }
      }

      .cert-footer {
        text-align: center;
        padding-top: 32rpx;
        margin-top: 32rpx;
        border-top: 1rpx solid #e8e8e8;

        .blessing {
          font-size: 30rpx;
          color: #ff9900;
          font-style: italic;
        }
      }
    }

    .download-btn {
      width: 100%;
    }
  }
}
</style>
