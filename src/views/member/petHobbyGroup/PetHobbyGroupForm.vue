<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="群名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入群名称" />
      </el-form-item>
      <el-form-item label="品种分类" prop="category">
        <el-input v-model="formData.category" placeholder="如：柯基、英短" />
      </el-form-item>
      <el-form-item label="地域" prop="region">
        <el-input v-model="formData.region" placeholder="如：北京、上海" />
      </el-form-item>
      <el-form-item label="群公告" prop="notice">
        <el-input v-model="formData.notice" type="textarea" :rows="4" placeholder="请输入群公告" />
      </el-form-item>
      <el-form-item label="封面图" prop="coverUrl">
        <UploadImg v-model="formData.coverUrl" :limit="1" :is-show-tip="false" />
      </el-form-item>
      <el-form-item label="入群二维码" prop="joinQrUrl">
        <UploadImg v-model="formData.joinQrUrl" :limit="1" :is-show-tip="false" />
        <div class="text-12px text-gray-400 mt-5px">上传微信群二维码，用户可在小程序长按识别入群</div>
      </el-form-item>
      <el-form-item label="成员上限" prop="maxMembers">
        <el-input-number v-model="formData.maxMembers" :min="1" :max="5000" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="1">启用</el-radio>
          <el-radio :value="0">停用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as GroupApi from '@/api/member/petHobbyGroup'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<GroupApi.PetHobbyGroupVO>({
  id: undefined,
  name: '',
  category: '',
  region: '',
  notice: '',
  coverUrl: '',
  joinQrUrl: '',
  maxMembers: 500,
  status: 1
})
const formRules = reactive({
  name: [{ required: true, message: '群名称不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await GroupApi.getPetHobbyGroup(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    const data = formData.value
    if (formType.value === 'create') {
      await GroupApi.createPetHobbyGroup(data)
      message.success(t('common.createSuccess'))
    } else {
      await GroupApi.updatePetHobbyGroup(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    category: '',
    region: '',
    notice: '',
    coverUrl: '',
    joinQrUrl: '',
    maxMembers: 500,
    status: 1
  }
  formRef.value?.resetFields()
}
</script>
