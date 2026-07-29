<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="标题" prop="title">
        <el-input v-model="queryParams.title" placeholder="关键词" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="物种" prop="species">
        <el-select v-model="queryParams.species" placeholder="全部" clearable class="!w-120px">
          <el-option label="狗" value="dog" />
          <el-option label="猫" value="cat" />
          <el-option label="其他" value="other" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="待审核" :value="0" />
          <el-option label="已上架" :value="1" />
          <el-option label="已下架" :value="2" />
          <el-option label="已领养" :value="3" />
          <el-option label="已驳回" :value="4" />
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
      <el-table-column label="封面" align="center" width="90">
        <template #default="{ row }">
          <el-image
            v-if="row.coverUrl || row.picUrls?.[0]"
            :src="row.coverUrl || row.picUrls?.[0]"
            class="w-50px h-50px rounded"
            fit="cover"
            :preview-src-list="row.picUrls?.length ? row.picUrls : [row.coverUrl]"
            preview-teleported
          />
        </template>
      </el-table-column>
      <el-table-column label="标题" align="center" prop="title" min-width="140" />
      <el-table-column label="物种" align="center" width="80">
        <template #default="{ row }">{{ speciesLabel(row.species) }}</template>
      </el-table-column>
      <el-table-column label="地区" align="center" prop="region" width="100" />
      <el-table-column label="发布人" align="center" min-width="110">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="联系电话" align="center" prop="contactMobile" width="120" />
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="260" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          <el-button
            v-if="row.status === 0 || row.status === 2 || row.status === 4"
            link
            type="success"
            v-hasPermi="['member:pet-adoption:update']"
            @click="onAudit(row, 1)"
          >
            通过上架
          </el-button>
          <el-button
            v-if="row.status === 0"
            link
            type="warning"
            v-hasPermi="['member:pet-adoption:update']"
            @click="onReject(row)"
          >
            驳回
          </el-button>
          <el-button
            v-if="row.status === 1"
            link
            type="info"
            v-hasPermi="['member:pet-adoption:update']"
            @click="onAudit(row, 2)"
          >
            下架
          </el-button>
          <el-button
            link
            type="danger"
            v-hasPermi="['member:pet-adoption:delete']"
            @click="handleDelete(row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <el-dialog v-model="detailVisible" title="送养详情" width="640px">
    <template v-if="current">
      <p><b>标题：</b>{{ current.title }}</p>
      <p><b>说明：</b>{{ current.description || '—' }}</p>
      <p><b>品种/月龄：</b>{{ current.breed || '—' }} / {{ current.ageMonth ?? '—' }} 月</p>
      <p><b>联系人：</b>{{ current.contactName || '—' }} {{ current.contactMobile }}</p>
      <p v-if="current.rejectReason"><b>驳回原因：</b>{{ current.rejectReason }}</p>
      <div class="flex flex-wrap gap-8px mt-12px">
        <el-image
          v-for="(url, idx) in current.picUrls || []"
          :key="idx"
          :src="url"
          class="w-80px h-80px rounded"
          fit="cover"
          :preview-src-list="current.picUrls"
          preview-teleported
        />
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts" name="MemberPetAdoption">
import { dateFormatter } from '@/utils/formatTime'
import * as Api from '@/api/member/petAdoption'

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const total = ref(0)
const list = ref<Api.PetAdoptionListingVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: undefined as string | undefined,
  species: undefined as string | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const detailVisible = ref(false)
const current = ref<Api.PetAdoptionListingVO | null>(null)

const statusLabel = (s: number) =>
  ({ 0: '待审核', 1: '已上架', 2: '已下架', 3: '已领养', 4: '已驳回' } as Record<number, string>)[s] || String(s)
const statusTag = (s: number) =>
  ({ 0: 'warning', 1: 'success', 2: 'info', 3: '', 4: 'danger' } as Record<number, string>)[s] || 'info'
const speciesLabel = (s?: string) => ({ dog: '狗', cat: '猫', other: '其他' } as Record<string, string>)[s || ''] || s || '—'

const getList = async () => {
  loading.value = true
  try {
    const data = await Api.getPetAdoptionListingPage(queryParams)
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

const openDetail = (row: Api.PetAdoptionListingVO) => {
  current.value = row
  detailVisible.value = true
}

const onAudit = async (row: Api.PetAdoptionListingVO, status: number) => {
  try {
    await message.confirm(status === 1 ? '确认通过并上架？' : '确认下架该送养？')
    await Api.auditPetAdoptionListing({ id: row.id, status })
    message.success(t('common.success'))
    await getList()
  } catch {}
}

const onReject = async (row: Api.PetAdoptionListingVO) => {
  try {
    const { value } = await ElMessageBox.prompt('请填写驳回原因', '驳回送养', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '驳回原因不能为空'
    })
    await Api.auditPetAdoptionListing({ id: row.id, status: 4, rejectReason: value })
    message.success(t('common.success'))
    await getList()
  } catch {}
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await Api.deletePetAdoptionListing(id)
    message.success(t('common.success'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
