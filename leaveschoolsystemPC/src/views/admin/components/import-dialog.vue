<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="500px"
    destroy-on-close
  >
    <div class="import-content">
      <div class="template-download">
        <el-alert type="info" :closable="false">
          <template #default>
            <div class="alert-content">
              <span>请下载导入模板，按模板格式填写数据</span>
              <el-button type="primary" link @click="handleDownloadTemplate">
                <el-icon><Download /></el-icon> 下载模板
              </el-button>
            </div>
          </template>
        </el-alert>
      </div>

      <el-upload
        class="upload-area"
        drag
        action="#"
        :auto-upload="false"
        :on-change="handleFileChange"
        :file-list="fileList"
        accept=".xlsx,.xls"
      >
        <el-icon class="upload-icon"><Upload /></el-icon>
        <div class="upload-text">
          <span>将文件拖到此处，或<em>点击上传</em></span>
          <p class="upload-tip">支持 .xlsx, .xls 格式，文件大小不超过 10MB</p>
        </div>
      </el-upload>

      <div v-if="uploadResult" class="upload-result">
        <el-alert
          :type="uploadResult.success ? 'success' : 'error'"
          :title="uploadResult.message"
          :description="uploadResult.detail"
          show-icon
          :closable="false"
        />
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" :disabled="!fileList.length" :loading="uploading" @click="handleUpload">
        开始导入
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadFile } from 'element-plus'

interface Props {
  visible: boolean
  title?: string
  templateUrl?: string
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '批量导入',
  templateUrl: ''
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  success: []
}>()

const visible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const fileList = ref<UploadFile[]>([])
const uploading = ref(false)
const uploadResult = ref<{ success: boolean; message: string; detail?: string } | null>(null)

const handleDownloadTemplate = () => {
  ElMessage.success('模板下载成功')
}

const handleFileChange = (file: UploadFile) => {
  fileList.value = [file]
  uploadResult.value = null
}

const handleUpload = async () => {
  if (!fileList.value.length) return

  uploading.value = true
  try {
    // 模拟上传和导入
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 模拟导入结果
    uploadResult.value = {
      success: true,
      message: '导入成功',
      detail: '成功导入 100 条数据，失败 0 条'
    }

    ElMessage.success('导入成功')
    emit('success')

    // 延迟关闭
    setTimeout(() => {
      visible.value = false
      fileList.value = []
      uploadResult.value = null
    }, 1500)
  } catch (error) {
    uploadResult.value = {
      success: false,
      message: '导入失败',
      detail: '请检查文件格式是否正确'
    }
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.import-content .template-download {
  margin-bottom: var(--spacing-lg);
}

.import-content .template-download .alert-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.import-content .upload-area :deep(.el-upload) {
  width: 100%;
}

.import-content .upload-area :deep(.el-upload-dragger) {
  width: 100%;
  padding: 40px 20px;
}

.import-content .upload-area .upload-icon {
  font-size: 48px;
  color: var(--color-text-placeholder);
  margin-bottom: var(--spacing-md);
}

.import-content .upload-area .upload-text {
  color: var(--color-text-secondary);
}

.import-content .upload-area .upload-text em {
  color: var(--color-primary);
  font-style: normal;
  cursor: pointer;
}

.import-content .upload-area .upload-tip {
  font-size: var(--font-size-xs);
  color: var(--color-text-placeholder);
  margin-top: var(--spacing-sm);
}

.import-content .upload-result {
  margin-top: var(--spacing-lg);
}
</style>
