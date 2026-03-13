<template>
  <div class="match-score-container">
    <!-- 比赛基本信息 -->
    <el-card class="match-info-card" shadow="hover">
      <div class="match-info-header">
        <h3>
          {{ matchInfo.creatorName }} vs {{ matchInfo.opponentName }}
          <el-tag :type="matchInfo.status === 'ongoing' ? 'ended' : 'info'">
            {{ matchInfo.statusText }}
          </el-tag>
        </h3>
        <div class="match-mode">
          {{ matchInfo.modeText }}
          <span v-if="matchInfo.rounds">抢{{ matchInfo.rounds }}局</span>
          <span v-else>自由比赛分数1详情</span>
          <el-button
            type="primary"
            size="small"
            @click="handleEndMatch"
            v-if="matchInfo.status === 'ongoing'"
          >
            手动结束比赛
          </el-button>
        </div>
      </div>
      <div class="handicap-info" v-if="matchInfo.isHandicap">
        让球信息：{{ matchInfo.handicapUser }} 让 {{ matchInfo.handicappedUser }} {{ matchInfo.handicapNum }} 球
      </div>
    </el-card>

    <!-- 记分区域 -->
    <div class="score-area" v-if="matchInfo.status === 'ongoing'">
      <!-- 选手1（创建人） -->
      <el-card class="player-card">
        <div class="player-info">
          <h4>{{ matchInfo.creatorName }}</h4>
          <div class="score-num">{{ scoreInfo.player1Score }}</div>
        </div>
        <div class="score-actions">
          <el-button type="primary" @click="handleScoreChange(matchInfo.creatorId, 'add')">
            加分
          </el-button>
          <el-button
            type="warning"
            @click="handleScoreChange(matchInfo.creatorId, 'subtract')"
            :disabled="matchInfo.mode === 'zhongba' && scoreInfo.player1Score <= 0"
          >
            减分
          </el-button>
        </div>
      </el-card>

      <!-- 选手2（对手） -->
      <el-card class="player-card">
        <div class="player-info">
          <h4>{{ matchInfo.opponentName }}</h4>
          <div class="score-num">{{ scoreInfo.player2Score }}</div>
        </div>
        <div class="score-actions">
          <el-button type="primary" @click="handleScoreChange(matchInfo.opponentId, 'add')">
            加分
          </el-button>
          <el-button
            type="warning"
            @click="handleScoreChange(matchInfo.opponentId, 'subtract')"
            :disabled="matchInfo.mode === 'zhongba' && scoreInfo.player2Score <= 0"
          >
            减分
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 比赛结束结果 -->
    <div class="match-result" v-else>
      <el-card>
        <h3>比赛结果</h3>
        <div class="result-score">
          {{ matchInfo.creatorName }}: {{ scoreInfo.player1Score }}
          <span v-if="matchInfo.winner === matchInfo.creatorId">🏆</span>
          VS
          {{ matchInfo.opponentName }}: {{ scoreInfo.player2Score }}
          <span v-if="matchInfo.winner === matchInfo.opponentId">🏆</span>
        </div>

            <p class="winner-text" v-if="winnerName !== '暂无'">
             胜利者：{{ matchInfo.winner }}
             </p>
        <!-- <div v-if="!matchInfo.status.winner" class="draw-tip">{{ matchInfo.winner }}</div> -->

      </el-card>
    </div>

    <!-- 记分日志 -->
    <el-card class="log-card" style="margin-top: 20px;">
      <template #header>
        <h3>记分日志</h3>
      </template>
      <el-table :data="logList" border size="small">


        <el-table-column label="创建时间" width="200">
             <template #default="{ row }">
               {{ formatTime(row.created_at) }}
            </template>
       </el-table-column>
        <el-table-column prop="operator_username" label="操作人" width="100" />
        <el-table-column prop="operation_type_text" label="操作类型" width="100" />
        <el-table-column prop="operation_log" label="操作日志" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute } from 'vue-router'
import { updateScore, endMatch, getMatchLog ,getMatchDetail} from '@/api/match.js'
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
    // 从路由补充基础信息（实际项目可通过getMatchDetail接口获取完整信息）
    matchInfo.creatorId = parseInt(route.query.creatorId)
    matchInfo.creatorName = route.query.creatorName
    matchInfo.opponentId = parseInt(route.query.opponentId)
    matchInfo.opponentName = route.query.opponentName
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
    console.log('✅ 刷新后比赛状态：', matchInfo.status) 
    console.log('✅ 刷新后最新分数：', scoreInfo) // 打印验证：{player1Score:13, player2Score:3}
  } catch (error) {
    ElMessage.error('获取最新比分失败：' + scoreInfo)
  }
}

// 获取日志（修复解析层级）
const getLogList = async () => {
  try {
    const res = await getMatchLog(matchId.value)
    // 🔥 核心修复：res.data.logs → res.logs（匹配你的接口响应）
    logList.value = res.logs || [] 
    console.log('日志数据：', logList.value) // 打印验证，能看到2条日志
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
  
  // 1. 正确读取根层级的message（匹配你的接口响应）
  ElMessage.success(res.message || '记分成功')
  
  // 2. 多层空值保护 + 类型统一，避免解析报错
  if (res?.score) {
    // 统一转字符串对比，避免数字/字符串类型不匹配
    const creatorIdStr = String(matchInfo.creatorId)
    const playerIdStr = String(playerId)
    
    // 3. 精准更新分数（完全匹配接口字段）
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
  // 完善错误提示，精准定位问题
  const errorMsg = error.response?.data?.message || error.message || '记分失败'
  ElMessage.error(`记分失败：${errorMsg}`)
  console.error('❌ 记分接口报错详情：', error)
}
}

const winnerName = ref('')

// 手动结束比赛
const handleEndMatch = async () => {
  try {
    await ElMessageBox.confirm('确定结束比赛？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await endMatch({ match_id: matchId.value })
    await getMatchDetail1() 
    await getLogList()
    ElMessage.success(res.message)
    
    matchInfo.status = 'ended'
    matchInfo.statusText = '比赛结束'

    // 修复：根据winner ID更新winnerName（显示用户名）
    if (matchInfo.winner === matchInfo.creatorId) {
      winnerName.value = matchInfo.creatorName
    } else if (matchInfo.winner === matchInfo.opponentId) {
      winnerName.value = matchInfo.opponentName
    }
    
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
    // initscoreData()
    initData()
 
})
</script>

<style scoped>
.match-score-container { padding: 20px; }
.match-info-card { margin-bottom: 20px; }
.match-info-header { display: flex; justify-content: space-between; align-items: center; }
.match-mode { display: flex; align-items: center; gap: 10px; }
.handicap-info { color: #666; margin-top: 5px; }
.score-area { display: flex; justify-content: space-around; margin-bottom: 20px; }
.player-card { width: 40%; text-align: center; }
.score-num { font-size: 48px; font-weight: bold; color: #409eff; margin: 10px 0; }
.score-actions { display: flex; justify-content: center; gap: 10px; }
.match-result { text-align: center; margin-bottom: 20px; }
.result-score { font-size: 24px; margin: 10px 0; }
.draw-tip { color: #999; }
</style>