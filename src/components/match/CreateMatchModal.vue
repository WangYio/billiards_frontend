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
          @change="handleOpponentChange"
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

          <el-form-item label="让球者" prop="handicap_user_id" >
            <el-select v-model="form.handicap_user_id" placeholder="请选择让球者">
              <el-option :label="currentUserName" :value="currentUserId" />
              <el-option v-if="form.opponent_id" :label="opponentName" :value="form.opponent_id" />
            </el-select>
          </el-form-item>

          <el-form-item label="被让球者" prop="handicapped_user_id" >
            <el-select v-model="form.handicapped_user_id" placeholder="请选择被让球者">
              <el-option 
                v-if="form.handicap_user_id !== currentUserId && form.opponent_id" 
                :label="currentUserName" 
                :value="currentUserId" 
              />
              <el-option 
                v-if="form.handicap_user_id !== form.opponent_id && form.opponent_id" 
                :label="opponentName" 
                :value="form.opponent_id" 
              />
            </el-select>
          </el-form-item>

          <el-form-item label="让球数" prop="handicap_num" >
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
import { ref, reactive, watch, computed, nextTick } from 'vue'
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
  currentUser: { 
    type: Object,  // 必须是 Object 类型，不能是 Ref/Number/String
    required: true 
  }
})


// 响应式数据
const visible = ref(false)
const formRef = ref(null)
// 好友列表（下拉框数据源）
const friendList = ref([])
const handicapCollapse = ref('handicap')
const currentUserId = computed(() => {
  // 兜底：防止 currentUser 为空时报错
  return props.currentUser?.id || '';
});
const currentUserName = computed(() => {
  // 优先取 username，兜底显示“当前用户”（避免“未知用户”）
  return props.currentUser?.username || '当前用户';
});

// 子组件中替换原来的 opponentName 定义
const opponentName = computed(() => {
  // 根据当前选中的对手ID，从好友列表中查找对应的名称
  const targetFriend = friendList.value.find(item => item.friend.id === form.opponent_id);
  return targetFriend?.friend.username || targetFriend?.friend.nickname || '';
});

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
  match_mode: [{ required: true, message: '请选择比赛模式', trigger: 'change' }],
  // 新增：让球者校验（开启让球时必填）
  handicap_user_id: [
    { 
      validator: (rule, value, callback) => {
        if (form.is_handicap && !value) {
          return callback(new Error('让球模式下，必须选择让球者'));
        }
        return callback();
      },
      trigger: 'change'
    }
  ],
  // 新增：被让球者校验（开启让球时必填）
  handicapped_user_id: [
    { 
      validator: (rule, value, callback) => {
        if (form.is_handicap && !value) {
          return callback(new Error('让球模式下，必须选择被让球者'));
        }
        return callback();
      },
      trigger: 'change'
    }
  ],
  // 新增：让球数校验（开启让球时必填）
  handicap_num: [
    { 
      validator: (rule, value, callback) => {
        if (form.is_handicap && !value) {
          return callback(new Error('让球模式下，必须填写让球数'));
        }
        return callback();
      },
      trigger: 'blur'
    }
  ]
})

// 监听对手ID变化
const handleOpponentChange = (val) => {
  form.opponent_id = val
  // 找到选中的对手名称
  const selectedOpponent = friendList.value.find(item => item.friend.id === val)
  opponentName.value = selectedOpponent ? selectedOpponent.friend.username : ''
  // 重置让球相关字段，避免数据不一致
  form.handicap_user_id = null
  form.handicapped_user_id = null
  form.handicap_num = null
}

// 监听让球者变化，自动设置被让球者
watch(() => form.handicap_user_id, (newVal) => {
  if (newVal === currentUserId.value) {
    form.handicapped_user_id = form.opponent_id
  } else if (newVal === form.opponent_id) {
    form.handicapped_user_id = currentUserId.value
  } else {
    form.handicapped_user_id = null
  }
})

// 2. 监听props.opponentId变化，同步到form和matchForm（增强版）
watch(() => props.opponentId, (newVal) => {
  if (newVal) { // 只在有值时更新，避免空值覆盖
    form.opponent_id = newVal;
    matchForm.opponentId = newVal;
    // 额外：同步让球信息的对手ID后，重置让球者/被让球者，避免数据错乱
    form.handicap_user_id = null;
    form.handicapped_user_id = null;
  }
}, { immediate: true }); // 立即执行，初始化时就同步

// 让球开关变化
const handleHandicapChange = (val) => {
  if (!val) {
    form.handicap_user_id = null
    form.handicapped_user_id = null
    form.handicap_num = null
  }
}




const submitForm = async () => {
  try {
    await formRef.value.validate();
    const res = await createMatch(form);
    ElMessage.success(res.message);
    visible.value = false;
    
    // 🔥 修复：获取最新的对手名称（从friendList中根据form.opponent_id查找）
    const targetFriend = friendList.value.find(item => item.friend.id === form.opponent_id);
    const latestOpponentName = targetFriend?.friend.username || targetFriend?.friend.nickname || props.opponentName;
    
    // 跳转到记分页面，携带比赛ID和选手信息
    router.push({
      path: '/match/score',
      query: {
        matchId: res.match.id,
        creatorId: props.currentUser.id,
        creatorName: props.currentUser.username,
        opponentId: form.opponent_id, // 改用子组件中最新选中的对手ID
        opponentName: latestOpponentName // 改用最新的对手名称
      }
    });
  } catch (error) {
    const backendError = error.response?.data?.non_field_errors?.[0] 
                     || error.response?.data?.error 
                     || '创建比赛失败';
    ElMessage.error(backendError);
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
  open: async() => { 
    visible.value = true 
    form.opponent_id = props.opponentId;
    matchForm.opponentId = props.opponentId;
    await nextTick();
    loadFriendList();
    matchForm.mode = 'zhongba'
    matchForm.rounds = ''
    matchForm.isHandicap = false
    // 重置让球相关字段
    form.handicap_user_id = null
    form.handicapped_user_id = null
    form.handicap_num = null
  }
})
</script>

<style scoped>
.el-collapse { margin-top: 10px; }
</style>