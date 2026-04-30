<template>
  <el-dialog
    v-model="visible"
    title="流程预览"
    width="800px"
    destroy-on-close
  >
    <div v-if="processData" class="process-preview">
      <div class="process-header">
        <h3>{{ processData.name }}</h3>
        <p>{{ processData.description }}</p>
      </div>

      <div class="process-flow">
        <div
          v-for="(node, index) in processData.nodes"
          :key="node.id"
          class="flow-node"
        >
          <div class="node-box" :class="{ required: node.required }">
            <div class="node-icon">
              <el-icon><component :is="node.icon" /></el-icon>
            </div>
            <div class="node-info">
              <div class="node-name">{{ node.name }}</div>
              <div class="node-desc">{{ node.description }}</div>
            </div>
            <div v-if="node.required" class="node-badge">必选</div>
          </div>
          <div v-if="index < processData.nodes.length - 1" class="flow-arrow">
            <el-icon><ArrowDown /></el-icon>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface ProcessNode {
  id: number
  name: string
  description?: string
  icon?: string
  required?: boolean
}

interface ProcessData {
  name?: string
  description?: string
  nodes?: ProcessNode[]
}

interface Props {
  visible: boolean
  processData?: ProcessData
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  processData: () => ({})
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const visible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})
</script>

<style scoped>
.process-preview .process-header {
  text-align: center;
  margin-bottom: 30px;
}

.process-preview .process-header h3 {
  margin: 0 0 var(--spacing-sm);
  font-size: var(--font-size-lg);
}

.process-preview .process-header p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.process-preview .process-flow {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.process-preview .process-flow .flow-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.process-preview .process-flow .flow-node .node-box {
  display: flex;
  align-items: center;
  width: 80%;
  padding: var(--spacing-md);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-medium);
  background: var(--bg-card);
  position: relative;
}

.process-preview .process-flow .flow-node .node-box.required {
  border-color: var(--color-primary);
  background: rgba(59, 130, 246, 0.05);
}

.process-preview .process-flow .flow-node .node-box .node-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: var(--font-size-xl);
  margin-right: var(--spacing-md);
}

.process-preview .process-flow .flow-node .node-info {
  flex: 1;
}

.process-preview .process-flow .flow-node .node-info .node-name {
  font-size: var(--font-size-sm);
  font-weight: 500;
  margin-bottom: var(--spacing-xs);
}

.process-preview .process-flow .flow-node .node-info .node-desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
}

.process-preview .process-flow .flow-node .node-badge {
  position: absolute;
  top: -8px;
  right: var(--spacing-sm);
  padding: 2px var(--spacing-sm);
  background: var(--color-primary);
  color: #fff;
  font-size: var(--font-size-xs);
  border-radius: 10px;
}

.process-preview .process-flow .flow-arrow {
  height: 40px;
  display: flex;
  align-items: center;
  color: var(--color-text-placeholder);
  font-size: var(--font-size-xl);
}
</style>
