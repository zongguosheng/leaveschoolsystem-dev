<template>
  <div class="completion-config">
    <PageTitle title="办结单配置" description="配置电子凭证生成规则和样式" />

    <el-card class="tab-card">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 基础配置 -->
        <el-tab-pane label="基础配置" name="basic">
          <div class="tab-content">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>基础信息</span>
                  </template>
                  <el-form :model="config" label-width="120px">
                    <el-form-item label="凭证名称">
                      <el-input v-model="config.name" />
                    </el-form-item>
                    <el-form-item label="凭证编号前缀">
                      <el-input v-model="config.prefix" placeholder="如：LS" />
                    </el-form-item>
                    <el-form-item label="凭证有效期">
                      <el-input-number v-model="config.validDays" :min="1" />
                      <span class="unit">天</span>
                    </el-form-item>
                    <el-form-item label="生成条件">
                      <el-radio-group v-model="config.generateCondition">
                        <el-radio value="all">所有环节完成</el-radio>
                        <el-radio value="required">必须环节完成</el-radio>
                      </el-radio-group>
                    </el-form-item>
                    <el-form-item label="允许下载">
                      <el-switch v-model="config.allowDownload" />
                    </el-form-item>
                    <el-form-item label="允许打印">
                      <el-switch v-model="config.allowPrint" />
                    </el-form-item>
                    <el-form-item label="需要盖章">
                      <el-switch v-model="config.needStamp" />
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>印章配置</span>
                  </template>
                  <el-form label-width="120px">
                    <el-form-item label="印章图片">
                      <el-upload
                        class="upload-demo"
                        action="#"
                        :auto-upload="false"
                        :limit="1"
                      >
                        <el-button type="primary">上传印章</el-button>
                        <template #tip>
                          <div class="el-upload__tip">请上传PNG格式透明背景印章图片</div>
                        </template>
                      </el-upload>
                    </el-form-item>
                    <el-form-item label="印章位置">
                      <el-select v-model="config.stampPosition" style="width: 100%">
                        <el-option label="右下角" value="bottom-right" />
                        <el-option label="左下角" value="bottom-left" />
                        <el-option label="正中央" value="center" />
                      </el-select>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 模板配置 -->
        <el-tab-pane label="模板配置" name="template">
          <div class="tab-content">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>样式配置</span>
                  </template>
                  <el-form :model="config" label-width="120px">
                    <el-form-item label="模板样式">
                      <el-radio-group v-model="config.templateStyle">
                        <el-radio value="simple">简洁版</el-radio>
                        <el-radio value="formal">正式版</el-radio>
                        <el-radio value="colorful">彩色版</el-radio>
                      </el-radio-group>
                    </el-form-item>
                    <el-form-item label="主色调">
                      <el-color-picker v-model="config.primaryColor" />
                    </el-form-item>
                    <el-form-item label="自定义说明">
                      <el-input v-model="config.customNote" type="textarea" rows="4" />
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>显示字段</span>
                  </template>
                  <el-form label-width="120px">
                    <el-form-item>
                      <el-checkbox-group v-model="config.displayFields" class="field-checkbox-group">
                        <el-checkbox value="studentNo">学号</el-checkbox>
                        <el-checkbox value="name">姓名</el-checkbox>
                        <el-checkbox value="department">院系</el-checkbox>
                        <el-checkbox value="major">专业</el-checkbox>
                        <el-checkbox value="completionTime">完成时间</el-checkbox>
                        <el-checkbox value="nodeList">完成环节列表</el-checkbox>
                        <el-checkbox value="qrCode">二维码</el-checkbox>
                      </el-checkbox-group>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 预览效果 -->
        <el-tab-pane label="预览效果" name="preview">
          <div class="tab-content">
            <el-row :gutter="24">
              <el-col :span="16" :offset="4">
                <el-card>
                  <template #header>
                    <div class="card-header">
                      <span>办结单预览</span>
                      <el-button type="primary" size="small" @click="handleRefreshPreview">
                        <el-icon><Refresh /></el-icon>刷新预览
                      </el-button>
                    </div>
                  </template>
                  <div ref="previewRef" class="preview-wrapper">
                    <div class="preview-container" :style="{ borderColor: config.primaryColor }">
                      <div class="preview-header" :style="{ background: config.primaryColor }">
                        <h3>{{ config.name }}</h3>
                        <p>Certificate of Completion</p>
                      </div>
                      <div class="preview-body">
                        <div class="preview-field">
                          <span class="label">凭证编号：</span>
                          <span class="value">LS20260001</span>
                        </div>
                        <div v-if="config.displayFields.includes('studentNo')" class="preview-field">
                          <span class="label">学号：</span>
                          <span class="value">2022010001</span>
                        </div>
                        <div v-if="config.displayFields.includes('name')" class="preview-field">
                          <span class="label">姓名：</span>
                          <span class="value">张三</span>
                        </div>
                        <div v-if="config.displayFields.includes('department')" class="preview-field">
                          <span class="label">院系：</span>
                          <span class="value">计算机学院</span>
                        </div>
                        <div v-if="config.displayFields.includes('major')" class="preview-field">
                          <span class="label">专业：</span>
                          <span class="value">软件工程</span>
                        </div>
                        <div v-if="config.displayFields.includes('completionTime')" class="preview-field">
                          <span class="label">完成时间：</span>
                          <span class="value">2026年6月15日</span>
                        </div>
                        <div v-if="config.displayFields.includes('nodeList')" class="preview-nodes">
                          <div class="node-tag">信息确认 ✓</div>
                          <div class="node-tag">财务缴费 ✓</div>
                          <div class="node-tag">图书归还 ✓</div>
                          <div class="node-tag">退寝办理 ✓</div>
                        </div>
                        <div v-if="config.customNote" class="preview-note">
                          {{ config.customNote }}
                        </div>
                      </div>
                      <div class="preview-footer">
                        <div v-if="config.needStamp" class="stamp-placeholder">印章位置</div>
                        <div v-if="config.displayFields.includes('qrCode')" class="qrcode-placeholder">二维码</div>
                      </div>
                    </div>
                  </div>
                  <div class="preview-actions">
                    <el-button type="primary" @click="handlePreview">
                      <el-icon><FullScreen /></el-icon>全屏预览
                    </el-button>
                    <el-button @click="handleDownloadPreview">
                      <el-icon><Download /></el-icon>下载预览
                    </el-button>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">
        <el-icon><Check /></el-icon>保存配置
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'
import { Refresh, FullScreen, Download, Check } from '@element-plus/icons-vue'

const activeTab = ref('basic')
const previewRef = ref<HTMLElement>()

const config = reactive({
  name: '离校办结单',
  prefix: 'LS',
  validDays: 365,
  generateCondition: 'all',
  allowDownload: true,
  allowPrint: true,
  needStamp: true,
  stampPosition: 'bottom-right',
  templateStyle: 'formal',
  primaryColor: '#3B82F6',
  displayFields: ['studentNo', 'name', 'department', 'major', 'completionTime', 'nodeList', 'qrCode'] as string[],
  customNote: '本凭证证明该学生已完成所有离校手续，特此证明。'
})

const handleRefreshPreview = () => {
  ElMessage.success('预览已刷新')
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}

const handlePreview = () => {
  ElMessage.info('全屏预览功能开发中')
}

const handleDownloadPreview = () => {
  const element = previewRef.value
  if (!element) {
    ElMessage.error('预览内容不存在')
    return
  }

  // 创建打印窗口
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    ElMessage.error('请允许弹窗以进行打印')
    return
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${config.name}</title>
      <style>
        @media print {
          body { margin: 0; padding: 20px; }
          .no-print { display: none !important; }
        }
        body {
          font-family: 'Microsoft YaHei', Arial, sans-serif;
          background: #f5f5f5;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          margin: 0;
        }
        .print-btn {
          position: fixed;
          top: 20px;
          right: 20px;
          padding: 10px 24px;
          background: #3B82F6;
          color: #fff;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          z-index: 1000;
        }
        .print-btn:hover { background: #2563EB; }
        .preview-container {
          width: 500px;
          border: 2px solid ${config.primaryColor};
          border-radius: 8px;
          overflow: hidden;
          background: #fff;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .preview-header {
          padding: 24px;
          text-align: center;
          background: ${config.primaryColor};
          color: #fff;
        }
        .preview-header h3 {
          margin: 0;
          font-size: 22px;
          font-weight: 600;
        }
        .preview-header p {
          margin: 8px 0 0;
          font-size: 12px;
          opacity: 0.8;
        }
        .preview-body {
          padding: 24px;
          background: #fff;
        }
        .preview-field {
          display: flex;
          padding: 10px 0;
          border-bottom: 1px dashed #e0e0e0;
        }
        .preview-field:last-child { border-bottom: none; }
        .preview-field .label {
          width: 100px;
          color: #999;
        }
        .preview-field .value {
          flex: 1;
          color: #333;
          font-weight: 500;
        }
        .preview-nodes {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #e0e0e0;
        }
        .node-tag {
          padding: 4px 12px;
          background: #f0f9eb;
          border: 1px solid #67c23a;
          border-radius: 4px;
          color: #67c23a;
          font-size: 12px;
        }
        .preview-note {
          margin-top: 16px;
          padding: 12px;
          background: #f5f7fa;
          border-radius: 4px;
          font-size: 13px;
          color: #666;
        }
        .preview-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px;
          background: #f5f7fa;
        }
        .stamp-placeholder {
          width: 100px;
          height: 100px;
          border: 2px dashed #ccc;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #999;
          font-size: 12px;
        }
        .qrcode-placeholder {
          width: 80px;
          height: 80px;
          border: 2px dashed #ccc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #999;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <button class="print-btn no-print" onclick="window.print()">打印 / 保存为PDF</button>
      <div class="preview-container">
        <div class="preview-header">
          <h3>${config.name}</h3>
          <p>Certificate of Completion</p>
        </div>
        <div class="preview-body">
          <div class="preview-field">
            <span class="label">凭证编号：</span>
            <span class="value">LS20260001</span>
          </div>
          ${config.displayFields.includes('studentNo') ? `
          <div class="preview-field">
            <span class="label">学号：</span>
            <span class="value">2022010001</span>
          </div>` : ''}
          ${config.displayFields.includes('name') ? `
          <div class="preview-field">
            <span class="label">姓名：</span>
            <span class="value">张三</span>
          </div>` : ''}
          ${config.displayFields.includes('department') ? `
          <div class="preview-field">
            <span class="label">院系：</span>
            <span class="value">计算机学院</span>
          </div>` : ''}
          ${config.displayFields.includes('major') ? `
          <div class="preview-field">
            <span class="label">专业：</span>
            <span class="value">软件工程</span>
          </div>` : ''}
          ${config.displayFields.includes('completionTime') ? `
          <div class="preview-field">
            <span class="label">完成时间：</span>
            <span class="value">2026年6月15日</span>
          </div>` : ''}
          ${config.displayFields.includes('nodeList') ? `
          <div class="preview-nodes">
            <div class="node-tag">信息确认 ✓</div>
            <div class="node-tag">财务缴费 ✓</div>
            <div class="node-tag">图书归还 ✓</div>
            <div class="node-tag">退寝办理 ✓</div>
          </div>` : ''}
          ${config.customNote ? `<div class="preview-note">${config.customNote}</div>` : ''}
        </div>
        <div class="preview-footer">
          ${config.needStamp ? '<div class="stamp-placeholder">印章位置</div>' : ''}
          ${config.displayFields.includes('qrCode') ? '<div class="qrcode-placeholder">二维码</div>' : ''}
        </div>
      </div>
      <script>
        // 自动触发打印
        setTimeout(() => {
          window.print()
        }, 500)
      <\/script>
    </body>
    </html>
  `

  printWindow.document.write(htmlContent)
  printWindow.document.close()

  ElMessage.success('已打开打印窗口，请选择"另存为PDF"保存')
}
</script>

<style scoped>
.completion-config .tab-card {
  margin-top: var(--spacing-md);
}

.completion-config .tab-content {
  padding: var(--spacing-md);
  min-height: 400px;
}

.completion-config .unit {
  margin-left: var(--spacing-sm);
  color: var(--color-text-tertiary);
}

.completion-config .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.completion-config .field-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.completion-config .field-checkbox-group .el-checkbox {
  margin-right: 0;
}

.completion-config .preview-wrapper {
  display: flex;
  justify-content: center;
  padding: var(--spacing-lg);
  background: var(--bg-page);
  border-radius: var(--radius-medium);
}

.completion-config .preview-container {
  width: 100%;
  max-width: 500px;
  border: 2px solid var(--color-primary);
  border-radius: var(--radius-medium);
  overflow: hidden;
  background: #fff;
  box-shadow: var(--shadow-hover);
}

.completion-config .preview-container .preview-header {
  padding: var(--spacing-lg);
  text-align: center;
  color: #fff;
}

.completion-config .preview-container .preview-header h3 {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: 600;
}

.completion-config .preview-container .preview-header p {
  margin: var(--spacing-sm) 0 0;
  font-size: var(--font-size-xs);
  opacity: 0.8;
}

.completion-config .preview-container .preview-body {
  padding: var(--spacing-lg);
  background: var(--bg-card);
}

.completion-config .preview-container .preview-body .preview-field {
  display: flex;
  padding: var(--spacing-sm) 0;
  border-bottom: 1px dashed var(--border-color);
}

.completion-config .preview-container .preview-body .preview-field:last-child {
  border-bottom: none;
}

.completion-config .preview-container .preview-body .preview-field .label {
  width: 100px;
  color: var(--color-text-tertiary);
}

.completion-config .preview-container .preview-body .preview-field .value {
  flex: 1;
  color: var(--color-text-primary);
  font-weight: 500;
}

.completion-config .preview-container .preview-body .preview-nodes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.completion-config .preview-container .preview-body .preview-nodes .node-tag {
  padding: 4px 12px;
  background: #f0f9eb;
  border: 1px solid var(--color-success);
  border-radius: var(--radius-small);
  color: var(--color-success);
  font-size: var(--font-size-xs);
}

.completion-config .preview-container .preview-body .preview-note {
  margin-top: var(--spacing-md);
  padding: 12px;
  background: var(--bg-page);
  border-radius: var(--radius-small);
  font-size: 13px;
  color: var(--color-text-secondary);
}

.completion-config .preview-container .preview-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg);
  background: var(--bg-page);
}

.completion-config .preview-container .preview-footer .stamp-placeholder {
  width: 100px;
  height: 100px;
  border: 2px dashed var(--color-text-placeholder);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
}

.completion-config .preview-container .preview-footer .qrcode-placeholder {
  width: 80px;
  height: 80px;
  border: 2px dashed var(--color-text-placeholder);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-xs);
}

.completion-config .preview-actions {
  display: flex;
  justify-content: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
}

.completion-config .footer-actions {
  margin-top: var(--spacing-lg);
  text-align: center;
}
</style>
