import service from './index'

// 注册
export const userRegister = (data) => {
  return service.post('/user/register/', data)
}

// 登录
export const userLogin = (data) => {
  return service.post('/user/login/', data)
}

// 获取个人信息
export const getProfile = () => {
  return service.get('/user/profile/')
}

// 修改个人信息（昵称）
export const updateProfile = (data) => {
  return service.put('/user/profile/', data)
}

// 获取好友列表
export const getFriendList = () => {
  return service.get('/user/friends/')
}

// 发送好友邀请
export const sendInvitation = (inviteeId) => {
  return service.post('/user/invitation/send/', { invitee_id: inviteeId })
}

// 获取邀请列表（按状态）
export const getInvitationList = (status = 'pending') => {
  return service.get(`/user/invitation/list/?status=${status}`)
}

// 处理邀请（同意/拒绝）
export const handleInvitation = (inviteId, action) => {
  return service.put(`/user/invitation/handle/${inviteId}/?action=${action}`)
}

// 查询用户（按ID/名称）
export const searchUser = (type, keyword) => {
  return service.get(`/user/search/?type=${type}&keyword=${keyword}`)
}