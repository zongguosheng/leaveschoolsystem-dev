<template>
  <div
    class="module-card"
    :class="[status, { clickable: clickable }]"
    @click="handleClick"
  >
    <div class="icon" :style="{ backgroundColor: iconBgColor }">
      <el-icon :size="32" color="#fff">
        <component :is="icon" />
      </el-icon>
    </div>
    <div class="content">
      <div class="title">{{ title }}</div>
      <div v-if="description" class="description">{{ description }}</div>
      <div v-if="extra" class="extra">{{ extra }}</div>
    </div>
    <div class="status">
      <el-tag :type="statusType" size="small">
        {{ statusText }}
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title: string
  icon: string
  description?: string
  extra?: string
  status: 'pending' | 'processing' | 'completed' | 'locked'
  clickable?: boolean
  iconBgColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  clickable: true,
  iconBgColor: '#409EFF'
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const statusMap = {
  pending: { text: '未开始', type: 'info' as const },
  processing: { text: '进行中', type: 'warning' as const },
  completed: { text: '已完成', type: 'success' as const },
  locked: { text: '未解锁', type: 'info' as const }
}

const statusText = computed(() => statusMap[props.status].text)
const statusType = computed(() => statusMap[props.status].type)

const handleClick = () => {
  if (props.clickable && props.status !== 'locked') {
    emit('click')
  }
}
</script>

<style scoped lang="scss">
.module-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s;

  &.clickable:not(.locked) {
    cursor: pointer;

    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }
  }

  &.locked {
    opacity: 0.6;
  }

  &.completed {
    background: #f0f9eb;
    border-color: #67c23a;
  }

  .icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .content {
    flex: 1;

    .title {
      font-size: 16px;
      font-weight: 500;
      color: #303133;
    }

    .description {
      font-size: 13px;
      color: #606266;
      margin-top: 4px;
    }

    .extra {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }
  }

  .status {
    flex-shrink: 0;
  }
}
</style>
