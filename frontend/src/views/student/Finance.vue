<template>
  <div class="student-finance">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>财务缴费</h2>
    </div>

    <div class="finance-overview">
      <div class="overview-card">
        <div class="overview-item">
          <span class="label">应缴总额</span>
          <span class="value">¥{{ totalAmount.toFixed(2) }}</span>
        </div>
        <div class="overview-item">
          <span class="label">已缴金额</span>
          <span class="value paid">¥{{ paidAmount.toFixed(2) }}</span>
        </div>
        <div class="overview-item">
          <span class="label">待缴金额</span>
          <span class="value unpaid">¥{{ unpaidAmount.toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <div class="fee-details">
      <h3>费用明细</h3>
      <div v-for="fee in feeList" :key="fee.code" class="fee-card">
        <div class="fee-header">
          <div class="fee-title">
            <el-icon><Money /></el-icon>
            <span>{{ fee.name }}</span>
          </div>
          <el-tag :type="fee.status === 'paid' ? 'success' : 'warning'">
            {{ fee.status === 'paid' ? '已缴清' : '待缴纳' }}
          </el-tag>
        </div>
        <div class="fee-body">
          <div class="fee-amount">
            <span class="label">金额</span>
            <span class="value">¥{{ fee.amount.toFixed(2) }}</span>
          </div>
          <div class="fee-desc">{{ fee.description }}</div>
        </div>
        <div class="fee-actions" v-if="fee.status !== 'paid'">
          <el-button type="primary" @click="handlePay(fee)">立即缴费</el-button>
          <el-button link @click="handleViewDetail(fee)">查看详情</el-button>
        </div>
      </div>
    </div>

    <div class="payment-methods" v-if="unpaidAmount > 0">
      <h3>缴费方式</h3>
      <div class="method-list">
        <div class="method-item" :class="{ active: selectedMethod === 'online' }" @click="selectedMethod = 'online'">
          <el-icon :size="24"><CreditCard /></el-icon>
          <span>在线支付</span>
          <el-icon v-if="selectedMethod === 'online'" class="check"><Check /></el-icon>
        </div>
        <div class="method-item" :class="{ active: selectedMethod === 'offline' }" @click="selectedMethod = 'offline'">
          <el-icon :size="24"><OfficeBuilding /></el-icon>
          <span>线下缴费</span>
          <el-icon v-if="selectedMethod === 'offline'" class="check"><Check /></el-icon>
        </div>
      </div>

      <div v-if="selectedMethod === 'offline'" class="offline-info">
        <p>请前往财务处办理缴费</p>
        <p>地址：行政楼一楼财务大厅</p>
        <p>电话：0571-88888888</p>
        <p>工作时间：工作日 8:30-17:00</p>
      </div>
    </div>

    <el-result
      v-if="unpaidAmount === 0"
      icon="success"
      title="费用已缴清"
      sub-title="您已完成所有费用缴纳，可以继续办理其他离校手续"
    >
      <template #extra>
        <el-button type="primary" @click="goBack">返回</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const selectedMethod = ref('online')

const feeList = ref([
  { code: 'tuition', name: '学费', amount: 5200.00, status: 'paid', description: '2025-2026学年学费' },
  { code: 'accommodation', name: '住宿费', amount: 1200.00, status: 'paid', description: '2025-2026学年住宿费' },
  { code: 'library', name: '图书馆逾期费', amount: 0.00, status: 'paid', description: '图书逾期费用' },
  { code: 'network', name: '网络费', amount: 0.00, status: 'paid', description: '网络使用费' }
])

const totalAmount = computed(() => feeList.value.reduce((sum, fee) => sum + fee.amount, 0))
const paidAmount = computed(() => feeList.value.filter(f => f.status === 'paid').reduce((sum, fee) => sum + fee.amount, 0))
const unpaidAmount = computed(() => totalAmount.value - paidAmount.value)

const goBack = () => {
  router.back()
}

const handlePay = (fee: any) => {
  if (selectedMethod.value === 'online') {
    ElMessage.success(`跳转至在线支付页面：${fee.name} ¥${fee.amount.toFixed(2)}`)
  } else {
    ElMessage.info('请前往财务处办理线下缴费')
  }
}

const handleViewDetail = (fee: any) => {
  ElMessage.info(`查看${fee.name}详情`)
}
</script>

<style scoped lang="scss">
.student-finance {
  padding: 16px;
  max-width: 600px;
  margin: 0 auto;

  .page-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;

    .back-btn {
      font-size: 24px;
      cursor: pointer;
      color: #606266;

      &:hover {
        color: #409EFF;
      }
    }

    h2 {
      margin: 0;
      font-size: 20px;
    }
  }

  .finance-overview {
    margin-bottom: 24px;

    .overview-card {
      display: flex;
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);

      .overview-item {
        flex: 1;
        text-align: center;

        .label {
          font-size: 13px;
          color: #909399;
          display: block;
          margin-bottom: 8px;
        }

        .value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;

          &.paid {
            color: #67C23A;
          }

          &.unpaid {
            color: #F56C6C;
          }
        }
      }
    }
  }

  .fee-details {
    margin-bottom: 24px;

    h3 {
      margin: 0 0 16px;
      font-size: 16px;
    }

    .fee-card {
      background: #fff;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);

      .fee-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .fee-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 500;
        }
      }

      .fee-body {
        .fee-amount {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;

          .label {
            color: #909399;
          }

          .value {
            font-size: 18px;
            font-weight: bold;
          }
        }

        .fee-desc {
          font-size: 13px;
          color: #909399;
        }
      }

      .fee-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #ebeef5;
      }
    }
  }

  .payment-methods {
    margin-bottom: 24px;

    h3 {
      margin: 0 0 16px;
      font-size: 16px;
    }

    .method-list {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;

      .method-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 20px;
        background: #fff;
        border-radius: 12px;
        border: 2px solid #e4e7ed;
        cursor: pointer;
        transition: all 0.3s;
        position: relative;

        &:hover,
        &.active {
          border-color: #409EFF;
          background: #f0f9ff;
        }

        .check {
          position: absolute;
          top: 8px;
          right: 8px;
          color: #409EFF;
        }
      }
    }

    .offline-info {
      background: #f5f7fa;
      padding: 16px;
      border-radius: 8px;

      p {
        margin: 4px 0;
        color: #606266;
      }
    }
  }
}
</style>
