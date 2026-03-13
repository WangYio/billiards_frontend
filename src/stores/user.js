// src/stores/user.js（完整可运行版）
import { defineStore } from 'pinia'

// 定义并导出 user store（名称必须唯一，这里叫 "user"）
export const useUserStore = defineStore('user', {
  // 状态：存储用户信息，初始值为空对象
  state: () => ({
    userInfo: {
      id: '',       // 用户 ID
      username: '', // 用户名
      nickname: ''  // 昵称
    }
  }),

  // 方法：修改状态（Pinia 推荐用 actions 改状态）
  actions: {
    // 登录成功后，更新用户信息到 Pinia
    setUserInfo(userData) {
      this.userInfo = userData // 把接口返回的用户信息存进来
    },

    // 退出登录，清空用户信息
    clearUserInfo() {
      this.userInfo = { id: '', username: '', nickname: '' }
    }
  },

  // 可选：持久化（刷新页面后用户信息不丢失，需装插件）
  persist: {
    enabled: true, // 开启持久化
    storage: localStorage // 存在 localStorage 里
  }
})