// 导入项目统一的axios实例（来自api/index.js）
import request from './index.js'

// 创建比赛
export function createMatch(data) {
  return request({
    url: '/match/create/',
    method: 'post',
    data
  })
}

// 记分操作（加分/减分）
export function updateScore(data) {
  return request({
    url: '/match/score/update/',
    method: 'post',
    data
  })
}

// 手动结束比赛
export function endMatch(data) {
  return request({
    url: '/match/end/',
    method: 'post',
    data
  })
}

// 查询比赛日志
export function getMatchLog(matchId) {
  return request({
    url: `/match/log/${matchId}/`,
    method: 'get'
  })
}

// 获取比赛详情（含当前比分）
export const getMatchDetail = (matchId) => {
  return request.get(`/match/detail/${matchId}/`)
}

// 获取我的比赛列表（参赛双方均可查看）
export const getMatchList = () => {
  return request.get('/match/list/')
}