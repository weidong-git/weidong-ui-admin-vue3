<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="90px">
      <el-form-item label="送养编号" prop="listingId">
        <el-input v-model="queryParams.listingId" placeholder="送养编号" clearable class="!w-140px" />
      </el-form-item>
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="会员编号" clearable class="!w-140px" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="待处理" :value="0" />
          <el-option label="已通过" :value="1" />
          <el-option label="已拒绝" :value="2" />
          <el-option label="已撤回" :value="3" />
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
      <el-table-column label="送养" align="center" min-width="140">
        <template #default="{ row }">{{ row.listingTitle || row.listingId }}</template>
      </el-table-column>
      <el-table-column label="申请人" align="center" min-width="110">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="联系电话" align="center" prop="contactMobile" width="120" />
      <el-table-column label="申请说明" align="center" prop="reason" min-width="160" />
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="冷静期至" align="center" prop="coolDownEndTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 0">
            <el-button link type="success" v-hasPermi="['member:pet-adoption-apply:update']" @click="onApprove(row)">
              通过
            </el-button>
            <el-button link type="warning" v-hasPermi="['member:pet-adoption-apply:update']" @click="onReject(row)">
              拒绝
            </el-button>
          </template>
          <span v-else class="text-gray-400">—</span>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts" name="MemberPetAdoptionApply">
import { dateFormatter } from '@/utils/formatTime'
import * as Api from '@/api/member/petAdoptionApply'

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref<Api.PetAdoptionApplyVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  listingId: undefined as number | undefined,
  userId: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()

const statusLabel = (s: number) =>
  ({ 0: '待处理', 1: '已通过', 2: '已拒绝', 3: '已撤回' } as Record<number, string>)[s] || String(s)
const statusTag = (s: number) =>
  ({ 0: 'warning', 1: 'success', 2: 'danger', 3: 'info' } as Record<number, string>)[s] || 'info'

const getList = async () => {
  loading.value = true
  try {
    const data = await Api.getPetAdoptionApplyPage(queryParams)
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

const onApprove = async (row: Api.PetAdoptionApplyVO) => {
  try {
    await message.confirm('通过后将进入 7 天冷静期，并将送养标记为「已领养」。确认？')
    await Api.auditPetAdoptionApply({ id: row.id, status: 1 })
    message.success(t('common.success'))
    await getList()
  } catch {}
}

const onReject = async (row: Api.PetAdoptionApplyVO) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写拒绝原因', '拒绝申请', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '拒绝原因不能为空'
    })
    await Api.auditPetAdoptionApply({ id: row.id, status: 2, rejectReason: value })
    message.success(t('common.success'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
