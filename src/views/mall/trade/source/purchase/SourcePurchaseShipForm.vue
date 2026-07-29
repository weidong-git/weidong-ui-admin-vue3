<template>
  <Dialog v-model="dialogVisible" title="回填运单并发货" width="480px">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="商品">
        <span>{{ current?.spuName }} x{{ current?.count }}</span>
      </el-form-item>
      <el-form-item label="收货人">
        <span>{{ current?.receiverName }} {{ current?.receiverMobile }}</span>
      </el-form-item>
      <el-form-item label="物流公司" prop="logisticsId">
        <el-select v-model="formData.logisticsId" placeholder="请选择" class="!w-100%" filterable>
          <el-option v-for="item in expressList" :key="item.id" :label="item.name" :value="item.id!" />
        </el-select>
      </el-form-item>
      <el-form-item label="物流单号" prop="logisticsNo">
        <el-input v-model="formData.logisticsNo" placeholder="快递单号" />
      </el-form-item>
      <el-form-item label="货源单号" prop="sourceOrderNo">
        <el-input v-model="formData.sourceOrderNo" placeholder="可选" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确认发货</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as DeliveryExpressApi from '@/api/mall/trade/delivery/express'
import * as PurchaseApi from '@/api/mall/trade/source/purchase'

defineOptions({ name: 'SourcePurchaseShipForm' })

const message = useMessage()
const dialogVisible = ref(false)
const formLoading = ref(false)
const formRef = ref()
const current = ref<PurchaseApi.TradeSourcePurchaseVO>()
const expressList = ref<DeliveryExpressApi.DeliveryExpressVO[]>([])
const formData = ref({
  id: undefined as number | undefined,
  logisticsId: undefined as number | undefined,
  logisticsNo: '',
  sourceOrderNo: '',
  remark: ''
})
const formRules = {
  logisticsId: [{ required: true, message: '请选择物流公司', trigger: 'change' }],
  logisticsNo: [{ required: true, message: '请填写物流单号', trigger: 'blur' }]
}

const emit = defineEmits(['success'])

const open = async (row: PurchaseApi.TradeSourcePurchaseVO) => {
  dialogVisible.value = true
  current.value = row
  formData.value = {
    id: row.id,
    logisticsId: undefined,
    logisticsNo: '',
    sourceOrderNo: row.sourceOrderNo || '',
    remark: ''
  }
  if (!expressList.value.length) {
    expressList.value = await DeliveryExpressApi.getSimpleDeliveryExpressList()
  }
}

const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    await PurchaseApi.shipSourcePurchase({
      id: formData.value.id!,
      logisticsId: formData.value.logisticsId!,
      logisticsNo: formData.value.logisticsNo,
      sourceOrderNo: formData.value.sourceOrderNo || undefined,
      remark: formData.value.remark || undefined
    })
    message.success('已回填并发货')
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>
