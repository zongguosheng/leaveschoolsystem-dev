<template>
  <div class="info-confirm-config">
    <PageTitle title="信息确认模块配置" description="配置需要学生确认的个人基础信息" />

    <el-tabs v-model="activeTab" type="border-card">
      <!-- Tab 1: 字段配置 -->
      <el-tab-pane label="字段配置" name="fields">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>确认字段列表</span>
              <el-button type="primary" @click="handleAddField">
                <el-icon><Plus /></el-icon>添加字段
              </el-button>
            </div>
          </template>

          <el-table :data="fieldList" border stripe>
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="name" label="字段名称" width="150" />
            <el-table-column prop="code" label="字段编码" width="150" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag>{{ getTypeText(row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="required" label="必填" width="80">
              <template #default="{ row }">
                <el-tag :type="row.required ? 'success' : 'info'">
                  {{ row.required ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="editable" label="可编辑" width="80">
              <template #default="{ row }">
                <el-tag :type="row.editable ? 'success' : 'info'">
                  {{ row.editable ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="handleEditField(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteField($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- Tab 2: 模块设置 -->
      <el-tab-pane label="模块设置" name="settings">
        <el-card>
          <template #header>
            <span>基础设置</span>
          </template>

          <el-form :model="moduleConfig" label-width="120px">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="模块名称">
                  <el-input v-model="moduleConfig.name" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="模块编码">
                  <el-input v-model="moduleConfig.code" disabled />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="模块图标">
                  <el-input v-model="moduleConfig.icon" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="修改截止日期">
                  <el-date-picker v-model="moduleConfig.editDeadline" type="datetime" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="是否必填">
                  <el-switch v-model="moduleConfig.required" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="允许修改">
                  <el-switch v-model="moduleConfig.allowEdit" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="提示信息">
              <el-input v-model="moduleConfig.tips" type="textarea" rows="3" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- Tab 3: 预览效果 -->
      <el-tab-pane label="预览效果" name="preview">
        <el-card>
          <template #header>
            <span>学生端展示效果</span>
          </template>
          <div class="preview-box">
            <div class="preview-title">{{ moduleConfig.name }}</div>
            <div v-if="moduleConfig.tips" class="preview-tips">{{ moduleConfig.tips }}</div>
            <div class="preview-fields">
              <div v-for="field in fieldList" :key="field.code" class="preview-field">
                <span class="label">{{ field.name }}:</span>
                <span class="value">{{ getPreviewValue(field) }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">保存配置</el-button>
      <el-button size="large" @click="handleReset">重置</el-button>
    </div>

    <!-- 字段表单弹窗 -->
    <el-dialog
      v-model="fieldDialogVisible"
      :title="isEditField ? '编辑字段' : '添加字段'"
      width="600px"
      destroy-on-close
    >
      <el-form :model="fieldForm" :rules="fieldRules" ref="fieldFormRef" label-width="100px">
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="字段名称" prop="name">
              <el-input v-model="fieldForm.name" placeholder="如：手机号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="字段编码" prop="code">
              <el-input v-model="fieldForm.code" placeholder="如：phone" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="字段类型" prop="type">
          <el-select v-model="fieldForm.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="文本" value="text" />
            <el-option label="数字" value="number" />
            <el-option label="日期" value="date" />
            <el-option label="下拉选择" value="select" />
            <el-option label="多行文本" value="textarea" />
          </el-select>
        </el-form-item>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="是否必填">
              <el-switch v-model="fieldForm.required" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="允许编辑">
              <el-switch v-model="fieldForm.editable" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="验证规则" v-if="fieldForm.type === 'text'">
          <el-select v-model="fieldForm.validateRule" placeholder="请选择验证规则" style="width: 100%">
            <el-option label="无" value="" />
            <el-option label="手机号" value="phone" />
            <el-option label="邮箱" value="email" />
            <el-option label="身份证" value="idCard" />
          </el-select>
        </el-form-item>
        <el-form-item label="选项值" v-if="fieldForm.type === 'select'">
          <el-input v-model="fieldForm.options" type="textarea" rows="3" placeholder="每行一个选项，格式：值:标签" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fieldDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleFieldSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import PageTitle from '@/components/common/page-title.vue'

interface FieldItem {
  name: string
  code: string
  type: string
  required: boolean
  editable: boolean
  validateRule?: string
  options?: string
}

const activeTab = ref('fields')
const fieldDialogVisible = ref(false)
const isEditField = ref(false)
const fieldFormRef = ref<FormInstance>()
const currentEditIndex = ref(-1)

const moduleConfig = reactive({
  name: '信息确认',
  code: 'info_confirm',
  icon: 'User',
  required: true,
  allowEdit: true,
  editDeadline: '',
  tips: '请仔细核对以下个人信息，如有错误请及时修改'
})

const fieldList = ref<FieldItem[]>([
  { name: '姓名', code: 'name', type: 'text', required: true, editable: false },
  { name: '学号', code: 'studentNo', type: 'text', required: true, editable: false },
  { name: '身份证号', code: 'idCard', type: 'text', required: true, editable: false, validateRule: 'idCard' },
  { name: '手机号', code: 'phone', type: 'text', required: true, editable: true, validateRule: 'phone' },
  { name: '邮箱', code: 'email', type: 'text', required: true, editable: true, validateRule: 'email' },
  { name: '家庭住址', code: 'address', type: 'textarea', required: false, editable: true },
  { name: '紧急联系人', code: 'emergencyContact', type: 'text', required: false, editable: true },
  { name: '紧急联系电话', code: 'emergencyPhone', type: 'text', required: false, editable: true, validateRule: 'phone' }
])

const fieldForm = reactive({
  name: '',
  code: '',
  type: 'text',
  required: true,
  editable: true,
  validateRule: '',
  options: ''
})

const fieldRules = {
  name: [{ required: true, message: '请输入字段名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入字段编码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择字段类型', trigger: 'change' }]
}

const getTypeText = (type: string) => {
  const map: Record<string, string> = { text: '文本', number: '数字', date: '日期', select: '下拉', textarea: '多行文本' }
  return map[type] || type
}

const getPreviewValue = (field: FieldItem) => {
  const map: Record<string, string> = {
    name: '张三',
    studentNo: '2022010001',
    idCard: '110101********0001',
    phone: '138****8001',
    email: 'student@edu.cn',
    address: '北京市海淀区',
    emergencyContact: '张某某',
    emergencyPhone: '139****9001'
  }
  return map[field.code] || '示例数据'
}

const handleAddField = () => {
  isEditField.value = false
  currentEditIndex.value = -1
  Object.assign(fieldForm, { name: '', code: '', type: 'text', required: true, editable: true, validateRule: '', options: '' })
  fieldDialogVisible.value = true
}

const handleEditField = (row: FieldItem) => {
  isEditField.value = true
  currentEditIndex.value = fieldList.value.indexOf(row)
  Object.assign(fieldForm, row)
  fieldDialogVisible.value = true
}

const handleDeleteField = (index: number) => {
  fieldList.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const handleFieldSubmit = async () => {
  if (!fieldFormRef.value) return
  await fieldFormRef.value.validate()
  if (isEditField.value && currentEditIndex.value >= 0) {
    fieldList.value[currentEditIndex.value] = { ...fieldForm }
  } else {
    fieldList.value.push({ ...fieldForm })
  }
  ElMessage.success(isEditField.value ? '更新成功' : '添加成功')
  fieldDialogVisible.value = false
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}

const handleReset = () => {
  ElMessage.info('已重置为默认配置')
}
</script>

<style scoped>
.info-confirm-config .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-confirm-config :deep(.el-tabs__content) {
  padding: var(--spacing-md);
}

.info-confirm-config .preview-box {
  max-width: 600px;
  margin: 0 auto;
  padding: var(--spacing-lg);
  background: var(--bg-page);
  border-radius: var(--radius-medium);
}

.info-confirm-config .preview-box .preview-title {
  font-size: var(--font-size-lg);
  font-weight: 500;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
  text-align: center;
}

.info-confirm-config .preview-box .preview-tips {
  font-size: 13px;
  color: var(--color-warning);
  margin-bottom: var(--spacing-md);
  text-align: center;
}

.info-confirm-config .preview-box .preview-fields .preview-field {
  display: flex;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--border-color);
}

.info-confirm-config .preview-box .preview-fields .preview-field:last-child {
  border-bottom: none;
}

.info-confirm-config .preview-box .preview-fields .preview-field .label {
  width: 120px;
  color: var(--color-text-secondary);
}

.info-confirm-config .preview-box .preview-fields .preview-field .value {
  flex: 1;
  color: var(--color-text-primary);
  font-weight: 500;
}

.info-confirm-config .footer-actions {
  margin-top: var(--spacing-lg);
  text-align: center;
}
</style>
