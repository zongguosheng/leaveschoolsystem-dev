<template>
  <div class="student-chatbot">
    <div class="page-header">
      <el-icon class="back-btn" @click="goBack"><ArrowLeft /></el-icon>
      <h2>离校小助手</h2>
    </div>

    <div class="chat-container">
      <div class="chat-messages" ref="messagesContainer">
        <div v-for="(message, index) in messages" :key="index" class="message" :class="message.type">
          <div v-if="message.type === 'bot'" class="avatar">🤖</div>
          <div class="content">
            <div class="text">{{ message.text }}</div>
            <div v-if="message.quickReplies" class="quick-replies">
              <div
                v-for="reply in message.quickReplies"
                :key="reply"
                class="quick-reply"
                @click="handleQuickReply(reply)"
              >
                {{ reply }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-input">
        <el-input
          v-model="inputMessage"
          placeholder="输入您的问题..."
          @keyup.enter="sendMessage"
        >
          <template #append>
            <el-button type="primary" @click="sendMessage">
              <el-icon><Position /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>

      <div class="hot-questions">
        <span class="label">热门问题：</span>
        <div class="questions">
          <span
            v-for="q in hotQuestions"
            :key="q"
            class="question-tag"
            @click="handleQuickReply(q)"
          >
            {{ q }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const messagesContainer = ref<HTMLElement>()
const inputMessage = ref('')

const messages = ref([
  {
    type: 'bot',
    text: '您好！我是离校小助手，有什么可以帮助您的吗？您可以选择下面的热门问题，或者直接输入您的问题。',
    quickReplies: ['离校流程是什么？', '有欠费能离校吗？', '图书逾期怎么办？', '退寝需要什么？']
  }
])

const hotQuestions = ref([
  '离校流程',
  '费用查询',
  '图书归还',
  '退寝办理',
  '办结单下载'
])

const goBack = () => {
  router.back()
}

const sendMessage = () => {
  if (!inputMessage.value.trim()) return

  // 添加用户消息
  messages.value.push({
    type: 'user',
    text: inputMessage.value
  })

  const userQuestion = inputMessage.value
  inputMessage.value = ''

  // 模拟机器人回复
  setTimeout(() => {
    const reply = getBotReply(userQuestion)
    messages.value.push(reply)
    scrollToBottom()
  }, 500)

  scrollToBottom()
}

const handleQuickReply = (reply: string) => {
  messages.value.push({
    type: 'user',
    text: reply
  })

  setTimeout(() => {
    const botReply = getBotReply(reply)
    messages.value.push(botReply)
    scrollToBottom()
  }, 500)

  scrollToBottom()
}

const getBotReply = (question: string) => {
  const replies: Record<string, any> = {
    '离校流程是什么？': {
      type: 'bot',
      text: '离校流程包括以下环节：\n1. 信息确认 - 核对个人基础信息\n2. 财务缴费 - 缴纳各类费用\n3. 图书归还 - 归还图书并结清费用\n4. 退寝办理 - 办理宿舍退宿\n5. 办结单 - 获取电子办结凭证\n\n您可以按顺序办理各环节。',
      quickReplies: ['有欠费能离校吗？', '图书逾期怎么办？']
    },
    '有欠费能离校吗？': {
      type: 'bot',
      text: '不可以。需要缴清所有欠费后才能继续办理后续离校手续。您可以：\n1. 在"财务缴费"页面查看欠费明细\n2. 通过在线支付或前往财务处缴费\n3. 缴费后系统会自动更新状态',
      quickReplies: ['费用查询', '在线支付']
    },
    '图书逾期怎么办？': {
      type: 'bot',
      text: '图书逾期处理流程：\n1. 前往图书馆一楼服务台\n2. 缴纳逾期费用（0.1元/天/本）\n3. 归还图书\n4. 办理完成后系统自动更新状态\n\n地址：图书馆一楼大厅\n电话：0571-88888888',
      quickReplies: ['图书馆地址', '逾期费用']
    }
  }

  return replies[question] || {
    type: 'bot',
    text: '抱歉，我没有理解您的问题。您可以换个方式描述，或输入"人工"联系客服人员。',
    quickReplies: ['人工客服', '常见问题']
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}
</script>

<style scoped lang="scss">
.student-chatbot {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;

  .page-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px;
    background: #fff;
    border-bottom: 1px solid #e4e7ed;

    .back-btn {
      font-size: 24px;
      cursor: pointer;
      color: #606266;

      &:hover {
        color: #409EFF;
      }
    }

    h2 {
      margin: 0;
      font-size: 18px;
    }
  }

  .chat-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .chat-messages {
      flex: 1;
      padding: 16px;
      overflow-y: auto;

      .message {
        display: flex;
        margin-bottom: 16px;

        &.bot {
          .avatar {
            width: 36px;
            height: 36px;
            background: #409EFF;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 12px;
            flex-shrink: 0;
          }

          .content {
            background: #fff;
            padding: 12px;
            border-radius: 8px;
            max-width: 80%;

            .text {
              white-space: pre-line;
            }

            .quick-replies {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;
              margin-top: 12px;

              .quick-reply {
                padding: 6px 12px;
                background: #f0f9ff;
                border: 1px solid #409EFF;
                border-radius: 16px;
                color: #409EFF;
                font-size: 13px;
                cursor: pointer;

                &:hover {
                  background: #409EFF;
                  color: #fff;
                }
              }
            }
          }
        }

        &.user {
          flex-direction: row-reverse;

          .content {
            background: #409EFF;
            color: #fff;
            padding: 12px;
            border-radius: 8px;
            max-width: 80%;
          }
        }
      }
    }

    .chat-input {
      padding: 12px 16px;
      background: #fff;
      border-top: 1px solid #e4e7ed;
    }

    .hot-questions {
      display: flex;
      padding: 12px 16px;
      background: #fff;
      border-top: 1px solid #e4e7ed;
      font-size: 13px;

      .label {
        color: #909399;
        flex-shrink: 0;
        margin-right: 8px;
      }

      .questions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;

        .question-tag {
          padding: 4px 10px;
          background: #f5f7fa;
          border-radius: 12px;
          color: #606266;
          cursor: pointer;

          &:hover {
            background: #e4e7ed;
          }
        }
      }
    }
  }
}
</style>
