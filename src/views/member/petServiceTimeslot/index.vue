<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="服务类型" prop="serviceType">
        <el-select v-model="queryParams.serviceType" placeholder="全部" clearable class="!w-140px">
          <el-option v-for="item in serviceTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="启用" :value="1" />
          <el-option label="停用" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" @click="openForm('create')" v-hasPermi="['member:pet-service-timeslot:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="服务类型" align="center" width="100">
        <template #default="{ row }">{{ serviceTypeLabel(row.serviceType) }}</template>
      </el-table-column>
      <el-table-column label="开始时间" align="center" prop="startTime" width="110" />
      <el-table-column label="结束时间" align="center" prop="endTime" width="110" />
      <el-table-column label="容量" align="center" prop="capacity" width="80" />
      <el-table-column label="排序" align="center" prop="sort" width="80" />
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" v-hasPermi="['member:pet-service-timeslot:update']" @click="openForm('update', row.id)">
            编辑
          </el-button>
          <el-button link type="primary" v-hasPermi="['member:pet-service-timeslot:update']" @click="onToggle(row)">
            {{ row.status === 1 ? '停用' : '启用' }}
          </el-button>
          <el-button link type="danger" v-hasPermi="['member:pet-service-timeslot:delete']" @click="handleDelete(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <PetServiceTimeslotForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="MemberPetServiceTimeslot">
import { dateFormatter } from '@/utils/formatTime'
import * as TimeslotApi from '@/api/member/petServiceTimeslot'
import PetServiceTimeslotForm from './PetServiceTimeslotForm.vue'

const message = useMessage()
const { t } = useI18n()

const serviceTypeOptions = [
  { value: 1, label: '代遛' },
  { value: 2, label: '帮喂' },
  { value: 3, label: '洗澡' },
  { value: 4, label: '美容' }
]

const serviceTypeLabel = (type: number) =>
  serviceTypeOptions.find((item) => item.value === type)?.label || String(type)

const loading = ref(true)
const total = ref(0)
const list = ref<TimeslotApi.PetServiceTimeslotVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  serviceType: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await TimeslotApi.getPetServiceTimeslotPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const onToggle = async (row: TimeslotApi.PetServiceTimeslotVO) => {
  const status = row.status === 1 ? 0 : 1
  await TimeslotApi.updatePetServiceTimeslotStatus({ id: row.id!, status })
  message.success(status === 1 ? '已启用' : '已停用')
  await getList()
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await TimeslotApi.deletePetServiceTimeslot(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
