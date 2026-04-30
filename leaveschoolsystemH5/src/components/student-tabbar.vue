<template>
  <van-tabbar :model-value="currentIndex" @change="onChange">
    <van-tabbar-item icon="home-o">首页</van-tabbar-item>
    <van-tabbar-item icon="todo-list-o">办理</van-tabbar-item>
    <van-tabbar-item icon="shop-o">退寝</van-tabbar-item>
    <van-tabbar-item icon="manager-o">我的</van-tabbar-item>
  </van-tabbar>
</template>

<script setup lang="ts">
const props = defineProps<{
  current: 'home' | 'process' | 'checkout' | 'mine'
}>()

const indexMap: Record<string, number> = {
  home: 0,
  process: 1,
  checkout: 2,
  mine: 3
}

const urlMap: Record<string, string> = {
  home: '/pages/student/home/index',
  process: '/pages/student/process/index',
  checkout: '/pages/student/checkout/index',
  mine: '/pages/student/mine/index'
}

const currentIndex = indexMap[props.current] ?? 0

const onChange = (index: number) => {
  const key = Object.keys(indexMap).find(k => indexMap[k] === index)
  if (key) uni.switchTab({ url: urlMap[key] })
}
</script>
