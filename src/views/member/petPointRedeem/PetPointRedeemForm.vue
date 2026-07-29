<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="兑换项名称" prop="name">
        <el-input v-model="formData.name" placeholder="如：100积分兑5元券" />
      </el-form-item>
      <el-form-item label="所需积分" prop="pointCost">
        <el-input-number v-model="formData.pointCost" :min="1" :max="999999" />
      </el-form-item>
      <el-form-item label="券模板ID" prop="couponTemplateId">
        <el-input-number v-model="formData.couponTemplateId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="库存" prop="stock">
        <el-input-number v-model="formData.stock" :min="-1" :max="9999999" />
        <div class="text-12px text-gray-400 mt-4px">-1 表示不限库存</div>
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" :max="9999" />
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
import * as RedeemApi from '@/api/member/petPointRedeem'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<RedeemApi.PetPointRedeemItemVO>({
  id: undefined,
  name: '',
  pointCost: 100,
  couponTemplateId: 1,
  stock: -1,
  sort: 0,
  status: 1
})
const formRules = reactive({
  name: [{ required: true, message: '兑换项名称不能为空', trigger: 'blur' }],
  pointCost: [{ required: true, message: '所需积分不能为空', trigger: 'blur' }],
  couponTemplateId: [{ required: true, message: '券模板ID不能为空', trigger: 'blur' }]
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
      formData.value = await RedeemApi.getPetPointRedeemItem(id)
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
      await RedeemApi.createPetPointRedeemItem(data)
      message.success(t('common.createSuccess'))
    } else {
      await RedeemApi.updatePetPointRedeemItem(data)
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
    pointCost: 100,
    couponTemplateId: 1,
    stock: -1,
    sort: 0,
    status: 1
  }
  formRef.value?.resetFields()
}
</script>
