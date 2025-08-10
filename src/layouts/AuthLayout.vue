<template>
  <div class="background-auth">
    <div class="container-main">
      <router-view />
    </div>
  </div>
</template>

<style lang="scss">
.background-auth {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  background-image: url(../assets/bgzapflux.png);
  background-size: cover;
  .container-main {
    width: 80vw;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}
</style>
