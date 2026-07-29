<template>
  <el-drawer v-model="visible" :title="`成员管理 - ${groupName}`" size="640px" destroy-on-close>
    <div class="mb-12px flex items-center justify-between">
      <div class="flex items-center gap-8px">
        <span>全员禁言</span>
        <el-switch
          v-model="muteAll"
          :loading="muteAllLoading"
          v-hasPermi="['member:pet-hobby-group:update']"
          @change="onMuteAllChange"
        />
      </div>
      <el-button @click="loadMembers" :loading="loading">
        <Icon icon="ep:refresh" class="mr-5px" />刷新
      </el-button>
    </div>

    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" height="calc(100vh - 180px)">
      <el-table-column label="用户编号" align="center" prop="userId" width="90" />
      <el-table-column label="头像" align="center" width="70">
        <template #default="{ row }">
          <el-avatar v-if="row.avatar" :src="row.avatar" :size="36" />
          <el-avatar v-else :size="36">宠</el-avatar>
        </template>
      </el-table-column>
      <el-table-column label="昵称" align="center" prop="nickname" min-width="100" />
      <el-table-column label="手机号" align="center" prop="mobile" width="120" />
      <el-table-column label="禁言" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="row.muted ? 'danger' : 'success'">{{ row.muted ? '已禁言' : '正常' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="加入时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="160" fixed="right">
        <template #default="{ row }">
          <el-button
            link
            :type="row.muted ? 'success' : 'warning'"
            v-hasPermi="['member:pet-hobby-group:update']"
            @click="onToggleMute(row)"
          >
            {{ row.muted ? '解除禁言' : '禁言' }}
          </el-button>
          <el-button
            link
            type="danger"
            v-hasPermi="['member:pet-hobby-group:update']"
            @click="onKick(row)"
          >
            剔除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-drawer>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import * as GroupApi from '@/api/member/petHobbyGroup'

const message = useMessage()

const visible = ref(false)
const loading = ref(false)
const muteAllLoading = ref(false)
const groupId = ref(0)
const groupName = ref('')
const muteAll = ref(false)
const list = ref<GroupApi.PetHobbyGroupMemberVO[]>([])

const emit = defineEmits<{ (e: 'changed'): void }>()

const open = (row: GroupApi.PetHobbyGroupVO) => {
  groupId.value = row.id!
  groupName.value = row.name || `群#${row.id}`
  muteAll.value = !!row.muteAll
  visible.value = true
  loadMembers()
}

const loadMembers = async () => {
  if (!groupId.value) return
  loading.value = true
  try {
    list.value = (await GroupApi.getPetHobbyGroupMemberList(groupId.value)) || []
  } finally {
    loading.value = false
  }
}

const onMuteAllChange = async (val: string | number | boolean) => {
  const next = !!val
  muteAllLoading.value = true
  try {
    await GroupApi.updatePetHobbyGroupMuteAll({ id: groupId.value, muteAll: next })
    message.success(next ? '已开启全员禁言' : '已关闭全员禁言')
    emit('changed')
  } catch {
    muteAll.value = !next
  } finally {
    muteAllLoading.value = false
  }
}

const onToggleMute = async (row: GroupApi.PetHobbyGroupMemberVO) => {
  const next = !row.muted
  await GroupApi.updatePetHobbyGroupMemberMute({
    groupId: groupId.value,
    userId: row.userId,
    muted: next
  })
  message.success(next ? '已禁言该成员' : '已解除禁言')
  await loadMembers()
}

const onKick = async (row: GroupApi.PetHobbyGroupMemberVO) => {
  try {
    await message.confirm(`确认将「${row.nickname || row.userId}」剔除出群？`)
    await GroupApi.kickPetHobbyGroupMember(groupId.value, row.userId)
    message.success('已剔除')
    await loadMembers()
    emit('changed')
  } catch {}
}

defineExpose({ open })
</script>
