<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="订单号" prop="orderSn">
        <el-input v-model="queryParams.orderSn" clearable class="!w-180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="商品" prop="goodsName">
        <el-input v-model="queryParams.goodsName" clearable class="!w-160px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="orderStatus">
        <el-input-number v-model="queryParams.orderStatus" :controls="false" class="!w-120px" placeholder="状态码" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button
          type="primary"
          :loading="syncing"
          v-hasPermi="['trade:pdd-cps-order:sync']"
          @click="onSync"
        >
          <Icon icon="ep:download" class="mr-5px" />拉取进宝订单
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-alert
      class="mb-15px"
      type="info"
      :closable="false"
      title="方案A：用户在拼多多付款，本表记录进宝结算佣金。金额单位为分。建议每日点「拉取进宝订单」。"
    />
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="拼多多订单号" align="center" prop="orderSn" min-width="160" />
      <el-table-column label="商品" align="center" prop="goodsName" min-width="180" />
      <el-table-column label="订单金额(分)" align="center" prop="orderAmount" width="110" />
      <el-table-column label="预估佣金(分)" align="center" prop="promotionAmount" width="110" />
      <el-table-column label="状态" align="center" prop="orderStatus" width="80" />
      <el-table-column label="会员ID" align="center" prop="memberUserId" width="100" />
      <el-table-column label="支付时间" align="center" prop="orderPayTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="结算时间" align="center" prop="orderSettleTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="同步时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts" name="TradePddCpsOrder">
import { dateFormatter } from '@/utils/formatTime'
import * as CpsOrderApi from '@/api/mall/trade/source/cpsOrder'

const message = useMessage()
const loading = ref(true)
const syncing = ref(false)
const total = ref(0)
const list = ref<CpsOrderApi.TradePddCpsOrderVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  orderSn: undefined as string | undefined,
  goodsName: undefined as string | undefined,
  orderStatus: undefined as number | undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await CpsOrderApi.getPddCpsOrderPage(queryParams)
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

const onSync = async () => {
  try {
    const { value } = await ElMessageBox.prompt('拉取最近几天的进宝订单（1-30）', '拉取进宝订单', {
      confirmButtonText: '拉取',
      cancelButtonText: '取消',
      inputValue: '7',
      inputPattern: /^([1-9]|[12]\d|30)$/,
      inputErrorMessage: '请输入 1-30 的整数'
    })
    syncing.value = true
    const n = await CpsOrderApi.syncPddCpsOrders(Number(value))
    message.success(`已同步 ${n} 条订单`)
    await getList()
  } catch {
    // 取消
  } finally {
    syncing.value = false
  }
}

onMounted(() => getList())
</script>
