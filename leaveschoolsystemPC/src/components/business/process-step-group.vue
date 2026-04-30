<template>
  <div class="process-step-group">
    <div
      v-for="(group, index) in groups"
      :key="group.id"
      class="process-step-group__item"
      :class="{ active: index === current, completed: index < current }"
    >
      <div class="process-step-group__icon">
        <el-icon v-if="index < current"><Check /></el-icon>
        <span v-else>{{ index + 1 }}</span>
      </div>
      <div class="process-step-group__content">
        <div class="process-step-group__title">{{ group.name }}</div>
        <div v-if="group.description" class="process-step-group__desc">{{ group.description }}</div>
        <div v-if="group.modules" class="process-step-group__modules">
          <el-tag
            v-for="mod in group.modules"
            :key="mod.code"
            :type="mod.status === 'completed' ? 'success' : mod.status === 'processing' ? 'warning' : 'info'"
            size="small"
          >
            {{ mod.name }}
          </el-tag>
        </div>
      </div>
      <div v-if="index < groups.length - 1" class="process-step-group__line" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Check } from '@element-plus/icons-vue'

type ModuleStatus = 'pending' | 'processing' | 'completed'

interface Module {
  code: string
  name: string
  icon?: string
  status: ModuleStatus
  isRequired: boolean
}

interface Group {
  id: number
  name: string
  description?: string
  modules?: Module[]
}

interface Props {
  current: number
  groups: Group[]
}

defineProps<Props>()
</script>

<style scoped>
.process-step-group {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.process-step-group__item {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
  position: relative;
  padding-bottom: var(--spacing-md);
}

.process-step-group__item.active .process-step-group__icon {
  background: var(--color-primary);
  color: #fff;
}

.process-step-group__item.completed .process-step-group__icon {
  background: var(--color-success);
  color: #fff;
}

.process-step-group__icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--border-color);
  color: var(--color-text-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  font-weight: 600;
  flex-shrink: 0;
}

.process-step-group__content {
  flex: 1;
}

.process-step-group__title {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-xs);
}

.process-step-group__desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-bottom: var(--spacing-sm);
}

.process-step-group__modules {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.process-step-group__line {
  position: absolute;
  left: 15px;
  top: 32px;
  width: 2px;
  height: calc(100% - 16px);
  background: var(--border-color);
}

.process-step-group__item.completed .process-step-group__line {
  background: var(--color-success);
}
</style>
