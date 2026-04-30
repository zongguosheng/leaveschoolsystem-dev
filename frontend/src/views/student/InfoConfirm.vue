<template>
  <div class="student-info-confirm">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>信息确认</h2>
    </div>

    <div class="info-tips">
      <el-icon><Warning /></el-icon>
      <span>请仔细核对以下个人信息，如有错误请及时修改。信息确认后将作为离校办理的依据。</span>
    </div>

    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px" class="info-form">
      <el-divider content-position="left">基本信息</el-divider>

      <el-form-item label="姓名" prop="name">
        <el-input v-model="form.name" disabled />
      </el-form-item>

      <el-form-item label="学号" prop="studentNo">
        <el-input v-model="form.studentNo" disabled />
      </el-form-item>

      <el-form-item label="身份证号" prop="idCard">
        <el-input v-model="form.idCard" disabled />
      </el-form-item>

      <el-form-item label="院系" prop="department">
        <el-input v-model="form.department" disabled />
      </el-form-item>

      <el-form-item label="专业" prop="major">
        <el-input v-model="form.major" disabled />
      </el-form-item>

      <el-form-item label="班级" prop="className">
        <el-input v-model="form.className" disabled />
      </el-form-item>

      <el-divider content-position="left">联系方式（可修改）</el-divider>

      <el-form-item label="手机号" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入手机号">
          <template #append>
            <el-button @click="handleVerifyPhone">验证</el-button>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入邮箱" />
      </el-form-item>

      <el-form-item label="家庭住址" prop="address">
        <el-input v-model="form.address" type="textarea" rows="2" placeholder="请输入家庭住址" />
      </el-form-item>

      <el-divider content-position="left">紧急联系人（可修改）</el-divider>

      <el-form-item label="联系人姓名" prop="emergencyContact">
        <el-input v-model="form.emergencyContact" placeholder="请输入紧急联系人姓名" />
      </el-form-item>

      <el-form-item label="联系人电话" prop="emergencyPhone">
        <el-input v-model="form.emergencyPhone" placeholder="请输入紧急联系人电话" />
      </el-form-item>
    </el-form>

    <div class="actions">
      <el-button size="large" @click="goBack">取消</el-button>
      <el-button type="primary" size="large" @click="handleSubmit" :loading="submitting">
        确认提交
      </el-button>
    </div>

    <!-- 手机验证弹窗 -->
    <el-dialog v-model="verifyDialogVisible" title="手机验证" width="400px">
      <el-form :model="verifyForm" label-width="100px">
        <el-form-item label="验证码">
          <el-input v-model="verifyForm.code" placeholder="请输入验证码">
            <template #append>
              <el-button :disabled="countdown > 0" @click="handleSendCode">
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="verifyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleVerify">验证</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const formRef = ref()
const submitting = ref(false)
const verifyDialogVisible = ref(false)
const countdown = ref(0)

const form = reactive({
  name: '张三',
  studentNo: '2022010001',
  idCard: '33010219990101XXXX',
  department: '计算机学院',
  major: '软件工程',
  className: '软工2201',
  phone: '13800138000',
  email: 'zhangsan@school.com',
  address: '浙江省杭州市西湖区',
  emergencyContact: '张父',
  emergencyPhone: '13900139000'
})

const verifyForm = reactive({
  code: ''
})

const rules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  address: [{ required: true, message: '请输入家庭住址', trigger: 'blur' }],
  emergencyContact: [{ required: true, message: '请输入紧急联系人', trigger: 'blur' }],
  emergencyPhone: [
    { required: true, message: '请输入紧急联系人电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ]
}

const goBack = () => {
  router.back()
}

const handleVerifyPhone = () => {
  verifyDialogVisible.value = true
}

const handleSendCode = () => {
  ElMessage.success('验证码已发送')
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const handleVerify = () => {
  if (!verifyForm.code) {
    ElMessage.warning('请输入验证码')
    return
  }
  ElMessage.success('验证成功')
  verifyDialogVisible.value = false
}

const handleSubmit = async () => {
  await formRef.value.validate()
  submitting.value = true
  setTimeout(() => {
    submitting.value = false
    ElMessage.success('信息确认成功')
    router.back()
  }, 1000)
}
</script>

<style scoped lang="scss">
.student-info-confirm {
  padding: 16px;
  max-width: 600px;
  margin: 0 auto;

  .page-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;

    .back-btn {
      font-size: 24px;
      cursor: pointer;
      color: #606266;

      &:hover {
        color: #409EFF;
      }
    }

    h2 {
      margin: 0;
      font-size: 20px;
    }
  }

  .info-tips {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
    background: #fdf6ec;
    border-radius: 8px;
    margin-bottom: 20px;
    color: #e6a23c;
    font-size: 14px;

    .el-icon {
      flex-shrink: 0;
      margin-top: 2px;
    }
  }

  .info-form {
    background: #fff;
    padding: 20px;
    border-radius: 8px;
  }

  .actions {
    display: flex;
    justify-content: center;
    gap: 16px;
    margin-top: 24px;

    .el-button {
      width: 120px;
    }
  }
}
</style>
