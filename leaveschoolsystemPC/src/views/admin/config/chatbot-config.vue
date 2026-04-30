<template>
  <div class="chatbot-config">
    <PageTitle title="小助手配置" description="配置智能问答机器人的知识库、机器人设置和测试对话" />

    <!-- Tab页签 -->
    <el-card class="tab-card">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 知识库管理 -->
        <el-tab-pane label="知识库管理" name="knowledge">
          <div class="tab-content">
            <div class="section-header">
              <span class="section-title">知识库管理</span>
              <div class="header-actions">
                <el-input v-model="searchKeyword" placeholder="搜索问题" style="width: 200px; margin-right: 12px;" />
                <el-button type="primary" @click="handleAddQuestion">
                  <el-icon><Plus /></el-icon>添加问答
                </el-button>
              </div>
            </div>

            <el-table :data="filteredQuestions" border stripe>
              <el-table-column type="index" label="序号" width="60" />
              <el-table-column prop="question" label="问题" min-width="200" show-overflow-tooltip />
              <el-table-column prop="answer" label="答案" min-width="300" show-overflow-tooltip />
              <el-table-column prop="category" label="分类" width="120">
                <template #default="{ row }">
                  <el-tag>{{ row.category }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="hot" label="热度" width="80">
                <template #default="{ row }">
                  <el-tag type="info">{{ row.hot }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="enabled" label="启用" width="80">
                <template #default="{ row }">
                  <el-switch v-model="row.enabled" size="small" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="{ row, $index }">
                  <el-button link type="primary" @click="handleEditQuestion(row)">编辑</el-button>
                  <el-button link type="danger" @click="handleDeleteQuestion($index)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 机器人设置 -->
        <el-tab-pane label="机器人设置" name="bot">
          <div class="tab-content">
            <el-row :gutter="24">
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>基础设置</span>
                  </template>
                  <el-form :model="botConfig" label-width="120px">
                    <el-form-item label="机器人名称">
                      <el-input v-model="botConfig.name" />
                    </el-form-item>
                    <el-form-item label="欢迎语">
                      <el-input v-model="botConfig.welcome" type="textarea" rows="3" />
                    </el-form-item>
                    <el-form-item label="未知回复">
                      <el-input v-model="botConfig.unknownReply" type="textarea" rows="2" />
                    </el-form-item>
                    <el-form-item label="转人工关键词">
                      <el-select v-model="botConfig.transferKeywords" multiple style="width: 100%">
                        <el-option label="人工" value="人工" />
                        <el-option label="客服" value="客服" />
                        <el-option label="转人工" value="转人工" />
                        <el-option label="找老师" value="找老师" />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="是否启用">
                      <el-switch v-model="botConfig.enabled" />
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>常见问题设置</span>
                  </template>
                  <el-form label-width="120px">
                    <el-form-item label="热门问题">
                      <el-select v-model="hotQuestions" multiple style="width: 100%">
                        <el-option
                          v-for="q in questionList"
                          :key="q.id"
                          :label="q.question"
                          :value="q.id"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="推荐问题">
                      <el-select v-model="recommendQuestions" multiple style="width: 100%">
                        <el-option
                          v-for="q in questionList"
                          :key="q.id"
                          :label="q.question"
                          :value="q.id"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="快捷入口">
                      <el-select v-model="quickQuestions" multiple filterable allow-create style="width: 100%" placeholder="输入自定义快捷问题" />
                    </el-form-item>
                    <el-divider />
                    <el-form-item label="自动回复设置">
                      <el-checkbox v-model="botConfig.autoReplyEnabled">开启自动回复</el-checkbox>
                    </el-form-item>
                    <el-form-item label="回复间隔">
                      <el-slider v-model="botConfig.replyDelay" :min="0" :max="3000" :step="100" show-stops />
                      <span class="slider-tip">{{ botConfig.replyDelay }}ms</span>
                    </el-form-item>
                  </el-form>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 测试对话 -->
        <el-tab-pane label="测试对话" name="chat">
          <div class="tab-content">
            <el-row :gutter="24">
              <el-col :span="16">
                <el-card class="chat-card">
                  <template #header>
                    <div class="chat-header">
                      <span>对话测试</span>
                      <el-button type="primary" link @click="clearChat">
                        <el-icon><Delete /></el-icon>清空对话
                      </el-button>
                    </div>
                  </template>
                  <div class="chat-container" ref="chatContainer">
                    <div v-for="(msg, index) in chatMessages" :key="index" class="message" :class="msg.type">
                      <div class="avatar">{{ msg.type === 'bot' ? '🤖' : '👤' }}</div>
                      <div class="content">
                        <div class="text">{{ msg.content }}</div>
                        <div class="time">{{ msg.time }}</div>
                      </div>
                    </div>
                    <div v-if="isTyping" class="message bot typing">
                      <div class="avatar">🤖</div>
                      <div class="content">
                        <el-icon class="typing-icon"><Loading /></el-icon>
                      </div>
                    </div>
                  </div>
                  <div class="chat-input-area">
                    <el-input
                      v-model="testMessage"
                      placeholder="输入测试消息..."
                      @keyup.enter="sendMessage"
                    >
                      <template #append>
                        <el-button type="primary" @click="sendMessage">
                          <el-icon><Position /></el-icon>发送
                        </el-button>
                      </template>
                    </el-input>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card>
                  <template #header>
                    <span>快捷测试</span>
                  </template>
                  <div class="quick-test-list">
                    <div class="quick-test-item" v-for="(q, index) in quickTestQuestions" :key="index" @click="quickSend(q)">
                      {{ q }}
                    </div>
                  </div>
                  <el-divider />
                  <div class="test-tips">
                    <h4>测试提示</h4>
                    <ul>
                      <li>输入"人工"测试转人工功能</li>
                      <li>输入常见问题测试匹配</li>
                      <li>输入随机内容测试未知回复</li>
                    </ul>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 保存按钮 -->
    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">
        <el-icon><Check /></el-icon>保存配置
      </el-button>
    </div>

    <!-- 问答表单弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑问答' : '添加问答'" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="问题" prop="question">
          <el-input v-model="form.question" placeholder="请输入问题" />
        </el-form-item>
        <el-form-item label="答案" prop="answer">
          <el-input v-model="form.answer" type="textarea" rows="5" placeholder="请输入答案" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" style="width: 100%">
            <el-option label="流程" value="流程" />
            <el-option label="财务" value="财务" />
            <el-option label="退寝" value="退寝" />
            <el-option label="图书" value="图书" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="相似问题">
          <el-select v-model="form.similarQuestions" multiple filterable allow-create style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import PageTitle from '@/components/common/page-title.vue'
import { Plus, Check, Delete, Position, Loading } from '@element-plus/icons-vue'

interface QuestionItem {
  id: number
  question: string
  answer: string
  category: string
  hot: number
  enabled: boolean
  similarQuestions: string[]
}

interface ChatMessage {
  type: 'bot' | 'user'
  content: string
  time: string
}

const activeTab = ref('knowledge')
const searchKeyword = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const currentEditIndex = ref(-1)
const chatContainer = ref<HTMLElement>()
const testMessage = ref('')
const isTyping = ref(false)
const quickQuestions = ref<string[]>(['离校流程是什么', '怎么退寝', '图书逾期怎么办'])

const botConfig = reactive({
  name: '离校小助手',
  welcome: '您好！我是离校小助手，有什么可以帮助您的吗？',
  unknownReply: '抱歉，我没有理解您的问题。您可以换个方式描述，或输入"人工"联系客服人员。',
  transferKeywords: ['人工', '客服', '转人工'],
  enabled: true,
  autoReplyEnabled: true,
  replyDelay: 500
})

const questionList = ref<QuestionItem[]>([
  { id: 1, question: '离校流程是什么？', answer: '离校流程包括：1.信息确认 2.财务缴费 3.图书归还 4.退寝办理 5.领取办结单', category: '流程', hot: 1250, enabled: true, similarQuestions: ['怎么办理离校', '离校要做什么'] },
  { id: 2, question: '有欠费可以办理离校吗？', answer: '不可以。需要缴清所有欠费后才能继续办理后续离校手续。', category: '财务', hot: 980, enabled: true, similarQuestions: ['欠费怎么办', '学费没交能离校吗'] },
  { id: 3, question: '图书逾期怎么办？', answer: '请到图书馆一楼服务台缴纳逾期费用，归还图书后即可办理离校。', category: '图书', hot: 756, enabled: true, similarQuestions: ['书没还怎么办', '图书欠费'] },
  { id: 4, question: '退寝需要什么材料？', answer: '需要携带：1.学生证 2.宿舍钥匙 3.家具设备检查单', category: '退寝', hot: 543, enabled: true, similarQuestions: ['退宿舍流程', '怎么退寝'] },
  { id: 5, question: '办结单在哪里查看？', answer: '完成所有离校环节后，在"离校办结单"页面可以查看和下载电子凭证。', category: '流程', hot: 432, enabled: true, similarQuestions: ['电子凭证在哪', '怎么下载办结单'] }
])

const hotQuestions = ref([1, 2, 3])
const recommendQuestions = ref([1, 4, 5])

const quickTestQuestions = [
  '离校流程是什么？',
  '有欠费可以办理离校吗？',
  '图书逾期怎么办？',
  '人工',
  '你好'
]

const chatMessages = ref<ChatMessage[]>([
  { type: 'bot', content: botConfig.welcome, time: new Date().toLocaleTimeString() }
])

const filteredQuestions = computed(() => {
  if (!searchKeyword.value) return questionList.value
  return questionList.value.filter(q => q.question.includes(searchKeyword.value))
})

const form = reactive({
  question: '',
  answer: '',
  category: '流程',
  similarQuestions: [] as string[]
})

const rules = {
  question: [{ required: true, message: '请输入问题', trigger: 'blur' }],
  answer: [{ required: true, message: '请输入答案', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

const sendMessage = () => {
  if (!testMessage.value.trim()) return

  chatMessages.value.push({
    type: 'user',
    content: testMessage.value,
    time: new Date().toLocaleTimeString()
  })

  const userMsg = testMessage.value
  testMessage.value = ''
  scrollToBottom()

  // 模拟机器人回复
  isTyping.value = true
  setTimeout(() => {
    isTyping.value = false
    const reply = getBotReply(userMsg)
    chatMessages.value.push({
      type: 'bot',
      content: reply,
      time: new Date().toLocaleTimeString()
    })
    scrollToBottom()
  }, botConfig.replyDelay + 300)
}

const quickSend = (msg: string) => {
  testMessage.value = msg
  sendMessage()
}

const getBotReply = (msg: string): string => {
  // 转人工关键词
  if (botConfig.transferKeywords.some(k => msg.includes(k))) {
    return '正在为您转接人工客服，请稍候...'
  }

  // 匹配知识库
  const matched = questionList.value.find(q =>
    q.enabled && (
      q.question.includes(msg) ||
      msg.includes(q.question.replace(/[？?]/g, '')) ||
      q.similarQuestions.some(sq => msg.includes(sq))
    )
  )

  if (matched) {
    matched.hot++
    return matched.answer
  }

  return botConfig.unknownReply
}

const clearChat = () => {
  chatMessages.value = [
    { type: 'bot', content: botConfig.welcome, time: new Date().toLocaleTimeString() }
  ]
}

const handleAddQuestion = () => {
  isEdit.value = false
  currentEditIndex.value = -1
  Object.assign(form, { question: '', answer: '', category: '流程', similarQuestions: [] })
  dialogVisible.value = true
}

const handleEditQuestion = (row: QuestionItem) => {
  isEdit.value = true
  currentEditIndex.value = questionList.value.findIndex(q => q.id === row.id)
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDeleteQuestion = (index: number) => {
  questionList.value.splice(index, 1)
  ElMessage.success('删除成功')
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  if (isEdit.value && currentEditIndex.value >= 0) {
    questionList.value[currentEditIndex.value] = { ...questionList.value[currentEditIndex.value], ...form }
  } else {
    questionList.value.push({ id: Date.now(), ...form, hot: 0, enabled: true })
  }
  ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
  dialogVisible.value = false
}

const handleSave = () => {
  ElMessage.success('配置保存成功')
}
</script>

<style scoped>
.chatbot-config .tab-card {
  margin-top: var(--spacing-md);
}

.chatbot-config .tab-content {
  padding: var(--spacing-md);
  min-height: 400px;
}

.chatbot-config .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.chatbot-config .section-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.chatbot-config .slider-tip {
  margin-left: var(--spacing-sm);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.chatbot-config .chat-card {
  height: 500px;
  display: flex;
  flex-direction: column;
}

.chatbot-config .chat-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
}

.chatbot-config .chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chatbot-config .chat-container {
  flex: 1;
  padding: var(--spacing-md);
  overflow-y: auto;
  background: var(--bg-page);
}

.chatbot-config .chat-container .message {
  display: flex;
  margin-bottom: var(--spacing-md);
  gap: var(--spacing-sm);
}

.chatbot-config .chat-container .message.bot {
  justify-content: flex-start;
}

.chatbot-config .chat-container .message.user {
  justify-content: flex-end;
}

.chatbot-config .chat-container .message .avatar {
  width: 36px;
  height: 36px;
  background: var(--color-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: var(--font-size-lg);
}

.chatbot-config .chat-container .message.bot .content {
  background: var(--bg-card);
  padding: 12px;
  border-radius: var(--radius-medium);
  max-width: 70%;
  box-shadow: var(--shadow-base);
}

.chatbot-config .chat-container .message.user .content {
  background: var(--color-primary);
  color: #fff;
  padding: 12px;
  border-radius: var(--radius-medium);
  max-width: 70%;
  text-align: right;
}

.chatbot-config .chat-container .message .content .time {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 4px;
}

.chatbot-config .chat-container .message.user .content .time {
  color: rgba(255, 255, 255, 0.7);
}

.chatbot-config .chat-container .message.typing .typing-icon {
  font-size: var(--font-size-lg);
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.chatbot-config .chat-input-area {
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
  background: var(--bg-card);
}

.chatbot-config .quick-test-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.chatbot-config .quick-test-list .quick-test-item {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-page);
  border-radius: var(--radius-small);
  cursor: pointer;
  font-size: var(--font-size-sm);
  transition: all var(--transition-base);
}

.chatbot-config .quick-test-list .quick-test-item:hover {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.chatbot-config .test-tips {
  font-size: var(--font-size-sm);
}

.chatbot-config .test-tips h4 {
  margin: 0 0 var(--spacing-sm) 0;
  color: var(--color-text-primary);
}

.chatbot-config .test-tips ul {
  margin: 0;
  padding-left: var(--spacing-lg);
  color: var(--color-text-secondary);
}

.chatbot-config .test-tips li {
  margin-bottom: var(--spacing-xs);
}

.chatbot-config .footer-actions {
  margin-top: var(--spacing-lg);
  text-align: center;
}
</style>
