<template>
  <div class="chatbot-config">
    <PageTitle title="离校小助手管理" description="配置智能问答机器人的知识库和回复规则" />

    <el-row :gutter="24">
      <!-- 知识库管理 -->
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>知识库管理</span>
              <div>
                <el-input v-model="searchKeyword" placeholder="搜索问题" style="width: 200px; margin-right: 12px;" />
                <el-button type="primary" @click="handleAddQuestion">
                  <el-icon><Plus /></el-icon>添加问答
                </el-button>
              </div>
            </div>
          </template>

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
        </el-card>

        <el-card style="margin-top: 16px">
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
          </el-form>
        </el-card>
      </el-col>

      <!-- 机器人设置 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>机器人设置</span>
          </template>

          <el-form :model="botConfig" label-width="100px">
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

        <el-card style="margin-top: 16px">
          <template #header>
            <span>测试对话</span>
          </template>

          <div class="chat-preview">
            <div class="chat-messages">
              <div class="message bot">
                <div class="avatar">🤖</div>
                <div class="content">{{ botConfig.welcome }}</div>
              </div>
              <div class="message user">
                <div class="content">离校流程是什么？</div>
              </div>
              <div class="message bot">
                <div class="avatar">🤖</div>
                <div class="content">离校流程包括：1.信息确认 2.财务缴费 3.图书归还 4.退寝办理 5.领取办结单</div>
              </div>
            </div>
            <div class="chat-input">
              <el-input placeholder="输入测试消息...">
                <template #append>
                  <el-button>发送</el-button>
                </template>
              </el-input>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="footer-actions">
      <el-button type="primary" size="large" @click="handleSave">保存配置</el-button>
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
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import PageTitle from '@/components/common/PageTitle.vue'

const searchKeyword = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const currentEditIndex = ref(-1)

const botConfig = reactive({
  name: '离校小助手',
  welcome: '您好！我是离校小助手，有什么可以帮助您的吗？',
  unknownReply: '抱歉，我没有理解您的问题。您可以换个方式描述，或输入"人工"联系客服人员。',
  transferKeywords: ['人工', '客服', '转人工'],
  enabled: true
})

const questionList = ref([
  { id: 1, question: '离校流程是什么？', answer: '离校流程包括：1.信息确认 2.财务缴费 3.图书归还 4.退寝办理 5.领取办结单', category: '流程', hot: 1250, enabled: true, similarQuestions: ['怎么办理离校', '离校要做什么'] },
  { id: 2, question: '有欠费可以办理离校吗？', answer: '不可以。需要缴清所有欠费后才能继续办理后续离校手续。', category: '财务', hot: 980, enabled: true, similarQuestions: ['欠费怎么办', '学费没交能离校吗'] },
  { id: 3, question: '图书逾期怎么办？', answer: '请到图书馆一楼服务台缴纳逾期费用，归还图书后即可办理离校。', category: '图书', hot: 756, enabled: true, similarQuestions: ['书没还怎么办', '图书欠费'] },
  { id: 4, question: '退寝需要什么材料？', answer: '需要携带：1.学生证 2.宿舍钥匙 3.家具设备检查单', category: '退寝', hot: 543, enabled: true, similarQuestions: ['退宿舍流程', '怎么退寝'] },
  { id: 5, question: '办结单在哪里查看？', answer: '完成所有离校环节后，在"离校办结单"页面可以查看和下载电子凭证。', category: '流程', hot: 432, enabled: true, similarQuestions: ['电子凭证在哪', '怎么下载办结单'] }
])

const hotQuestions = ref([1, 2, 3])
const recommendQuestions = ref([1, 4, 5])

const filteredQuestions = computed(() => {
  if (!searchKeyword.value) return questionList.value
  return questionList.value.filter(q => q.question.includes(searchKeyword.value))
})

const form = reactive({
  question: '',
  answer: '',
  category: '流程',
  similarQuestions: []
})

const rules = {
  question: [{ required: true, message: '请输入问题', trigger: 'blur' }],
  answer: [{ required: true, message: '请输入答案', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const handleAddQuestion = () => {
  isEdit.value = false
  currentEditIndex.value = -1
  Object.assign(form, { question: '', answer: '', category: '流程', similarQuestions: [] })
  dialogVisible.value = true
}

const handleEditQuestion = (row: any) => {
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

<style scoped lang="scss">
.chatbot-config {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chat-preview {
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    overflow: hidden;

    .chat-messages {
      height: 300px;
      padding: 16px;
      overflow-y: auto;
      background: #f5f7fa;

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
            max-width: 70%;
          }
        }

        &.user {
          flex-direction: row-reverse;

          .content {
            background: #409EFF;
            color: #fff;
            padding: 12px;
            border-radius: 8px;
            max-width: 70%;
          }
        }
      }
    }

    .chat-input {
      padding: 12px;
      background: #fff;
      border-top: 1px solid #e4e7ed;
    }
  }

  .footer-actions {
    margin-top: 24px;
    text-align: center;
  }
}
</style>
