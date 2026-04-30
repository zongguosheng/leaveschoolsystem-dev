<template>
  <div class="student-completion">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>离校办结单</h2>
    </div>

    <div v-if="!completed" class="not-completed">
      <el-result
        icon="warning"
        title="尚未完成所有环节"
        sub-title="请完成所有离校环节后查看办结单"
      >
        <template #extra>
          <el-button type="primary" @click="goToProcess">前往办理</el-button>
        </template>
      </el-result>
    </div>

    <div v-else class="completed-content">
      <!-- 证书卡片 -->
      <div class="certificate-card" :style="{ borderColor: config.primaryColor }">
        <div class="certificate-header" :style="{ background: config.primaryColor }">
          <h3>{{ config.name }}</h3>
          <p>Certificate of Completion</p>
        </div>
        <div class="certificate-body">
          <div class="certificate-row">
            <span class="label">凭证编号</span>
            <span class="value">{{ certificate.code }}</span>
          </div>
          <div class="certificate-row">
            <span class="label">姓名</span>
            <span class="value">{{ certificate.name }}</span>
          </div>
          <div class="certificate-row">
            <span class="label">学号</span>
            <span class="value">{{ certificate.studentNo }}</span>
          </div>
          <div class="certificate-row">
            <span class="label">院系</span>
            <span class="value">{{ certificate.department }}</span>
          </div>
          <div class="certificate-row">
            <span class="label">专业</span>
            <span class="value">{{ certificate.major }}</span>
          </div>
          <div class="certificate-row">
            <span class="label">完成时间</span>
            <span class="value">{{ certificate.completeTime }}</span>
          </div>

          <div class="completed-nodes">
            <div class="node-tag" v-for="node in certificate.nodes" :key="node.code">
              {{ node.name }} ✓
            </div>
          </div>

          <div v-if="config.customNote" class="custom-note">
            {{ config.customNote }}
          </div>
        </div>
        <div class="certificate-footer">
          <div v-if="config.needStamp" class="stamp">电子印章</div>
          <div class="qrcode">
            <div class="qrcode-placeholder">二维码</div>
            <span>扫码验证</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="actions">
        <el-button type="primary" size="large" @click="handleDownload">
          <el-icon><Download /></el-icon>下载凭证
        </el-button>
        <el-button size="large" @click="handleShare">
          <el-icon><Share /></el-icon>分享
        </el-button>
        <el-button size="large" @click="handlePrint" :disabled="!config.allowPrint">
          <el-icon><Printer /></el-icon>打印
        </el-button>
      </div>

      <!-- 有效期限 -->
      <div class="validity-info">
        <p>凭证有效期至：{{ certificate.validUntil }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const completed = ref(true)

const config = reactive({
  name: '离校办结单',
  primaryColor: '#409EFF',
  customNote: '本凭证证明该学生已完成所有离校手续，特此证明。',
  needStamp: true,
  allowDownload: true,
  allowPrint: true
})

const certificate = reactive({
  code: 'LS20260001',
  name: '张三',
  studentNo: '2022010001',
  department: '计算机学院',
  major: '软件工程',
  completeTime: '2026年6月15日',
  validUntil: '2027年6月15日',
  nodes: [
    { code: 'info', name: '信息确认' },
    { code: 'finance', name: '财务缴费' },
    { code: 'library', name: '图书归还' },
    { code: 'network', name: '网络设备' },
    { code: 'checkout', name: '退寝办理' }
  ]
})

const goBack = () => {
  router.back()
}

const goToProcess = () => {
  router.push('/student/process')
}

const handleDownload = () => {
  ElMessage.success('开始下载凭证')
}

const handleShare = () => {
  ElMessage.info('分享功能开发中')
}

const handlePrint = () => {
  ElMessage.info('打印功能开发中')
}
</script>

<style scoped lang="scss">
.student-completion {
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

  .certificate-card {
    border: 2px solid #409EFF;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 24px;

    .certificate-header {
      padding: 24px;
      text-align: center;
      color: #fff;

      h3 {
        margin: 0;
        font-size: 22px;
      }

      p {
        margin: 8px 0 0;
        opacity: 0.8;
        font-size: 13px;
      }
    }

    .certificate-body {
      padding: 24px;
      background: #fff;

      .certificate-row {
        display: flex;
        justify-content: space-between;
        padding: 10px 0;
        border-bottom: 1px dashed #e4e7ed;

        &:last-child {
          border-bottom: none;
        }

        .label {
          color: #909399;
        }

        .value {
          font-weight: 500;
          color: #303133;
        }
      }

      .completed-nodes {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid #ebeef5;

        .node-tag {
          padding: 6px 12px;
          background: #f0f9eb;
          border: 1px solid #67c23a;
          border-radius: 4px;
          color: #67c23a;
          font-size: 13px;
        }
      }

      .custom-note {
        margin-top: 20px;
        padding: 16px;
        background: #f5f7fa;
        border-radius: 8px;
        font-size: 13px;
        color: #606266;
      }
    }

    .certificate-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px;
      background: #f5f7fa;

      .stamp {
        width: 100px;
        height: 100px;
        border: 2px dashed #c0c4cc;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #909399;
        font-size: 12px;
      }

      .qrcode {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;

        .qrcode-placeholder {
          width: 80px;
          height: 80px;
          border: 2px dashed #c0c4cc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #909399;
          font-size: 12px;
        }

        span {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }

  .actions {
    display: flex;
    justify-content: center;
    gap: 16px;
    margin-bottom: 16px;
  }

  .validity-info {
    text-align: center;
    color: #909399;
    font-size: 13px;
  }
}
</style>
