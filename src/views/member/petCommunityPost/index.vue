<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="会员用户编号" clearable class="!w-180px" />
      </el-form-item>
      <el-form-item label="内容" prop="content">
        <el-input v-model="queryParams.content" placeholder="关键词" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="已发布" :value="1" />
          <el-option label="已隐藏" :value="0" />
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
          <el-tag v-else-if="row.videoUrl" type="danger" size="small">视频</el-tag>
          <span v-else>文字</span>
        </template>
      </el-table-column>
      <el-table-column label="内容" align="center" prop="content" min-width="180" />
      <el-table-column label="用户" align="center" min-width="110">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="点赞" align="center" prop="likeCount" width="70" />
      <el-table-column label="评论" align="center" width="80">
        <template #default="{ row }">
          <el-button link type="primary" @click="goComments(row.id)">{{ row.commentCount ?? 0 }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '已发布' : '已隐藏' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            v-hasPermi="['member:pet-community-post:update']"
            @click="onToggle(row)"
          >
            {{ row.status === 1 ? '隐藏' : '发布' }}
          </el-button>
          <el-button
            link
            type="danger"
            v-hasPermi="['member:pet-community-post:delete']"
            @click="handleDelete(row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts" name="MemberPetCommunityPost">
import { dateFormatter } from '@/utils/formatTime'
import * as PostApi from '@/api/member/petCommunityPost'

const message = useMessage()
const { t } = useI18n()
const { push } = useRouter()

const loading = ref(true)
const total = ref(0)
const list = ref<PostApi.PetCommunityPostVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined as number | undefined,
  content: undefined as string | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await PostApi.getPetCommunityPostPage(queryParams)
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

const goComments = (postId: number) => {
  push({ name: 'MemberPetCommunityComment', query: { postId: String(postId) } })
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const onToggle = async (row: PostApi.PetCommunityPostVO) => {
  const status = row.status === 1 ? 0 : 1
  await PostApi.updatePetCommunityPostStatus({ id: row.id, status })
  message.success(status === 1 ? '已发布' : '已隐藏')
  await getList()
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await PostApi.deletePetCommunityPost(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
