<template>
  <van-tabbar :model-value="currentIndex" @change="onChange">
    <van-tabbar-item icon="home-o">首页</van-tabbar-item>
    <van-tabbar-item icon="manager-o">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
const props = defineProps<{
  current: 'home' | 'mine'
}>()

const urlMap: Record<number, string> = {
  0: '/pages/teacher/home/index',
  1: '/pages/teacher/mine/index'
}

const currentIndex = props.current === 'home' ? 0 : 1

const onChange = (index: number) => {
  uni.reLaunch({ url: urlMap[index] })
}
</script>
