import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import router from '@/router'

// 创建axios实例
const service = axios.create({
  baseURL: '/api',  // 代理到后端API
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

// 请求拦截器：添加JWT token
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器：处理错误
service.interceptors.response.use(
  (response) => {
    const res = response.data
    return res
  },
  (error) => {
    // 处理401未授权（token过期/未登录）
    if (error.response && error.response.status === 401) {
        // 判断是否是登录接口（/api/user/login/）
      const isLoginRequest = error.config.url.includes('/user/login/')
      if (isLoginRequest) {
        // 登录接口的401：直接抛出错误，让登录页自己提示“用户名或密码错误”
        return Promise.reject(error)
    }
        else{
            localStorage.removeItem('token')
            ElMessageBox.confirm(
        '登录状态已失效，请重新登录',
        '提示',
        {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        router.push('/login')
      })

        }
    }

    
    // 提示错误信息
    ElMessage.error(error.response?.data?.error || error.message || '请求失败')
    return Promise.reject(error)
  }
)

export default service