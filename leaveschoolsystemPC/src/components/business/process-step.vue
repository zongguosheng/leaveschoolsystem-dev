<template>
  <div class="process-step" :class="{ active: isActive, completed: isCompleted }">
    <div class="process-step__icon">
      <el-icon v-if="isCompleted"><Check /></el-icon>
      <span v-else>{{ stepNumber }}</span>
    </div>
    <div class="process-step__content">
      <div class="process-step__title">{{ title }}</div>
      <div v-if="description" class="process-step__desc">{{ description }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  stepNumber: number
  title: string
  description?: string
  isActive?: boolean
  isCompleted?: boolean
}

withDefaults(defineProps<Props>(), {
  isActive: false,
  isCompleted: false
})
</script>

<style scoped>
.process-step {
  display: flex;
  align-items: flex-start;
  padding: var(--spacing-md);
  border-radius: var(--radius-medium);
  background: var(--bg-page);
  margin-bottom: var(--spacing-sm);
}

.process-step.active {
  background: rgba(59, 130, 246, 0.08);
  border: 1px solid var(--color-primary-lighter);
}

.process-step.completed {
  background: rgba(16, 185, 129, 0.08);
}

.process-step__icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  color: #fff;
  margin-right: var(--spacing-sm);
  flex-shrink: 0;
}

.process-step.active .process-step__icon {
  background: var(--color-primary);
}

.process-step.completed .process-step__icon {
  background: var(--color-success);
}

.process-step__icon :deep(.el-icon) {
  font-size: var(--font-size-base);
}

.process-step__content {
  flex: 1;
}

.process-step__title {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-primary);
}

.process-step__desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: var(--spacing-xs);
}
</style>
