<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="会员用户编号" clearable class="!w-200px" />
      </el-form-item>
      <el-form-item label="宠物名" prop="name">
        <el-input v-model="queryParams.name" placeholder="宠物名称" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="物种" prop="species">
        <el-select v-model="queryParams.species" placeholder="全部" clearable class="!w-160px">
          <el-option label="狗" :value="1" />
          <el-option label="猫" :value="2" />
          <el-option label="其他" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="头像" align="center" width="80">
        <template #default="{ row }">
          <el-image v-if="row.avatarUrl" :src="row.avatarUrl" class="w-40px h-40px rounded-full" fit="cover" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="宠物名" align="center" prop="name" min-width="100" />
      <el-table-column label="物种" align="center" width="80">
        <template #default="{ row }">{{ speciesText(row.species) }}</template>
      </el-table-column>
      <el-table-column label="品种" align="center" prop="breed" min-width="100" />
      <el-table-column label="用户" align="center" min-width="120">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="免疫" align="center" width="80">
        <template #default="{ row }">{{ row.vaccinated ? '是' : '否' }}</template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <template #default="{ row }">
          <el-button link type="danger" @click="handleDelete(row.id)" v-hasPermi="['member:pet-profile:delete']">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts" name="MemberPetProfile">
import { dateFormatter } from '@/utils/formatTime'
import * as PetProfileApi from '@/api/member/petProfile'

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref<PetProfileApi.PetProfileVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined as number | undefined,
  name: undefined as string | undefined,
  species: undefined as number | undefined
})
const queryFormRef = ref()

const speciesText = (v?: number) => ({ 1: '狗', 2: '猫', 3: '其他' }[v || 0] || '-')

const getList = async () => {
  loading.value = true
  try {
    const data = await PetProfileApi.getPetProfilePage(queryParams)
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

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await PetProfileApi.deletePetProfile(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
