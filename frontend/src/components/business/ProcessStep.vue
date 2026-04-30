<template>
  <div class="process-step">
    <el-steps :active="current" finish-status="success" :direction="direction">
      <el-step
        v-for="(group, index) in groups"
        :key="group.id || index"
        :title="group.name"
        :description="group.description"
      />
    </el-steps>

    <div v-if="showCurrentModules && currentModules.length" class="current-modules">
      <h4>当前环节</h4>
      <div class="module-list">
        <div
          v-for="module in currentModules"
          :key="module.code"
          class="module-item"
          :class="[module.status]"
          @click="handleModuleClick(module)"
        >
          <el-icon :size="24">
            <component :is="module.icon || 'Document'" />
          </el-icon>
          <span class="name">{{ module.name }}</span>
          <el-tag v-if="module.isRequired === false" size="small" type="info">可选</el-tag>
          <el-icon v-if="module.status === 'completed'" class="check-icon" color="#67C23A">
            <CircleCheck />
          </el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface ProcessModule {
  code: string
  name: string
  icon?: string
  status: 'pending' | 'processing' | 'completed'
  isRequired?: boolean
}

interface ProcessGroup {
  id?: number
  name: string
  description?: string
  modules?: ProcessModule[]
  status?: 'locked' | 'processing' | 'completed'
}

interface Props {
  current: number
  groups: ProcessGroup[]
  direction?: 'horizontal' | 'vertical'
  showCurrentModules?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  direction: 'horizontal',
  showCurrentModules: true
})

const emit = defineEmits<{
  (e: 'module-click', module: ProcessModule): void
}>()

const currentModules = computed(() => {
  if (props.current < 0 || props.current >= props.groups.length) return []
  return props.groups[props.current]?.modules || []
})

const handleModuleClick = (module: ProcessModule) => {
  if (module.status !== 'completed') {
    emit('module-click', module)
  }
}
</script>

<style scoped lang="scss">
.process-step {
  .current-modules {
    margin-top: 24px;
    padding: 16px;
    background: #f5f7fa;
    border-radius: 8px;

    h4 {
      margin: 0 0 12px;
      font-size: 16px;
      color: #303133;
    }

    .module-list {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }

    .module-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 16px 20px;
      background: #fff;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
      min-width: 160px;

      &:hover {
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      }

      &.pending {
        border: 1px solid #dcdfe6;
      }

      &.processing {
        border: 2px solid #409eff;
      }

      &.completed {
        border: 1px solid #67c23a;
        background: #f0f9eb;
        cursor: default;
      }

      .name {
        font-size: 14px;
        font-weight: 500;
      }

      .check-icon {
        margin-left: auto;
      }
    }
  }
}
</style>
