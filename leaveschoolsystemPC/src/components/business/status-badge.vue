<template>
  <el-tag :type="tagType" :size="size" :effect="effect">
    {{ displayText }}
  </el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface StatusMap {
  [key: string | number]: {
    text: string
    type: '' | 'success' | 'warning' | 'danger' | 'info'
  }
}

interface Props {
  status: string | number
  statusMap: StatusMap
  size?: 'large' | 'default' | 'small'
  effect?: 'light' | 'dark' | 'plain'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'default',
  effect: 'light'
})

const tagType = computed(() => {
  return props.statusMap[props.status]?.type || 'info'
})

const displayText = computed(() => {
  return props.statusMap[props.status]?.text || '未知状态'
})
</script>
