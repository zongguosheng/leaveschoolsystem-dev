<template>
  <div class="module-config">
    <div class="page-header">
      <div class="header-left">
        <el-button link @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回流程配置
        </el-button>
        <h1>模块配置</h1>
      </div>
      <div class="header-actions">
        <el-button @click="handleAddModule">
          <el-icon><Plus /></el-icon> 新增模块
        </el-button>
        <el-button type="primary" @click="handleSave">
          <el-icon><Check /></el-icon> 保存配置
        </el-button>
      </div>
    </div>

    <el-card>
      <el-alert
        type="info"
        :closable="false"
        show-icon
        title="标准模块说明"
        description="系统默认提供12个标准是否环节模块，可根据批次需求启用/禁用，并配置办理方式。"
        style="margin-bottom: var(--spacing-md)"
      />

      <el-table :data="displayModuleList" style="width: 100%" border>
        <el-table-column prop="moduleName" label="模块名称" min-width="120" />
        <el-table-column prop="moduleCode" label="模块编码" width="120" />
        <el-table-column prop="description" label="说明" min-width="200" />
        <el-table-column label="启用" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isEnabled" />
          </template>
        </el-table-column>
        <el-table-column label="必需" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isRequired" :disabled="!row.isEnabled" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="{ row, $index }">
            <el-button type="primary" link @click="handleConfig(row)">配置</el-button>
            <el-button
              v-if="isCustomModule(row.moduleCode)"
              type="danger"
              link
              @click="handleDeleteModule(row.moduleCode)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增模块弹窗 -->
    <el-dialog v-model="showAddDialog" title="新增模块" width="500px">
      <el-form :model="newModuleForm" :rules="newModuleRules" ref="newModuleFormRef" label-width="100px">
        <el-form-item label="模块编码" prop="moduleCode">
          <el-input v-model="newModuleForm.moduleCode" placeholder="请输入模块编码，如：CUSTOM_01" />
        </el-form-item>
        <el-form-item label="模块名称" prop="moduleName">
          <el-input v-model="newModuleForm.moduleName" placeholder="请输入模块名称" />
        </el-form-item>
        <el-form-item label="说明" prop="description">
          <el-input v-model="newModuleForm.description" type="textarea" :rows="2" placeholder="请输入模块说明" />
        </el-form-item>
        <el-form-item label="默认启用">
          <el-switch v-model="newModuleForm.isEnabled" />
        </el-form-item>
        <el-form-item label="默认必需">
          <el-switch v-model="newModuleForm.isRequired" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAddModule">确定</el-button>
      </template>
    </el-dialog>

    <!-- 模块详细配置弹窗 -->
    <el-dialog v-model="showConfigDialog" title="模块配置" width="600px">
      <el-form :model="currentModule" label-width="100px">
        <el-form-item label="模块名称">
          <span>{{ currentModule.moduleName }}</span>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="currentModule.isEnabled" />
        </el-form-item>
        <el-form-item label="必需">
          <el-switch v-model="currentModule.isRequired" :disabled="!currentModule.isEnabled" />
        </el-form-item>
        <el-divider>展示配置</el-divider>
        <el-form-item label="标题">
          <el-input v-model="currentModule.displayConfig.title" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="currentModule.displayConfig.description" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showConfigDialog = false">取消</el-button>
        <el-button type="primary" @click="saveModuleConfig">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Check, ArrowLeft, Edit, Delete } from '@element-plus/icons-vue'

interface DisplayConfig {
  title: string
  description: string
}

interface ModuleItem {
  moduleCode: string
  moduleName: string
  description: string
  isEnabled: boolean
  isRequired: boolean
  displayConfig: DisplayConfig
}

// 在模块配置页面隐藏的模块编码（这三个是固定模块，在流程配置中默认存在）
const hiddenModuleCodes = ['INFO_CONFIRM', 'FINANCE', 'COMPLETION']

// 12个标准模块编码（可在模块配置中显示和管理）
const standardModuleCodes = [
  'LIBRARY', 'DORMITORY', 'CERTIFICATE', 'PARTY', 'HOUSEHOLD', 'CARD',
  'STUDENT_ID', 'SPORTS', 'LAB', 'ALUMNI', 'ARCHIVE', 'INTERNSHIP'
]

const showConfigDialog = ref(false)
const showAddDialog = ref(false)
const newModuleFormRef = ref<FormInstance>()

const currentModule = reactive<ModuleItem>({
  moduleCode: '',
  moduleName: '',
  isEnabled: true,
  isRequired: true,
  displayConfig: {
    title: '',
    description: ''
  }
})

const newModuleForm = reactive<ModuleItem>({
  moduleCode: '',
  moduleName: '',
  description: '',
  isEnabled: true,
  isRequired: false,
  displayConfig: {
    title: '',
    description: ''
  }
})

const newModuleRules: FormRules = {
  moduleCode: [
    { required: true, message: '请输入模块编码', trigger: 'blur' },
    { pattern: /^[A-Z][A-Z0-9_]*$/, message: '模块编码必须为大写字母、数字和下划线，且以大写字母开头', trigger: 'blur' }
  ],
  moduleName: [
    { required: true, message: '请输入模块名称', trigger: 'blur' }
  ]
}

// 过滤后的显示列表（排除隐藏的3个固定模块）
const displayModuleList = computed(() => {
  return moduleList.value.filter(m => !hiddenModuleCodes.includes(m.moduleCode))
})

const isCustomModule = (moduleCode: string) => {
  return !standardModuleCodes.includes(moduleCode) && !hiddenModuleCodes.includes(moduleCode)
}

const handleDeleteModule = async (moduleCode: string) => {
  try {
    await ElMessageBox.confirm('确定要删除这个自定义模块吗？', '警告', {
      type: 'warning'
    })
    const index = moduleList.value.findIndex(m => m.moduleCode === moduleCode)
    if (index > -1) {
      moduleList.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  } catch {
    // 取消
  }
}

const moduleList = ref<ModuleItem[]>([
  {
    moduleCode: 'INFO_CONFIRM',
    moduleName: '信息确认',
    description: '学生信息确认',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '信息确认', description: '请确认个人信息准确无误' }
  },
  {
    moduleCode: 'FINANCE',
    moduleName: '财务清算',
    description: '财务费用结算',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '财务清算', description: '请确认财务费用已结清' }
  },
  {
    moduleCode: 'LIBRARY',
    moduleName: '图书馆',
    description: '图书归还状态检查',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '图书馆', description: '请确认图书已归还' }
  },
  {
    moduleCode: 'DORMITORY',
    moduleName: '退寝办理',
    description: '宿舍退宿办理',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '退寝办理', description: '请确认宿舍物品已归还' }
  },
  {
    moduleCode: 'CERTIFICATE',
    moduleName: '证书领取',
    description: '毕业证书领取',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '证书领取', description: '请领取毕业证书' }
  },
  {
    moduleCode: 'PARTY',
    moduleName: '党团关系',
    description: '党团组织关系转出',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '党团关系', description: '请确认党团关系已转出' }
  },
  {
    moduleCode: 'HOUSEHOLD',
    moduleName: '户口迁移',
    description: '户口迁移办理',
    isEnabled: false,
    isRequired: false,
    displayConfig: { title: '户口迁移', description: '请确认户口迁移已办理' }
  },
  {
    moduleCode: 'CARD',
    moduleName: '校园卡',
    description: '校园卡余额处理',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '校园卡', description: '请确认校园卡余额已处理' }
  },
  {
    moduleCode: 'STUDENT_ID',
    moduleName: '学生证',
    description: '学生证注销',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '学生证', description: '学生证将由后台统一注销' }
  },
  {
    moduleCode: 'SPORTS',
    moduleName: '体育器材',
    description: '体育器材归还',
    isEnabled: false,
    isRequired: false,
    displayConfig: { title: '体育器材', description: '请确认体育器材已归还' }
  },
  {
    moduleCode: 'LAB',
    moduleName: '实验设备',
    description: '实验室设备归还',
    isEnabled: false,
    isRequired: false,
    displayConfig: { title: '实验设备', description: '请确认实验设备已归还' }
  },
  {
    moduleCode: 'ALUMNI',
    moduleName: '校友联络',
    description: '校友联络信息登记',
    isEnabled: false,
    isRequired: false,
    displayConfig: { title: '校友联络', description: '请确认校友联络信息已登记' }
  },
  {
    moduleCode: 'ARCHIVE',
    moduleName: '档案转递',
    description: '档案转递确认',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '档案转递', description: '档案将由后台统一处理' }
  },
  {
    moduleCode: 'INTERNSHIP',
    moduleName: '实习就业',
    description: '实习就业信息',
    isEnabled: false,
    isRequired: false,
    displayConfig: { title: '实习就业', description: '请确认实习就业信息已完善' }
  },
  {
    moduleCode: 'COMPLETION',
    moduleName: '离校办结',
    description: '离校手续办结',
    isEnabled: true,
    isRequired: true,
    displayConfig: { title: '离校办结', description: '恭喜您完成所有离校手续' }
  }
])

const handleConfig = (row: ModuleItem) => {
  Object.assign(currentModule, JSON.parse(JSON.stringify(row)))
  showConfigDialog.value = true
}

const saveModuleConfig = () => {
  const index = moduleList.value.findIndex(m => m.moduleCode === currentModule.moduleCode)
  if (index > -1) {
    moduleList.value[index] = JSON.parse(JSON.stringify(currentModule))
  }
  showConfigDialog.value = false
  ElMessage.success('配置已更新')
}

const handleSave = () => {
  ElMessage.success('保存成功')
}

const handleAddModule = () => {
  newModuleForm.moduleCode = ''
  newModuleForm.moduleName = ''
  newModuleForm.description = ''
  newModuleForm.isEnabled = true
  newModuleForm.isRequired = false
  newModuleForm.displayConfig = { title: '', description: '' }
  showAddDialog.value = true
}

const confirmAddModule = async () => {
  if (!newModuleFormRef.value) return

  await newModuleFormRef.value.validate((valid) => {
    if (!valid) return

    if (moduleList.value.some(m => m.moduleCode === newModuleForm.moduleCode)) {
      ElMessage.error('模块编码已存在')
      return
    }

    moduleList.value.push({
      moduleCode: newModuleForm.moduleCode,
      moduleName: newModuleForm.moduleName,
      description: newModuleForm.description,
      isEnabled: newModuleForm.isEnabled,
      isRequired: newModuleForm.isRequired,
      displayConfig: {
        title: newModuleForm.moduleName,
        description: newModuleForm.description
      }
    })

    showAddDialog.value = false
    ElMessage.success('新增模块成功')
  })
}
</script>

<style scoped>
.module-config .page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.module-config .page-header .header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.module-config .page-header .header-left h1 {
  margin: 0;
  font-size: var(--font-size-xl);
}

.module-config .page-header .header-actions {
  display: flex;
  gap: 12px;
}
</style>
