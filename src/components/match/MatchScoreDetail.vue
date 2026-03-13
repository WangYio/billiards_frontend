<template>
  <div class="match-score-container">
    <!-- 比赛基本信息 -->
    <el-card class="match-info-card" shadow="hover">
      <div class="match-info-header">
        <h3 class="match-vs-title">
          {{ matchInfo.creatorName }} vs {{ matchInfo.opponentName }}
          <el-tag 
            :type="matchInfo.status === 'ongoing' ? 'warning' : 'success'"
            size="small"
            class="status-tag"
          >
            {{ matchInfo.statusText }}
          </el-tag>
        </h3>
        <div class="match-mode">
          <span>{{ matchInfo.modeText }}</span>
          <span v-if="matchInfo.rounds" class="rounds-text">抢{{ matchInfo.rounds }}局</span>
          <span v-else class="rounds-text">比赛详情</span>
          <el-button
            type="primary"
            size="small"
            @click="handleEndMatch"
            v-if="matchInfo.status === 'ongoing'"
            class="end-match-btn"
          >
            手动结束比赛
          </el-button>
        </div>
      </div>
      <div class="handicap-info" v-if="matchInfo.isHandicap">
        🎯 让球信息：{{ matchInfo.handicapUser }} 让 {{ matchInfo.handicappedUser }} {{ matchInfo.handicapNum }} 球
      </div>
    </el-card>

    <!-- 记分区域（比赛中） -->
    <div class="score-area" v-if="matchInfo.status === 'ongoing'">
      <!-- 选手1（创建人） -->
      <el-card class="player-card" shadow="hover">
        <div class="player-info">
          <h4 class="player-name">{{ matchInfo.creatorName }}</h4>
          <div class="score-num">{{ scoreInfo.player1Score }}</div>
        </div>
        <div class="score-actions">
          <el-button type="primary" @click="handleScoreChange(matchInfo.creatorId, 'add')" class="score-btn add-btn">
            加分
          </el-button>
          <el-button
            type="warning"
            @click="handleScoreChange(matchInfo.creatorId, 'subtract')"
            :disabled="matchInfo.mode === 'zhongba' && scoreInfo.player1Score <= 0"
            class="score-btn subtract-btn"
          >
            减分
          </el-button>
        </div>
      </el-card>

      <!-- 选手2（对手） -->
      <el-card class="player-card" shadow="hover">
        <div class="player-info">
          <h4 class="player-name">{{ matchInfo.opponentName }}</h4>
          <div class="score-num">{{ scoreInfo.player2Score }}</div>
        </div>
        <div class="score-actions">
          <el-button type="primary" @click="handleScoreChange(matchInfo.opponentId, 'add')" class="score-btn add-btn">
            加分
          </el-button>
          <el-button
            type="warning"
            @click="handleScoreChange(matchInfo.opponentId, 'subtract')"
            :disabled="matchInfo.mode === 'zhongba' && scoreInfo.player2Score <= 0"
            class="score-btn subtract-btn"
          >
            减分
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 比赛结束结果 -->
    <div class="match-result" v-else>
      <el-card class="result-card" shadow="hover">
        <h3 class="result-title">比赛结果</h3>
        <div class="result-score">
          <span class="player-result">
            {{ matchInfo.creatorName }}: <strong>{{ scoreInfo.player1Score }}</strong>
            <span v-if="matchInfo.winner === matchInfo.creatorId" class="winner-icon">🏆</span>
          </span>
          <span class="vs-text">VS</span>
          <span class="player-result">
            {{ matchInfo.opponentName }}: <strong>{{ scoreInfo.player2Score }}</strong>
            <span v-if="matchInfo.winner === matchInfo.opponentId" class="winner-icon">🏆</span>
          </span>
        </div>
        
        <p class="winner-text" v-if="matchInfo.winner !== 'None'">
          🎉 胜利者：{{ matchInfo.winner }}
        </p>
        <p class="winner-text" v-else>
          🤝 本场比赛无胜利者（平局）
        </p>
      </el-card>
    </div>

    <!-- 记分日志 -->
    <el-card class="log-card" shadow="hover">
      <template #header>
        <h3 class="log-title">📝 记分日志</h3>
      </template>
      <el-table 
        :data="logList" 
        border 
        size="small"
        stripe
        :header-cell-style="{ background: '#f8f9fa' }"
      >
        <el-table-column label="创建时间" width="150">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column prop="operator_username" label="操作人" width="50" />
        <el-table-column prop="operation_type_text" label="操作类型" width="100">
          <template #default="{ row }">
            <el-tag 
              :type="row.operation_type === 'add' ? 'success' : row.operation_type === 'subtract' ? 'warning' : 'info'"
              size="small"
            >
              {{ row.operation_type_text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operation_log" label="操作日志" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute } from 'vue-router'
import { updateScore, endMatch, getMatchLog, getMatchDetail } from '@/api/match.js'
import { formatTime, formatDate } from '@/utils/time.js'

const route = useRoute()

// 从路由获取比赛信息
const matchId = ref(route.query.matchId)
const matchInfo = reactive({
  id: matchId.value,
  creatorId: parseInt(route.query.creatorId),
  creatorName: route.query.creatorName,
  opponentId: parseInt(route.query.opponentId),
  opponentName: route.query.opponentName,
  mode: 'zhongba',
  modeText: '中八',
  status: 'ongoing',
  statusText: '比赛中',
  rounds: null,
  isHandicap: false,
  handicapUser: '',
  handicappedUser: '',
  handicapNum: null,
  winner: null
})

// 记分信息
const scoreInfo = reactive({
  player1Score: 0,
  player2Score: 0
})

// 日志列表
const logList = ref([])

// 初始化日志数据
const initData = async () => {
  try {
    await getLogList()
    // 从路由补充基础信息
    matchInfo.creatorId = parseInt(route.query.creatorId) || matchInfo.creatorId
    matchInfo.creatorName = route.query.creatorName || matchInfo.creatorName
    matchInfo.opponentId = parseInt(route.query.opponentId) || matchInfo.opponentId
    matchInfo.opponentName = route.query.opponentName || matchInfo.opponentName

  } catch (error) {
    ElMessage.error('获取比赛信息失败')
  }
}

const getMatchDetail1 = async () => {
  try {
    const res = await getMatchDetail(matchId.value)
    // 严格匹配接口返回：res.data.score.player1_score / player2_score
    scoreInfo.player1Score = res.score.player1_score || 0
    scoreInfo.player2Score = res.score.player2_score || 0
    matchInfo.status = res.status.status || pending
    matchInfo.statusText = res.status.statusText || 比赛中
    matchInfo.winner = res.status.winner || 五
    matchInfo.rounds = res.rounds || null
    console.log('✅ 刷新后比赛状态：', matchInfo.status) /
    console.log('✅ 刷新后最新分数：', scoreInfo) // 打印验证：{player1Score:13, player2Score:3}
  } catch (error) {
    ElMessage.error('获取最新比分失败：' + scoreInfo)
  }
}

// 获取日志（修复解析层级）
const getLogList = async () => {
  try {
    const res = await getMatchLog(matchId.value)
    logList.value = res?.logs || [] 
    console.log('日志数据：', logList.value)
  } catch (error) {
    ElMessage.error('获取日志失败：' + (error.message || '接口异常'))
  }
}

// 记分操作
const handleScoreChange = async (playerId, action) => {
  try {
    const res = await updateScore({
      match_id: matchId.value,
      player_id: playerId,
      action: action
    })
    
    ElMessage.success(res?.message || '记分成功')
    
    // 多层空值保护 + 类型统一
    if (res?.score) {
      const creatorIdStr = String(matchInfo.creatorId)
      const playerIdStr = String(playerId)
      
      if (playerIdStr === creatorIdStr) {
        scoreInfo.player1Score = res.score.player1_score || 0
      } else {
        scoreInfo.player2Score = res.score.player2_score || 0
      }
    }
    await getLogList() 
    await getMatchDetail1()
    
    console.log('✅ 本地分数更新成功：', scoreInfo)
  } catch (error) {
    const errorMsg = error.response?.data?.message || error.message || '记分失败'
    ElMessage.error(`记分失败：${errorMsg}`)
    console.error('❌ 记分接口报错详情：', error)
  }
}

// 手动结束比赛
const handleEndMatch = async () => {
  try {
    await ElMessageBox.confirm('确定结束比赛？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await endMatch({ match_id: matchId.value })
    ElMessage.success(res?.message || '比赛结束成功')
    
    matchInfo.status = 'ended'
    matchInfo.statusText = '比赛结束'
    matchInfo.winner = res?.data?.match?.winner || null
    
    await getLogList()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('结束比赛失败')
  }
}

// 监听路由变化
watch(() => route.query.matchId, (val) => {
  matchId.value = val
  initData()
})

// 页面挂载
onMounted(() => {
  getMatchDetail1()
  initData()
})
</script>

<style scoped>
/* 全局容器 */
.match-score-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

/* 比赛信息卡片 */
.match-info-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}
.match-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.match-vs-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.status-tag {
  font-size: 12px;
}
.match-mode {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #606266;
  flex-wrap: wrap;
}
.rounds-text {
  font-size: 14px;
}
.end-match-btn {
  margin-left: 8px;
}
.handicap-info {
  color: #606266;
  margin-top: 12px;
  font-size: 14px;
  padding-top: 8px;
  border-top: 1px solid #f0f2f5;
}

/* 记分区域（比赛中） */
.score-area {
  display: flex;
  justify-content: space-around;
  gap: 24px;
  margin-bottom: 24px;
}
.player-card {
  width: 45%;
  text-align: center;
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}
.player-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}
.player-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 16px 0;
}
.score-num {
  font-size: 64px;
  font-weight: bold;
  color: #409eff;
  margin: 16px 0;
  line-height: 1;
  transition: all 0.2s ease;
}
.score-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 8px 0;
}
.score-btn {
  border-radius: 8px;
  padding: 8px 24px;
  transition: all 0.2s ease;
}
.add-btn:hover {
  background-color: #337ecc;
  border-color: #337ecc;
}
.subtract-btn:hover {
  background-color: #e6a23c;
  border-color: #e6a23c;
}

/* 比赛结果区域 */
.match-result {
  margin-bottom: 24px;
}
.result-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  text-align: center;
  padding: 32px 16px;
}
.result-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 24px 0;
}
.result-score {
  font-size: 28px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
}
.player-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.player-result strong {
  font-size: 36px;
  color: #409eff;
}
.vs-text {
  font-size: 24px;
  color: #909399;
  font-weight: 300;
}
.winner-icon {
  font-size: 24px;
  margin-top: 8px;
}
.winner-text {
  font-size: 18px;
  color: #e6a23c;
  font-weight: 500;
  margin: 0;
}

/* 记分日志卡片 */
.log-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}
.log-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

/* 移动端适配（768px以下） */
@media (max-width: 768px) {
  .match-score-container {
    padding: 12px;
  }
  .match-info-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .score-area {
    flex-direction: column;
    gap: 16px;
  }
  .player-card {
    width: 100%;
  }
  .score-num {
    font-size: 48px;
  }
  .result-score {
    flex-direction: column;
    gap: 16px;
    font-size: 20px;
  }
  .player-result strong {
    font-size: 28px;
  }
  .vs-text {
    font-size: 18px;
  }
  :deep(.el-table) {
    font-size: 12px;
    overflow-x: auto;
  }
  :deep(.el-table-column) {
    width: auto !important;
    min-width: 80px;
  }
}
</style>