<template>
  <el-dialog
    v-model="visible"
    title="创建比赛"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <!-- 对手（从好友列表带入） -->
      <el-form-item label="对手" prop="opponent_id">
       <el-select
          v-model="matchForm.opponentId"
          placeholder="请选择对手"
          style="width: 100%"
  >
    <!-- 遍历friendList（即后端的results数组） -->
    <el-option
      v-for="item in friendList"
      :key="item.friend.id"  
      :label="item.friend.username" 
      :value="item.friend.id"  
    />
    <!-- 空数据提示 -->
    <el-option label="暂无好友数据" value="" disabled v-if="friendList.length === 0" />
         </el-select>
       
        <!-- <span style="color: #666; font-size: 12px;">{{ opponentName }}</span> -->
    </el-form-item>

      <!-- 比赛模式（默认中八） -->
      <el-form-item label="比赛模式" prop="match_mode">
        <el-select v-model="form.match_mode" placeholder="请选择比赛模式">
          <el-option label="中八" value="zhongba" />
          <el-option label="追分" value="zhuifen" />
        </el-select>
      </el-form-item>

      <!-- 局数（可选） -->
      <el-form-item label="比赛局数" prop="rounds">
        <el-input
          v-model.number="form.rounds"
          type="number"
          min="1"
          placeholder="不输入则为无局数限制"
        />
      </el-form-item>

      <!-- 是否让球 -->
      <el-form-item label="是否让球" prop="is_handicap">
        <el-switch
          v-model="form.is_handicap"
          active-text="开启"
          inactive-text="关闭"
          @change="handleHandicapChange"
        />
      </el-form-item>

      <!-- 让球信息（仅开启让球时显示） -->
      <el-collapse v-model="handicapCollapse" v-if="form.is_handicap">
        <el-collapse-item title="让球信息" name="handicap">
          <el-form-item label="让球者">
            <el-select v-model="form.handicap_user_id" placeholder="请选择让球者">
                <el-option
      v-for="item in friendList"
      :key="item.friend.id"  
      :label="item.friend.username" 
      :value="item.friend.id"  
    />

            </el-select>
          </el-form-item>
          <el-form-item label="被让球者">
            <el-select v-model="form.handicapped_user_id" placeholder="请选择被让球者">
                 <el-option
      v-for="item in friendList"
      :key="item.friend.id"  
      :label="item.friend.nickname || item.friend.username" 
      :value="item.friend.id"  
    />
              <!-- <el-option :label="currentUserName" :value="currentUserId" v-if="form.handicap_user_id !== currentUserId" /> -->
              <el-option :label="opponentName" :value="form.opponent_id" v-if="form.handicap_user_id !== form.opponent_id" />
            </el-select>
          </el-form-item>
          <el-form-item label="让球数">
            <el-input v-model.number="form.handicap_num" type="number" min="1" placeholder="请输入让球数" />
          </el-form-item>
        </el-collapse-item>
      </el-collapse>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submitForm">创建比赛</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { createMatch } from '@/api/match.js'
import { useRouter } from 'vue-router'
import {
  getFriendList,
} from "@/api/user.js";



const router = useRouter()

// 父组件传入的props
const props = defineProps({
  opponentId: { type: Number, required: true },
  opponentName: { type: String, required: true },
  currentUser: { type: Object, required: true }
})

// 响应式数据
const visible = ref(false)
const formRef = ref(null)
// 好友列表（下拉框数据源）
const friendList = ref([])
const handicapCollapse = ref('handicap')
const currentUserId = ref(props.currentUser.id)
const currentUserName = ref(props.currentUser.username)

// 比赛表单（绑定对手ID、比赛模式等）
// 表单变量只保留核心，ID初始值转数字（匹配后端返回的数字ID）
const matchForm = reactive({
  opponentId: Number(props.opponentId) || '', // 避免字符串/数字类型不匹配
  mode: 'zhongba'
})


const loadFriendList = async () => {
  try {
    const res = await getFriendList()
    // 🔥 唯一修复：把 res.data.results → res.results（去掉多余的data层级）
    friendList.value = res.results || [] 
    console.log('好友列表数据：', friendList.value) // 现在能拿到4条数据
  } catch (error) {
    ElMessage.error('加载好友列表失败：' + error.message)
    friendList.value = []
  }
}
// 表单数据
const form = reactive({
  opponent_id: props.opponentId,
  rounds: null,
  match_mode: 'zhongba',
  is_handicap: false,
  handicap_user_id: null,
  handicapped_user_id: null,
  handicap_num: null
})

// 校验规则
const rules = reactive({
  opponent_id: [{ required: true, message: '对手不能为空', trigger: 'blur' }],
  match_mode: [{ required: true, message: '请选择比赛模式', trigger: 'change' }]
})

// 监听对手ID变化
watch(() => props.opponentId, (val) => {
  form.opponent_id = val
})

// 让球开关变化
const handleHandicapChange = (val) => {
  if (!val) {
    form.handicap_user_id = null
    form.handicapped_user_id = null
    form.handicap_num = null
  }
}

// 提交创建比赛
const submitForm = async () => {
  try {
    await formRef.value.validate()
    const res = await createMatch(form)
    ElMessage.success(res.message)
    visible.value = false
    // 跳转到记分页面，携带比赛ID和选手信息
    router.push({
      path: '/match/score',
      query: {
        matchId: res.match.id,
        creatorId: props.currentUser.id,
        creatorName: props.currentUser.username,
        opponentId: props.opponentId,
        opponentName: props.opponentName
      }
    })
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '创建比赛失败')
  }
}

// 关闭模态框
const handleClose = () => {
  formRef.value?.resetFields()
  form.rounds = null
  form.match_mode = 'zhongba'
  form.is_handicap = false
}

watch(
  () => visible.value,
  (newVal) => {
    if (newVal) {
      loadFriendList() // 弹窗打开时加载好友列表
    }
  },
  { immediate: false }
)
// 暴露打开方法
defineExpose({
  open: () => { visible.value = true 
    matchForm.opponentId = props.opponentId
    matchForm.mode = 'zhongba'
    matchForm.rounds = ''
    matchForm.isHandicap = false
  }
})
</script>

<style scoped>
.el-collapse { margin-top: 10px; }
</style>