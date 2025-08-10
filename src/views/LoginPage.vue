<template>
  <div class="box-login radius">
    <el-row>
      <el-col :span="24" class="text-center">
        <h1>LOGO</h1>
      </el-col>
      <el-row class="w-100">
        <el-col :span="24" class="text-center pt-3">
          <span class="welcome">Seja Bem Vindo ao ZapFlux</span>
        </el-col>
        <el-col :span="24" class="px-7 pt-7">
          <el-input v-model="user.name" placeholder="Please input" clearable />
        </el-col>
        <el-col :span="24" class="px-7 pt-4"></el-col>
        <el-col :span="24" class="px-7 pt-1">
          <el-input
            v-model="user.password"
            type="password"
            placeholder="Please input password"
            show-password
          />
        </el-col>
        <el-col :span="24" class="px-7 pt-1 text-end">
          <span class="fs-085 remember-link">Esqueci Senha</span></el-col
        >
        <el-col :span="24" class="px-7 pt-3">
          <el-button type="primary" class="w-100" @click="router.push('/home')">Entrar</el-button>
        </el-col>
      </el-row>
    </el-row>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
interface User {
  name: string
  password: string
}
const user = ref<User>({
  name: '',
  password: '',
})
const router = useRouter()
</script>
<style lang="scss">
.box-login {
  width: 40vw;
  height: 48vh;
  border: 1px solid var(--el-color-primary);
  background-color: #f9fdff;
  .welcome {
    color: var(--el-color-primary);
    font-weight: 500;
    font-size: 0.95rem;
  }
  .el-button {
    span {
      color: var(--white) !important;
    }
  }
}
.remember-link {
  color: var(--el-color-primary);
  text-decoration: underline;
  cursor: pointer;
}
</style>
