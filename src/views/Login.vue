<template>
  <div class="login-container">
    <div class="login-card" :class="{ 'mobile': isMobile }">
      <div class="login-header">
        <div class="logo">
          <!-- <span class="icon">🎱</span> -->
          <h1>记分系统</h1>
        </div>
        <p class="subtitle">用户登录</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        :class="{ 'mobile-form': isMobile }"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            size="large"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-btn"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
          <el-button
            size="large"
            class="register-btn"
            @click="goToRegister"
          >
            注册账号
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { userLogin } from '@/api/user'
import { useUserStore } from '@/stores/user'
const router = useRouter()

const userStore = useUserStore() 
// 响应式判断
const isMobile = computed(() => {
  return window.innerWidth < 768
})

// 表单数据
const loginForm = reactive({
  username: '',
  password: ''
})

// 表单验证规则
const loginRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 8, message: '用户名长度为2-8位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 12, message: '密码长度为6-12位', trigger: 'blur' }
  ]
})

const loginFormRef = ref(null)
const loading = ref(false)

// 登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await userLogin(loginForm)
        userStore.setUserInfo(res.data) // res.data 包含 id/username 等
        localStorage.setItem('token', res.access)
        ElMessage.success('登录成功')
        router.push('/home')
      } catch (error) {
        ElMessage.error('登录失败：用户名或密码错误')
        // console.error('登录失败：', error)
      } finally {
        loading.value = false
      }
    }
  })
}

// 跳转到注册页
const goToRegister = () => {
  router.push('/register')
}

onMounted(() => {
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    // 触发响应式更新
  })
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.login-card {
  width: 420px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  padding: 40px;
  transition: all 0.3s ease;
}

/* 移动端适配 */
.login-card.mobile {
  width: 100%;
  max-width: 360px;
  padding: 24px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.logo .icon {
  font-size: 32px;
  margin-right: 12px;
}

.logo h1 {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.login-form {
  width: 100%;
}

.login-form.mobile-form {
  padding: 0;
}

.login-btn {
  width: 100%;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #409eff 0%, #3a8ee6 100%);
  border: none;
  border-radius: 8px;
  font-weight: 500;
}

.register-btn {
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  color: #606266;
  background: #fff;
}

.register-btn:hover {
  border-color: #409eff;
  color: #409eff;
}

/* 输入框样式优化 */
:deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #409eff inset;
}

:deep(.el-input.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2) inset;
}
</style>