<template>
  <div class="admin-profile-page">
    <PageTitle title="个人中心" description="管理您的账号信息和系统设置" />

    <div class="profile-container">
      <!-- 左侧：用户信息卡片 -->
      <div class="profile-left">
        <el-card class="user-card">
          <div class="user-info-section">
            <el-avatar :size="100" :src="userInfo?.avatar" :icon="!userInfo?.avatar ? UserFilled : undefined" />
            <h3 class="user-name">{{ userInfo?.name || userInfo?.username }}</h3>
            <el-tag :type="roleTagType" class="user-role">{{ roleText }}</el-tag>
            <p class="user-username">@{{ userInfo?.username }}</p>
          </div>

          <el-divider />

          <div class="user-stats">
            <div class="stat-item">
              <span class="stat-value">{{ loginDays }}</span>
              <span class="stat-label">使用天数</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ lastLoginTime }}</span>
              <span class="stat-label">上次登录</span>
            </div>
          </div>

          <el-divider />

          <div class="quick-actions">
            <el-button type="primary" @click="activeTab = 'basic'" class="action-btn">
              <el-icon><Edit /></el-icon>
              编辑资料
            </el-button>
            <el-button @click="activeTab = 'password'" class="action-btn">
              <el-icon><Lock /></el-icon>
              修改密码
            </el-button>
          </div>
        </el-card>

        <el-card class="security-card">
          <template #header>
            <div class="card-header">
              <span>安全状态</span>
              <el-tag type="success">良好</el-tag>
            </div>
          </template>
          <div class="security-item">
            <el-icon class="security-icon success"><CircleCheck /></el-icon>
            <div class="security-info">
              <span class="security-title">登录密码</span>
              <span class="security-desc">已设置，建议定期更换</span>
            </div>
            <el-button link type="primary" @click="activeTab = 'password'">修改</el-button>
          </div>
          <div class="security-item">
            <el-icon class="security-icon success"><CircleCheck /></el-icon>
            <div class="security-info">
              <span class="security-title">绑定手机</span>
              <span class="security-desc">{{ phone || '未绑定' }}</span>
            </div>
            <el-button link type="primary">更换</el-button>
          </div>
          <div class="security-item">
            <el-icon class="security-icon success"><CircleCheck /></el-icon>
            <div class="security-info">
              <span class="security-title">绑定邮箱</span>
              <span class="security-desc">{{ email || '未绑定' }}</span>
            </div>
            <el-button link type="primary">更换</el-button>
          </div>
        </el-card>
      </div>

      <!-- 右侧：详细信息编辑 -->
      <div class="profile-right">
        <el-card>
          <el-tabs v-model="activeTab" class="profile-tabs">
            <!-- 基本信息 -->
            <el-tab-pane label="基本信息" name="basic">
              <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" class="profile-form">
                <el-form-item label="用户名">
                  <el-input v-model="form.username" disabled />
                  <span class="form-tip">用户名不可修改</span>
                </el-form-item>
                <el-form-item label="真实姓名" prop="name">
                  <el-input v-model="form.name" placeholder="请输入真实姓名" maxlength="20" show-word-limit />
                </el-form-item>
                <el-form-item label="手机号" prop="phone">
                  <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
                </el-form-item>
                <el-form-item label="邮箱" prop="email">
                  <el-input v-model="form.email" placeholder="请输入邮箱地址" />
                </el-form-item>
                <el-form-item label="个人简介" prop="bio">
                  <el-input
                    v-model="form.bio"
                    type="textarea"
                    :rows="4"
                    placeholder="请输入个人简介"
                    maxlength="200"
                    show-word-limit
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSave" :loading="saving">保存修改</el-button>
                  <el-button @click="resetForm">重置</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>

            <!-- 修改密码 -->
            <el-tab-pane label="修改密码" name="password">
              <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="120px" class="profile-form">
                <el-form-item label="当前密码" prop="oldPassword">
                  <el-input
                    v-model="passwordForm.oldPassword"
                    type="password"
                    placeholder="请输入当前密码"
                    show-password
                  />
                </el-form-item>
                <el-form-item label="新密码" prop="newPassword">
                  <el-input
                    v-model="passwordForm.newPassword"
                    type="password"
                    placeholder="请输入新密码（6-20位）"
                    show-password
                  />
                </el-form-item>
                <el-form-item label="确认新密码" prop="confirmPassword">
                  <el-input
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    placeholder="请再次输入新密码"
                    show-password
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleChangePassword" :loading="changingPassword">确认修改</el-button>
                  <el-button @click="resetPasswordForm">重置</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>

            <!-- 头像设置 -->
            <el-tab-pane label="头像设置" name="avatar">
              <div class="avatar-upload-section">
                <div class="current-avatar">
                  <p class="section-title">当前头像</p>
                  <el-avatar :size="120" :src="userInfo?.avatar" :icon="!userInfo?.avatar ? UserFilled : undefined" />
                </div>
                <el-divider />
                <div class="upload-area">
                  <p class="section-title">上传新头像</p>
                  <el-upload
                    class="avatar-uploader"
                    action="/api/upload/avatar"
                    :show-file-list="false"
                    :on-success="handleAvatarSuccess"
                    :before-upload="beforeAvatarUpload"
                    accept="image/*"
                  >
                    <el-icon class="avatar-uploader-icon"><Plus /></el-icon>
                    <div class="upload-text">
                      <span>点击上传头像</span>
                      <p class="upload-tip">支持 JPG、PNG 格式，文件大小不超过 2MB</p>
                    </div>
                  </el-upload>
                </div>
              </div>
            </el-tab-pane>

            <!-- 系统通知 -->
            <el-tab-pane label="通知设置" name="notifications">
              <div class="notification-settings">
                <h4>消息通知</h4>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-title">系统公告</span>
                    <span class="setting-desc">接收系统重要更新和维护通知</span>
                  </div>
                  <el-switch v-model="notificationSettings.system" />
                </div>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-title">流程提醒</span>
                    <span class="setting-desc">学生办理流程状态变更时通知</span>
                  </div>
                  <el-switch v-model="notificationSettings.process" />
                </div>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-title">邮件通知</span>
                    <span class="setting-desc">重要事项通过邮件发送</span>
                  </div>
                  <el-switch v-model="notificationSettings.email" />
                </div>

                <el-divider />

                <h4>安全通知</h4>
                <div class="setting-item">
                  <div class="setting-info">
                    <span class="setting-title">登录提醒</span>
                    <span class="setting-desc">账号在新设备登录时通知</span>
                  </div>
                  <el-switch v-model="notificationSettings.login" />
                </div>

                <div class="setting-actions">
                  <el-button type="primary" @click="saveNotificationSettings" :loading="savingSettings">保存设置</el-button>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules, type UploadProps, type FormItemRule } from 'element-plus'
import {
  UserFilled,
  Edit,
  Lock,
  Plus,
  CircleCheck
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import {
  getAdminProfile,
  updateAdminProfile,
  changePassword,
  getNotificationSettings,
  saveNotificationSettings as saveNotificationSettingsApi,
  type AdminProfile,
  type ChangePasswordParams,
  type NotificationSettings
} from '@/api/profile'
import PageTitle from '@/components/PageTitle.vue'

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

// 标签页
const activeTab = ref('basic')

// 角色显示
const roleText = computed(() => {
  const roleMap: Record<string, string> = {
    admin: '系统管理员',
    teacher: '教师',
    student: '学生'
  }
  return roleMap[userInfo.value?.role || ''] || '用户'
})

const roleTagType = computed(() => {
  const typeMap: Record<string, any> = {
    admin: 'danger',
    teacher: 'warning',
    student: 'success'
  }
  return typeMap[userInfo.value?.role || ''] || 'info'
})

// 个人详情数据
const profileData = ref<AdminProfile | null>(null)
const phone = computed(() => profileData.value?.phone || '')
const email = computed(() => profileData.value?.email || '')
const loginDays = computed(() => profileData.value?.loginDays || 0)
const lastLoginTime = computed(() => {
  if (!profileData.value?.lastLoginTime) return ''
  const date = new Date(profileData.value.lastLoginTime)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
})

// 基本信息表单
const formRef = ref<FormInstance>()
const form = ref({
  username: '',
  name: '',
  phone: '',
  email: '',
  bio: ''
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  bio: [
    { max: 200, message: '个人简介不能超过200字', trigger: 'blur' }
  ]
}

const saving = ref(false)

// 密码表单
const passwordFormRef = ref<FormInstance>()
const passwordForm = ref<ChangePasswordParams>({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule: FormItemRule, value: string, callback: (error?: Error) => void) => {
  if (value !== passwordForm.value.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const changingPassword = ref(false)

// 通知设置
const notificationSettings = ref<NotificationSettings>({
  system: true,
  process: true,
  email: false,
  login: true
})
const savingSettings = ref(false)

// 加载个人资料
const loadProfile = async () => {
  try {
    const data = await getAdminProfile()
    profileData.value = data
    if (data) {
      form.value = {
        username: data.username || '',
        name: data.name || '',
        phone: data.phone || '',
        email: data.email || '',
        bio: data.bio || ''
      }
    }
  } catch {
    // 加载失败，保持默认值
  }
}

// 加载通知设置
const loadNotificationSettings = async () => {
  try {
    const data = await getNotificationSettings()
    if (data) {
      notificationSettings.value = data
    }
  } catch {
    // 加载失败，保持默认值
  }
}

// 初始化
onMounted(() => {
  loadProfile()
  loadNotificationSettings()
})

const resetForm = () => {
  if (profileData.value) {
    form.value = {
      username: profileData.value.username || '',
      name: profileData.value.name || '',
      phone: profileData.value.phone || '',
      email: profileData.value.email || '',
      bio: profileData.value.bio || ''
    }
  }
}

const handleSave = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true
      try {
        await updateAdminProfile({
          name: form.value.name,
          phone: form.value.phone,
          email: form.value.email,
          bio: form.value.bio
        })
        ElMessage.success('个人信息更新成功')
        // 刷新用户数据
        await loadProfile()
        // 更新 store 中的用户信息
        if (userStore.userInfo) {
          userStore.userInfo.name = form.value.name
        }
      } catch {
        ElMessage.error('保存失败')
      } finally {
        saving.value = false
      }
    }
  })
}

const resetPasswordForm = () => {
  passwordForm.value = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  passwordFormRef.value?.resetFields()
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      changingPassword.value = true
      try {
        await changePassword(passwordForm.value)
        ElMessage.success('密码修改成功，请重新登录')
        resetPasswordForm()
        // 可选：自动登出
        // setTimeout(() => {
        //   userStore.logout()
        //   router.push('/login')
        // }, 1500)
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : '密码修改失败'
        ElMessage.error(errMsg)
      } finally {
        changingPassword.value = false
      }
    }
  })
}

// 头像上传
const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  const isJPGOrPNG = rawFile.type === 'image/jpeg' || rawFile.type === 'image/png'
  const isLt2M = rawFile.size / 1024 / 1024 < 2

  if (!isJPGOrPNG) {
    ElMessage.error('头像只能是 JPG 或 PNG 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像大小不能超过 2MB!')
    return false
  }
  return true
}

const handleAvatarSuccess: UploadProps['onSuccess'] = (response) => {
  ElMessage.success('头像上传成功')
  if (response.data?.url) {
    if (userStore.userInfo) {
      userStore.userInfo.avatar = response.data.url
    }
    if (profileData.value) {
      profileData.value.avatar = response.data.url
    }
  }
}

const saveNotificationSettings = async () => {
  savingSettings.value = true
  try {
    await saveNotificationSettingsApi(notificationSettings.value)
    ElMessage.success('通知设置保存成功')
  } catch {
    ElMessage.error('保存通知设置失败')
  } finally {
    savingSettings.value = false
  }
}
</script>

<style scoped>
.admin-profile-page {
  padding: var(--spacing-md);
}

.profile-container {
  display: flex;
  gap: var(--spacing-lg);
  margin-top: var(--spacing-lg);
}

.profile-left {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.profile-right {
  flex: 1;
  min-width: 0;
}

/* 用户卡片 */
.user-card {
  text-align: center;
}

.user-info-section {
  padding: var(--spacing-lg) 0;
}

.user-name {
  margin: var(--spacing-md) 0 var(--spacing-xs);
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--color-text-primary);
}

.user-role {
  margin-bottom: var(--spacing-xs);
}

.user-username {
  color: var(--color-text-tertiary);
  font-size: var(--font-size-sm);
}

.user-stats {
  display: flex;
  justify-content: space-around;
  padding: var(--spacing-sm) 0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-primary);
}

.stat-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 4px;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.action-btn {
  width: 100%;
}

/* 安全卡片 */
.security-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }
}

.security-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--border-color-light);

  &:last-child {
    border-bottom: none;
  }
}

.security-icon {
  font-size: 24px;
  margin-right: var(--spacing-md);

  &.success {
    color: var(--color-success);
  }
}

.security-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.security-title {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
}

.security-desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 2px;
}

/* 表单样式 */
.profile-form {
  max-width: 500px;
  padding: var(--spacing-md) 0;
}

.form-tip {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-left: var(--spacing-sm);
}

/* 头像上传 */
.avatar-upload-section {
  padding: var(--spacing-lg);
}

.section-title {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-md);
}

.current-avatar {
  text-align: center;
  padding: var(--spacing-md) 0;
}

.avatar-uploader {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-medium);
  padding: var(--spacing-xl);
  text-align: center;
  cursor: pointer;
  transition: border-color 0.3s;

  &:hover {
    border-color: var(--color-primary);
  }
}

.avatar-uploader-icon {
  font-size: 48px;
  color: var(--color-text-tertiary);
}

.upload-text {
  margin-top: var(--spacing-md);
}

.upload-text span {
  color: var(--color-primary);
}

.upload-tip {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: var(--spacing-xs);
}

/* 通知设置 */
.notification-settings {
  padding: var(--spacing-md) var(--spacing-lg);

  h4 {
    margin-bottom: var(--spacing-md);
    font-size: var(--font-size-md);
    color: var(--color-text-primary);
  }
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--border-color-light);
}

.setting-info {
  display: flex;
  flex-direction: column;
}

.setting-title {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
}

.setting-desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 2px;
}

.setting-actions {
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-md);
}

/* 标签页样式 */
.profile-tabs :deep(.el-tabs__header) {
  margin-bottom: var(--spacing-lg);
}
</style>
