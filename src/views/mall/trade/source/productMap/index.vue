<template>
  <ContentWrap>
    <div class="mb-16px rounded-8px border border-[var(--el-border-color-lighter)] bg-[var(--el-fill-color-blank)] p-16px">
      <div class="mb-10px flex flex-wrap items-center justify-between gap-8px">
        <div>
          <div class="text-16px font-600">找货入口（去这些地址拿链接 / 商品ID）</div>
          <div class="mt-4px text-13px text-[var(--el-text-color-secondary)]">
            在官方选品页找商品 → 复制详情链接 → 回到本页「新增映射」粘贴；拼多多可再点「解析进宝」自动回填
          </div>
        </div>
        <el-button type="primary" @click="openForm('create')" v-hasPermi="['trade:source-product-map:create']">
          <Icon icon="ep:plus" class="mr-5px" />拿到链接后新增映射
        </el-button>
        <el-button :loading="diagnoseLoading" @click="runDiagnose" v-hasPermi="['trade:source-product-map:query']">
          诊断进宝配置
        </el-button>
      </div>
      <div class="grid grid-cols-1 gap-12px md:grid-cols-3">
        <div
          v-for="item in findGoodsPortals"
          :key="item.key"
          class="rounded-6px border border-[var(--el-border-color-lighter)] p-12px hover:border-[var(--el-color-primary)]"
        >
          <div class="mb-6px flex items-center justify-between">
            <span class="font-600">{{ item.name }}</span>
            <el-tag size="small" :type="item.tagType">{{ item.tag }}</el-tag>
          </div>
          <div class="mb-10px min-h-40px text-12px leading-5 text-[var(--el-text-color-secondary)]">
            {{ item.tip }}
          </div>
          <div class="flex flex-wrap gap-8px">
            <el-button type="primary" link @click="openPortal(item.url)">
              打开选品站
              <Icon icon="ep:top-right" class="ml-4px" />
            </el-button>
            <el-button
              v-if="item.extraUrl"
              link
              type="primary"
              @click="openPortal(item.extraUrl)"
            >
              {{ item.extraLabel }}
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="本地SKU" prop="localSkuId">
        <el-input v-model="queryParams.localSkuId" placeholder="SKU编号" clearable class="!w-140px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="渠道" prop="channel">
        <el-select v-model="queryParams.channel" placeholder="全部" clearable class="!w-140px">
          <el-option label="1688" value="1688" />
          <el-option label="淘宝/天猫" value="taobao" />
          <el-option label="拼多多" value="pdd" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-120px">
          <el-option label="启用" :value="1" />
          <el-option label="停用" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" @click="openForm('create')" v-hasPermi="['trade:source-product-map:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增映射
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-alert
      class="mb-15px"
      type="success"
      :closable="false"
      title="当前主推方案 A（进宝导购）：拼多多商品同步后默认「导购」模式，小程序点「去拼多多购买」跳转付款，佣金在「进宝佣金订单」拉取。自营代发仍可把售卖模式改为「代发」。"
    />
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="70" />
      <el-table-column label="本地SPU" align="center" prop="localSpuId" width="90" />
      <el-table-column label="本地SKU" align="center" prop="localSkuId" width="90" />
      <el-table-column label="渠道" align="center" prop="channel" width="100">
        <template #default="{ row }">{{ channelLabel(row.channel) }}</template>
      </el-table-column>
      <el-table-column label="售卖模式" align="center" prop="saleMode" width="100">
        <template #default="{ row }">
          <el-tag :type="row.saleMode === 'dropship' ? 'warning' : 'success'" size="small">
            {{ row.saleMode === 'dropship' ? '自营代发' : '进宝导购' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="货源链接" align="center" prop="sourceUrl" min-width="160">
        <template #default="{ row }">
          <el-link v-if="row.sourceUrl" :href="row.sourceUrl" target="_blank" type="primary">打开货源</el-link>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="货源ID" align="center" prop="offerId" width="100" />
      <el-table-column label="goods_sign" align="center" prop="goodsSign" min-width="120" />
      <el-table-column label="规格" align="center" prop="specText" min-width="100" />
      <el-table-column label="成本(元)" align="center" width="90">
        <template #default="{ row }">{{ row.costPrice != null ? (row.costPrice / 100).toFixed(2) : '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" v-hasPermi="['trade:source-product-map:update']" @click="openForm('update', row.id)">
            编辑
          </el-button>
          <el-button link type="danger" v-hasPermi="['trade:source-product-map:delete']" @click="handleDelete(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <SourceProductMapForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts" name="TradeSourceProductMap">
import * as MapApi from '@/api/mall/trade/source/productMap'
import SourceProductMapForm from './SourceProductMapForm.vue'

const message = useMessage()
const { t } = useI18n()

/** 官方找货入口：在这些站点复制商品链接 / ID */
const findGoodsPortals = [
  {
    key: 'pdd',
    name: '拼多多 · 多多进宝',
    tag: '可自动解析',
    tagType: 'success' as const,
    tip: '进宝选品 → 打开商品详情（链接形如 goods-detail?s=xxx）→ 整段复制地址 → 本页粘贴后点「解析进宝」。',
    url: 'https://jinbao.pinduoduo.com/promotion/single-promotion',
    extraUrl: 'https://jinbao.pinduoduo.com/',
    extraLabel: '进宝首页'
  },
  {
    key: '1688',
    name: '1688 批发',
    tag: '手工粘贴',
    tagType: 'warning' as const,
    tip: '搜关键词 → 打开详情页 → 复制链接；商品ID在地址 offer/数字.html；规格写在「规格说明」。',
    url: 'https://www.1688.com/',
    extraUrl: 'https://s.1688.com/',
    extraLabel: '搜索页'
  },
  {
    key: 'taobao',
    name: '淘宝 / 天猫',
    tag: '手工粘贴',
    tagType: 'info' as const,
    tip: '打开商品详情 → 复制链接；商品ID为地址栏 id= 参数；规格说明手写即可。',
    url: 'https://www.taobao.com/',
    extraUrl: 'https://pub.alimama.com/',
    extraLabel: '淘宝联盟'
  }
]

const openPortal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

const loading = ref(true)
const diagnoseLoading = ref(false)
const total = ref(0)
const list = ref<MapApi.TradeSourceProductMapVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  localSkuId: undefined as string | undefined,
  channel: undefined as string | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()

const channelLabel = (c?: string) => {
  if (c === '1688') return '1688'
  if (c === 'taobao') return '淘宝/天猫'
  if (c === 'pdd') return '拼多多'
  return c || '-'
}

const runDiagnose = async () => {
  diagnoseLoading.value = true
  try {
    const data = await MapApi.diagnosePddSource()
    const lines = [
      data.message || '',
      `client_id: ${data.clientIdMasked || '-'}`,
      `配置 pid: ${data.configuredPid || '-'}`,
      `接口推广位: ${(data.apiPidList || []).join(', ') || '(空)'}`,
      data.rawError ? `原始错误: ${data.rawError}` : ''
    ].filter(Boolean)
    if (data.configuredPidInList) {
      message.success(lines.join('\n'))
    } else {
      message.warning(lines.join('\n'))
    }
  } finally {
    diagnoseLoading.value = false
  }
}

const getList = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      localSkuId: queryParams.localSkuId ? Number(queryParams.localSkuId) : undefined
    }
    const data = await MapApi.getSourceProductMapPage(params)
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

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await MapApi.deleteSourceProductMap(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
