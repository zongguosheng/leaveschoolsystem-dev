<template>
  <div class="boolean-modules-config">
    <PageTitle title="是否环节配置" description="配置12个业务模块的办理方式和规则" />

    <el-alert
      title="说明"
      description="是否环节是学生离校流程中的各业务办理节点，每个节点可以配置不同的办理方式：系统自动办理、学生自主办理、部门统一办理。"
      type="info"
      show-icon
      :closable="false"
      style="margin-bottom: 20px;"
    />

    <div class="modules-list">
      <el-card v-for="(module, index) in modules" :key="module.code" class="module-card">
        <div class="module-header">
          <div class="module-title">
            <span class="module-index">{{ index + 1 }}</span>
            <el-icon :size="20"><component :is="module.icon" /></el-icon>
            <span>{{ module.name }}</span>
          </div>
          <el-switch v-model="module.enabled" @change="handleEnabledChange(module)" />
        </div>

        <el-divider />

        <div class="module-config" v-if="module.enabled">
          <el-form :model="module" label-width="120px">
            <el-form-item label="办理方式">
              <el-radio-group v-model="module.processType">
                <el-radio :value="1">系统自动</el-radio>
                <el-radio :value="2">学生自主</el-radio>
                <el-radio :value="3">部门统一</el-radio>
              </el-radio-group>
            </el-form-item>

            <!-- 系统自动配置 -->
            <template v-if="module.processType === 1">
              <el-form-item label="自动判定规则">
                <el-select v-model="module.autoRule" style="width: 100%">
                  <el-option label="对接系统接口查询" value="api" />
                  <el-option label="数据表查询" value="table" />
                  <el-option label="自定义SQL" value="sql" />
                </el-select>
              </el-form-item>
              <el-form-item label="通过条件">
                <el-input v-model="module.passCondition" placeholder="如：debt = 0" />
              </el-form-item>
            </template>

            <!-- 学生自主配置 -->
            <template v-if="module.processType === 2">
              <el-form-item label="办理说明">
                <el-input v-model="module.description" type="textarea" rows="2" />
              </el-form-item>
              <el-form-item label="需要上传材料">
                <el-switch v-model="module.requireUpload" />
              </el-form-item>
              <el-form-item label="上传材料说明" v-if="module.requireUpload">
                <el-input v-model="module.uploadDesc" placeholder="请上传XXX证明文件" />
              </el-form-item>
            </template>

            <!-- 部门统一配置 -->
            <template v-if="module.processType === 3">
              <el-form-item label="办理部门">
                <el-select v-model="module.department" style="width: 100%">
                  <el-option label="教务处" value="academic" />
                  <el-option label="图书馆" value="library" />
                  <el-option label="宿管中心" value="dormitory" />
                  <el-option label="财务处" value="finance" />
                  <el-option label="网络中心" value="network" />
                </el-select>
              </el-form-item>
              <el-form-item label="办理地点">
                <el-input v-model="module.location" placeholder="如：图书馆一楼大厅" />
              </el-form-item>
              <el-form-item label="联系电话">
                <el-input v-model="module.phone" placeholder="办理咨询电话" />
              </el-form-item>
            </template>

            <el-form-item label="是否必须">
              <el-switch v-model="module.required" />
            </el-form-item>
            <el-form-item label="办理时限">
              <el-date-picker
                v-model="module.deadline"
                type="datetime"
                placeholder="选择截止日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-form>
        </div>

        <div v-else class="module-disabled">
          <el-text type="info">该环节已禁用</el-text>
        </div>
      </el-card>
    </div>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">保存配置</el-button>
      <el-button size="large" @click="handleReset">重置默认</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PageTitle from '@/components/common/PageTitle.vue'

const modules = ref([
  {
    code: 'library',
    name: '图书馆',
    icon: 'Reading',
    enabled: true,
    processType: 1,
    autoRule: 'api',
    passCondition: 'book_borrowed = 0 AND fine = 0',
    required: true,
    deadline: ''
  },
  {
    code: 'finance',
    name: '财务缴费',
    icon: 'Money',
    enabled: true,
    processType: 1,
    autoRule: 'api',
    passCondition: 'debt = 0',
    required: true,
    deadline: ''
  },
  {
    code: 'dormitory',
    name: '退寝管理',
    icon: 'House',
    enabled: true,
    processType: 2,
    description: '请完成寝室退宿手续',
    requireUpload: false,
    required: true,
    deadline: ''
  },
  {
    code: 'academic',
    name: '教务处',
    icon: 'Document',
    enabled: true,
    processType: 2,
    description: '请确认学业完成情况',
    requireUpload: true,
    uploadDesc: '请上传毕业资格审核通过截图',
    required: true,
    deadline: ''
  },
  {
    code: 'network',
    name: '网络中心',
    icon: 'Connection',
    enabled: true,
    processType: 2,
    description: '请归还网络设备并注销账号',
    requireUpload: false,
    required: false,
    deadline: ''
  },
  {
    code: 'equipment',
    name: '实验设备',
    icon: 'FirstAidKit',
    enabled: true,
    processType: 3,
    department: 'academic',
    location: '实验楼A301',
    phone: '0571-88888888',
    required: true,
    deadline: ''
  },
  {
    code: 'id_card',
    name: '校园卡',
    icon: 'CreditCard',
    enabled: true,
    processType: 3,
    department: 'network',
    location: '信息中心',
    phone: '0571-88888889',
    required: false,
    deadline: ''
  },
  {
    code: 'party',
    name: '党团组织',
    icon: 'User',
    enabled: false,
    processType: 2,
    description: '党团组织关系转接',
    requireUpload: true,
    uploadDesc: '请上传组织关系介绍信',
    required: false,
    deadline: ''
  },
  {
    code: 'insurance',
    name: '医疗保险',
    icon: 'FirstAidKit',
    enabled: false,
    processType: 2,
    description: '医疗保险相关',
    requireUpload: false,
    required: false,
    deadline: ''
  },
  {
    code: 'certificate',
    name: '证书领取',
    icon: 'Medal',
    enabled: true,
    processType: 3,
    department: 'academic',
    location: '教务处大厅',
    phone: '0571-88888887',
    required: true,
    deadline: ''
  },
  {
    code: 'alumni',
    name: '校友联络',
    icon: 'ChatDotRound',
    enabled: true,
    processType: 2,
    description: '请填写校友联络信息',
    requireUpload: false,
    required: false,
    deadline: ''
  },
  {
    code: 'survey',
    name: '毕业调查',
    icon: 'QuestionFilled',
    enabled: true,
    processType: 2,
    description: '请完成毕业调查问卷',
    requireUpload: false,
    required: false,
    deadline: ''
  }
])

const handleEnabledChange = (module: any) => {
  ElMessage.info(`${module.name} ${module.enabled ? '已启用' : '已禁用'}`)
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}

const handleReset = () => {
  ElMessage.info('已重置为默认配置')
}
</script>

<style scoped lang="scss">
.boolean-modules-config {
  .modules-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;

    .module-card {
      .module-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .module-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 16px;
          font-weight: 500;

          .module-index {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: #409EFF;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
          }
        }
      }

      .module-config {
        padding-top: 8px;
      }

      .module-disabled {
        padding: 20px;
        text-align: center;
        color: #909399;
      }
    }
  }

  .footer-actions {
    margin-top: 32px;
    text-align: center;
  }
}
</style>
