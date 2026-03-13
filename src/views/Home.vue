<template>
  <div class="home-container">
    <!-- 头部导航 -->
    <el-header class="home-header">
      <div class="header-left">
        <h2>🎱 台球比赛记分系统</h2>
      </div>
      <div class="header-right">
        <el-dropdown trigger="click">
          <span class="user-info">
            <el-avatar :size="32" :src="userAvatar" />
            <span class="username">{{
              userInfo.nickname || "未登录用户"
            }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleProfile"
                >个人中心</el-dropdown-item
              >
              <el-dropdown-item @click="handleLogout"
                >退出登录</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <!-- 主体内容 -->
    <el-main class="home-main">
      <el-row :gutter="24">
        <!-- 左侧：好友列表 -->
        <el-col :xs="24" :sm="24" :md="12">
          <el-card class="card-friends" shadow="hover">
            <template #header>
              <div class="card-header">
                <span class="card-title">👥 好友列表</span>
                <el-button type="primary" @click="$router.push('/match/list')">
                     比赛记录
                </el-button>
                <el-button
                  type="primary"
                  size="small"
                  @click="handleCreateMatch"
                >
                  <el-icon><Plus /></el-icon> 创建比赛
                </el-button>
              </div>
            </template>
            <el-table
              :data="friendList"
              style="width: 100%"
              empty-text="暂无好友"
            >
              <el-table-column prop="friend.id" label="好友ID" width="80" />
              <el-table-column
                prop="friend.username"
                label="名称"
                width="120"
              />
              <el-table-column
                prop="friend.nickname"
                label="昵称"
                width="120"
              />
              <el-table-column
                prop="total_matches"
                label="对局数"
                width="80"
              />
              <el-table-column prop="win_rate" label="胜率" width="80">
  <template #default="{ row }">
    <el-tag
      :type="getWinRateType(row.win_rate)" 
      size="small"
    >
      <!-- 修复2：格式化数字为百分比，兜底显示0.0% -->
      {{ row.win_rate ? `${row.win_rate.toFixed(1)}%` : "0.0%" }}
    </el-tag>
  </template>
</el-table-column>
              <!-- <el-table-column prop="win_rate" label="胜率" width="80">
                <template #default="{ row }">
                  <el-tag
                    :type="getWinRateType(win_rate)"
                    size="small"
                  >
                    {{ win_rate || "0%" }}
                  </el-tag>
                </template>
              </el-table-column> -->
              <el-table-column label="操作" width="100">
                <template #default="{ row }">
                   
                  <el-button
                    size="small"
                    type="primary"
                    @click="handleCreateMatchWithFriend(row.friend.id)"
                  >
                    对战
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>

        <!-- 右侧：邀请 + 用户查询 -->
        <el-col :xs="24" :sm="24" :md="12">
          <!-- 邀请信息 -->
          <el-card class="card-invite" shadow="hover">
            <template #header>
              <div class="card-header">
                <span class="card-title">📩 好友邀请</span>
              </div>
            </template>
            <el-button-group class="invite-tabs">
              <el-button
                :type="inviteStatus === 'pending' ? 'primary' : 'default'"
                @click="changeInviteStatus('pending')"
              >
                待处理
              </el-button>
              <el-button
                :type="inviteStatus === 'accepted' ? 'primary' : 'default'"
                @click="changeInviteStatus('accepted')"
              >
                已同意
              </el-button>
              <el-button
                :type="inviteStatus === 'rejected' ? 'primary' : 'default'"
                @click="changeInviteStatus('rejected')"
              >
                已拒绝
              </el-button>
              <el-button
                :type="inviteStatus === 'all' ? 'primary' : 'default'"
                @click="changeInviteStatus('all')"
              >
                所有邀请
              </el-button>

              <!-- 新增：“已发送”按钮（红线区域内） -->
              <el-button
                :type="inviteStatus === 'sent' ? 'primary' : 'default'"
                @click="changeInviteStatus('sent')"
              >
                已发送
              </el-button>
            </el-button-group>
            <el-table
              :data="invitationList"
              style="width: 100%"
              empty-text="暂无邀请"
            >
              <el-table-column
                :label="inviteStatus === 'sent' ? '被邀请人ID' : '邀请人ID'"
                width="120"
              >
                <template #default="{ row }">
                  {{
                    inviteStatus === "sent" ? row.invitee?.id : row.inviter?.id
                  }}
                </template>
              </el-table-column>

              <!-- 原“邀请人名称”列 → 动态列 -->
              <el-table-column
                :label="inviteStatus === 'sent' ? '被邀请人名称' : '邀请人名称'"
                width="120"
              >
                <template #default="{ row }">
                  {{
                    inviteStatus === "sent"
                      ? row.invitee?.username
                      : row.inviter?.username
                  }}
                </template>
              </el-table-column>
              <el-table-column prop="create_time" label="邀请时间" width="180">
                <template #default="{ row }">
                  {{ formatTime(row.create_time) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150">
                <!-- 表头结束 -->

                <template #default="{ row }">
                  <template v-if="inviteStatus !== 'sent'">
                    <div class="operate-btn-group">
                      <el-button
                        v-if="row.status === 'pending'"
                        size="small"
                        type="success"
                        @click="handleInvitation(row.id, 'accept')"
                        >同意</el-button
                      >
                      <el-button
                        v-if="row.status === 'pending'"
                        size="small"
                        type="danger"
                        @click="handleInvitation(row.id, 'reject')"
                        >拒绝</el-button
                      >

                      <span v-else class="status-text">{{
                        row.status === "accepted" ? "已同意" : "已拒绝"
                      }}</span>
                    </div>
                  </template>
                  <!-- <span v-else class="status-text">待对方确认</span> -->
                  <template v-else>
                    <el-tag size="small" :type="getStatusTagType(row.status)">
                      {{ getStatusText(row.status) }}
                    </el-tag>
                  </template>
                </template>
              </el-table-column>
            </el-table>
          </el-card>

          <!-- 用户查询（核心修复模块） -->
          <el-card class="card-search" shadow="hover">
            <template #header>
              <div class="card-header">
                <span class="card-title">🔍 用户查询</span>
              </div>
            </template>
            <el-form
              :model="searchForm"
              inline
              @submit.prevent="doSearchUser"
              class="search-form"
            >
              <el-form-item label="查询类型">
                <el-select
                  v-model="searchForm.type"
                  placeholder="请选择"
                  style="width: 120px"
                >
                  <el-option label="按ID" value="id" />
                  <el-option label="按名称" value="name" />
                </el-select>
              </el-form-item>
              <el-form-item label="关键词">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="请输入查询内容"
                  style="width: 200px"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="doSearchUser">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
              </el-form-item>
            </el-form>
            <!-- 修复1：去掉多余的:empty-text绑定，改用原生empty-text；确保data绑定的是searchResult -->
            <el-table
              :data="searchResult"
              style="width: 100%"
              empty-text="暂无匹配用户"
            >
              <!-- 修复2：确认表格字段和接口返回的字段完全匹配（核心！） -->
              <el-table-column prop="id" label="用户ID" width="80" />
              <el-table-column prop="username" label="名称" width="120" />
              <el-table-column prop="nickname" label="昵称" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ row.status || "未知" }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100">
                <template #default="{ row }">
                  <el-button
                    v-if="row.status === '可邀请'"
                    size="small"
                    type="primary"
                    @click="sendInvitation(row.id)"
                  >
                    邀请
                  </el-button>
                  <span v-else class="status-text">{{
                    row.status || "无操作"
                  }}</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </el-main>

    <!-- 底部 -->
    <el-footer class="home-footer">
      <p>系统 © 2026 版权所有</p>
    </el-footer>

    <!-- 个人中心弹窗 -->
    <el-dialog v-model="profileDialogVisible" title="个人中心" width="400px">
      <el-form :model="profileForm" label-width="80px">
        <el-form-item label="用户ID">
          <el-input v-model="profileForm.id" disabled />
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="profileForm.username" disabled />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="profileForm.nickname" />
        </el-form-item>
        <el-form-item label="总对局数">
          <el-input v-model="profileForm.total_matches" disabled />
        </el-form-item>
        <el-form-item label="胜率">
          <el-input v-model="profileForm.win_rate" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="profileDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProfile">保存</el-button>
      </template>
    </el-dialog>
<!-- 创建比赛 -->
    <CreateMatchModal
      ref="createMatchModalRef"
      :opponent-id="selectedOpponentId"
      :opponent-name="selectedOpponentName"
      :current-user="currentUser"
    />
  </div>
</template>

<script setup>
import CreateMatchModal from "@/components/match/CreateMatchModal.vue";
import { ref, onMounted, computed,nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Search } from "@element-plus/icons-vue";
import { useRouter } from "vue-router";
import {
  getFriendList,
  getInvitationList,
  handleInvitation as apiHandleInvitation,
  searchUser as apiSearchUser,
  sendInvitation as apiSendInvitation,
  getProfile,
  updateProfile,
} from "@/api/user";
// 必须确保这个路径能找到文件！

const router = useRouter();

// 用户信息
const userInfo = ref({});
const userAvatar = ref(
  "https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png",
);

// 好友列表
const friendList = ref([]);

// 邀请相关
const inviteStatus = ref("pending");
const invitationList = ref([]);

// 根据邀请状态返回标签类型（用于el-tag的type属性）
const getStatusTagType = (status) => {
  switch (status) {
    case 'pending':
      return 'warning'; // 待确认 → 黄色标签
    case 'accepted':
      return 'success';  // 已同意 → 绿色标签
    case 'rejected':
      return 'danger';   // 已拒绝 → 红色标签
    default:
      return 'info';     // 未知状态 → 灰色标签
  }
};

// 根据邀请状态返回显示文本
const getStatusText = (status) => {
  switch (status) {
    case 'pending':
      return '待对方确认';
    case 'accepted':
      return '已同意';
    case 'rejected':
      return '已拒绝';
    default:
      return '未知状态';
  }
};

// 用户查询（核心修复：初始化searchForm和searchResult）
const searchForm = ref({
  type: "id",
  keyword: "",
});
const searchResult = ref([]);

// 个人中心弹窗
const profileDialogVisible = ref(false);
const profileForm = ref({});

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return "无";
  try {
    const date = new Date(timeStr);
    return date
      .toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
      .replace(/\//g, "-");
  } catch (e) {
    return "时间格式错误";
  }
};



// 根据状态返回标签类型
const getStatusType = (status) => {
  if (status === "已加好友") return "success";
  if (status === "已发送邀请") return "warning";
  return "info";
};

// 加载用户信息
const loadUserInfo = async () => {
  try {
    const res = await getProfile();
    userInfo.value = res || {};
    profileForm.value = res || {};
  } catch (error) {
    console.error("加载用户信息失败：", error);
  }
};

// 加载好友列表
const loadFriendList = async () => {
  try {
    const res = await getFriendList();
    friendList.value = res.results || [];
  } catch (error) {
    ElMessage.error("加载好友列表失败");
    console.error("加载好友列表失败：", error);
  }
};

// 胜率标签样式（高胜率绿色、中等蓝色、低胜率灰色）
const getWinRateType = (rate) => {
  if (!rate) return "info"; // 0% 显示灰色
  if (rate >= 70) return "success"; // ≥70% 绿色
  if (rate >= 30) return "primary"; // 30%-70% 蓝色
  return "warning"; // <30% 黄色
};

// 加载邀请列表
// 加载邀请列表（修复分页结构解析）
// const loadInvitationList = async () => {
//   try {
//     const params = {
//       status: inviteStatus.value === "sent" ? "pending" : inviteStatus.value,
//       type: inviteStatus.value === "sent" ? "sent" : "received",
//     };
//     const res = await getInvitationList(inviteStatus.value);
//     console.log("邀请列表接口返回数据：", res); // 调试用

//     // 核心修复：取 res.results 而不是整个 res！！！
//     invitationList.value = res.results || [];
//   } catch (error) {
//     ElMessage.error("加载邀请列表失败");
//     console.error("加载邀请列表失败：", error);
//   }
// };

const loadInvitationList = async () => {
  try {
    let requestParams = inviteStatus.value; // 保留原有默认传参
    // 改动1：已发送状态下，手动拼接接口需要的参数字符串
    if (inviteStatus.value === "sent") {
      requestParams = "all&type=sent"; // 匹配接口?status=all&type=sent
    }
    // 改动2：传拼接后的字符串，而非对象
    const res = await getInvitationList(requestParams);
    console.log("邀请列表接口返回数据：", res);

    invitationList.value = res.results || [];
  } catch (error) {
    ElMessage.error("加载邀请列表失败");
    console.error("加载邀请列表失败：", error);
  }
};

// 切换邀请状态
const changeInviteStatus = (status) => {
  inviteStatus.value = status;
  loadInvitationList();
};

// 处理邀请
const handleInvitation = async (inviteId, action) => {
  try {
    await apiHandleInvitation(inviteId, action);
    ElMessage.success(`邀请已${action === "accept" ? "同意" : "拒绝"}`);
    loadInvitationList();
    loadFriendList();
  } catch (error) {
    ElMessage.error("处理邀请失败");
    console.error("处理邀请失败：", error);
  }
};

// 用户查询（核心修复3：确保数据正确赋值，增加日志调试）
const doSearchUser = async () => {
  // 清空之前的结果
  searchResult.value = [];

  // 空值校验
  if (!searchForm.value.keyword.trim()) {
    ElMessage.warning("请输入查询关键词");
    return;
  }

  try {
    // 调用查询接口
    const res = await apiSearchUser(
      searchForm.value.type,
      searchForm.value.keyword.trim(),
    );
    console.log("查询接口返回数据：", res); // 调试用

    // 核心修复：取 res.results 而不是整个 res！！！
    searchResult.value = res.results || [];

    // 无数据提示
    if (searchResult.value.length === 0) {
      ElMessage.info("未查询到匹配的用户");
    }
  } catch (error) {
    ElMessage.error("查询用户失败：" + (error.message || "网络错误"));
    console.error("查询用户失败：", error);
  }
};
// 发送邀请
// 发送邀请
const sendInvitation = async (userId) => {
  try {
    // 接收接口响应（无论返回完整响应还是仅data，都兼容）
    const response = await apiSendInvitation(userId);
    // 兼容“完整响应”和“仅返回data”两种封装方式
    const resData = response.data || response;
    // 动态读取提示，语法无错
    ElMessage.success(resData?.message || resData?.msg || "邀请发送成功");
    doSearchUser(); // 保留原有刷新逻辑
  } catch (error) {
    // 错误提示兼容，语法无错
    const errData = error.response?.data || {};
    ElMessage.error(errData?.msg || errData?.message || '发送邀请失败，请稍后重试');
  }
};

// 新增：比赛相关响应式数据
const createMatchModalRef = ref(null); // 模态框ref
const selectedOpponentId = ref(0); // 选中的对手ID
const selectedOpponentName = ref(""); // 选中的对手名称
// 新增：当前登录用户（从userInfo提取，非硬编码）
const currentUser = computed(() => ({
  id: userInfo.value.id || 0,
  username: userInfo.value.username || userInfo.value.nickname || "未知用户",
}));



// 创建比赛
// 1. 顶部“创建比赛”按钮
const handleCreateMatch = async() => {

  if (friendList.value.length === 0) {
    ElMessage.warning("暂无好友，无法创建比赛，请先添加好友");
    return;
  }

  const firstFriend = friendList.value[0].friend;

  selectedOpponentId.value = firstFriend.id;
  selectedOpponentName.value = firstFriend.username || firstFriend.nickname;

  // 核心兜底：如果组件实例不存在，直接提示
  if (!createMatchModalRef || !createMatchModalRef.value) {
    ElMessage.error("创建比赛弹窗组件未加载！请检查组件是否存在/导入是否正确");
    return;
  }

    // 等待Vue更新props
  await nextTick();

  // 尝试调用open
  try {
    createMatchModalRef.value.open();
  } catch (e) {
    ElMessage.error("调用弹窗失败：" + e.message);
    console.error("open方法调用失败：", e);
  }
};



// 2. 好友列表“对战”按钮

const handleCreateMatchWithFriend = async (friendId) => {
//   if (userLoading.value) {
//     ElMessage.info("用户信息加载中，请稍候");
//     return;
//   }
  // 根据ID从好友列表中找到对应好友
  const targetFriend = friendList.value.find(item => item.friend.id === friendId)?.friend;
  if (!targetFriend) {
    ElMessage.warning("未找到该好友信息");
    return;
  }
  // 设置选中的对手ID和名称
  selectedOpponentId.value = targetFriend.id;
  selectedOpponentName.value = targetFriend.username || targetFriend.nickname;

  if (!createMatchModalRef || !createMatchModalRef.value) {
    ElMessage.error("创建比赛弹窗组件未加载！请检查组件是否存在/导入是否正确");
    return;
  }

  // 等待Vue完成响应式更新，确保子组件拿到最新props
  await nextTick();

  try {
    createMatchModalRef.value.open();
  } catch (e) {
    ElMessage.error("调用弹窗失败：" + e.message);
    console.error("open方法调用失败：", e);
  }
};
// const handleCreateMatchWithFriend =async (friend) => {
  

//   selectedOpponentId.value = friend.id;
//   selectedOpponentName.value = friend.username || friend.nickname;

//   if (!createMatchModalRef || !createMatchModalRef.value) {
//     ElMessage.error("创建比赛弹窗组件未加载！请检查组件是否存在/导入是否正确");
//     return;
//   }

  

//   try {
//     createMatchModalRef.value.open();
//   } catch (e) {
//     ElMessage.error("调用弹窗失败：" + e.message);
//     console.error("open方法调用失败：", e);
//   }
// };



// 个人中心
const handleProfile = () => {
  profileDialogVisible.value = true;
};

// 保存个人信息
const saveProfile = async () => {
  try {
    await updateProfile({ nickname: profileForm.value.nickname });
    ElMessage.success("昵称修改成功");
    profileDialogVisible.value = false;
    loadUserInfo();
  } catch (error) {
    ElMessage.error("修改昵称失败");
    console.error("修改昵称失败：", error);
  }
};

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm("确定要退出登录吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    localStorage.removeItem("token");
    router.push("/login");
    ElMessage.success("退出登录成功");
  });
};

// 初始化加载
onMounted(() => {
  loadUserInfo();
  loadFriendList();
  loadInvitationList();
});
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

/* 头部 */
.home-header {
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
}

.header-left h2 {
  margin: 0;
  color: #303133;
  font-size: 18px;
}

.header-right .user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.header-right .username {
  margin-left: 8px;
  color: #606266;
}

/* 主体 - 响应式适配 */
.home-main {
  padding: 24px;
}

@media (max-width: 768px) {
  .home-main {
    padding: 16px;
  }
  .el-card {
    margin-bottom: 16px !important;
  }
  .el-table {
    font-size: 12px;
  }
}

.card-friends,
.card-invite,
.card-search {
  margin-bottom: 24px;
  border-radius: 8px;
  border: none;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.invite-tabs {
  margin-bottom: 16px;
}

.search-form {
  margin-bottom: 16px;
}

/* 表格 */
/* 1. 操作栏单元格：增加内边距，避免按钮挤在一起 */
:deep(.el-table .operate-col) {
  padding: 12px 8px; /* 加大单元格内边距 */
}

/* 2. 按钮容器：横向排列+间距 */
.operate-btn-group {
  display: flex;
  gap: 8px; /* 按钮之间的间距 */
  align-items: center; /* 垂直居中 */
}

/* 3. 美化按钮：圆角+hover效果 */
:deep(.operate-btn-group .el-button--small) {
  border-radius: 6px; /* 按钮圆角 */
  padding: 4px 12px; /* 按钮内边距（更紧凑） */
  transition: all 0.2s ease; /* hover过渡效果 */
}

/* 同意按钮hover效果 */
:deep(.operate-btn-group .el-button--success:hover) {
  background-color: #52c41a; /* 加深绿色 */
  box-shadow: 0 2px 4px rgba(82, 196, 26, 0.2); /* 轻微阴影 */
}

/* 拒绝按钮hover效果 */
:deep(.operate-btn-group .el-button--danger:hover) {
  background-color: #ff4d4f; /* 加深红色 */
  box-shadow: 0 2px 4px rgba(255, 77, 79, 0.2); /* 轻微阴影 */
}

/* 状态文字：调整颜色和大小 */
.status-text {
  color: #868e96;
  font-size: 12px;
}

/* 底部 */
.home-footer {
  background-color: #fff;
  border-top: 1px solid #e4e7ed;
  text-align: center;
  color: #909399;
  font-size: 12px;
  line-height: 60px;
}

/* ========== 移动端适配（768px以下） ========== */
@media (max-width: 768px) {
  /* 头部适配 */
  .home-header {
    height: 50px;
    padding: 0 12px;
  }
  .header-left h2 {
    font-size: 16px;
  }
  .header-right .username {
    display: none; /* 隐藏用户名，节省空间 */
  }
  .el-avatar {
    --el-avatar-size: 28px !important;
  }

  /* 主体适配 */
  .home-main {
    padding: 12px;
  }
  .card-friends,
  .card-invite,
  .card-search {
    margin-bottom: 12px !important;
    border-radius: 12px !important;
  }

  /* 卡片头部 */
  .card-header {
    justify-content: flex-start;
  }
  .card-title {
    font-size: 14px;
    margin-bottom: 8px;
  }
  :deep(.card-header .el-button) {
    --el-button-font-size: 12px;
    height: 32px;
    padding: 0 8px;
    margin-bottom: 4px;
  }

  /* 邀请标签栏 - 横向滚动 */
  .invite-tabs {
    display: flex;
    overflow-x: auto;
    padding-bottom: 8px;
    margin-bottom: 12px;
    scrollbar-width: none;
  }
  .invite-tabs::-webkit-scrollbar {
    display: none;
  }
  :deep(.invite-tabs .el-button) {
    flex-shrink: 0;
    margin-right: 8px;
  }

  /* 搜索表单 - 垂直排列 */
  :deep(.search-form) {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  :deep(.search-form .el-form-item) {
    margin-bottom: 0 !important;
    width: 100%;
  }
  :deep(.search-form .el-select),
  :deep(.search-form .el-input) {
    width: 100% !important;
  }

  /* 表格 - 缩小+横向滚动 */
  :deep(.el-table) {
    font-size: 12px !important;
    overflow-x: auto;
  }
  :deep(.el-table-cell) {
    padding: 8px 4px !important;
  }

  /* 按钮 - 加大触摸区域 */
  :deep(.el-button--small) {
    height: 36px !important;
    min-width: 60px !important;
  }
  .operate-btn-group {
    flex-wrap: wrap;
  }

  /* 弹窗适配 */
  :deep(.el-dialog) {
    width: 90vw !important;
    margin: 0 auto !important;
  }
  :deep(.el-dialog__body) {
    padding: 12px !important;
  }
  :deep(.el-form-item) {
    margin-bottom: 12px !important;
  }

  /* 底部适配 */
  .home-footer {
    line-height: 40px;
    font-size: 10px;
  }
}

</style>
