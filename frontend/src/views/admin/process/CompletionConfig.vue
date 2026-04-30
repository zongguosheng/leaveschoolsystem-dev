<template>
  <div class="completion-config">
    <PageTitle title="离校办结单配置" description="配置电子凭证生成规则和样式" />

    <el-row :gutter="24">
      <!-- 基础配置 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>基础配置</span>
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

        <el-card style="margin-top: 16px">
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

      <!-- 模板配置 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>模板配置</span>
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
            <el-form-item label="显示字段">
              <el-checkbox-group v-model="config.displayFields">
                <el-checkbox value="studentNo">学号</el-checkbox>
                <el-checkbox value="name">姓名</el-checkbox>
                <el-checkbox value="department">院系</el-checkbox>
                <el-checkbox value="major">专业</el-checkbox>
                <el-checkbox value="completionTime">完成时间</el-checkbox>
                <el-checkbox value="nodeList">完成环节列表</el-checkbox>
                <el-checkbox value="qrCode">二维码</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="自定义说明">
              <el-input v-model="config.customNote" type="textarea" rows="3" />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 预览 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>预览效果</span>
              <el-button type="primary" size="small" @click="handleRefreshPreview">刷新预览</el-button>
            </div>
          </template>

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
              <div class="preview-field">
                <span class="label">学号：</span>
                <span class="value">2022010001</span>
              </div>
              <div class="preview-field">
                <span class="label">姓名：</span>
                <span class="value">张三</span>
              </div>
              <div class="preview-field">
                <span class="label">院系：</span>
                <span class="value">计算机学院</span>
              </div>
              <div class="preview-field">
                <span class="label">专业：</span>
                <span class="value">软件工程</span>
              </div>
              <div class="preview-field">
                <span class="label">完成时间：</span>
                <span class="value">2026年6月15日</span>
              </div>
              <div class="preview-nodes">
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
              <div class="qrcode-placeholder">二维码</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">保存配置</el-button>
      <el-button size="large" @click="handlePreview">全屏预览</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PageTitle from '@/components/common/PageTitle.vue'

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
  primaryColor: '#409EFF',
  displayFields: ['studentNo', 'name', 'department', 'major', 'completionTime', 'nodeList', 'qrCode'],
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
</script>

<style scoped lang="scss">
.completion-config {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .unit {
    margin-left: 8px;
    color: #909399;
  }

  .preview-container {
    border: 2px solid #409EFF;
    border-radius: 8px;
    overflow: hidden;

    .preview-header {
      padding: 20px;
      text-align: center;
      color: #fff;

      h3 {
        margin: 0;
        font-size: 20px;
      }

      p {
        margin: 8px 0 0;
        font-size: 12px;
        opacity: 0.8;
      }
    }

    .preview-body {
      padding: 20px;
      background: #fff;

      .preview-field {
        display: flex;
        padding: 8px 0;
        border-bottom: 1px dashed #e4e7ed;

        &:last-child {
          border-bottom: none;
        }

        .label {
          width: 100px;
          color: #909399;
        }

        .value {
          flex: 1;
          color: #303133;
          font-weight: 500;
        }
      }

      .preview-nodes {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #e4e7ed;

        .node-tag {
          padding: 4px 12px;
          background: #f0f9eb;
          border: 1px solid #67c23a;
          border-radius: 4px;
          color: #67c23a;
          font-size: 12px;
        }
      }

      .preview-note {
        margin-top: 16px;
        padding: 12px;
        background: #f5f7fa;
        border-radius: 4px;
        font-size: 13px;
        color: #606266;
      }
    }

    .preview-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      background: #f5f7fa;

      .stamp-placeholder {
        width: 100px;
        height: 100px;
        border: 2px dashed #c0c4cc;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #909399;
        font-size: 12px;
      }

      .qrcode-placeholder {
        width: 80px;
        height: 80px;
        border: 2px dashed #c0c4cc;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #909399;
        font-size: 12px;
      }
    }
  }

  .footer-actions {
    margin-top: 24px;
    text-align: center;
  }
}
</style>
