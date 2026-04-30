<template>
  <div class="finance-config">
    <PageTitle title="财务结算配置" description="配置费用结算和缴费对接参数" />

    <el-tabs v-model="activeTab" type="border-card">
      <!-- Tab 1: 基础配置 -->
      <el-tab-pane label="基础配置" name="basic">
        <el-card>
          <template #header>
            <span>基础设置</span>
          </template>

          <el-form :model="config" label-width="140px">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="模块名称">
                  <el-input v-model="config.name" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="模块编码">
                  <el-input v-model="config.code" disabled />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="是否必填">
                  <el-switch v-model="config.required" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="允许查看明细">
                  <el-switch v-model="config.showDetail" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="缴费跳转地址">
              <el-input v-model="config.paymentUrl" placeholder="https://payment.school.com/pay" />
            </el-form-item>
            <el-form-item label="缴费方式">
              <el-checkbox-group v-model="config.paymentMethods">
                <el-checkbox value="online">在线支付</el-checkbox>
                <el-checkbox value="offline">线下缴费</el-checkbox>
                <el-checkbox value="waive">减免</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- Tab 2: 费用类型 -->
      <el-tab-pane label="费用类型" name="feeTypes">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>费用类型列表</span>
              <el-button type="primary" @click="handleAddFeeType">
                <el-icon><Plus /></el-icon>添加类型
              </el-button>
            </div>
          </template>

          <el-table :data="feeTypes" border stripe>
            <el-table-column type="index" label="序号" width="60" />
            <el-table-column prop="name" label="费用名称" min-width="150" />
            <el-table-column prop="code" label="编码" min-width="120" />
            <el-table-column prop="required" label="必须缴清" width="100">
              <template #default="{ row }">
                <el-tag :type="row.required ? 'success' : 'info'">
                  {{ row.required ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="说明" min-width="200" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row, $index }">
                <el-button link type="primary" @click="handleEditFeeType(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteFeeType($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- Tab 3: 数据同步 -->
      <el-tab-pane label="数据同步" name="sync">
        <el-card>
          <template #header>
            <span>财务系统对接配置</span>
          </template>

          <el-form label-width="140px">
            <el-form-item label="财务系统接口">
              <el-input placeholder="https://finance-api.school.com" />
            </el-form-item>
            <el-form-item label="接口密钥">
              <el-input type="password" placeholder="请输入API密钥" />
            </el-form-item>
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="同步频率">
                  <el-select style="width: 100%">
                    <el-option label="实时同步" value="realtime" />
                    <el-option label="每小时" value="hourly" />
                    <el-option label="每天" value="daily" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="上次同步">
                  <span>2026-04-17 09:30:00</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">保存配置</el-button>
      <el-button size="large" @click="handleTestConnection">测试连接</el-button>
    </div>

    <!-- 费用类型弹窗 -->
    <el-dialog
      v-model="feeTypeDialogVisible"
      :title="isEdit ? '编辑费用类型' : '添加费用类型'"
      width="600px"
      destroy-on-close
    >
      <el-form :model="feeTypeForm" :rules="feeTypeRules" ref="feeTypeFormRef" label-width="100px">
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="费用名称" prop="name">
              <el-input v-model="feeTypeForm.name" placeholder="如：学费" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="费用编码" prop="code">
              <el-input v-model="feeTypeForm.code" placeholder="如：tuition" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="是否必须">
          <el-switch v-model="feeTypeForm.required" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="feeTypeForm.description" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feeTypeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleFeeTypeSubmit">确定</el-button>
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

interface FeeTypeItem {
  name: string
  code: string
  required: boolean
  description: string
}

const activeTab = ref('basic')
const feeTypeDialogVisible = ref(false)
const isEdit = ref(false)
const feeTypeFormRef = ref<FormInstance>()
const currentEditIndex = ref(-1)

const config = reactive({
  name: '财务结算',
  code: 'finance',
  required: true,
  showDetail: true,
  paymentUrl: 'https://payment.school.com/pay',
  paymentMethods: ['online', 'offline'] as string[]
})

const feeTypes = ref<FeeTypeItem[]>([
  { name: '学费', code: 'tuition', required: true, description: '学年学费' },
  { name: '住宿费', code: 'accommodation', required: true, description: '宿舍住宿费' },
  { name: '图书馆欠费', code: 'library', required: true, description: '图书逾期费用' },
  { name: '实验材料费', code: 'lab', required: false, description: '实验课程材料费' }
])

const feeTypeForm = reactive({
  name: '',
  code: '',
  required: true,
  description: ''
})

const feeTypeRules = {
  name: [{ required: true, message: '请输入费用名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入费用编码', trigger: 'blur' }]
}

const handleAddFeeType = () => {
  isEdit.value = false
  currentEditIndex.value = -1
  Object.assign(feeTypeForm, { name: '', code: '', required: true, description: '' })
  feeTypeDialogVisible.value = true
}

const handleEditFeeType = (row: FeeTypeItem) => {
  isEdit.value = true
  currentEditIndex.value = feeTypes.value.indexOf(row)
  Object.assign(feeTypeForm, row)
  feeTypeDialogVisible.value = true
}

const handleDeleteFeeType = (index: number) => {
  feeTypes.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const handleFeeTypeSubmit = async () => {
  if (!feeTypeFormRef.value) return
  await feeTypeFormRef.value.validate()
  if (isEdit.value && currentEditIndex.value >= 0) {
    feeTypes.value[currentEditIndex.value] = { ...feeTypeForm }
  } else {
    feeTypes.value.push({ ...feeTypeForm })
  }
  ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
  feeTypeDialogVisible.value = false
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}

const handleTestConnection = () => {
  ElMessage.success('连接测试成功')
}
</script>

<style scoped>
.finance-config .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.finance-config :deep(.el-tabs__content) {
  padding: var(--spacing-md);
}

.finance-config .footer-actions {
  margin-top: var(--spacing-lg);
  text-align: center;
}
</style>
