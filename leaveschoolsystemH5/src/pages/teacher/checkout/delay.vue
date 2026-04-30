<template>
  <view class="delay-register-page">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="nav-back" @click="goBack">
        <text class="icon">‹</text>
      </view>
      <text class="title">延迟离校登记</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 学生搜索 -->
    <view class="search-section card">
      <view class="card-header">
        <text class="title">选择学生</text>
      </view>
      <view class="search-box">
        <text class="search-icon">🔍</text>
        <input
          v-model="searchKeyword"
          placeholder="输入学号或姓名搜索"
          class="search-input"
          @confirm="searchStudent"
        />
        <text class="scan-btn" @click="scanStudent">扫码</text>
      </view>

      <!-- 搜索结果 -->
      <view class="search-results" v-if="searchResults.length > 0">
        <view
          v-for="student in searchResults"
          :key="student.studentNo"
          class="result-item"
          :class="{ selected: selectedStudent?.studentNo === student.studentNo }"
          @click="selectStudent(student)"
        >
          <view class="student-info">
            <text class="student-name">{{ student.name }}</text>
            <text class="student-no">{{ student.studentNo }}</text>
          </view>
          <text class="dormitory">{{ student.dormitory }}</text>
        </view>
      </view>

      <!-- 已选学生 -->
      <view class="selected-student" v-if="selectedStudent">
        <text class="label">已选学生：</text>
        <view class="student-card">
          <text class="name">{{ selectedStudent.name }}</text>
          <text class="no">{{ selectedStudent.studentNo }}</text>
          <text class="dormitory">{{ selectedStudent.dormitory }}</text>
        </view>
      </view>
    </view>

    <!-- 延迟信息表单 -->
    <view class="form-section card" v-if="selectedStudent">
      <view class="card-header">
        <text class="title">延迟信息</text>
      </view>

      <!-- 延迟日期 -->
      <view class="form-group">
        <text class="form-label">延迟日期 <text class="required">*</text></text>
        <picker
          mode="date"
          :value="delayDate"
          :start="minDate"
          @change="onDateChange"
        >
          <view class="date-picker">
            <text v-if="delayDate">{{ delayDate }}</text>
            <text v-else class="placeholder">请选择延迟离校日期</text>
            <text class="arrow">▾</text>
          </view>
        </picker>
      </view>

      <!-- 延迟原因 -->
      <view class="form-group">
        <text class="form-label">延迟原因 <text class="required">*</text></text>
        <view class="reason-tags">
          <view
            v-for="reason in commonReasons"
            :key="reason"
            class="tag"
            :class="{ active: selectedReason === reason }"
            @click="selectReason(reason)"
          >
            {{ reason }}
          </view>
          <view
            class="tag other"
            :class="{ active: selectedReason === 'other' }"
            @click="selectReason('other')"
          >
            其他
          </view>
        </view>
        <textarea
          v-if="selectedReason === 'other' || customReason"
          v-model="customReason"
          placeholder="请详细说明延迟原因"
          class="reason-input"
          rows="4"
        />
      </view>

      <!-- 证明材料 -->
      <view class="form-group">
        <text class="form-label">证明材料 <text class="optional">(可选)</text></text>
        <view class="upload-area" @click="uploadAttachment">
          <view class="upload-placeholder" v-if="!attachment">
            <text class="upload-icon">📎</text>
            <text class="upload-text">点击上传证明材料</text>
            <text class="upload-tip">支持图片、PDF等格式</text>
          </view>
          <view class="uploaded-file" v-else>
            <image
              v-if="isImageAttachment"
              :src="attachment"
              class="preview-image"
              mode="aspectFill"
            />
            <view v-else class="file-info">
              <text class="file-icon">📄</text>
              <text class="file-name">{{ attachmentName }}</text>
            </view>
            <text class="remove-btn" @click.stop="removeAttachment">×</text>
          </view>
        </view>
      </view>

      <!-- 备注 -->
      <view class="form-group">
        <text class="form-label">备注 <text class="optional">(可选)</text></text>
        <textarea
          v-model="remark"
          placeholder="如有其他需要说明的情况，请在此填写"
          class="remark-input"
          rows="3"
        />
      </view>
    </view>

    <!-- 提交按钮 -->
    <view class="action-section" v-if="selectedStudent">
      <button
        class="btn-submit"
        @click="handleSubmit"
        :disabled="!canSubmit"
        :loading="isProcessing"
      >
        {{ isProcessing ? '提交中...' : '确认登记' }}
      </button>
      <text class="submit-tip" v-if="!canSubmit">{{ getSubmitTip() }}</text>
    </view>

    <!-- 空提示 -->
    <view class="empty-tip" v-if="!selectedStudent">
      <text class="tip-icon">👆</text>
      <text class="tip-text">请先搜索或扫码选择学生</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useScan } from '@/composables/use-scan'

interface Student {
  studentNo: string
  name: string
  department: string
  class: string
  dormitory: string
}

const { scanAndRoute } = useScan()

// 搜索
const searchKeyword = ref('')
const searchResults = ref<Student[]>([])
const selectedStudent = ref<Student | null>(null)

// 延迟信息
const delayDate = ref('')
const selectedReason = ref('')
const customReason = ref('')
const attachment = ref('')
const attachmentName = ref('')
const remark = ref('')
const isProcessing = ref(false)

// 常用原因
const commonReasons = [
  '考研复试',
  '实习延期',
  '科研项目',
  '竞赛培训',
  '生病住院',
  '家庭原因'
]

// 最小日期（今天）
const minDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

// 是否为图片附件
const isImageAttachment = computed(() => {
  if (!attachment.value) return false
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(attachment.value)
})

// 搜索学生
const searchStudent = async () => {
  if (!searchKeyword.value.trim()) {
    uni.showToast({ title: '请输入搜索关键词', icon: 'none' })
    return
  }

  // 模拟搜索API
  await new Promise(resolve => setTimeout(resolve, 500))

  // 模拟搜索结果
  searchResults.value = [
    {
      studentNo: '2022010001',
      name: '张三',
      department: '计算机学院',
      class: '软件2201班',
      dormitory: 'A区3号楼301室'
    },
    {
      studentNo: '2022010002',
      name: '李四',
      department: '计算机学院',
      class: '软件2201班',
      dormitory: 'A区3号楼302室'
    },
    {
      studentNo: '2022010003',
      name: '王五',
      department: '计算机学院',
      class: '软件2202班',
      dormitory: 'A区3号楼303室'
    }
  ].filter(s =>
    s.name.includes(searchKeyword.value) ||
    s.studentNo.includes(searchKeyword.value)
  )

  if (searchResults.value.length === 0) {
    uni.showToast({ title: '未找到匹配的学生', icon: 'none' })
  }
}

// 扫码选择学生
const scanStudent = () => {
  scanAndRoute({
    onRoute: (result) => {
      // 从扫码结果获取学生信息
      const { studentNo } = result.params
      // 模拟获取学生信息
      selectStudent({
        studentNo,
        name: '扫码学生',
        department: '计算机学院',
        class: '软件2201班',
        dormitory: 'A区3号楼301室'
      })
    },
    onError: (error) => {
      uni.showToast({ title: error, icon: 'none' })
    }
  })
}

// 选择学生
const selectStudent = (student: Student) => {
  selectedStudent.value = student
  searchResults.value = []
  searchKeyword.value = ''
  // 重置表单
  delayDate.value = ''
  selectedReason.value = ''
  customReason.value = ''
  attachment.value = ''
  attachmentName.value = ''
  remark.value = ''
}

// 日期选择
const onDateChange = (e: any) => {
  delayDate.value = e.detail.value
}

// 选择原因
const selectReason = (reason: string) => {
  if (selectedReason.value === reason) {
    selectedReason.value = ''
  } else {
    selectedReason.value = reason
    if (reason !== 'other') {
      customReason.value = ''
    }
  }
}

// 上传附件
const uploadAttachment = () => {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      attachment.value = res.tempFilePaths[0]
      attachmentName.value = '证明材料'
    }
  })
}

// 移除附件
const removeAttachment = () => {
  attachment.value = ''
  attachmentName.value = ''
}

// 是否可以提交
const canSubmit = computed(() => {
  if (!selectedStudent.value) return false
  if (!delayDate.value) return false
  if (!selectedReason.value) return false
  if (selectedReason.value === 'other' && !customReason.value.trim()) return false
  return true
})

// 获取提交提示
const getSubmitTip = () => {
  if (!delayDate.value) return '请选择延迟离校日期'
  if (!selectedReason.value) return '请选择延迟原因'
  if (selectedReason.value === 'other' && !customReason.value.trim()) return '请填写延迟原因'
  return ''
}

// 处理提交
const handleSubmit = async () => {
  if (!canSubmit.value) return

  const reason = selectedReason.value === 'other'
    ? customReason.value
    : selectedReason.value

  // 确认弹窗
  const { confirm } = await uni.showModal({
    title: '确认登记',
    content: `确定为 ${selectedStudent.value?.name} 登记延迟离校吗？\n\n延迟日期：${delayDate.value}\n延迟原因：${reason}`,
    confirmText: '确认登记',
    cancelText: '取消'
  })

  if (!confirm) return

  isProcessing.value = true

  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    // 显示成功提示
    uni.showToast({
      title: '登记成功',
      icon: 'success',
      duration: 2000
    })

    // 清空表单
    selectedStudent.value = null
    delayDate.value = ''
    selectedReason.value = ''
    customReason.value = ''
    attachment.value = ''
    attachmentName.value = ''
    remark.value = ''

    // 返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)

  } catch (error: any) {
    uni.showToast({
      title: error.message || '登记失败',
      icon: 'none'
    })
  } finally {
    isProcessing.value = false
  }
}

// 返回
const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.delay-register-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
}

// 页面头部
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
      line-height: 1;
    }
  }

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
}

// 卡片通用样式
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

// 搜索区域
.search-section {
  .card-header {
    margin-bottom: 24rpx;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }
  }

  .search-box {
    display: flex;
    align-items: center;
    background: #f8f8f8;
    border-radius: 36rpx;
    padding: 0 24rpx;
    height: 80rpx;

    .search-icon {
      font-size: 28rpx;
      color: #999;
      margin-right: 16rpx;
    }

    .search-input {
      flex: 1;
      font-size: 28rpx;
      color: #333;
      border: none;
      background: transparent;
    }

    .scan-btn {
      font-size: 28rpx;
      color: #07c160;
      padding: 8rpx 16rpx;
    }
  }

  .search-results {
    margin-top: 24rpx;
    border-top: 1rpx solid #f5f5f5;
    padding-top: 16rpx;

    .result-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx;
      border-radius: 12rpx;
      margin-bottom: 12rpx;

      &.selected {
        background: rgba(7, 193, 96, 0.05);
        border: 2rpx solid #07c160;
      }

      .student-info {
        .student-name {
          font-size: 30rpx;
          font-weight: 500;
          color: #333;
          margin-right: 16rpx;
        }

        .student-no {
          font-size: 26rpx;
          color: #999;
        }
      }

      .dormitory {
        font-size: 26rpx;
        color: #666;
      }
    }
  }

  .selected-student {
    margin-top: 24rpx;
    padding-top: 24rpx;
    border-top: 1rpx solid #f5f5f5;

    .label {
      font-size: 28rpx;
      color: #666;
      margin-bottom: 16rpx;
      display: block;
    }

    .student-card {
      display: flex;
      align-items: center;
      gap: 16rpx;
      padding: 24rpx;
      background: rgba(7, 193, 96, 0.05);
      border-radius: 12rpx;
      border: 2rpx solid rgba(7, 193, 96, 0.2);

      .name {
        font-size: 32rpx;
        font-weight: 500;
        color: #333;
      }

      .no {
        font-size: 26rpx;
        color: #666;
      }

      .dormitory {
        font-size: 26rpx;
        color: #999;
        margin-left: auto;
      }
    }
  }
}

// 表单区域
.form-section {
  .card-header {
    margin-bottom: 32rpx;

    .title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }
  }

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
        font-size: 24rpx;
      }
    }

    .date-picker {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 88rpx;
      background: #f8f8f8;
      border-radius: 12rpx;
      padding: 0 24rpx;
      font-size: 28rpx;
      color: #333;

      .placeholder {
        color: #999;
      }

      .arrow {
        font-size: 24rpx;
        color: #999;
      }
    }

    .reason-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 16rpx;
      margin-bottom: 16rpx;

      .tag {
        padding: 16rpx 32rpx;
        background: #f8f8f8;
        border-radius: 8rpx;
        font-size: 28rpx;
        color: #666;

        &.active {
          background: rgba(7, 193, 96, 0.1);
          color: #07c160;
        }

        &.other {
          background: #f0f0f0;
          color: #999;

          &.active {
            background: rgba(255, 153, 0, 0.1);
            color: #ff9900;
          }
        }
      }
    }

    .reason-input,
    .remark-input {
      width: 100%;
      height: 160rpx;
      background: #f8f8f8;
      border-radius: 12rpx;
      padding: 24rpx;
      font-size: 28rpx;
      border: none;
    }

    .upload-area {
      border: 2rpx dashed #ddd;
      border-radius: 12rpx;
      overflow: hidden;

      .upload-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 64rpx 32rpx;

        .upload-icon {
          font-size: 60rpx;
          margin-bottom: 16rpx;
        }

        .upload-text {
          font-size: 28rpx;
          color: #333;
          margin-bottom: 8rpx;
        }

        .upload-tip {
          font-size: 24rpx;
          color: #999;
        }
      }

      .uploaded-file {
        position: relative;
        padding: 24rpx;

        .preview-image {
          width: 100%;
          height: 400rpx;
          border-radius: 8rpx;
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 16rpx;
          padding: 32rpx;
          background: #f8f8f8;
          border-radius: 8rpx;

          .file-icon {
            font-size: 48rpx;
          }

          .file-name {
            flex: 1;
            font-size: 28rpx;
            color: #333;
          }
        }

        .remove-btn {
          position: absolute;
          top: 8rpx;
          right: 8rpx;
          width: 48rpx;
          height: 48rpx;
          background: rgba(0, 0, 0, 0.5);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32rpx;
          color: #fff;
        }
      }
    }
  }
}

// 提交区域
.action-section {
  padding: 0 24rpx;
  margin-top: 48rpx;

  .btn-submit {
    width: 100%;
    height: 96rpx;
    line-height: 96rpx;
    background: #07c160;
    color: #fff;
    border-radius: 48rpx;
    font-size: 32rpx;
    font-weight: 500;
    border: none;

    &:disabled {
      background: #ccc;
    }
  }

  .submit-tip {
    display: block;
    text-align: center;
    margin-top: 16rpx;
    font-size: 26rpx;
    color: #999;
  }
}

// 空提示
.empty-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx;

  .tip-icon {
    font-size: 80rpx;
    margin-bottom: 24rpx;
  }

  .tip-text {
    font-size: 28rpx;
    color: #999;
  }
}
</style>
