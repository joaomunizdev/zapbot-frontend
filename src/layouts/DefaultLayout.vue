<template>
  <div class="d-flex">
    <AppSidebar />
    <AppHeader />
  </div>
  <div class="main-app">
    <router-view />
  </div>
</template>
<script lang="ts" setup>
import AppHeader from '@/components/AppHeader.vue'
import AppSidebar from '@/components/AppSidebar.vue'
</script>
<style lang="scss">
.main-app {
  position: absolute;
  top: 8.5vh;
  left: 210px;
  min-width: calc(100vw - 210px);
  min-height: 91.5vh;
  background-color: #edf3f8;
}
</style>
