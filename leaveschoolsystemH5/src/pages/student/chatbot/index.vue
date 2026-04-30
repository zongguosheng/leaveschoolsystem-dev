<template>
  <view class="chatbot-page">
    <view class="chat-header">
      <text class="title">离校小助手</text>
      <text class="subtitle">智能问答，自助解答离校相关问题</text>
    </view>

    <!-- 常见问题 -->
    <view class="faq-section card" v-if="showFAQ">
      <view class="section-title">常见问题</view>
      <view class="faq-list">
        <view
          class="faq-item"
          v-for="(item, index) in faqList"
          :key="index"
          @click="selectFAQ(item)"
        >
          <text class="icon">💬</text>
          <text class="text">{{ item.question }}</text>
        </view>
      </view>
    </view>

    <!-- 聊天区域 -->
    <view class="chat-container" id="chat-container">
      <view
        v-for="(msg, index) in messages"
        :key="index"
        class="message"
        :class="msg.type"
      >
        <view class="avatar">
          <text class="icon">{{ msg.type === 'user' ? '👤' : '🤖' }}</text>
        </view>
        <view class="content">
          <text class="text">{{ msg.content }}</text>
          <view class="quick-actions" v-if="msg.actions && msg.actions.length">
            <view
              class="action-btn"
              v-for="(action, i) in msg.actions"
              :key="i"
              @click="handleAction(action)"
            >
              {{ action.text }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 输入区域 -->
    <view class="input-section">
      <view class="input-wrap">
        <input
          class="input"
          v-model="inputMessage"
          placeholder="请输入您的问题..."
          confirm-type="send"
          @confirm="sendMessage"
        />
        <view class="send-btn" @click="sendMessage">
          <text class="icon">📤</text>
        </view>
      </view>
      <view class="quick-questions">
        <text
          class="quick-tag"
          v-for="(tag, index) in quickTags"
          :key="index"
          @click="quickSend(tag)"
        >
          {{ tag }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'

interface Message {
  type: 'user' | 'bot'
  content: string
  actions?: Array<{ text: string; action: string }>
  timestamp?: number
}

const inputMessage = ref('')
const showFAQ = ref(true)
const messages = ref<Message[]>([
  {
    type: 'bot',
    content: '您好！我是离校小助手，请问有什么可以帮助您的？',
    timestamp: Date.now()
  }
])

const faqList = ref([
  { question: '离校办理需要哪些材料？', answer: '一般需要身份证、学生证等材料。' },
  { question: '退寝流程是怎样的？', answer: '退寝流程：1.清空个人物品 2.宿管检查 3.办理退宿手续。' },
  { question: '财务欠费怎么查询？', answer: '可以在离校办理页面查看财务模块的欠费情况。' },
  { question: '延迟离校怎么申请？', answer: '请联系辅导员或宿管办理延迟离校登记。' },
  { question: '办结单什么时候可以领取？', answer: '所有离校环节完成后，系统会自动生成电子办结单。' }
])

const quickTags = ref([
  '离校流程',
  '退寝办理',
  '财务清算',
  '图书归还',
  '延迟离校'
])

const selectFAQ = (item: any) => {
  showFAQ.value = false
  addMessage('user', item.question)
  setTimeout(() => {
    addMessage('bot', item.answer)
  }, 500)
}

const sendMessage = () => {
  if (!inputMessage.value.trim()) return

  const msg = inputMessage.value.trim()
  addMessage('user', msg)
  inputMessage.value = ''

  // 模拟智能回复
  setTimeout(() => {
    handleBotReply(msg)
  }, 800)
}

const quickSend = (tag: string) => {
  addMessage('user', tag)
  setTimeout(() => {
    handleBotReply(tag)
  }, 800)
}

const handleBotReply = (msg: string) => {
  let reply = ''
  let actions: Array<{ text: string; action: string }> = []

  if (msg.includes('退寝')) {
    reply = '退寝办理流程：\n1. 清空个人物品\n2. 联系宿管检查\n3. 办理退宿手续\n4. 完成退宿确认'
    actions = [
      { text: '去办理退寝', action: 'goCheckout' },
      { text: '联系宿管', action: 'contactManager' }
    ]
  } else if (msg.includes('财务') || msg.includes('欠费')) {
    reply = '您可以在"离校办理"页面查看财务模块的欠费情况。如有欠费，请尽快完成缴费。'
    actions = [
      { text: '查看财务模块', action: 'goFinance' }
    ]
  } else if (msg.includes('图书')) {
    reply = '请前往图书馆归还所有借阅图书，并确认无逾期欠费。'
  } else if (msg.includes('延迟')) {
    reply = '如需延迟离校，请联系您的辅导员或宿管进行登记。'
    actions = [
      { text: '联系辅导员', action: 'contactTeacher' }
    ]
  } else if (msg.includes('流程')) {
    reply = '离校办理流程包括：\n1. 信息确认\n2. 财务清算\n3. 图书归还\n4. 宿舍退宿\n5. 领取办结单'
  } else {
    reply = '抱歉，我不太理解您的问题。您可以尝试询问：\n• 离校办理流程\n• 退寝办理\n• 财务清算\n• 图书归还'
  }

  addMessage('bot', reply, actions)
}

const addMessage = (type: 'user' | 'bot', content: string, actions?: Array<{ text: string; action: string }>) => {
  messages.value.push({
    type,
    content,
    actions,
    timestamp: Date.now()
  })
  scrollToBottom()
}

const scrollToBottom = () => {
  nextTick(() => {
    const container = document?.getElementById?.('chat-container')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  })
}

const handleAction = (action: { text: string; action: string }) => {
  switch (action.action) {
    case 'goCheckout':
      uni.navigateTo({ url: '/pages/student/checkout/index' })
      break
    case 'goFinance':
      uni.navigateTo({ url: '/pages/student/process/index' })
      break
    case 'contactManager':
      uni.makePhoneCall({ phoneNumber: '13888888888' })
      break
    case 'contactTeacher':
      uni.makePhoneCall({ phoneNumber: '13999999999' })
      break
  }
}

onMounted(() => {
  // 初始化
})
</script>

<style lang="scss" scoped>
.chatbot-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 240rpx;
}

.chat-header {
  background: linear-gradient(180deg, #07c160 0%, #05b057 100%);
  padding: 60rpx 32rpx 40rpx;

  .title {
    font-size: 40rpx;
    font-weight: 600;
    color: #fff;
    margin-bottom: 12rpx;
  }

  .subtitle {
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
}

.faq-section {
  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 24rpx;
  }

  .faq-list {
    .faq-item {
      display: flex;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .icon {
        font-size: 32rpx;
        margin-right: 16rpx;
      }

      .text {
        flex: 1;
        font-size: 28rpx;
        color: #333;
      }

      &:active {
        opacity: 0.7;
      }
    }
  }
}

.chat-container {
  padding: 24rpx;
  min-height: 400rpx;

  .message {
    display: flex;
    margin-bottom: 32rpx;

    &.user {
      flex-direction: row-reverse;

      .avatar {
        margin-left: 16rpx;
        margin-right: 0;
      }

      .content {
        background: #07c160;
        color: #fff;
      }
    }

    &.bot {
      .content {
        background: #fff;
        color: #333;
      }
    }

    .avatar {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16rpx;

      .icon {
        font-size: 40rpx;
      }
    }

    .content {
      max-width: 70%;
      padding: 24rpx;
      border-radius: 16rpx;
      font-size: 28rpx;
      line-height: 1.6;

      .quick-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 16rpx;
        margin-top: 16rpx;
        padding-top: 16rpx;
        border-top: 1rpx solid rgba(0, 0, 0, 0.05);

        .action-btn {
          padding: 12rpx 24rpx;
          background: rgba(7, 193, 96, 0.1);
          color: #07c160;
          border-radius: 8rpx;
          font-size: 26rpx;
        }
      }
    }
  }
}

.input-section {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  padding: 24rpx 32rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);

  .input-wrap {
    display: flex;
    align-items: center;
    gap: 16rpx;

    .input {
      flex: 1;
      height: 80rpx;
      background: #f5f5f5;
      border-radius: 40rpx;
      padding: 0 32rpx;
      font-size: 28rpx;
    }

    .send-btn {
      width: 80rpx;
      height: 80rpx;
      background: #07c160;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .icon {
        font-size: 36rpx;
      }
    }
  }

  .quick-questions {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    margin-top: 16rpx;

    .quick-tag {
      padding: 12rpx 24rpx;
      background: #f5f5f5;
      border-radius: 24rpx;
      font-size: 26rpx;
      color: #666;
    }
  }
}
</style>
