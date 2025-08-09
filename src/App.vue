<script setup lang="ts"></script>
<template>
  <main>
    <router-view />
  </main>
</template>

<style lang="scss">
@use './styles/defaultStyle.scss';
main {
  min-width: 100vw;
  min-height: 100vh;
}
</style>
