<template>
  <div class="checkout-config">
    <div class="page-header">
      <h3 class="page-title">退寝配置</h3>
    </div>

    <div class="batch-card">
      <el-form inline>
        <el-form-item label="选择批次">
          <el-select v-model="selectedBatchId" placeholder="选择批次" style="width: 300px" @change="handleBatchChange">
            <el-option label="2024届毕业生离校" :value="1" />
            <el-option label="2023届毕业生离校" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <div v-if="selectedBatchId" class="config-card">
      <div class="config-card__header">
        <span class="config-card__title">退寝业务配置</span>
      </div>

      <el-form :model="configForm" label-width="150px" class="config-form">
        <el-form-item label="办理时间段">
          <el-date-picker
            v-model="configForm.timeRange"
            type="datetimerange"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="退寝模式">
          <el-radio-group v-model="configForm.checkoutMode">
            <el-radio :label="1">独立办理（各办各的）</el-radio>
            <el-radio :label="2">统一办理（一人办理全寝室通过）</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="延迟离校">
          <el-switch v-model="configForm.allowDelay" />
          <span class="form-tip">允许标记延迟离校学生</span>
        </el-form-item>

        <el-form-item v-if="configForm.allowDelay" label="延迟标记方式">
          <el-radio-group v-model="configForm.delayMode">
            <el-radio :label="1">宿管可标记</el-radio>
            <el-radio :label="2">仅后台导入</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="检查项配置">
          <div class="check-items">
            <div v-for="(item, index) in configForm.checkItems" :key="index" class="check-item">
              <el-input v-model="configForm.checkItems[index]" placeholder="检查项名称" style="width: 200px" />
              <el-button type="danger" link @click="removeCheckItem(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-button type="primary" link @click="addCheckItem">
              <el-icon><Plus /></el-icon> 添加检查项
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="关联模块">
          <el-select v-model="configForm.relatedModules" multiple placeholder="选择关联模块" style="width: 400px">
            <el-option label="离校办理" value="leave_process" />
            <el-option label="财务清算" value="finance" />
            <el-option label="图书归还" value="library" />
          </el-select>
          <div class="form-tip">退寝后将自动办结关联模块</div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSave">保存配置</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div v-if="selectedBatchId" class="service-card">
      <div class="config-card__header">
        <span class="config-card__title">关联服务配置</span>
      </div>

      <el-table :data="serviceList" style="width: 100%">
        <el-table-column prop="name" label="服务名称" />
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="{ row }">
            <el-icon :size="20"><component :is="row.icon" /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="url" label="链接地址" />
        <el-table-column prop="sort" label="排序" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEditService(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDeleteService(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="add-service">
        <el-button type="primary" @click="handleAddService">
          <el-icon><Plus /></el-icon> 添加关联服务
        </el-button>
      </div>
    </div>

    <service-form-dialog
      v-model:visible="showServiceDialog"
      :service-data="currentService"
      :is-edit="isEditService"
      @success="fetchServiceList"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ServiceFormDialog from './components/service-form-dialog.vue'

interface ServiceItem {
  id: number
  name: string
  icon: string
  url: string
  sort: number
  status: number
}

const selectedBatchId = ref<number | null>(null)
const showServiceDialog = ref(false)
const isEditService = ref(false)
const currentService = ref<Partial<ServiceItem>>({})

const configForm = reactive({
  timeRange: [] as string[],
  checkoutMode: 1,
  allowDelay: true,
  delayMode: 1,
  checkItems: ['门窗完好', '水电正常', '钥匙归还', '家具完好'],
  relatedModules: [] as string[]
})

const serviceList = ref<ServiceItem[]>([
  {
    id: 1,
    name: '后勤报修',
    icon: 'Tools',
    url: 'https://repair.example.com',
    sort: 1,
    status: 1
  },
  {
    id: 2,
    name: '宿舍报修',
    icon: 'FirstAidKit',
    url: 'https://dorm-repair.example.com',
    sort: 2,
    status: 1
  }
])

const handleBatchChange = () => {
  if (selectedBatchId.value) {
    fetchConfig()
  }
}

const fetchConfig = () => {
  configForm.timeRange = ['2024-06-01 00:00:00', '2024-06-30 23:59:59']
  configForm.checkoutMode = 1
  configForm.allowDelay = true
  configForm.delayMode = 1
  configForm.checkItems = ['门窗完好', '水电正常', '钥匙归还', '家具完好']
  configForm.relatedModules = []
}

const fetchServiceList = () => {
  // fetch from API
}

const addCheckItem = () => {
  configForm.checkItems.push('')
}

const removeCheckItem = (index: number) => {
  configForm.checkItems.splice(index, 1)
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}

const handleReset = () => {
  fetchConfig()
}

const handleAddService = () => {
  isEditService.value = false
  currentService.value = {}
  showServiceDialog.value = true
}

const handleEditService = (row: ServiceItem) => {
  isEditService.value = true
  currentService.value = { ...row }
  showServiceDialog.value = true
}

const handleDeleteService = async (row: ServiceItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除服务 "${row.name}" 吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    ElMessage.success('删除成功')
    fetchServiceList()
  } catch {
    // cancelled
  }
}

onMounted(() => {
  selectedBatchId.value = 1
  handleBatchChange()
})
</script>

<style scoped>
.checkout-config .page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.checkout-config .page-title {
  margin: 0;
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
}

.checkout-config .batch-card {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.checkout-config .config-card {
  background: var(--bg-card);
  padding: var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.checkout-config .config-card__header {
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-color);
}

.checkout-config .config-card__title {
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  font-weight: 500;
}

.checkout-config .config-form {
  max-width: 700px;
}

.checkout-config .config-form .check-items .check-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
}

.checkout-config .form-tip {
  margin-left: var(--spacing-sm);
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
}

.checkout-config .service-card {
  background: var(--bg-card);
  padding: var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
}

.checkout-config .add-service {
  margin-top: var(--spacing-md);
  text-align: center;
}
</style>
