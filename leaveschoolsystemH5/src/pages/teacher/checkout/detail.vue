<template>
  <view class="checkout-detail">
    <!-- 头部 -->
    <view class="header">
      <view class="student-header">
        <image class="avatar" src="/static/avatar-default.png" />
        <view class="student-info">
          <text class="name">{{ studentInfo.name }}</text>
          <text class="student-no">{{ studentInfo.studentNo }}</text>
        </view>
        <view class="status-tag" :class="studentInfo.status">{{ getStatusText(studentInfo.status) }}</view>
      </view>
      <view class="dormitory-info">
        <text class="label">寝室：</text>
        <text class="value">{{ studentInfo.dormitory }}</text>
      </view>
    </view>

    <!-- 退寝信息 -->
    <view class="info-card card">
      <view class="card-header">
        <text class="title">退寝信息</text>
      </view>
      <view class="info-list">
        <view class="info-item">
          <text class="label">所属学院</text>
          <text class="value">{{ studentInfo.department }}</text>
        </view>
        <view class="info-item">
          <text class="label">专业班级</text>
          <text class="value">{{ studentInfo.major }} {{ studentInfo.class }}</text>
        </view>
        <view class="info-item">
          <text class="label">入住时间</text>
          <text class="value">{{ studentInfo.checkInDate }}</text>
        </view>
        <view class="info-item">
          <text class="label">应退宿时间</text>
          <text class="value">{{ studentInfo.checkOutDate }}</text>
        </view>
      </view>
    </view>

    <!-- 物品检查 -->
    <view class="check-card card">
      <view class="card-header">
        <text class="title">物品检查</text>
        <text class="tip">请确认以下物品已归还</text>
      </view>
      <view class="check-list">
        <view class="check-item" v-for="(item, index) in checkList" :key="index">
          <view class="check-left">
            <view class="checkbox" :class="{ checked: item.checked }" @click="toggleCheck(index)">
              <text v-if="item.checked">✓</text>
            </view>
            <text class="check-name">{{ item.name }}</text>
          </view>
          <text class="check-status" :class="{ checked: item.checked }">
            {{ item.checked ? '已确认' : '待确认' }}
          </text>
        </view>
      </view>
    </view>

    <!-- 损坏物品登记 -->
    <view class="damage-card card">
      <view class="card-header">
        <text class="title">损坏物品登记</text>
        <text class="add-btn" @click="showDamageForm = true">+ 添加损坏物品</text>
      </view>

      <!-- 损坏物品列表 -->
      <view class="damage-list" v-if="damageItems.length > 0">
        <view
          v-for="(item, index) in damageItems"
          :key="index"
          class="damage-item"
        >
          <view class="damage-info">
            <text class="item-name">{{ item.name }}</text>
            <view class="damage-detail">
              <text class="damage-level" :class="item.level">{{ getLevelText(item.level) }}</text>
              <text class="compensation">赔偿：¥{{ item.compensation }}</text>
            </view>
            <view class="damage-photos" v-if="item.photos && item.photos.length > 0">
              <image
                v-for="(photo, pIndex) in item.photos"
                :key="pIndex"
                :src="photo"
                class="photo-thumb"
                mode="aspectFill"
                @click="previewDamagePhoto(item.photos, pIndex)"
              />
            </view>
            <text class="damage-remark" v-if="item.remark">备注：{{ item.remark }}</text>
          </view>
          <view class="damage-actions">
            <text class="delete-btn" @click="removeDamageItem(index)">删除</text>
          </view>
        </view>
        <view class="damage-total">
          <text class="label">赔偿合计：</text>
          <text class="amount">¥{{ totalCompensation }}</text>
        </view>
      </view>

      <!-- 无损坏提示 -->
      <view class="no-damage" v-else>
        <text class="no-damage-icon">✓</text>
        <text class="no-damage-text">未发现物品损坏</text>
      </view>

      <!-- 损坏物品录入表单 -->
      <view class="damage-form-modal" v-if="showDamageForm">
        <view class="modal-mask" @click="closeDamageForm"></view>
        <view class="damage-form">
          <view class="form-header">
            <text class="form-title">添加损坏物品</text>
            <text class="close-btn" @click="closeDamageForm">×</text>
          </view>

          <view class="form-body">
            <!-- 物品名称 -->
            <view class="form-group">
              <text class="form-label">物品名称 <text class="required">*</text></text>
              <input
                v-model="damageForm.name"
                placeholder="请输入物品名称"
                class="form-input"
              />
            </view>

            <!-- 损坏程度 -->
            <view class="form-group">
              <text class="form-label">损坏程度 <text class="required">*</text></text>
              <view class="level-options">
                <view
                  v-for="level in damageLevels"
                  :key="level.value"
                  class="level-option"
                  :class="{ active: damageForm.level === level.value }"
                  @click="damageForm.level = level.value"
                >
                  <text class="level-name">{{ level.label }}</text>
                  <text class="level-desc">{{ level.desc }}</text>
                </view>
              </view>
            </view>

            <!-- 赔偿金额 -->
            <view class="form-group">
              <text class="form-label">赔偿金额 <text class="required">*</text></text>
              <view class="amount-input">
                <text class="currency">¥</text>
                <input
                  v-model="damageForm.compensation"
                  type="number"
                  placeholder="0.00"
                  class="form-input"
                />
              </view>
            </view>

            <!-- 拍照上传 -->
            <view class="form-group">
              <text class="form-label">损坏照片 <text class="optional">(可选)</text></text>
              <view class="photo-upload">
                <view
                  v-for="(photo, index) in damageForm.photos"
                  :key="index"
                  class="photo-preview"
                >
                  <image :src="photo" mode="aspectFill" class="photo" />
                  <text class="remove-photo" @click="removeDamagePhoto(index)">×</text>
                </view>
                <view class="upload-btn" @click="takeDamagePhoto" v-if="damageForm.photos.length < 3">
                  <text class="upload-icon">📷</text>
                  <text class="upload-text">拍照</text>
                </view>
              </view>
            </view>

            <!-- 备注 -->
            <view class="form-group">
              <text class="form-label">备注 <text class="optional">(可选)</text></text>
              <textarea
                v-model="damageForm.remark"
                placeholder="请输入损坏情况说明"
                class="form-textarea"
                rows="2"
              />
            </view>
          </view>

          <view class="form-footer">
            <button class="btn-cancel" @click="closeDamageForm">取消</button>
            <button class="btn-confirm" @click="addDamageItem">确认添加</button>
          </view>
        </view>
      </view>
    </view>

    <!-- 备注 -->
    <view class="remark-card card">
      <view class="card-header">
        <text class="title">备注</text>
      </view>
      <textarea
        class="remark-input"
        v-model="remark"
        placeholder="请输入备注信息（如物品损坏、欠费等）"
        maxlength="200"
      />
      <text class="remark-count">{{ remark.length }}/200</text>
    </view>

    <!-- 操作按钮 -->
    <view class="action-bar">
      <button class="btn-secondary" @click="goBack">取消</button>
      <button class="btn-primary" :disabled="!canSubmit" @click="submitCheckout">确认退寝</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { teacherApi } from '@/api/teacher'

interface StudentInfo {
  name: string
  studentNo: string
  status: string
  department: string
  major: string
  class: string
  dormitory: string
  checkInDate: string
  checkOutDate: string
}

interface DamageItem {
  name: string
  level: 'minor' | 'moderate' | 'severe'
  compensation: number
  photos: string[]
  remark: string
}

const studentInfo = ref<StudentInfo>({
  name: '',
  studentNo: '',
  status: '',
  department: '',
  major: '',
  class: '',
  dormitory: '',
  checkInDate: '',
  checkOutDate: ''
})

const checkList = ref([
  { name: '宿舍钥匙', checked: false },
  { name: '空调遥控器', checked: false },
  { name: '桌椅完好', checked: false },
  { name: '水电费用结清', checked: false },
  { name: '个人物品已清空', checked: false }
])

const remark = ref('')

// 损坏物品相关
const damageItems = ref<DamageItem[]>([])
const showDamageForm = ref(false)
const damageLevels = [
  { value: 'minor', label: '轻微', desc: '轻微磨损，不影响使用' },
  { value: 'moderate', label: '中等', desc: '明显损坏，可修复' },
  { value: 'severe', label: '严重', desc: '严重损坏，无法修复' }
]
const damageForm = ref({
  name: '',
  level: 'minor' as 'minor' | 'moderate' | 'severe',
  compensation: '',
  photos: [] as string[],
  remark: ''
})

// 总赔偿金额
const totalCompensation = computed(() => {
  return damageItems.value.reduce((sum, item) => sum + item.compensation, 0)
})

onLoad((options) => {
  // 根据学号或二维码内容获取学生信息
  const code = options?.code || options?.studentNo || ''
  // 模拟获取学生信息
  fetchStudentInfo(code)
})

const fetchStudentInfo = async (code: string) => {
  try {
    const data = await teacherApi.searchStudent(code)
    studentInfo.value = {
      name: data.name,
      studentNo: data.studentNo,
      status: data.status === 'COMPLETED' ? 'completed' : 'in_progress',
      department: data.department,
      major: data.major,
      class: data.className,
      dormitory: data.dormitory,
      checkInDate: '',
      checkOutDate: ''
    }
  } catch {
    // Fallback mock data
    studentInfo.value = {
      name: '张三',
      studentNo: code || '2022010001',
      status: 'in_progress',
      department: '计算机学院',
      major: '软件工程',
      class: '软件2201班',
      dormitory: 'A区3号楼301室',
      checkInDate: '2022-09-01',
      checkOutDate: '2026-06-30'
    }
  }
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'not_started': '未开始',
    'in_progress': '办理中',
    'completed': '已完成'
  }
  return map[status] || '办理中'
}

const toggleCheck = (index: number) => {
  checkList.value[index].checked = !checkList.value[index].checked
}

const canSubmit = computed(() => {
  return checkList.value.every(item => item.checked)
})

const goBack = () => {
  uni.navigateBack()
}

// 损坏物品相关方法
const getLevelText = (level: string) => {
  const levelMap: Record<string, string> = {
    'minor': '轻微',
    'moderate': '中等',
    'severe': '严重'
  }
  return levelMap[level] || level
}

const closeDamageForm = () => {
  showDamageForm.value = false
  // 重置表单
  damageForm.value = {
    name: '',
    level: 'minor',
    compensation: '',
    photos: [],
    remark: ''
  }
}

const takeDamagePhoto = () => {
  uni.chooseImage({
    count: 1,
    sourceType: ['camera', 'album'],
    success: (res) => {
      damageForm.value.photos.push(res.tempFilePaths[0])
    }
  })
}

const removeDamagePhoto = (index: number) => {
  damageForm.value.photos.splice(index, 1)
}

const addDamageItem = () => {
  if (!damageForm.value.name.trim()) {
    uni.showToast({ title: '请输入物品名称', icon: 'none' })
    return
  }

  const compensation = parseFloat(damageForm.value.compensation) || 0
  if (compensation < 0) {
    uni.showToast({ title: '请输入有效的赔偿金额', icon: 'none' })
    return
  }

  damageItems.value.push({
    name: damageForm.value.name.trim(),
    level: damageForm.value.level,
    compensation,
    photos: [...damageForm.value.photos],
    remark: damageForm.value.remark.trim()
  })

  closeDamageForm()

  uni.showToast({
    title: '添加成功',
    icon: 'success'
  })
}

const removeDamageItem = (index: number) => {
  uni.showModal({
    title: '确认删除',
    content: '确定删除该损坏物品记录吗？',
    success: (res) => {
      if (res.confirm) {
        damageItems.value.splice(index, 1)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

const previewDamagePhoto = (photos: string[], current: number) => {
  uni.previewImage({
    urls: photos,
    current
  })
}

const submitCheckout = () => {
  const damageInfo = damageItems.value.length > 0
    ? `\n\n损坏物品：${damageItems.value.length} 件\n赔偿金额：¥${totalCompensation.value}`
    : ''

  uni.showModal({
    title: '确认退寝',
    content: `确定为 ${studentInfo.value.name} 办理退寝吗？${damageInfo}`,
    success: (res) => {
      if (res.confirm) {
        // 模拟提交
        uni.showLoading({ title: '提交中...' })
        setTimeout(() => {
          uni.hideLoading()
          uni.showToast({ title: '退寝办理成功', icon: 'success' })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        }, 1000)
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.checkout-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 140rpx;
}

.header {
  background: #fff;
  padding: 32rpx;
  margin-bottom: 24rpx;

  .student-header {
    display: flex;
    align-items: center;
    margin-bottom: 24rpx;

    .avatar {
      width: 100rpx;
      height: 100rpx;
      border-radius: 50%;
      background: #f0f0f0;
    }

    .student-info {
      flex: 1;
      margin-left: 24rpx;

      .name {
        font-size: 36rpx;
        font-weight: 600;
        color: #333;
        margin-bottom: 8rpx;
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

      &.in_progress {
        background: rgba(255, 153, 0, 0.1);
        color: #ff9900;
      }

      &.completed {
        background: rgba(7, 193, 96, 0.1);
        color: #07c160;
      }
    }
  }

  .dormitory-info {
    display: flex;
    align-items: center;
    padding-top: 24rpx;
    border-top: 1rpx solid #f0f0f0;

    .label {
      font-size: 28rpx;
      color: #666;
    }

    .value {
      font-size: 28rpx;
      color: #333;
      font-weight: 500;
    }
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;

  .card-header {
    margin-bottom: 24rpx;

    .title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
    }

    .tip {
      font-size: 24rpx;
      color: #999;
      margin-top: 8rpx;
    }
  }
}

.info-card {
  .info-list {
    .info-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      .label {
        font-size: 28rpx;
        color: #666;
      }

      .value {
        font-size: 28rpx;
        color: #333;
      }
    }
  }
}

.check-card {
  .check-list {
    .check-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      .check-left {
        display: flex;
        align-items: center;

        .checkbox {
          width: 40rpx;
          height: 40rpx;
          border-radius: 50%;
          border: 2rpx solid #ddd;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 20rpx;
          color: #fff;
          font-size: 24rpx;

          &.checked {
            background: #07c160;
            border-color: #07c160;
          }
        }

        .check-name {
          font-size: 30rpx;
          color: #333;
        }
      }

      .check-status {
        font-size: 26rpx;
        color: #999;

        &.checked {
          color: #07c160;
        }
      }
    }
  }
}

.remark-card {
  margin-bottom: 140rpx;
}

.remark-card,
.damage-card {
  .remark-input {
    width: 100%;
    height: 160rpx;
    background: #f5f5f5;
    border-radius: 12rpx;
    padding: 24rpx;
    font-size: 28rpx;
    color: #333;
    box-sizing: border-box;
  }

  .remark-count {
    display: block;
    text-align: right;
    font-size: 24rpx;
    color: #999;
    margin-top: 16rpx;
  }
}

// 损坏物品卡片
.damage-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .add-btn {
      font-size: 28rpx;
      color: #07c160;
      padding: 12rpx 24rpx;
      background: rgba(7, 193, 96, 0.1);
      border-radius: 8rpx;
    }
  }

  .damage-list {
    .damage-item {
      display: flex;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      .damage-info {
        flex: 1;

        .item-name {
          font-size: 30rpx;
          font-weight: 500;
          color: #333;
          display: block;
          margin-bottom: 12rpx;
        }

        .damage-detail {
          display: flex;
          align-items: center;
          gap: 16rpx;
          margin-bottom: 12rpx;

          .damage-level {
            font-size: 24rpx;
            padding: 4rpx 12rpx;
            border-radius: 4rpx;

            &.minor {
              background: rgba(255, 153, 0, 0.1);
              color: #ff9900;
            }

            &.moderate {
              background: rgba(255, 153, 0, 0.15);
              color: #ff9900;
            }

            &.severe {
              background: rgba(255, 77, 79, 0.1);
              color: #ff4d4f;
            }
          }

          .compensation {
            font-size: 26rpx;
            color: #ff4d4f;
            font-weight: 500;
          }
        }

        .damage-photos {
          display: flex;
          gap: 16rpx;
          margin-bottom: 12rpx;

          .photo-thumb {
            width: 120rpx;
            height: 120rpx;
            border-radius: 8rpx;
            background: #f5f5f5;
          }
        }

        .damage-remark {
          font-size: 26rpx;
          color: #666;
        }
      }

      .damage-actions {
        .delete-btn {
          font-size: 26rpx;
          color: #ff4d4f;
          padding: 8rpx 16rpx;
        }
      }
    }

    .damage-total {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      padding-top: 24rpx;
      margin-top: 24rpx;
      border-top: 2rpx solid #f0f0f0;

      .label {
        font-size: 28rpx;
        color: #666;
      }

      .amount {
        font-size: 36rpx;
        font-weight: 600;
        color: #ff4d4f;
        margin-left: 16rpx;
      }
    }
  }

  .no-damage {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 64rpx 32rpx;

    .no-damage-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: rgba(7, 193, 96, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40rpx;
      color: #07c160;
      margin-bottom: 16rpx;
    }

    .no-damage-text {
      font-size: 28rpx;
      color: #999;
    }
  }

  // 损坏物品表单弹窗
  .damage-form-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    display: flex;
    align-items: flex-end;
    justify-content: center;

    .modal-mask {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
    }

    .damage-form {
      position: relative;
      width: 100%;
      max-height: 85vh;
      background: #fff;
      border-radius: 32rpx 32rpx 0 0;
      animation: slideUp 0.3s ease;

      .form-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 32rpx;
        border-bottom: 1rpx solid #f0f0f0;

        .form-title {
          font-size: 34rpx;
          font-weight: 600;
          color: #333;
        }

        .close-btn {
          font-size: 48rpx;
          color: #999;
          line-height: 1;
        }
      }

      .form-body {
        padding: 32rpx;
        max-height: 60vh;
        overflow-y: auto;

        .form-group {
          margin-bottom: 32rpx;

          &:last-child {
            margin-bottom: 0;
          }

          .form-label {
            font-size: 28rpx;
            font-weight: 500;
            color: #333;
            margin-bottom: 16rpx;
            display: block;

            .required {
              color: #ff4d4f;
            }

            .optional {
              color: #999;
              font-weight: normal;
            }
          }

          .form-input {
            width: 100%;
            height: 88rpx;
            background: #f8f8f8;
            border-radius: 12rpx;
            padding: 0 24rpx;
            font-size: 28rpx;
            border: none;
          }

          .form-textarea {
            width: 100%;
            height: 120rpx;
            background: #f8f8f8;
            border-radius: 12rpx;
            padding: 24rpx;
            font-size: 28rpx;
            border: none;
          }

          .level-options {
            display: flex;
            flex-direction: column;
            gap: 16rpx;

            .level-option {
              padding: 24rpx;
              background: #f8f8f8;
              border-radius: 12rpx;
              border: 2rpx solid transparent;

              &.active {
                background: rgba(7, 193, 96, 0.05);
                border-color: #07c160;
              }

              .level-name {
                font-size: 30rpx;
                color: #333;
                font-weight: 500;
                display: block;
                margin-bottom: 8rpx;
              }

              .level-desc {
                font-size: 24rpx;
                color: #999;
              }
            }
          }

          .amount-input {
            display: flex;
            align-items: center;
            background: #f8f8f8;
            border-radius: 12rpx;
            padding: 0 24rpx;
            height: 88rpx;

            .currency {
              font-size: 32rpx;
              color: #333;
              font-weight: 500;
              margin-right: 16rpx;
            }

            .form-input {
              flex: 1;
              background: transparent;
              padding: 0;
            }
          }

          .photo-upload {
            display: flex;
            flex-wrap: wrap;
            gap: 16rpx;

            .photo-preview {
              position: relative;
              width: 160rpx;
              height: 160rpx;

              .photo {
                width: 100%;
                height: 100%;
                border-radius: 12rpx;
              }

              .remove-photo {
                position: absolute;
                top: -8rpx;
                right: -8rpx;
                width: 40rpx;
                height: 40rpx;
                background: rgba(0, 0, 0, 0.5);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 28rpx;
                color: #fff;
              }
            }

            .upload-btn {
              width: 160rpx;
              height: 160rpx;
              border: 2rpx dashed #ddd;
              border-radius: 12rpx;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;

              .upload-icon {
                font-size: 48rpx;
                margin-bottom: 8rpx;
              }

              .upload-text {
                font-size: 24rpx;
                color: #999;
              }
            }
          }
        }
      }

      .form-footer {
        display: flex;
        gap: 24rpx;
        padding: 24rpx 32rpx 48rpx;

        button {
          flex: 1;
          height: 88rpx;
          line-height: 88rpx;
          border-radius: 44rpx;
          font-size: 30rpx;
          border: none;
          font-weight: 500;

          &.btn-cancel {
            background: #f5f5f5;
            color: #666;
          }

          &.btn-confirm {
            background: #07c160;
            color: #fff;
          }
        }
      }
    }
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 24rpx;
  padding: 24rpx 32rpx;
  background: #fff;
  border-top: 1rpx solid #f0f0f0;

  button {
    flex: 1;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 30rpx;
    border: none;

    &.btn-secondary {
      background: #f5f5f5;
      color: #666;
    }

    &.btn-primary {
      background: #07c160;
      color: #fff;

      &:disabled {
        background: #ccc;
        color: #fff;
      }
    }
  }
}
</style>
