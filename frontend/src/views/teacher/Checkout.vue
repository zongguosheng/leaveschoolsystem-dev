<template>
  <div class="teacher-checkout">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>退寝办理</h2>
    </div>

    <!-- 办理模式选择 -->
    <div class="mode-tabs">
      <div
        class="mode-item"
        :class="{ active: currentMode === 'single' }"
        @click="currentMode = 'single'"
      >
        <el-icon :size="24"><User /></el-icon>
        <span>单个办理</span>
      </div>
      <div
        class="mode-item"
        :class="{ active: currentMode === 'batch' }"
        @click="currentMode = 'batch'"
      >
        <el-icon :size="24"><UserFilled /></el-icon>
        <span>统一退寝</span>
      </div>
    </div>

    <!-- 单个办理 -->
    <div v-if="currentMode === 'single'" class="single-mode">
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="输入学号、姓名或扫码"
          size="large"
          clearable
        >
          <template #append>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
        <el-button size="large" @click="handleScan">
          <el-icon><FullScreen /></el-icon>扫码
        </el-button>
      </div>

      <div v-if="studentInfo" class="student-card">
        <div class="student-header">
          <el-avatar :size="50">{{ studentInfo.name.charAt(0) }}</el-avatar>
          <div class="info">
            <div class="name">{{ studentInfo.name }}</div>
            <div class="meta">{{ studentInfo.studentNo }} | {{ studentInfo.dormitory }}</div>
          </div>
          <el-tag :type="studentInfo.checkedOut ? 'success' : 'info'">
            {{ studentInfo.checkedOut ? '已退寝' : '未办理' }}
          </el-tag>
        </div>

        <el-divider />

        <div class="roommates">
          <h4>同寝室友</h4>
          <div class="mate-list">
            <div
              v-for="mate in studentInfo.roommates"
              :key="mate.studentNo"
              class="mate-item"
            >
              <span>{{ mate.name }} ({{ mate.bedNo }})</span>
              <el-tag :type="mate.checkedOut ? 'success' : 'info'" size="small">
                {{ mate.checkedOut ? '已退' : '未退' }}
              </el-tag>
            </div>
          </div>
        </div>

        <el-divider />

        <div class="check-form">
          <h4>检查项目</h4>
          <el-checkbox-group v-model="checkItems">
            <el-checkbox value="keys">钥匙已回收</el-checkbox>
            <el-checkbox value="furniture">家具完好</el-checkbox>
            <el-checkbox value="clean">卫生已清理</el-checkbox>
            <el-checkbox value="power">电源已关闭</el-checkbox>
          </el-checkbox-group>

          <div class="damage-section">
            <el-checkbox v-model="hasDamage">有物品损坏</el-checkbox>
            <el-input
              v-if="hasDamage"
              v-model="damageDesc"
              type="textarea"
              rows="2"
              placeholder="请描述损坏情况"
              style="margin-top: 8px;"
            />
            <el-upload
              v-if="hasDamage"
              action="#"
              list-type="picture-card"
              :auto-upload="false"
              style="margin-top: 8px;"
            >
              <el-icon><Plus /></el-icon>
            </el-upload>
          </div>

          <div class="delay-section">
            <el-checkbox v-model="isDelay">延迟离校</el-checkbox>
            <el-date-picker
              v-if="isDelay"
              v-model="delayDate"
              type="date"
              placeholder="选择延迟离校日期"
              style="margin-top: 8px; width: 100%;"
            />
          </div>
        </div>

        <div class="actions">
          <el-button size="large" @click="resetForm">重置</el-button>
          <el-button type="primary" size="large" @click="handleSubmit">确认退寝</el-button>
        </div>
      </div>
    </div>

    <!-- 统一办理 -->
    <div v-else class="batch-mode">
      <div class="dorm-select">
        <el-select v-model="selectedBuilding" placeholder="选择楼栋" style="width: 45%;">
          <el-option label="A1栋" value="A1" />
          <el-option label="A2栋" value="A2" />
          <el-option label="B1栋" value="B1" />
        </el-select>
        <el-select v-model="selectedRoom" placeholder="选择寝室" style="width: 45%;">
          <el-option label="301" value="301" />
          <el-option label="302" value="302" />
          <el-option label="303" value="303" />
        </el-select>
      </div>

      <div v-if="selectedRoom" class="room-info">
        <el-card>
          <template #header>
            <div class="room-header">
              <span>{{ selectedBuilding }}栋 {{ selectedRoom }}室</span>
              <el-tag :type="roomAllCheckedOut ? 'success' : 'warning'">
                {{ roomAllCheckedOut ? '全寝已退' : '办理中' }}
              </el-tag>
            </div>
          </template>

          <div class="room-students">
            <el-checkbox-group v-model="selectedStudents">
              <div
                v-for="student in roomStudents"
                :key="student.studentNo"
                class="student-item"
              >
                <el-checkbox :value="student.studentNo" :disabled="student.checkedOut">
                  <div class="student-item-info">
                    <span>{{ student.name }}</span>
                    <span class="bed">{{ student.bedNo }}</span>
                    <el-tag v-if="student.checkedOut" type="success" size="small">已退寝</el-tag>
                  </div>
                </el-checkbox>
              </div>
            </el-checkbox-group>
          </div>

          <el-divider />

          <div class="batch-check">
            <h4>统一检查</h4>
            <el-checkbox-group v-model="batchCheckItems">
              <el-checkbox value="keys">钥匙已回收</el-checkbox>
              <el-checkbox value="furniture">家具完好</el-checkbox>
              <el-checkbox value="clean">卫生已清理</el-checkbox>
              <el-checkbox value="power">电源已关闭</el-checkbox>
            </el-checkbox-group>
          </div>

          <div class="actions">
            <el-button type="primary" size="large" :disabled="selectedStudents.length === 0" @click="handleBatchSubmit">
              统一办理退寝 ({{ selectedStudents.length }}人)
            </el-button>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const currentMode = ref('single')
const searchKeyword = ref('')

const studentInfo = ref<any>(null)
const checkItems = ref<string[]>([])
const hasDamage = ref(false)
const damageDesc = ref('')
const isDelay = ref(false)
const delayDate = ref('')

const selectedBuilding = ref('')
const selectedRoom = ref('')
const selectedStudents = ref<string[]>([])
const batchCheckItems = ref<string[]>([])

const roomStudents = ref([
  { studentNo: '2022010001', name: '张三', bedNo: '1号床', checkedOut: true },
  { studentNo: '2022010002', name: '李四', bedNo: '2号床', checkedOut: true },
  { studentNo: '2022010003', name: '王五', bedNo: '3号床', checkedOut: false },
  { studentNo: '2022010004', name: '赵六', bedNo: '4号床', checkedOut: false }
])

const roomAllCheckedOut = computed(() => roomStudents.value.every(s => s.checkedOut))

const goBack = () => {
  router.back()
}

const handleSearch = () => {
  // 模拟查询结果
  studentInfo.value = {
    name: '张三',
    studentNo: '2022010001',
    dormitory: 'A1栋 301室 3号床',
    checkedOut: false,
    roommates: [
      { name: '张三', bedNo: '1号床', checkedOut: false },
      { name: '李四', bedNo: '2号床', checkedOut: true },
      { name: '王五', bedNo: '3号床', checkedOut: false },
      { name: '赵六', bedNo: '4号床', checkedOut: true }
    ]
  }
}

const handleScan = () => {
  ElMessage.info('扫码功能')
}

const resetForm = () => {
  checkItems.value = []
  hasDamage.value = false
  damageDesc.value = ''
  isDelay.value = false
  delayDate.value = ''
}

const handleSubmit = () => {
  ElMessage.success('退寝办理成功')
  studentInfo.value = null
  resetForm()
}

const handleBatchSubmit = () => {
  ElMessage.success(`已为 ${selectedStudents.value.length} 位学生办理退寝`)
  selectedStudents.value = []
}
</script>

<style scoped lang="scss">
.teacher-checkout {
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

  .mode-tabs {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;

    .mode-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 20px;
      background: #fff;
      border-radius: 12px;
      cursor: pointer;
      border: 2px solid transparent;

      &:hover,
      &.active {
        border-color: #409EFF;
        color: #409EFF;
      }
    }
  }

  .single-mode {
    .search-box {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;

      .el-input {
        flex: 1;
      }
    }

    .student-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;

      .student-header {
        display: flex;
        align-items: center;
        gap: 16px;

        .info {
          flex: 1;

          .name {
            font-size: 18px;
            font-weight: 500;
            margin-bottom: 4px;
          }

          .meta {
            font-size: 13px;
            color: #909399;
          }
        }
      }

      .roommates {
        h4 {
          margin: 0 0 12px;
          font-size: 14px;
        }

        .mate-list {
          .mate-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
          }
        }
      }

      .check-form {
        h4 {
          margin: 0 0 12px;
          font-size: 14px;
        }

        .el-checkbox-group {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 16px;
        }

        .damage-section,
        .delay-section {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #ebeef5;
        }
      }

      .actions {
        display: flex;
        justify-content: center;
        gap: 16px;
        margin-top: 24px;
      }
    }
  }

  .batch-mode {
    .dorm-select {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .room-info {
      .room-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .room-students {
        .student-item {
          padding: 8px 0;

          .student-item-info {
            display: flex;
            align-items: center;
            gap: 12px;

            .bed {
              color: #909399;
              font-size: 13px;
            }
          }
        }
      }

      .batch-check {
        h4 {
          margin: 0 0 12px;
          font-size: 14px;
        }
      }

      .actions {
        margin-top: 20px;
      }
    }
  }
}
</style>
