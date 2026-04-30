<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('App Launch')
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
/* 全局样式 */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f5f5f5;
}

/* 隐藏原生 tabBar，使用自定义 vant tabbar */
uni-tabbar {
  display: none !important;
}

/* 安全区域适配 */
.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

/* 通用按钮样式 */
.btn-primary {
  background: linear-gradient(135deg, #07c160 0%, #059e4d 100%);
  color: #fff;
  border-radius: 24rpx;
  padding: 24rpx 48rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    opacity: 0.9;
  }

  &[disabled] {
    background: #ccc;
  }
}

.btn-secondary {
  background: #fff;
  color: #07c160;
  border: 2rpx solid #07c160;
  border-radius: 24rpx;
  padding: 24rpx 48rpx;
  font-size: 32rpx;

  &:active {
    background: rgba(7, 193, 96, 0.05);
  }
}

/* 卡片样式 */
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

/* 状态标签 */
.status-tag {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 24rpx;

  &.success {
    background: rgba(7, 193, 96, 0.1);
    color: #07c160;
  }

  &.warning {
    background: rgba(255, 153, 0, 0.1);
    color: #ff9900;
  }

  &.danger {
    background: rgba(255, 77, 79, 0.1);
    color: #ff4d4f;
  }

  &.info {
    background: rgba(0, 0, 0, 0.05);
    color: #666;
  }
}
</style>
