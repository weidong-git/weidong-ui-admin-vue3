<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="动态编号" prop="postId">
        <el-input v-model="queryParams.postId" placeholder="动态编号" clearable class="!w-180px" />
      </el-form-item>
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="会员用户编号" clearable class="!w-180px" />
      </el-form-item>
      <el-form-item label="内容" prop="content">
        <el-input v-model="queryParams.content" placeholder="关键词" clearable class="!w-200px" @keyup.enter="handleQuery" />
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
      <el-table-column label="动态编号" align="center" prop="postId" width="100" />
      <el-table-column label="用户" align="center" min-width="110">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="评论内容" align="center" prop="content" min-width="220" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="100" fixed="right">
        <template #default="{ row }">
          <el-button
            link
            type="danger"
            v-hasPermi="['member:pet-community-comment:delete']"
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

<script setup lang="ts" name="MemberPetCommunityComment">
import { dateFormatter } from '@/utils/formatTime'
import * as CommentApi from '@/api/member/petCommunityComment'

const message = useMessage()
const { t } = useI18n()
const route = useRoute()

const loading = ref(true)
const total = ref(0)
const list = ref<CommentApi.PetCommunityCommentVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  postId: undefined as number | undefined,
  userId: undefined as number | undefined,
  content: undefined as string | undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await CommentApi.getPetCommunityCommentPage(queryParams)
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
    await CommentApi.deletePetCommunityComment(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  const q = route.query.postId
  if (q != null && q !== '') {
    const id = Number(q)
    if (Number.isFinite(id) && id > 0) {
      queryParams.postId = id
    }
  }
  getList()
})
</script>
