<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="待采购" :value="0" />
          <el-option label="已采购待回填" :value="10" />
          <el-option label="已回填发货" :value="20" />
          <el-option label="已取消" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item label="渠道" prop="channel">
        <el-select v-model="queryParams.channel" placeholder="全部" clearable class="!w-140px">
          <el-option label="1688" value="1688" />
          <el-option label="淘宝/天猫" value="taobao" />
          <el-option label="拼多多" value="pdd" />
        </el-select>
      </el-form-item>
      <el-form-item label="订单号" prop="tradeOrderNo">
        <el-input v-model="queryParams.tradeOrderNo" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="商品" prop="spuName">
        <el-input v-model="queryParams.spuName" clearable class="!w-160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-alert
      class="mb-15px"
      type="warning"
      :closable="false"
      title="操作：打开货源链接 → 用顾客地址下单代发 → 拿到运单后点「回填发货」→ 小程序订单自动变为已发货。"
    />
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="任务号" align="center" prop="no" width="160" />
      <el-table-column label="渠道" align="center" width="90">
        <template #default="{ row }">{{ channelLabel(row.channel) }}</template>
      </el-table-column>
      <el-table-column label="商品" align="center" min-width="160">
        <template #default="{ row }">
          <div class="flex items-center gap-8px">
            <el-image v-if="row.picUrl" :src="row.picUrl" class="w-40px h-40px" fit="cover" />
            <span>{{ row.spuName }} x{{ row.count }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="规格/货源ID" align="center" min-width="120">
        <template #default="{ row }">
          <div>{{ row.specText || '-' }}</div>
          <div class="text-gray-400 text-12px">{{ row.offerId || '' }}</div>
        </template>
      </el-table-column>
      <el-table-column label="收货信息" align="center" min-width="200">
        <template #default="{ row }">
          <div>{{ row.receiverName }} {{ row.receiverMobile }}</div>
          <div class="text-12px">{{ row.receiverAreaName }}{{ row.receiverDetailAddress }}</div>
        </template>
      </el-table-column>
      <el-table-column label="商城订单" align="center" prop="tradeOrderNo" width="150" />
      <el-table-column label="状态" align="center" width="110">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="运单" align="center" min-width="120">
        <template #default="{ row }">
          <span v-if="row.logisticsNo">{{ row.logisticsName }} {{ row.logisticsNo }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="260" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.sourceUrl"
            link
            type="primary"
            @click="openSource(row.sourceUrl)"
          >
            打开货源
          </el-button>
          <el-button
            v-if="row.status === 0"
            link
            type="primary"
            v-hasPermi="['trade:source-purchase:update']"
            @click="onMark(row)"
          >
            标记已采购
          </el-button>
          <el-button
            v-if="row.status === 0 || row.status === 10"
            link
            type="success"
            v-hasPermi="['trade:source-purchase:ship']"
            @click="openShip(row)"
          >
            回填发货
          </el-button>
          <el-button
            v-if="row.status === 0 || row.status === 10"
            link
            type="danger"
            v-hasPermi="['trade:source-purchase:update']"
            @click="onCancel(row.id)"
          >
            取消
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <SourcePurchaseShipForm ref="shipFormRef" @success="getList" />
</template>

<script setup lang="ts" name="TradeSourcePurchase">
import { dateFormatter } from '@/utils/formatTime'
import * as PurchaseApi from '@/api/mall/trade/source/purchase'
import SourcePurchaseShipForm from './SourcePurchaseShipForm.vue'

const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref<PurchaseApi.TradeSourcePurchaseVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  status: undefined as number | undefined,
  channel: undefined as string | undefined,
  tradeOrderNo: undefined as string | undefined,
  spuName: undefined as string | undefined
})
const queryFormRef = ref()
const shipFormRef = ref()

const channelLabel = (c?: string) => {
  if (c === '1688') return '1688'
  if (c === 'taobao') return '淘宝'
  if (c === 'pdd') return '拼多多'
  return c || '-'
}

const statusLabel = (s?: number) => {
  if (s === 0) return '待采购'
  if (s === 10) return '已采购待回填'
  if (s === 20) return '已回填发货'
  if (s === 30) return '已取消'
  return String(s)
}

const statusType = (s?: number) => {
  if (s === 0) return 'warning'
  if (s === 10) return 'primary'
  if (s === 20) return 'success'
  return 'info'
}

const getList = async () => {
  loading.value = true
  try {
    const data = await PurchaseApi.getSourcePurchasePage(queryParams)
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

const openSource = (url: string) => {
  window.open(url, '_blank')
}

const onMark = async (row: PurchaseApi.TradeSourcePurchaseVO) => {
  try {
    const { value } = await ElMessageBox.prompt('可选填货源平台订单号', '标记已采购', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: '货源订单号'
    })
    await PurchaseApi.markSourcePurchased({ id: row.id!, sourceOrderNo: value || undefined })
    message.success('已标记')
    await getList()
  } catch {
    // 取消或失败
  }
}

const openShip = (row: PurchaseApi.TradeSourcePurchaseVO) => {
  shipFormRef.value.open(row)
}

const onCancel = async (id?: number) => {
  if (!id) return
  try {
    await message.confirm('确认取消该采购任务？')
    await PurchaseApi.cancelSourcePurchase(id)
    message.success('已取消')
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
