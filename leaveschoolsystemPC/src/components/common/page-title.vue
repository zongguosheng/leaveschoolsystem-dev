<template>
  <div class="page-header">
    <div class="page-header-left">
      <h3 class="page-header-title">{{ title }}</h3>
      <p v-if="description" class="page-header-desc">{{ description }}</p>
    </div>
    <div class="page-header-right">
      <span v-if="showBack" class="back-link" @click="handleBack">← 返回列表</span>
      <slot name="extra" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

interface Props {
  title: string
  description?: string
  showBack?: boolean
}

withDefaults(defineProps<Props>(), {
  showBack: false
})

const router = useRouter()

const handleBack = () => {
  router.back()
}
</script>

<style scoped>
.page-header {
  background: var(--bg-card);
  padding: var(--spacing-md) var(--spacing-lg);
  border-radius: var(--radius-medium);
  margin-bottom: var(--spacing-md);
  box-shadow: var(--shadow-hover);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.page-header-title {
  font-size: var(--font-size-lg);
  color: var(--color-text-primary);
  font-weight: 600;
  margin: 0;
}

.page-header-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-tertiary);
  margin: 0;
  margin-left: var(--spacing-md);
}

.page-header-right {
  display: flex;
  align-items: center;
  gap: var(--button-gap);
}

.back-link {
  color: var(--color-primary);
  cursor: pointer;
  font-size: var(--font-size-sm);
}

.back-link:hover {
  color: var(--color-primary-dark);
}
</style>
