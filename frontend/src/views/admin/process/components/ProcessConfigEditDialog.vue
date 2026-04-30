<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑流程配置' : '新建流程配置'"
    width="1000px"
    :close-on-click-modal="false"
  >
    <div class="process-edit-dialog">
      <!-- 基础信息 -->
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="流程名称" prop="name">
              <el-input v-model="form.name" placeholder="如：本科生离校流程" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学生类型" prop="studentType">
              <el-radio-group v-model="form.studentType">
                <el-radio-button value="undergraduate">本科生</el-radio-button>
                <el-radio-button value="postgraduate">研究生</el-radio-button>
                <el-radio-button value="all">全部</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属批次">
              <el-select v-model="form.batchId" clearable placeholder="不指定则适用于所有批次" style="width: 100%">
                <el-option
                  v-for="batch in batchList"
                  :key="batch.id"
                  :label="batch.name"
                  :value="batch.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否默认">
              <el-switch
                v-model="form.isDefault"
                :active-value="1"
                :inactive-value="0"
                inline-prompt
                active-text="是"
                inactive-text="否"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="流程说明">
          <el-input v-model="form.description" type="textarea" rows="2" placeholder="流程配置说明" />
        </el-form-item>
      </el-form>

      <el-divider />

      <!-- 分组管理 -->
      <div class="groups-section">
        <div class="section-header">
          <h4>流程分组配置</h4>
          <el-button type="primary" size="small" @click="addGroup">
            <el-icon><Plus /></el-icon>添加分组
          </el-button>
        </div>

        <div class="groups-list">
          <el-collapse v-model="activeGroups">
            <el-collapse-item
              v-for="(group, gIndex) in form.groups"
              :key="group.id"
              :name="group.id"
              class="group-collapse-item"
            >
              <template #title>
                <div class="group-title">
                  <span class="group-index">{{ gIndex + 1 }}</span>
                  <span class="group-name">{{ group.name || '未命名分组' }}</span>
                  <span class="group-nodes-count">({{ group.nodes?.length || 0 }}个节点)</span>
                  <el-tag v-if="gIndex === 0" type="success" size="small" effect="plain">开始</el-tag>
                  <el-tag v-if="gIndex === form.groups.length - 1" type="danger" size="small" effect="plain">结束</el-tag>
                </div>
              </template>

              <div class="group-content">
                <div class="group-toolbar">
                  <el-input v-model="group.name" placeholder="分组名称" style="width: 200px" />
                  <el-input v-model="group.description" placeholder="分组说明" style="width: 300px; margin-left: 12px;" />
                  <div class="group-actions">
                    <el-button
                      type="primary"
                      link
                      :disabled="gIndex === 0"
                      @click="moveGroup(gIndex, -1)"
                    >
                      <el-icon><Top /></el-icon>上移
                    </el-button>
                    <el-button
                      type="primary"
                      link
                      :disabled="gIndex === form.groups.length - 1"
                      @click="moveGroup(gIndex, 1)"
                    >
                      <el-icon><Bottom /></el-icon>下移
                    </el-button>
                    <el-button type="danger" link @click="removeGroup(gIndex)">
                      <el-icon><Delete /></el-icon>删除
                    </el-button>
                  </div>
                </div>

                <!-- 节点列表 -->
                <div class="nodes-list">
                  <div
                    v-for="(node, nIndex) in group.nodes"
                    :key="node.id"
                    class="node-item"
                    :class="{ required: node.isRequired }"
                  >
                    <div class="node-sort">
                      <el-icon class="drag-handle"><Rank /></el-icon>
                      <span class="node-index">{{ nIndex + 1 }}</span>
                    </div>
                    <div class="node-icon" :style="{ backgroundColor: node.color }">
                      <el-icon><component :is="node.icon" /></el-icon>
                    </div>
                    <div class="node-info">
                      <div class="node-name">{{ node.name }}</div>
                      <div class="node-code">{{ node.code }}</div>
                    </div>
                    <div class="node-config">
                      <el-tooltip content="是否必须完成">
                        <el-switch
                          v-model="node.isRequired"
                          inline-prompt
                          active-text="必填"
                          inactive-text="选填"
                          size="small"
                        />
                      </el-tooltip>
                    </div>
                    <div class="node-actions">
                      <el-button type="primary" link @click="editNode(group, node)">
                        <el-icon><Edit /></el-icon>
                      </el-button>
                      <el-button type="danger" link @click="removeNode(group, nIndex)">
                        <el-icon><Delete /></el-icon>
                      </el-button>
                    </div>
                  </div>

                  <el-button
                    type="primary"
                    plain
                    class="add-node-btn"
                    @click="openNodeSelector(group)"
                  >
                    <el-icon><Plus /></el-icon>选择节点
                  </el-button>
                </div>
              </div>
            </el-collapse-item>
          </el-collapse>
        </div>

        <el-empty v-if="form.groups.length === 0" description="暂无分组，请点击上方按钮添加" />
      </div>

      <el-divider />

      <!-- 高级设置 -->
      <div class="advanced-settings">
        <el-form :model="form.settings" label-width="150px">
          <el-form-item label="串行/并行模式">
            <el-radio-group v-model="form.settings.executionMode">
              <el-radio value="serial">串行（分组顺序执行）</el-radio>
              <el-radio value="parallel">并行（分组同时执行）</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="节点解锁方式">
            <el-radio-group v-model="form.settings.unlockMode">
              <el-radio value="auto">自动（完成上一节点自动解锁）</el-radio>
              <el-radio value="manual">手动（需管理员手动解锁）</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="办理时限提醒">
            <el-switch v-model="form.settings.enableReminder" />
          </el-form-item>
          <el-form-item label="允许学生跳过" v-if="form.settings.enableReminder">
            <el-switch v-model="form.settings.allowSkip" />
          </el-form-item>
        </el-form>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button @click="handlePreview">预览</el-button>
      <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
    </template>

    <!-- 节点选择器 -->
    <NodeSelectorDialog
      v-model="nodeSelectorVisible"
      :selected-nodes="currentGroup?.nodes || []"
      @confirm="handleNodesSelected"
    />

    <!-- 节点编辑 -->
    <el-dialog v-model="nodeEditVisible" title="编辑节点" width="500px" append-to-body>
      <el-form :model="editingNode" label-width="100px">
        <el-form-item label="节点名称">
          <el-input v-model="editingNode.name" />
        </el-form-item>
        <el-form-item label="节点编码">
          <el-input v-model="editingNode.code" disabled />
        </el-form-item>
        <el-form-item label="是否必填">
          <el-switch v-model="editingNode.isRequired" />
        </el-form-item>
        <el-form-item label="办理说明">
          <el-input v-model="editingNode.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="办理时限">
          <el-input-number v-model="editingNode.timeLimit" :min="0">
            <template #suffix>天</template>
          </el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="nodeEditVisible = false">取消</el-button>
        <el-button type="primary" @click="saveNodeEdit">确定</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import NodeSelectorDialog from './NodeSelectorDialog.vue'

interface Props {
  modelValue: boolean
  data?: any
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'success'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isEdit = computed(() => !!props.data)

const formRef = ref()
const saving = ref(false)
const activeGroups = ref<string[]>([])
const nodeSelectorVisible = ref(false)
const nodeEditVisible = ref(false)
const currentGroup = ref<any>(null)
const editingNode = ref<any>({})

const batchList = ref([
  { id: 1, name: '2026届毕业生' },
  { id: 2, name: '2025届毕业生' }
])

const form = reactive({
  id: null,
  name: '',
  studentType: 'undergraduate',
  batchId: null,
  isDefault: 0,
  description: '',
  groups: [] as any[],
  settings: {
    executionMode: 'serial',
    unlockMode: 'auto',
    enableReminder: true,
    allowSkip: false
  }
})

const rules = {
  name: [{ required: true, message: '请输入流程名称', trigger: 'blur' }],
  studentType: [{ required: true, message: '请选择学生类型', trigger: 'change' }]
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.studentType = 'undergraduate'
  form.batchId = null
  form.isDefault = 0
  form.description = ''
  form.groups = []
  form.settings = {
    executionMode: 'serial',
    unlockMode: 'auto',
    enableReminder: true,
    allowSkip: false
  }
}

watch(() => props.data, (val) => {
  if (val) {
    Object.assign(form, JSON.parse(JSON.stringify(val)))
  } else {
    resetForm()
  }
  activeGroups.value = form.groups.map((g: any) => g.id)
}, { immediate: true })

const addGroup = () => {
  const newGroup = {
    id: 'g' + Date.now(),
    name: '',
    description: '',
    order: form.groups.length + 1,
    nodes: []
  }
  form.groups.push(newGroup)
  activeGroups.value.push(newGroup.id)
}

const removeGroup = (index: number) => {
  form.groups.splice(index, 1)
}

const moveGroup = (index: number, direction: number) => {
  const newIndex = index + direction
  if (newIndex < 0 || newIndex >= form.groups.length) return
  const temp = form.groups[index]
  form.groups[index] = form.groups[newIndex]
  form.groups[newIndex] = temp
}

const openNodeSelector = (group: any) => {
  currentGroup.value = group
  nodeSelectorVisible.value = true
}

const handleNodesSelected = (nodes: any[]) => {
  if (!currentGroup.value) return
  nodes.forEach((node: any) => {
    currentGroup.value.nodes.push({
      id: 'n' + Date.now() + Math.random().toString(36).substr(2, 9),
      ...node
    })
  })
  ElMessage.success(`已添加 ${nodes.length} 个节点`)
}

const removeNode = (group: any, index: number) => {
  group.nodes.splice(index, 1)
}

const editNode = (group: any, node: any) => {
  editingNode.value = JSON.parse(JSON.stringify(node))
  nodeEditVisible.value = true
}

const saveNodeEdit = () => {
  if (!currentGroup.value) return
  const index = currentGroup.value.nodes.findIndex((n: any) => n.id === editingNode.value.id)
  if (index > -1) {
    currentGroup.value.nodes[index] = { ...editingNode.value }
  }
  nodeEditVisible.value = false
  ElMessage.success('更新成功')
}

const handlePreview = () => {
  ElMessage.info('预览功能')
}

const handleSave = async () => {
  await formRef.value.validate()
  saving.value = true
  setTimeout(() => {
    saving.value = false
    emit('success')
    visible.value = false
  }, 1000)
}
</script>

<style scoped lang="scss">
.process-edit-dialog {
  max-height: 600px;
  overflow-y: auto;

  .groups-section {
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;

      h4 {
        margin: 0;
      }
    }

    .groups-list {
      .group-collapse-item {
        margin-bottom: 8px;

        .group-title {
          display: flex;
          align-items: center;
          gap: 8px;

          .group-index {
            width: 24px;
            height: 24px;
            background: #409EFF;
            color: #fff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
          }

          .group-name {
            font-weight: 500;
          }

          .group-nodes-count {
            color: #909399;
            font-size: 13px;
          }
        }

        .group-content {
          padding: 12px;

          .group-toolbar {
            display: flex;
            align-items: center;
            margin-bottom: 16px;

            .group-actions {
              margin-left: auto;
              display: flex;
              gap: 8px;
            }
          }

          .nodes-list {
            .node-item {
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 12px;
              background: #f5f7fa;
              border-radius: 8px;
              margin-bottom: 8px;

              &.required {
                border-left: 3px solid #f56c6c;
              }

              .node-sort {
                display: flex;
                align-items: center;
                gap: 8px;

                .drag-handle {
                  cursor: move;
                  color: #909399;
                }

                .node-index {
                  width: 20px;
                  height: 20px;
                  background: #fff;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 12px;
                  color: #606266;
                }
              }

              .node-icon {
                width: 36px;
                height: 36px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #fff;
              }

              .node-info {
                flex: 1;

                .node-name {
                  font-weight: 500;
                }

                .node-code {
                  font-size: 12px;
                  color: #909399;
                }
              }

              .node-config {
                margin-right: 12px;
              }
            }

            .add-node-btn {
              width: 100%;
              margin-top: 8px;
            }
          }
        }
      }
    }
  }

  .advanced-settings {
    padding: 16px;
    background: #f5f7fa;
    border-radius: 8px;
  }
}
</style>
