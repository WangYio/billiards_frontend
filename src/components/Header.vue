<template>
  <el-header style="text-align: right; font-size: 12px">
    <el-dropdown>
      <i class="el-icon-setting" style="margin-right: 15px"></i>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click="openProfileDialog">个人中心</el-dropdown-item>
          <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <span>{{ nickname }}</span>
  </el-header>

  <!-- 个人中心弹窗 -->
  <el-dialog v-model="profileDialogVisible" title="个人中心" width="400px">
    <el-form :model="profileForm" label-width="80px">
      <el-form-item label="用户ID">
        <el-input v-model="profileForm.id" disabled></el-input>
      </el-form-item>
      <el-form-item label="用户名">
        <el-input v-model="profileForm.username" disabled></el-input>
      </el-form-item>
      <el-form-item label="昵称">
        <el-input v-model="profileForm.nickname"></el-input>
      </el-form-item>
      <el-form-item label="总对局数">
        <el-input v-model="profileForm.total_matches" disabled></el-input>
      </el-form-item>
      <el-form-item label="胜率">
        <el-input v-model="profileForm.win_rate" disabled></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="profileDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveProfile">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { getProfile, updateProfile } from '@/api/user'

const router = useRouter()
// 响应式数据
const nickname = ref('')
const profileDialogVisible = ref(false)
const profileForm = ref({
  id: '',
  username: '',
  nickname: '',
  total_matches: 0,
  win_rate: ''
})

// 加载个人信息
const loadProfile = async () => {
  try {
    const res = await getProfile()
    nickname.value = res.nickname
    profileForm.value = res
  } catch (error) {
    console.error('加载个人信息失败：', error)
  }
}

// 打开个人中心弹窗
const openProfileDialog = () => {
  profileDialogVisible.value = true
  loadProfile()
}

// 保存个人信息（昵称）
const saveProfile = async () => {
  try {
    await updateProfile({ nickname: profileForm.value.nickname })
    ElMessage.success('昵称修改成功')
    profileDialogVisible.value = false
    loadProfile()  // 重新加载
  } catch (error) {
    console.error('修改昵称失败：', error)
  }
}

// 退出登录
const logout = () => {
  ElMessageBox.confirm(
    '确定要退出登录吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    localStorage.removeItem('token')
    router.push('/login')
    ElMessage.success('退出登录成功')
  })
}

// 初始化加载
onMounted(() => {
  loadProfile()
})
</script>

<style scoped>
.el-header {
  background-color: #fff;
  color: #333;
  line-height: 60px;
  border-bottom: 1px solid #e6e6e6;
}
</style>