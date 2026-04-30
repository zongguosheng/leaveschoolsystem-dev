<template>
  <el-dialog
    v-model="visible"
    title="流程预览"
    width="900px"
  >
    <div v-if="flowData" class="process-preview-dialog">
      <!-- 流程信息 -->
      <div class="preview-header">
        <div class="flow-title">
          <h3>{{ flowData.name }}</h3>
          <el-tag :type="flowData.studentType === 'undergraduate' ? 'primary' : 'success'">
            {{ flowData.studentType === 'undergraduate' ? '本科生' : '研究生' }}
          </el-tag>
          <el-tag v-if="flowData.isDefault" type="success" effect="dark">默认</el-tag>
        </div>
        <p v-if="flowData.description" class="flow-description">{{ flowData.description }}</p>
      </div>

      <!-- 流程图 -->
      <div class="preview-flow">
        <div
          v-for="(group, gIndex) in flowData.groups"
          :key="group.id"
          class="preview-group"
        >
          <div class="group-header">
            <div class="group-badge">{{ gIndex + 1 }}</div>
            <div class="group-info">
              <span class="group-name">{{ group.name }}</span>
              <span v-if="group.description" class="group-desc">{{ group.description }}</span>
            </div>
            <el-tag v-if="gIndex === 0" type="success" size="small">开始</el-tag>
            <el-tag v-if="gIndex === flowData.groups.length - 1" type="danger" size="small">结束</el-tag>
          </div>

          <div class="group-nodes">
            <div
              v-for="(node, nIndex) in group.nodes"
              :key="node.id"
              class="preview-node"
              :class="{ required: node.isRequired }"
            >
              <div class="node-icon" :style="{ backgroundColor: node.color || '#409EFF' }">
                <el-icon color="#fff"><component :is="node.icon || 'Document'" /></el-icon>
              </div>
              <div class="node-content">
                <div class="node-name">{{ node.name }}</div>
                <div class="node-meta">
                  <el-tag :type="node.isRequired ? 'danger' : 'info'" size="small">
                    {{ node.isRequired ? '必填' : '选填' }}
                  </el-tag>
                  <span v-if="node.timeLimit" class="time-limit">限时 {{ node.timeLimit }} 天</span>
                </div>
              </div>
              <div class="node-index">{{ nIndex + 1 }}</div>
            </div>
          </div>

          <!-- 分组间的连接箭头 -->
          <div v-if="gIndex < flowData.groups.length - 1" class="group-connector">
            <el-icon><ArrowDown /></el-icon>
            <span class="connector-text">完成当前分组后解锁</span>
          </div>
        </div>
      </div>

      <!-- 流程说明 -->
      <el-divider />
      <div class="preview-footer">
        <h4>流程说明</h4>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="学生类型">
            {{ flowData.studentType === 'undergraduate' ? '本科生' : '研究生' }}
          </el-descriptions-item>
          <el-descriptions-item label="节点总数">
            {{ totalNodes }} 个
          </el-descriptions-item>
          <el-descriptions-item label="分组数">
            {{ flowData.groups?.length || 0 }} 个
          </el-descriptions-item>
          <el-descriptions-item label="必填节点">
            {{ requiredNodes }} 个
          </el-descriptions-item>
          <el-descriptions-item label="执行模式">
            {{ flowData.settings?.executionMode === 'serial' ? '串行' : '并行' }}
          </el-descriptions-item>
          <el-descriptions-item label="解锁方式">
            {{ flowData.settings?.unlockMode === 'auto' ? '自动' : '手动' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <div v-else class="empty-preview">
      <el-empty description="暂无流程数据" />
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" @click="handleStudentPreview">学生端视角预览</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue: boolean
  data?: any
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const flowData = computed(() => props.data)

const totalNodes = computed(() => {
  if (!flowData.value?.groups) return 0
  return flowData.value.groups.reduce((sum: number, group: any) => sum + (group.nodes?.length || 0), 0)
})

const requiredNodes = computed(() => {
  if (!flowData.value?.groups) return 0
  return flowData.value.groups.reduce((sum: number, group: any) => {
    return sum + (group.nodes?.filter((n: any) => n.isRequired).length || 0)
  }, 0)
})

const handleStudentPreview = () => {
  // 可以打开一个模拟学生端的预览
  window.open('/student/process', '_blank')
}
</script>

<style scoped lang="scss">
.process-preview-dialog {
  .preview-header {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #ebeef5;

    .flow-title {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;

      h3 {
        margin: 0;
        font-size: 20px;
      }
    }

    .flow-description {
      color: #606266;
      margin: 0;
    }
  }

  .preview-flow {
    .preview-group {
      margin-bottom: 16px;

      .group-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;

        .group-badge {
          width: 32px;
          height: 32px;
          background: #409EFF;
          color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .group-info {
          flex: 1;

          .group-name {
            font-size: 16px;
            font-weight: 500;
            margin-right: 8px;
          }

          .group-desc {
            color: #909399;
            font-size: 13px;
          }
        }
      }

      .group-nodes {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
        padding-left: 44px;

        .preview-node {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: #f5f7fa;
          border-radius: 8px;
          border: 2px solid transparent;

          &.required {
            border-color: #f56c6c;
            background: #fdf5f5;
          }

          .node-icon {
            width: 44px;
            height: 44px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .node-content {
            flex: 1;

            .node-name {
              font-weight: 500;
              font-size: 15px;
              margin-bottom: 6px;
            }

            .node-meta {
              display: flex;
              align-items: center;
              gap: 8px;

              .time-limit {
                font-size: 12px;
                color: #909399;
              }
            }
          }

          .node-index {
            width: 24px;
            height: 24px;
            background: #fff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            color: #606266;
          }
        }
      }

      .group-connector {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 12px 0;
        color: #909399;

        .el-icon {
          font-size: 20px;
        }

        .connector-text {
          font-size: 12px;
          margin-top: 4px;
        }
      }
    }
  }

  .preview-footer {
    h4 {
      margin: 0 0 16px;
      font-size: 16px;
    }
  }
}

.empty-preview {
  padding: 40px 0;
}
</style>
