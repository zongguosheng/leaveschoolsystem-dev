<template>
  <div class="page-title">
    <div class="left">
      <el-icon v-if="showBack" class="back-icon" @click="handleBack">
        <ArrowLeft />
      </el-icon>
      <div class="title-content">
        <h2>{{ title }}</h2>
        <p v-if="description" class="description">{{ description }}</p>
      </div>
    </div>
    <div v-if="$slots.extra" class="extra">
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

<style scoped lang="scss">
.page-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  .left {
    display: flex;
    align-items: center;
    gap: 12px;

    .back-icon {
      font-size: 20px;
      cursor: pointer;
      color: #606266;

      &:hover {
        color: #409EFF;
      }
    }

    .title-content {
      h2 {
        font-size: 20px;
        font-weight: 500;
        color: #303133;
        margin: 0;
      }

      .description {
        font-size: 13px;
        color: #909399;
        margin-top: 4px;
        margin-bottom: 0;
      }
    }
  }

  .extra {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}
</style>
