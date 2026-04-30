<template>
  <div
    class="module-card"
    :class="[status, { clickable: clickable }]"
    @click="handleClick"
  >
    <div class="module-card__icon" :style="{ backgroundColor: iconBgColor }">
      <el-icon :size="32" color="#fff">
        <component :is="icon" />
      </el-icon>
    </div>
    <div class="module-card__content">
      <div class="module-card__title">{{ title }}</div>
      <div v-if="description" class="module-card__desc">{{ description }}</div>
      <div v-if="extra" class="module-card__extra">{{ extra }}</div>
    </div>
    <div class="module-card__status">
      <el-tag :type="statusType" size="small">
        {{ statusText }}
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type ModuleStatus = 'pending' | 'processing' | 'completed' | 'locked'

interface Props {
  title: string
  icon: string
  description?: string
  extra?: string
  status: ModuleStatus
  clickable?: boolean
  iconBgColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  clickable: true,
  iconBgColor: '#3B82F6'
})

interface Emits {
  (e: 'click'): void
}

const emit = defineEmits<Emits>()

const statusMap: Record<ModuleStatus, { text: string; type: 'info' | 'warning' | 'success' }> = {
  pending: { text: '未开始', type: 'info' },
  processing: { text: '进行中', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  locked: { text: '未解锁', type: 'info' }
}

const statusText = computed(() => statusMap[props.status].text)
const statusType = computed(() => statusMap[props.status].type)

const handleClick = () => {
  if (props.clickable && props.status !== 'locked') {
    emit('click')
  }
}
</script>

<style scoped>
.module-card {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  border: 1px solid var(--border-color);
  transition: all var(--transition-base);
}

.module-card.clickable:not(.locked) {
  cursor: pointer;
}

.module-card.clickable:not(.locked):hover {
  box-shadow: var(--shadow-raised);
  transform: translateY(-2px);
}

.module-card.locked {
  opacity: 0.6;
}

.module-card.completed {
  background: rgba(16, 185, 129, 0.05);
  border-color: var(--color-success);
}

.module-card__icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-large);
  display: flex;
  align-items: center;
  justify-content: center;
}

.module-card__content {
  flex: 1;
}

.module-card__title {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--color-text-primary);
}

.module-card__desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-top: var(--spacing-xs);
}

.module-card__extra {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: var(--spacing-xs);
}

.module-card__status {
  flex-shrink: 0;
}
</style>
