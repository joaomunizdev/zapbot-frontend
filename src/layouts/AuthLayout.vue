<template>
  <div class="background-auth">
    <el-container class="container-main">
      <router-view />
    </el-container>
  </div>
</template>

<style lang="scss">
.background-auth {
  background-color: #ccc;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  .container-main {
    width: 1000px !important;
  }
}
</style>
