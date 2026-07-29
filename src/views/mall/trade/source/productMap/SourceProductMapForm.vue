<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="640px">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="110px">
      <el-form-item label="本地 SPU" prop="localSpuId">
        <el-input-number v-model="formData.localSpuId" :min="1" class="!w-100%" controls-position="right" />
      </el-form-item>
      <el-form-item label="本地 SKU" prop="localSkuId">
        <el-input-number v-model="formData.localSkuId" :min="1" class="!w-100%" controls-position="right" />
      </el-form-item>
      <el-form-item label="货源渠道" prop="channel">
        <el-select v-model="formData.channel" class="!w-100%">
          <el-option label="1688" value="1688" />
          <el-option label="淘宝/天猫" value="taobao" />
          <el-option label="拼多多" value="pdd" />
        </el-select>
      </el-form-item>
      <el-form-item label="去哪找货">
        <div class="flex flex-wrap gap-8px">
          <el-button
            v-if="formData.channel === 'pdd'"
            link
            type="primary"
            @click="openPortal('https://jinbao.pinduoduo.com/promotion/single-promotion')"
          >
            打开多多进宝选品
          </el-button>
          <el-button
            v-else-if="formData.channel === '1688'"
            link
            type="primary"
            @click="openPortal('https://www.1688.com/')"
          >
            打开 1688 找货
          </el-button>
          <el-button
            v-else
            link
            type="primary"
            @click="openPortal('https://www.taobao.com/')"
          >
            打开淘宝找货
          </el-button>
          <span class="text-12px text-[var(--el-text-color-secondary)]">找好后复制详情页链接粘到下方</span>
        </div>
      </el-form-item>
      <el-form-item label="货源链接" prop="sourceUrl">
        <div class="flex gap-2 w-full">
          <el-input
            v-model="formData.sourceUrl"
            class="flex-1"
            placeholder="推荐粘贴 mobile.yangkeduo.com/goods2.html?goods_id=数字 或进宝 goods-detail?s=xxx"
          />
          <el-button
            v-if="formData.channel === 'pdd'"
            type="primary"
            plain
            :loading="parseLoading"
            @click="parsePddUrl"
          >
            仅解析
          </el-button>
          <el-button
            v-if="formData.channel === 'pdd'"
            type="success"
            :loading="syncLoading"
            @click="syncPddToMall"
          >
            同步到商城
          </el-button>
        </div>
        <div class="mt-1 text-12px text-[var(--el-text-color-secondary)]">
          「同步到商城」会新建商品并出现在「商品列表」，同时自动写货源映射；「仅解析」只回填本表字段
        </div>
        <div v-if="parsedPreview" class="mt-2 text-xs text-gray-500 leading-5">
          <div v-if="parsedPreview.goodsName">标题：{{ parsedPreview.goodsName }}</div>
          <div v-if="parsedPreview.mallName">店铺：{{ parsedPreview.mallName }}</div>
          <div v-if="parsedPreview.salesTip">销量：{{ parsedPreview.salesTip }}</div>
          <div v-if="parsedPreview.thumbUrl" class="mt-1">
            <img :src="parsedPreview.thumbUrl" alt="" class="h-16 w-16 object-cover rounded" />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="售卖模式" prop="saleMode">
        <el-radio-group v-model="formData.saleMode">
          <el-radio value="affiliate">进宝导购（佣金）</el-radio>
          <el-radio value="dropship">自营代发（差价）</el-radio>
        </el-radio-group>
        <div class="mt-1 text-12px text-[var(--el-text-color-secondary)]">
          导购：小程序跳转拼多多付款；代发：本店收款后人工采购发货
        </div>
      </el-form-item>
      <el-form-item label="货源商品ID" prop="offerId">
        <el-input v-model="formData.offerId" placeholder="1688 offerId / 拼多多 goods_id" />
      </el-form-item>
      <el-form-item v-if="formData.channel === 'pdd'" label="goods_sign" prop="goodsSign">
        <el-input
          v-model="formData.goodsSign"
          placeholder="进宝生链必填；「同步到商城」会自动写入"
        />
      </el-form-item>
      <el-form-item label="货源规格ID" prop="specId">
        <el-input v-model="formData.specId" placeholder="可空；手工代发时以规格说明为准" />
      </el-form-item>
      <el-form-item label="规格说明" prop="specText">
        <el-input v-model="formData.specText" placeholder="颜色:红 尺码:M" />
      </el-form-item>
      <el-form-item label="成本价(元)" prop="costPriceYuan">
        <el-input-number v-model="formData.costPriceYuan" :min="0" :precision="2" :step="0.1" class="!w-100%" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="1">启用</el-radio>
          <el-radio :value="0">停用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as MapApi from '@/api/mall/trade/source/productMap'

defineOptions({ name: 'SourceProductMapForm' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const parseLoading = ref(false)
const syncLoading = ref(false)
const formType = ref('')
const formRef = ref()
const parsedPreview = ref<MapApi.TradeSourcePddParseResult | null>(null)
const formData = ref({
  id: undefined as number | undefined,
  localSpuId: undefined as number | undefined,
  localSkuId: undefined as number | undefined,
  channel: 'pdd',
  saleMode: 'affiliate',
  sourceUrl: '',
  offerId: '',
  goodsSign: '',
  specId: '',
  specText: '',
  costPriceYuan: undefined as number | undefined,
  status: 1,
  remark: ''
})
const formRules = {
  localSpuId: [{ required: true, message: '请填写本地 SPU', trigger: 'blur' }],
  localSkuId: [{ required: true, message: '请填写本地 SKU', trigger: 'blur' }],
  channel: [{ required: true, message: '请选择渠道', trigger: 'change' }]
}

const emit = defineEmits(['success'])

const openPortal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增货源映射' : '编辑货源映射'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const data = await MapApi.getSourceProductMap(id)
      formData.value = {
        id: data.id,
        localSpuId: data.localSpuId,
        localSkuId: data.localSkuId,
        channel: data.channel,
        saleMode: data.saleMode || (data.channel === 'pdd' ? 'affiliate' : 'dropship'),
        sourceUrl: data.sourceUrl || '',
        offerId: data.offerId || '',
        goodsSign: data.goodsSign || '',
        specId: data.specId || '',
        specText: data.specText || '',
        costPriceYuan: data.costPrice != null ? data.costPrice / 100 : undefined,
        status: data.status ?? 1,
        remark: data.remark || ''
      }
    } finally {
      formLoading.value = false
    }
  }
}

const resetForm = () => {
  parsedPreview.value = null
  formData.value = {
    id: undefined,
    localSpuId: undefined,
    localSkuId: undefined,
    channel: 'pdd',
    saleMode: 'affiliate',
    sourceUrl: '',
    offerId: '',
    goodsSign: '',
    specId: '',
    specText: '',
    costPriceYuan: undefined,
    status: 1,
    remark: ''
  }
  formRef.value?.resetFields()
}

const parsePddUrl = async () => {
  if (!formData.value.sourceUrl?.trim()) {
    message.warning('请先粘贴拼多多商品链接')
    return
  }
  parseLoading.value = true
  try {
    const data = await MapApi.parsePddSourceUrl(formData.value.sourceUrl.trim())
    parsedPreview.value = data
    formData.value.channel = 'pdd'
    formData.value.saleMode = 'affiliate'
    formData.value.sourceUrl = data.sourceUrl || formData.value.sourceUrl
    formData.value.offerId = data.offerId || ''
    formData.value.goodsSign = data.goodsSign || formData.value.goodsSign
    formData.value.specId = data.specId || ''
    formData.value.specText = data.specText || formData.value.specText
    if (data.costPrice != null) {
      formData.value.costPriceYuan = data.costPrice / 100
    }
    const titleNote = data.goodsName ? `标题=${data.goodsName}` : ''
    if (titleNote) {
      formData.value.remark = formData.value.remark
        ? `${formData.value.remark}\n${titleNote}`
        : titleNote
    }
    message.success('已从进宝回填字段，请核对后保存')
  } finally {
    parseLoading.value = false
  }
}

const syncPddToMall = async () => {
  if (!formData.value.sourceUrl?.trim()) {
    message.warning('请先粘贴拼多多商品链接')
    return
  }
  syncLoading.value = true
  try {
    const data = await MapApi.syncPddToMall(formData.value.sourceUrl.trim())
    parsedPreview.value = data
    formData.value.channel = 'pdd'
    formData.value.saleMode = 'affiliate'
    formData.value.localSpuId = data.localSpuId
    formData.value.localSkuId = data.localSkuId
    formData.value.sourceUrl = data.sourceUrl || formData.value.sourceUrl
    formData.value.offerId = data.offerId || ''
    formData.value.goodsSign = data.goodsSign || formData.value.goodsSign
    formData.value.specId = data.specId || ''
    formData.value.specText = data.specText || ''
    if (data.costPrice != null) {
      formData.value.costPriceYuan = data.costPrice / 100
    }
    if (data.reused) {
      message.success(`该货源已同步过：SPU=${data.localSpuId} SKU=${data.localSkuId}，可在「商品列表」查看`)
    } else {
      message.success(`已同步到商城：SPU=${data.localSpuId} SKU=${data.localSkuId}，请到「商品管理 → 商品列表」查看`)
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    syncLoading.value = false
  }
}

const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    const payload: MapApi.TradeSourceProductMapVO = {
      id: formData.value.id,
      localSpuId: formData.value.localSpuId!,
      localSkuId: formData.value.localSkuId!,
      channel: formData.value.channel,
      saleMode: formData.value.saleMode,
      sourceUrl: formData.value.sourceUrl,
      offerId: formData.value.offerId,
      goodsSign: formData.value.goodsSign,
      specId: formData.value.specId,
      specText: formData.value.specText,
      costPrice:
        formData.value.costPriceYuan != null
          ? Math.round(formData.value.costPriceYuan * 100)
          : undefined,
      status: formData.value.status,
      remark: formData.value.remark
    }
    if (formType.value === 'create') {
      await MapApi.createSourceProductMap(payload)
      message.success('创建成功')
    } else {
      await MapApi.updateSourceProductMap(payload)
      message.success('更新成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
</script>
