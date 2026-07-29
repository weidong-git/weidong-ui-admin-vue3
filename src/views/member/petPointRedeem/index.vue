<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="兑换项名称" clearable class="!w-180px" @keyup.enter="handleQuery" />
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
        <el-button type="primary" @click="openForm('create')" v-hasPermi="['member:pet-point-redeem:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="名称" align="center" prop="name" min-width="140" />
      <el-table-column label="所需积分" align="center" prop="pointCost" width="100" />
      <el-table-column label="券模板ID" align="center" prop="couponTemplateId" width="100" />
      <el-table-column label="库存" align="center" width="100">
        <template #default="{ row }">{{ row.stock === -1 ? '不限' : row.stock }}</template>
      </el-table-column>
      <el-table-column label="排序" align="center" prop="sort" width="80" />
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" v-hasPermi="['member:pet-point-redeem:update']" @click="openForm('update', row.id)">
            编辑
          </el-button>
          <el-button link type="primary" v-hasPermi="['member:pet-point-redeem:update']" @click="onToggle(row)">
            {{ row.status === 1 ? '停用' : '启用' }}
          </el-button>
          <el-button link type="danger" v-hasPermi="['member:pet-point-redeem:delete']" @click="handleDelete(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <PetPointRedeemForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="MemberPetPointRedeem">
import { dateFormatter } from '@/utils/formatTime'
import * as RedeemApi from '@/api/member/petPointRedeem'
import PetPointRedeemForm from './PetPointRedeemForm.vue'

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref<RedeemApi.PetPointRedeemItemVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await RedeemApi.getPetPointRedeemItemPage(queryParams)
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

const onToggle = async (row: RedeemApi.PetPointRedeemItemVO) => {
  const status = row.status === 1 ? 0 : 1
  await RedeemApi.updatePetPointRedeemItemStatus({ id: row.id!, status })
  message.success(status === 1 ? '已启用' : '已停用')
  await getList()
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await RedeemApi.deletePetPointRedeemItem(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
