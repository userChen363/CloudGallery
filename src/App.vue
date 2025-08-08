<template>
  <div id="app">
    <BasicLayout></BasicLayout>
  </div>
</template>


<script setup lang="ts">
import BasicLayout from './layouts/BasicLayout.vue';
// import { healthUsingGet } from './api/mainController';


// 已经改为从全局权限管理器中获取
// import { useUserLoingStore } from './stores/useUserLoginStore'
// const userLoginUserStore = useUserLoingStore();
// userLoginUserStore.fetchLoginuser();

// healthUsingGet().then((res) => {
//   console.log(res);

// })


</script>



<style scoped></style>
