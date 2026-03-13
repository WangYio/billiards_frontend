import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import Home from '@/views/Home.vue'
import MatchScoreView from '@/views/match/MatchScoreView.vue'
import MatchList from '@/views/match/MatchList.vue'
import MatchDetail from '@/views/match/MatchScoreDetail.vue'
// 路由守卫：未登录无法访问主页
const requireAuth = (to, from, next) => {
  const token = localStorage.getItem('token')
  if (token) {
    next()
  } else {
    next('/login')
  }
}

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/home',
    name: 'Home',
    component: Home,
    beforeEnter: requireAuth  // 需要登录
  },
  // 新增比赛路由
  {
    path: '/match/score',
    name: 'MatchScore',
    component: MatchScoreView
  },
   {
    path: '/match/score/:matchId', // 动态路由，matchId 是参数
    name: 'MatchDetail',
    component: MatchDetail,
    meta: { title: '比赛详情', requireAuth: true }
  },
  {
    path: '/match/list',
    name: 'MatchList',
    component: MatchList,
    meta: { title: '我的比赛' }
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router