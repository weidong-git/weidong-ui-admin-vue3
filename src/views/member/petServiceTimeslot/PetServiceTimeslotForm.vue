<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="服务类型" prop="serviceType">
        <el-select v-model="formData.serviceType" placeholder="请选择" class="!w-full">
          <el-option v-for="item in serviceTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="开始时间" prop="startTime">
        <el-time-picker
          v-model="formData.startTime"
          value-format="HH:mm:ss"
          format="HH:mm"
          placeholder="开始时间"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="结束时间" prop="endTime">
        <el-time-picker
          v-model="formData.endTime"
          value-format="HH:mm:ss"
          format="HH:mm"
          placeholder="结束时间"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" :max="9999" />
      </el-form-item>
      <el-form-item label="容量" prop="capacity">
        <el-input-number v-model="formData.capacity" :min="1" :max="99" />
        <span class="ml-2 text-gray-400 text-xs">同时段可接单上限</span>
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
import * as TimeslotApi from '@/api/member/petServiceTimeslot'

const { t } = useI18n()
const message = useMessage()

const serviceTypeOptions = [
  { value: 1, label: '代遛' },
  { value: 2, label: '帮喂' },
  { value: 3, label: '洗澡' },
  { value: 4, label: '美容' }
]

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<TimeslotApi.PetServiceTimeslotVO>({
  id: undefined,
  serviceType: 1,
  startTime: '09:00:00',
  endTime: '10:00:00',
  sort: 0,
  capacity: 3,
  status: 1
})
const formRules = reactive({
  serviceType: [{ required: true, message: '服务类型不能为空', trigger: 'change' }],
  startTime: [{ required: true, message: '开始时间不能为空', trigger: 'change' }],
  endTime: [{ required: true, message: '结束时间不能为空', trigger: 'change' }],
  capacity: [{ required: true, message: '容量不能为空', trigger: 'blur' }]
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
      formData.value = await TimeslotApi.getPetServiceTimeslot(id)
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
      await TimeslotApi.createPetServiceTimeslot(data)
      message.success(t('common.createSuccess'))
    } else {
      await TimeslotApi.updatePetServiceTimeslot(data)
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
    serviceType: 1,
    startTime: '09:00:00',
    endTime: '10:00:00',
    sort: 0,
    capacity: 3,
    status: 1
  }
  formRef.value?.resetFields()
}
</script>
