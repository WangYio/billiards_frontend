<template>
  <div class="register-container">
    <div class="register-card" :class="{ 'mobile': isMobile }">
      <div class="register-header">
        <div class="logo">
          <span class="icon">🎱</span>
          <h1>台球比赛记分系统</h1>
        </div>
        <p class="subtitle">用户注册</p>
      </div>

      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="register-form"
        :class="{ 'mobile-form': isMobile }"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="英文+数字，2-8位"
            prefix-icon="User"
            size="large"
          />
        </el-form-item>
        <el-form-item prop="nickname">
          <el-input
            v-model="registerForm.nickname"
            placeholder="中文/英文/数字，2-8位"
            prefix-icon="Edit"
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="英文+数字，6-12位"
            prefix-icon="Lock"
            show-password
            size="large"
            @keyup.enter="handleRegister"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="register-btn"
            :loading="loading"
            @click="handleRegister"
          >
            注册
          </el-button>
          <el-button
            size="large"
            class="login-btn"
            @click="goToLogin"
          >
            返回登录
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
import { userRegister } from '@/api/user'

const router = useRouter()

// 响应式判断
const isMobile = computed(() => {
  return window.innerWidth < 768
})

// 表单数据
const registerForm = reactive({
  username: '',
  nickname: '',
  password: ''
})

// 表单验证规则
const registerRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9]{2,8}$/, message: '用户名只能包含英文和数字，长度2-8位', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9]{2,8}$/, message: '昵称只能包含中文、英文和数字，长度2-8位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9]{6,12}$/, message: '密码只能包含英文和数字，长度6-12位', trigger: 'blur' }
  ]
})

const registerFormRef = ref(null)
const loading = ref(false)

// 注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await userRegister(registerForm)
        ElMessage.success('注册成功，请登录')
        router.push('/login')
      } catch (error) {
        const errMsg = error.response?.data?.username || error.response?.data?.error || '注册失败'
        ElMessage.error(`注册失败：${errMsg}`)
        console.error('注册失败：', error)
      } finally {
        loading.value = false
      }
    }
  })
}

// 跳转到登录页
const goToLogin = () => {
  router.push('/login')
}

onMounted(() => {
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    // 触发响应式更新
  })
})
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.register-card {
  width: 420px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  padding: 40px;
  transition: all 0.3s ease;
}

/* 移动端适配 */
.register-card.mobile {
  width: 100%;
  max-width: 360px;
  padding: 24px;
}

.register-header {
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

.register-form {
  width: 100%;
}

.register-form.mobile-form {
  padding: 0;
}

.register-btn {
  width: 100%;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #409eff 0%, #3a8ee6 100%);
  border: none;
  border-radius: 8px;
  font-weight: 500;
}

.login-btn {
  width: 100%;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  color: #606266;
  background: #fff;
}

.login-btn:hover {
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