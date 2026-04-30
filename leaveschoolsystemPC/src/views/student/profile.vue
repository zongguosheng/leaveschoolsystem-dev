<template>
  <div class="profile-page">
    <!-- 用户信息卡片 -->
    <div class="user-card">
      <div class="avatar-section">
        <el-avatar :size="80" :icon="UserFilled" />
        <span class="user-name">{{ userInfo?.realName || userInfo?.username || '未登录' }}</span>
        <span class="user-role">{{ userRoleText }}</span>
      </div>
    </div>

    <!-- 功能菜单 -->
    <div class="menu-list">
      <div class="menu-group">
        <div class="menu-item" @click="goTo('/student/info')">
          <el-icon><User /></el-icon>
          <span>个人信息</span>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
        <div class="menu-item" @click="goTo('/student/completion')">
          <el-icon><DocumentChecked /></el-icon>
          <span>我的办结单</span>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
        <div class="menu-item" @click="goTo('/student/process')">
          <el-icon><List /></el-icon>
          <span>办理进度</span>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
      </div>

      <div class="menu-group">
        <div class="menu-item" @click="showFeedback">
          <el-icon><ChatDotRound /></el-icon>
          <span>意见反馈</span>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
        <div class="menu-item" @click="showAbout">
          <el-icon><InfoFilled /></el-icon>
          <span>关于系统</span>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
      </div>

      <div class="menu-group">
        <div class="menu-item logout" @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
      </div>
    </div>

    <!-- 反馈对话框 -->
    <el-dialog v-model="feedbackVisible" title="意见反馈" width="90%">
      <el-input
        v-model="feedbackContent"
        type="textarea"
        :rows="4"
        placeholder="请输入您的意见或建议..."
      />
      <template #footer>
        <el-button @click="feedbackVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFeedback">提交</el-button>
      </template>
    </el-dialog>

    <!-- 关于对话框 -->
    <el-dialog v-model="aboutVisible" title="关于系统" width="90%">
      <div class="about-content">
        <h3>离校管理系统</h3>
        <p>版本: v1.0.0</p>
        <p>专为高校毕业生设计的离校办理平台</p>
        <p>支持流程办理、财务清算、退寝管理等功能</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  UserFilled,
  User,
  DocumentChecked,
  List,
  ChatDotRound,
  InfoFilled,
  SwitchButton,
  ArrowRight
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)
const userRoleText = computed(() => {
  const roles = userStore.userInfo?.roles || []
  if (roles.includes('student')) return '学生'
  if (roles.includes('teacher')) return '教师'
  if (roles.includes('admin')) return '管理员'
  return '用户'
})

const feedbackVisible = ref(false)
const feedbackContent = ref('')
const aboutVisible = ref(false)

const goTo = (path: string) => {
  router.push(path)
}

const showFeedback = () => {
  feedbackVisible.value = true
}

const submitFeedback = () => {
  if (!feedbackContent.value.trim()) {
    ElMessage.warning('请输入反馈内容')
    return
  }
  ElMessage.success('感谢您的反馈！')
  feedbackVisible.value = false
  feedbackContent.value = ''
}

const showAbout = () => {
  aboutVisible.value = true
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    userStore.logout()
    router.push('/login')
  } catch {
    // cancelled
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100%;
  background: var(--bg-page);
  padding-bottom: 20px;
}

.user-card {
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
  padding: 40px 20px;
  margin-bottom: 16px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
}

.user-name {
  font-size: 20px;
  font-weight: 500;
  margin-top: 12px;
}

.user-role {
  font-size: 14px;
  opacity: 0.8;
  margin-top: 4px;
}

.menu-list {
  padding: 0 16px;
}

.menu-group {
  background: var(--bg-card);
  border-radius: 8px;
  margin-bottom: 12px;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid var(--border-color-light);
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background: var(--bg-hover);
}

.menu-item .el-icon {
  font-size: 20px;
  color: var(--color-primary);
  margin-right: 12px;
}

.menu-item span {
  flex: 1;
  font-size: 15px;
  color: var(--color-text-primary);
}

.menu-item .arrow {
  color: var(--color-text-tertiary);
  font-size: 16px;
}

.menu-item.logout .el-icon {
  color: var(--color-error);
}

.menu-item.logout span {
  color: var(--color-error);
}

.about-content {
  text-align: center;
  padding: 20px;
}

.about-content h3 {
  margin-bottom: 16px;
  color: var(--color-text-primary);
}

.about-content p {
  margin: 8px 0;
  color: var(--color-text-secondary);
  font-size: 14px;
}
</style>
