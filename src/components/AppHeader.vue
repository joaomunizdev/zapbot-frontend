<template>
  <header>
    <el-row class="w-100"
      ><el-col :span="12" class="ps-2 pt-3"> <h2 class="name-page">Name Page</h2> </el-col
      ><el-col :span="6" class="pt-4 text-end pe-2">
        <span class="type-plan">Plano Básico</span>
      </el-col>
      <el-col :span="3" class="pt-4 text-end">
        <span class="fs-085">Nome Usuário</span>
      </el-col>
      <el-col :span="3" class="pt-2 ps-2">
        <el-avatar
          shape="square"
          :size="34"
          src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png"
        />
        <el-dropdown class="ms-3">
          <el-button :icon="ArrowDownBold" class="dropdown-user"> </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="router.push('login')">Sair</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-col>
    </el-row>
  </header>
</template>
<script lang="ts" setup>
import { ArrowDownBold } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
const router = useRouter()
</script>
<style lang="scss">
header {
  height: 8.5vh;
  width: calc(100vw - 210px);
  .name-page {
    font-size: 1.2rem;
    font-weight: 500;
    color: var(--text-color);
  }
  .type-plan {
    background-color: var(--el-color-primary);
    padding: 0.3rem 0.5rem;
    color: #ffffff;
    border-radius: 6px;
    font-size: 0.85rem;
  }
  .dropdown-user {
    padding: 0.3rem 0.6rem;
    border: 1px solid var(--el-color-primary);
    margin-top: 0.1rem;
    .el-icon {
      font-size: 1.2rem;
      color: var(--el-color-primary);
    }
  }
}
</style>
