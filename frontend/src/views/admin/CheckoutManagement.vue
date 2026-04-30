<template>
  <div class="checkout-management">
    <div class="page-header">
      <h1>退寝管理</h1>
    </div>

    <el-row :gutter="20">
      <!-- 统计卡片 -->
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #409EFF;">
              <el-icon><House /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">1,245</div>
              <div class="stat-label">待退寝</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #67C23A;">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">856</div>
              <div class="stat-label">已退寝</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #E6A23C;">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">45</div>
              <div class="stat-label">延迟离校</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #909399;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">120</div>
              <div class="stat-label">无需退寝</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 楼栋选择 -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>楼栋管理</span>
          <el-button type="primary">批量办理</el-button>
        </div>
      </template>

      <el-tabs type="border-card">
        <el-tab-pane label="东区1栋">
          <el-table :data="dormitoryData" style="width: 100%">
            <el-table-column prop="roomNo" label="寝室号" width="100" />
            <el-table-column prop="capacity" label="容量" width="80" />
            <el-table-column prop="students" label="入住学生" min-width="200">
              <template #default="{ row }">
                <div v-for="student in row.students" :key="student.id" class="student-item">
                  {{ student.name }} ({{ student.studentNo }})
                  <el-tag :type="student.status === '已退寝' ? 'success' : 'warning'" size="small">
                    {{ student.status }}
                  </el-tag>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="寝室状态" width="120">
              <template #default="{ row }">
                <el-tag :type="row.status === '已全部退寝' ? 'success' : 'warning'">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default>
                <el-button type="primary" link>办理退寝</el-button>
                <el-button type="primary" link>标记延迟</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="东区2栋">建设中...</el-tab-pane>
        <el-tab-pane label="西区1栋">建设中...</el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
const dormitoryData = [
  {
    roomNo: '101',
    capacity: 4,
    status: '办理中',
    students: [
      { id: 1, name: '张三', studentNo: '2021001', status: '已退寝' },
      { id: 2, name: '李四', studentNo: '2021002', status: '待退寝' },
      { id: 3, name: '王五', studentNo: '2021003', status: '待退寝' },
      { id: 4, name: '赵六', studentNo: '2021004', status: '已退寝' }
    ]
  },
  {
    roomNo: '102',
    capacity: 4,
    status: '已全部退寝',
    students: [
      { id: 5, name: '钱七', studentNo: '2021005', status: '已退寝' },
      { id: 6, name: '孙八', studentNo: '2021006', status: '已退寝' },
      { id: 7, name: '周九', studentNo: '2021007', status: '已退寝' },
      { id: 8, name: '吴十', studentNo: '2021008', status: '已退寝' }
    ]
  }
]
</script>

<style scoped lang="scss">
.checkout-management {
  .page-header {
    margin-bottom: 24px;

    h1 {
      font-size: 24px;
      color: #303133;
    }
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 16px;

    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 24px;
    }

    .stat-info {
      .stat-number {
        font-size: 24px;
        font-weight: bold;
        color: #303133;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
      }
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .student-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0;
    border-bottom: 1px dashed #ebeef5;

    &:last-child {
      border-bottom: none;
    }
  }
}
</style>
