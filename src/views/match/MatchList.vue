<template>
  <div class="match-list-container">
    <div class="page-header">
      <h2>🎮 我的比赛列表</h2>
    </div>

    <!-- 比赛列表表格 -->
    <el-table 
      :data="matchList" 
      border 
      stripe 
      style="width: 100%; margin-top: 20px"
      v-loading="loading"
    >
      <el-table-column prop="id" label="比赛ID" width="80" />
      
      <!-- 参赛双方 -->
      <el-table-column label="参赛选手" width="300">
        <template #default="{ row }">
          <div>
            <span class="player creator">{{ row.creator_info.nickname }}</span>
            <span class="vs">VS</span>
            <span class="player opponent">{{ row.opponent_info.nickname }}</span>
          </div>
        </template>
      </el-table-column>
      
      <!-- <el-table-column label="创建时间" width="200">
      <template #default="{ row }">
        {{ formatTime(row.created_at) }}
      </template>
    </el-table-column> -->
      
      <!-- 胜负状态 -->
      <el-table-column label="比赛结果" width="120">
        <template #default="{ row }">
          <el-tag 
            :type="row.winner ? (row.winner === currentUserId ? 'danger' : 'success') : 'info'"
            size="small"
          >
            {{ row.winner_text }}
          </el-tag>
        </template>
      </el-table-column>

      <!-- 比分详情 -->
      <el-table-column label="比分详情" width="120">
        <template #default="{ row }">
          <el-tag 
            :type="row.winner ? (row.winner === currentUserId ? 'danger' : 'success') : 'info'"
            size="small"
          >
            {{ row.score_detail.score_result }}
          </el-tag>
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <el-button 
            type="primary" 
            size="small"
            @click="goToMatchScore(row)"
          >
            查看详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getMatchList } from '@/api/match.js'
import { formatTime, formatDate } from '@/utils/time.js'
import { useUserStore } from '@/stores/user' 
// import { useStore } from 'vuex' // 导入Vuex

const router = useRouter()
const loading = ref(false)
const matchList = ref([])
const userStore = useUserStore()
// 当前登录用户ID（从全局状态/本地存储获取，示例用6，需替换为实际值）
const currentUserId = ref(userStore.user?.id || '') 


// 获取比赛列表
const loadMatchList = async () => {
  loading.value = true
  try {
    const res = await getMatchList()
    matchList.value = res.results || []
    console.log('比赛列表数据：', matchList.value) // 看是否有数据
  } catch (error) {
    ElMessage.error('加载比赛列表失败：' + error.message)
  } finally {
    loading.value = false
  }
}



const goToMatchScore = (row) => {
//  console.log('当前row：', row.id) // 看row是否有opponent_info
//  console.log('row.opponent_info：', row.opponent_info) // 看是否为undefined
//   console.log('currentUser：', row.creator_info) // 看是否为undefined
  if (!row || !row.id) {
    ElMessage.warning('未获取到有效比赛ID')
    return
  }
  // 跳转时：保留原有路由params（matchId），同时传递你指定的query参数
  router.push({
    path: `/match/score/${row.id}`, // 保留原有params方式（不改动路由）
    query: { // 新增你要求的query参数，仅这部分是修改
      matchId: row.id,
      creatorId: row.creator_info.id,
      creatorName: row.creator_info.username,
      opponentId: row.opponent_info.id,
      opponentName: row.opponent_info.username
    }
    // console.log('要传递的matchId：', matchId) // 看是否有值
  })
}




// 页面挂载时加载列表
onMounted(() => {
  loadMatchList()
})
</script>

<style scoped>
.match-list-container {
  padding: 20px;
}
.page-header h2 {
  margin: 0;
  color: #303133;
}
.player {
  padding: 2px 8px;
  border-radius: 4px;
}
.creator {
  background: #e8f4f8;
  color: #409eff;
  margin-right: 8px;
}
.opponent {
  background: #fdf2f8;
  color: #e6a23c;
  margin-left: 8px;
}
.vs {
  color: #909399;
}
</style>