<template>
  <div class="student-checkout">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>退寝办理</h2>
    </div>

    <div v-if="!checkoutInfo.completed" class="checkout-content">
      <!-- 寝室信息卡片 -->
      <el-card class="dorm-card">
        <template #header>
          <div class="card-header">
            <span>寝室信息</span>
            <el-tag type="success">在住</el-tag>
          </div>
        </template>
        <div class="dorm-info">
          <div class="info-row">
            <span class="label">楼栋</span>
            <span class="value">{{ dormInfo.building }}</span>
          </div>
          <div class="info-row">
            <span class="label">寝室号</span>
            <span class="value">{{ dormInfo.roomNo }}</span>
          </div>
          <div class="info-row">
            <span class="label">入住时间</span>
            <span class="value">{{ dormInfo.checkInDate }}</span>
          </div>
          <div class="info-row">
            <span class="label">床位</span>
            <span class="value">{{ dormInfo.bedNo }}</span>
          </div>
        </div>
      </el-card>

      <!-- 室友状态 -->
      <el-card class="roommate-card">
        <template #header>
          <span>室友办理进度</span>
        </template>
        <div class="roommate-list">
          <div v-for="mate in roommates" :key="mate.studentNo" class="roommate-item">
            <div class="mate-info">
              <el-avatar :size="40">{{ mate.name.charAt(0) }}</el-avatar>
              <div class="mate-detail">
                <div class="name">{{ mate.name }}</div>
                <div class="bed">{{ mate.bedNo }}</div>
              </div>
            </div>
            <el-tag :type="mate.checkedOut ? 'success' : 'info'">
              {{ mate.checkedOut ? '已退寝' : '未办理' }}
            </el-tag>
          </div>
        </div>
      </el-card>

      <!-- 办理步骤 -->
      <el-card class="steps-card">
        <template #header>
          <span>办理步骤</span>
        </template>
        <el-steps :active="currentStep" direction="vertical">
          <el-step title="确认信息" description="核对寝室和个人信息">
            <template #icon>
              <el-icon v-if="currentStep > 1"><CircleCheck /></el-icon>
              <span v-else>1</span>
            </template>
          </el-step>
          <el-step title="检查物品" description="检查寝室物品是否完好">
            <template #icon>
              <el-icon v-if="currentStep > 2"><CircleCheck /></el-icon>
              <span v-else>2</span>
            </template>
          </el-step>
          <el-step title="提交办理" description="确认退寝">
            <template #icon>
              <el-icon v-if="currentStep > 3"><CircleCheck /></el-icon>
              <span v-else>3</span>
            </template>
          </el-step>
        </el-steps>
      </el-card>

      <!-- 检查清单 -->
      <el-card v-if="currentStep === 2" class="checklist-card">
        <template #header>
          <span>物品检查清单</span>
        </template>
        <el-checkbox-group v-model="checklist">
          <el-checkbox value="furniture">家具设备完好</el-checkbox>
          <el-checkbox value="keys">钥匙已归还</el-checkbox>
          <el-checkbox value="clean">寝室已清洁</el-checkbox>
          <el-checkbox value="power">电源已关闭</el-checkbox>
        </el-checkbox-group>

        <div class="damage-section">
          <p>如有损坏或问题，请拍照上传：</p>
          <el-upload
            action="#"
            list-type="picture-card"
            :auto-upload="false"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
          <el-input
            v-model="damageDesc"
            type="textarea"
            rows="2"
            placeholder="请描述问题情况"
            style="margin-top: 12px;"
          />
        </div>
      </el-card>

      <!-- 办理按钮 -->
      <div class="actions">
        <el-button v-if="currentStep === 1" type="primary" size="large" @click="currentStep = 2">
          下一步：检查物品
        </el-button>
        <el-button v-if="currentStep === 2" type="primary" size="large" @click="currentStep = 3">
          下一步：提交办理
        </el-button>
        <el-button v-if="currentStep === 3" type="primary" size="large" @click="handleCheckout">
          确认退寝
        </el-button>
      </div>
    </div>

    <!-- 已完成状态 -->
    <el-result
      v-else
      icon="success"
      title="退寝办理成功"
      sub-title="您已完成退寝手续，可以继续办理其他离校环节"
    >
      <template #extra>
        <el-descriptions :column="1" border style="margin-bottom: 20px; text-align: left;">
          <el-descriptions-item label="办理时间">{{ checkoutInfo.time }}</el-descriptions-item>
          <el-descriptions-item label="办理地点">{{ checkoutInfo.location }}</el-descriptions-item>
          <el-descriptions-item label="办理人">{{ checkoutInfo.handler }}</el-descriptions-item>
        </el-descriptions>
        <el-button type="primary" @click="goBack">返回</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const currentStep = ref(1)
const checklist = ref<string[]>([])
const damageDesc = ref('')

const dormInfo = reactive({
  building: 'A1栋',
  roomNo: '301',
  bedNo: '3号床',
  checkInDate: '2022-09-01'
})

const checkoutInfo = reactive({
  completed: false,
  time: '',
  location: '',
  handler: ''
})

const roommates = ref([
  { studentNo: '2022010001', name: '张三', bedNo: '1号床', checkedOut: true },
  { studentNo: '2022010002', name: '李四', bedNo: '2号床', checkedOut: true },
  { studentNo: '2022010003', name: '王五', bedNo: '3号床', checkedOut: false },
  { studentNo: '2022010004', name: '赵六', bedNo: '4号床', checkedOut: false }
])

const goBack = () => {
  router.back()
}

const handleCheckout = () => {
  ElMessage.success('退寝办理成功')
  checkoutInfo.completed = true
  checkoutInfo.time = new Date().toLocaleString()
  checkoutInfo.location = 'A1栋值班室'
  checkoutInfo.handler = '宿管阿姨'
}
</script>

<style scoped lang="scss">
.student-checkout {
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

  .dorm-card,
  .roommate-card,
  .steps-card,
  .checklist-card {
    margin-bottom: 16px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .dorm-info {
      .info-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;

        .label {
          color: #909399;
        }

        .value {
          font-weight: 500;
        }
      }
    }

    .roommate-list {
      .roommate-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #ebeef5;

        &:last-child {
          border-bottom: none;
        }

        .mate-info {
          display: flex;
          align-items: center;
          gap: 12px;

          .mate-detail {
            .name {
              font-weight: 500;
            }

            .bed {
              font-size: 13px;
              color: #909399;
            }
          }
        }
      }
    }

    .damage-section {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #ebeef5;

      p {
        color: #606266;
        margin-bottom: 12px;
      }
    }
  }

  .actions {
    display: flex;
    justify-content: center;
    margin-top: 24px;

    .el-button {
      width: 200px;
    }
  }
}
</style>
