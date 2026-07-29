<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="群名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="群名称" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="品种" prop="category">
        <el-input v-model="queryParams.category" placeholder="品种分类" clearable class="!w-140px" />
      </el-form-item>
      <el-form-item label="地域" prop="region">
        <el-input v-model="queryParams.region" placeholder="地域" clearable class="!w-140px" />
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
        <el-button type="primary" @click="openForm('create')" v-hasPermi="['member:pet-hobby-group:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="封面" align="center" width="90">
        <template #default="{ row }">
          <el-image
            v-if="row.coverUrl"
            :src="row.coverUrl"
            class="w-50px h-50px rounded"
            fit="cover"
            :preview-src-list="[row.coverUrl]"
            preview-teleported
          />
          <span v-else>—</span>
        </template>
      </el-table-column>
      <el-table-column label="群名称" align="center" prop="name" min-width="120" />
      <el-table-column label="品种" align="center" prop="category" width="100" />
      <el-table-column label="地域" align="center" prop="region" width="100" />
      <el-table-column label="成员" align="center" width="100">
        <template #default="{ row }">{{ row.memberCount || 0 }}/{{ row.maxMembers || 500 }}</template>
      </el-table-column>
      <el-table-column label="全员禁言" align="center" width="100">
        <template #default="{ row }">
          <el-tag :type="row.muteAll ? 'danger' : 'info'">{{ row.muteAll ? '已开启' : '关闭' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="280" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" v-hasPermi="['member:pet-hobby-group:query']" @click="openMembers(row)">
            成员
          </el-button>
          <el-button link type="primary" v-hasPermi="['member:pet-hobby-group:update']" @click="openForm('update', row.id)">
            编辑
          </el-button>
          <el-button link type="primary" v-hasPermi="['member:pet-hobby-group:update']" @click="onToggle(row)">
            {{ row.status === 1 ? '停用' : '启用' }}
          </el-button>
          <el-button link type="danger" v-hasPermi="['member:pet-hobby-group:delete']" @click="handleDelete(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <PetHobbyGroupForm ref="formRef" @success="getList" />
  <PetHobbyGroupMembers ref="membersRef" @changed="getList" />
</template>

<script setup lang="ts" name="MemberPetHobbyGroup">
import { dateFormatter } from '@/utils/formatTime'
import * as GroupApi from '@/api/member/petHobbyGroup'
import PetHobbyGroupForm from './PetHobbyGroupForm.vue'
import PetHobbyGroupMembers from './PetHobbyGroupMembers.vue'

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref<GroupApi.PetHobbyGroupVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  category: undefined as string | undefined,
  region: undefined as string | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()
const membersRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await GroupApi.getPetHobbyGroupPage(queryParams)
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

const openMembers = (row: GroupApi.PetHobbyGroupVO) => {
  membersRef.value?.open(row)
}

const onToggle = async (row: GroupApi.PetHobbyGroupVO) => {
  const status = row.status === 1 ? 0 : 1
  await GroupApi.updatePetHobbyGroupStatus({ id: row.id!, status })
  message.success(status === 1 ? '已启用' : '已停用')
  await getList()
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await GroupApi.deletePetHobbyGroup(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
