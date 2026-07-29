<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="90px">
      <el-form-item label="动态编号" prop="postId">
        <el-input v-model="queryParams.postId" placeholder="动态编号" clearable class="!w-140px" />
      </el-form-item>
      <el-form-item label="举报人" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="会员编号" clearable class="!w-140px" />
      </el-form-item>
      <el-form-item label="原因" prop="reasonType">
        <el-select v-model="queryParams.reasonType" placeholder="全部" clearable class="!w-140px">
          <el-option v-for="item in reasonOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="待处理" :value="0" />
          <el-option label="已处理" :value="1" />
          <el-option label="已驳回" :value="2" />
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
      <el-table-column label="动态" align="center" min-width="160">
        <template #default="{ row }">
          <div>#{{ row.postId }}</div>
          <div class="text-gray-500 text-xs">{{ row.postContent || '—' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="发布者" align="center" min-width="100">
        <template #default="{ row }">{{ row.postUserNickname || row.postUserId || '—' }}</template>
      </el-table-column>
      <el-table-column label="举报人" align="center" min-width="100">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="举报原因" align="center" min-width="110">
        <template #default="{ row }">{{ row.reasonTypeName || row.reasonType }}</template>
      </el-table-column>
      <el-table-column label="补充说明" align="center" prop="reasonText" min-width="140" />
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="处理备注" align="center" prop="handleRemark" min-width="120" />
      <el-table-column label="举报时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 0">
            <el-button
              link
              type="success"
              v-hasPermi="['member:pet-community-report:update']"
              @click="onHandle(row, true)"
            >
              处理
            </el-button>
            <el-button
              link
              type="warning"
              v-hasPermi="['member:pet-community-report:update']"
              @click="onReject(row)"
            >
              驳回
            </el-button>
          </template>
          <span v-else class="text-gray-400">—</span>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts" name="MemberPetCommunityReport">
import { dateFormatter } from '@/utils/formatTime'
import * as Api from '@/api/member/petCommunityReport'

const message = useMessage()
const { t } = useI18n()

const reasonOptions = [
  { value: 1, label: '广告营销' },
  { value: 2, label: '辱骂不友善' },
  { value: 3, label: '色情低俗' },
  { value: 4, label: '违法违规' },
  { value: 5, label: '虚假信息' },
  { value: 6, label: '其他' }
]

const loading = ref(true)
const total = ref(0)
const list = ref<Api.PetCommunityReportVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  postId: undefined as number | undefined,
  userId: undefined as number | undefined,
  reasonType: undefined as number | undefined,
  status: 0 as number | undefined
})
const queryFormRef = ref()

const statusLabel = (s: number) =>
  ({ 0: '待处理', 1: '已处理', 2: '已驳回' } as Record<number, string>)[s] || String(s)
const statusTag = (s: number) =>
  ({ 0: 'warning', 1: 'success', 2: 'info' } as Record<number, string>)[s] || 'info'

const getList = async () => {
  loading.value = true
  try {
    const data = await Api.getPetCommunityReportPage(queryParams)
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
  queryParams.status = 0
  handleQuery()
}

const onHandle = async (row: Api.PetCommunityReportVO, withHideOption: boolean) => {
  try {
    let hidePost = false
    if (withHideOption) {
      await message.confirm('确认标记为已处理？')
      try {
        await ElMessageBox.confirm('是否同时隐藏被举报的动态？', '处理举报', {
          confirmButtonText: '隐藏动态',
          cancelButtonText: '仅标记已处理',
          distinguishCancelAndClose: true,
          type: 'warning'
        })
        hidePost = true
      } catch (action) {
        if (action === 'close') return
      }
    }
    await Api.handlePetCommunityReport({ id: row.id, status: 1, hidePost })
    message.success(t('common.success'))
    await getList()
  } catch {}
}

const onReject = async (row: Api.PetCommunityReportVO) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写驳回原因（选填）', '驳回举报', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.*/,
      inputErrorMessage: ''
    })
    await Api.handlePetCommunityReport({
      id: row.id,
      status: 2,
      handleRemark: value || undefined
    })
    message.success(t('common.success'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
