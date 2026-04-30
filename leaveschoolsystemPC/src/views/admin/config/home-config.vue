<template>
  <div class="home-config">
    <PageTitle title="离校首页配置" description="配置学生端首页展示的服务和访问权限" />

    <el-row :gutter="24">
      <!-- 服务入口配置 -->
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>服务入口配置</span>
              <el-button type="primary" size="small" @click="handleAddService">
                <el-icon><Plus /></el-icon>添加服务
              </el-button>
            </div>
          </template>

          <el-table :data="serviceList" border stripe row-key="id">
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="name" label="服务名称" width="150" />
            <el-table-column prop="icon" label="图标" width="80">
              <template #default="{ row }">
                <el-icon :size="20"><component :is="row.icon" /></el-icon>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="link" label="链接" min-width="150">
              <template #default="{ row }">
                <el-tag v-if="row.type === 'internal'" size="small">内部页面</el-tag>
                <span v-else class="link-text">{{ row.link }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="显示" width="80">
              <template #default="{ row }">
                <el-switch v-model="row.visible" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="handleMoveUp($index)" :disabled="$index === 0">上移</el-button>
                <el-button link type="primary" @click="handleMoveDown($index)" :disabled="$index === serviceList.length - 1">下移</el-button>
                <el-button link type="danger" @click="handleDeleteService($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-card style="margin-top: var(--spacing-md)">
          <template #header>
            <span>公告通知配置</span>
          </template>

          <el-form :model="announcement" label-width="100px">
            <el-form-item label="公告标题">
              <el-input v-model="announcement.title" />
            </el-form-item>
            <el-form-item label="公告内容">
              <el-input v-model="announcement.content" type="textarea" rows="3" />
            </el-form-item>
            <el-form-item label="显示位置">
              <el-checkbox-group v-model="announcement.positions">
                <el-checkbox value="top">顶部</el-checkbox>
                <el-checkbox value="banner">轮播</el-checkbox>
                <el-checkbox value="popup">弹窗</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="生效时间">
              <el-date-picker
                v-model="announcement.timeRange"
                type="datetimerange"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 预览和基础设置 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>基础设置</span>
          </template>

          <el-form label-width="100px">
            <el-form-item label="页面标题">
              <el-input v-model="pageConfig.title" />
            </el-form-item>
            <el-form-item label="欢迎语">
              <el-input v-model="pageConfig.welcome" type="textarea" rows="2" />
            </el-form-item>
            <el-form-item label="显示轮播图">
              <el-switch v-model="pageConfig.showBanner" />
            </el-form-item>
            <el-form-item label="显示进度">
              <el-switch v-model="pageConfig.showProgress" />
            </el-form-item>
            <el-form-item label="显示统计">
              <el-switch v-model="pageConfig.showStats" />
            </el-form-item>
          </el-form>
        </el-card>

        <el-card style="margin-top: var(--spacing-md)">
          <template #header>
            <div class="card-header">
              <span>手机预览</span>
              <el-radio-group v-model="previewDevice" size="small">
                <el-radio-button value="mobile">手机</el-radio-button>
                <el-radio-button value="tablet">平板</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <div class="mobile-preview" :class="previewDevice">
            <div class="preview-header">
              <span>{{ pageConfig.title }}</span>
            </div>
            <div class="preview-content">
              <div v-if="pageConfig.showBanner" class="preview-banner">
                <div class="banner-item">轮播图1</div>
              </div>
              <div v-if="announcement.title" class="preview-notice">
                <el-icon><Bell /></el-icon>
                <span>{{ announcement.title }}</span>
              </div>
              <div v-if="pageConfig.showProgress" class="preview-progress">
                <div class="progress-title">办理进度</div>
                <el-progress :percentage="60" />
              </div>
              <div class="preview-services">
                <div v-for="service in visibleServices" :key="service.id" class="service-item">
                  <el-icon :size="24"><component :is="service.icon" /></el-icon>
                  <span>{{ service.name }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">保存配置</el-button>
      <el-button size="large" @click="handleReset">重置</el-button>
    </div>

    <!-- 添加服务弹窗 -->
    <el-dialog v-model="serviceDialogVisible" title="添加服务" width="500px">
      <el-form :model="serviceForm" :rules="serviceRules" ref="serviceFormRef" label-width="100px">
        <el-form-item label="服务名称" prop="name">
          <el-input v-model="serviceForm.name" />
        </el-form-item>
        <el-form-item label="服务图标" prop="icon">
          <el-input v-model="serviceForm.icon" placeholder="如：Document" />
        </el-form-item>
        <el-form-item label="服务描述" prop="description">
          <el-input v-model="serviceForm.description" type="textarea" rows="2" />
        </el-form-item>
        <el-form-item label="链接类型" prop="type">
          <el-radio-group v-model="serviceForm.type">
            <el-radio value="internal">内部页面</el-radio>
            <el-radio value="external">外部链接</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="链接地址" prop="link" v-if="serviceForm.type === 'external'">
          <el-input v-model="serviceForm.link" placeholder="https://..." />
        </el-form-item>
        <el-form-item label="内部页面" prop="page" v-else>
          <el-select v-model="serviceForm.page" style="width: 100%">
            <el-option label="信息确认" value="/student/info-confirm" />
            <el-option label="流程办理" value="/student/process" />
            <el-option label="财务缴费" value="/student/finance" />
            <el-option label="办结单" value="/student/completion" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="serviceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleServiceSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'

interface ServiceItem {
  id: number
  name: string
  icon: string
  description: string
  type: string
  page: string
  link: string
  visible: boolean
}

const previewDevice = ref('mobile')
const serviceDialogVisible = ref(false)
const serviceFormRef = ref<FormInstance>()

const pageConfig = reactive({
  title: '离校服务',
  welcome: '欢迎使用离校管理系统，请按需办理相关业务',
  showBanner: true,
  showProgress: true,
  showStats: true
})

const announcement = reactive({
  title: '2026届毕业生离校通知',
  content: '请各位毕业生于6月30日前完成所有离校手续',
  positions: ['top', 'banner'] as string[],
  timeRange: [] as string[]
})

const serviceList = ref<ServiceItem[]>([
  { id: 1, name: '信息确认', icon: 'User', description: '确认个人基础信息', type: 'internal', page: '/student/info-confirm', link: '', visible: true },
  { id: 2, name: '流程办理', icon: 'List', description: '办理离校各业务环节', type: 'internal', page: '/student/process', link: '', visible: true },
  { id: 3, name: '财务缴费', icon: 'Money', description: '查询和缴纳各类费用', type: 'internal', page: '/student/finance', link: '', visible: true },
  { id: 4, name: '退寝办理', icon: 'House', description: '办理宿舍退宿手续', type: 'internal', page: '/student/checkout', link: '', visible: true },
  { id: 5, name: '办结单', icon: 'DocumentChecked', description: '查看电子办结凭证', type: 'internal', page: '/student/completion', link: '', visible: true },
  { id: 6, name: '离校小助手', icon: 'ChatDotRound', description: '智能问答解疑', type: 'internal', page: '/student/chatbot', link: '', visible: true }
])

const visibleServices = computed(() => serviceList.value.filter(s => s.visible))

const serviceForm = reactive({
  name: '',
  icon: '',
  description: '',
  type: 'internal',
  link: '',
  page: ''
})

const serviceRules = {
  name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  icon: [{ required: true, message: '请输入图标名称', trigger: 'blur' }]
}

const handleAddService = () => {
  Object.assign(serviceForm, { name: '', icon: '', description: '', type: 'internal', link: '', page: '' })
  serviceDialogVisible.value = true
}

const handleServiceSubmit = async () => {
  if (!serviceFormRef.value) return
  await serviceFormRef.value.validate()
  const newService = {
    id: Date.now(),
    ...serviceForm,
    link: serviceForm.type === 'internal' ? serviceForm.page : serviceForm.link,
    visible: true
  }
  serviceList.value.push(newService)
  ElMessage.success('添加成功')
  serviceDialogVisible.value = false
}

const handleDeleteService = (index: number) => {
  serviceList.value.splice(index, 1)
}

const handleMoveUp = (index: number) => {
  if (index === 0) return
  const temp = serviceList.value[index]
  serviceList.value[index] = serviceList.value[index - 1]
  serviceList.value[index - 1] = temp
}

const handleMoveDown = (index: number) => {
  if (index === serviceList.value.length - 1) return
  const temp = serviceList.value[index]
  serviceList.value[index] = serviceList.value[index + 1]
  serviceList.value[index + 1] = temp
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}

const handleReset = () => {
  ElMessage.info('已重置')
}
</script>

<style scoped>
.home-config .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.home-config .link-text {
  color: var(--color-primary);
  font-size: var(--font-size-xs);
}

.home-config .mobile-preview {
  border: 8px solid var(--color-gray-800);
  border-radius: 20px;
  overflow: hidden;
  background: var(--bg-page);
}

.home-config .mobile-preview.mobile {
  width: 280px;
  height: 500px;
  margin: 0 auto;
}

.home-config .mobile-preview.tablet {
  width: 100%;
  height: 400px;
}

.home-config .mobile-preview .preview-header {
  height: 40px;
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
}

.home-config .mobile-preview .preview-content {
  padding: 12px;
  overflow-y: auto;
  height: calc(100% - 40px);
}

.home-config .mobile-preview .preview-content .preview-banner {
  margin-bottom: 12px;
}

.home-config .mobile-preview .preview-content .preview-banner .banner-item {
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: var(--radius-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.home-config .mobile-preview .preview-content .preview-notice {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 12px;
  background: #fdf6ec;
  border-radius: var(--radius-small);
  margin-bottom: 12px;
  font-size: var(--font-size-xs);
  color: var(--color-warning);
}

.home-config .mobile-preview .preview-content .preview-progress {
  background: var(--bg-card);
  padding: 12px;
  border-radius: var(--radius-medium);
  margin-bottom: 12px;
}

.home-config .mobile-preview .preview-content .preview-progress .progress-title {
  font-size: var(--font-size-sm);
  font-weight: 500;
  margin-bottom: var(--spacing-sm);
}

.home-config .mobile-preview .preview-content .preview-services {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.home-config .mobile-preview .preview-content .preview-services .service-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-sm);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
}

.home-config .mobile-preview .preview-content .preview-services .service-item span {
  font-size: var(--font-size-xs);
}

.home-config .footer-actions {
  margin-top: var(--spacing-lg);
  text-align: center;
}
</style>
