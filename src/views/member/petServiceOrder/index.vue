<template>
  <ContentWrap>
    <el-row :gutter="12" class="mb-15px">
      <el-col :span="4" v-for="item in summaryCards" :key="item.key">
        <el-card
          shadow="hover"
          class="!border-dashed cursor-pointer"
          :class="{ '!border-primary': activeSummaryKey === item.key }"
          @click="onSummaryClick(item)"
        >
          <div class="text-gray-400 text-xs">{{ item.label }}</div>
          <div class="text-xl font-semibold mt-1">{{ item.value }}</div>
        </el-card>
      </el-col>
    </el-row>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="用户编号" prop="userId">
        <el-input v-model="queryParams.userId" placeholder="会员用户编号" clearable class="!w-180px" />
      </el-form-item>
      <el-form-item label="服务类型" prop="serviceType">
        <el-select v-model="queryParams.serviceType" placeholder="全部" clearable class="!w-140px">
          <el-option label="代遛" :value="1" />
          <el-option label="帮喂" :value="2" />
          <el-option label="洗澡" :value="3" />
          <el-option label="美容" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="待支付" :value="10" />
          <el-option label="待服务" :value="20" />
          <el-option label="服务中" :value="30" />
          <el-option label="待确认" :value="40" />
          <el-option label="已完成" :value="50" />
          <el-option label="已取消" :value="60" />
        </el-select>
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
      <el-table-column label="用户" align="center" min-width="110">
        <template #default="{ row }">{{ row.userNickname || row.userId }}</template>
      </el-table-column>
      <el-table-column label="服务" align="center" width="90">
        <template #default="{ row }">{{ serviceTypeText(row.serviceType) }}</template>
      </el-table-column>
      <el-table-column label="套餐" align="center" width="100">
        <template #default="{ row }">{{ skuText(row.serviceType, row.skuCode) }}</template>
      </el-table-column>
      <el-table-column label="预约时间" align="center" min-width="180">
        <template #default="{ row }">
          {{ row.appointDate }} {{ (row.appointTimeStart || '').slice(0, 5) }}-{{ (row.appointTimeEnd || '').slice(0, 5) }}
        </template>
      </el-table-column>
      <el-table-column label="地址" align="center" min-width="160">
        <template #default="{ row }">{{ row.region }}{{ row.detailAddress }}</template>
      </el-table-column>
      <el-table-column label="金额" align="center" width="110">
        <template #default="{ row }">
          <div>¥{{ ((row.priceFen || 0) / 100).toFixed(2) }}</div>
          <div v-if="row.discountPriceFen" class="text-12px text-gray-400">
            券减¥{{ (row.discountPriceFen / 100).toFixed(2) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="评分" align="center" width="70">
        <template #default="{ row }">{{ row.rating != null ? row.rating + '分' : '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="退款" align="center" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.refundStatus === 10" type="warning">退款中</el-tag>
          <el-tag v-else-if="row.refundStatus === 20" type="success">已退款</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="420" fixed="right">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            v-hasPermi="['member:pet-service-order:query']"
            @click="openDetail(row.id)"
          >
            详情
          </el-button>
          <el-button
            v-if="row.status === 20"
            link
            type="warning"
            v-hasPermi="['member:pet-service-order:update']"
            @click="openReschedule(row)"
          >
            改期
          </el-button>
          <el-button
            v-if="row.status === 10 || row.status === 20"
            link
            type="danger"
            v-hasPermi="['member:pet-service-order:update']"
            @click="onAdminCancel(row)"
          >
            取消{{ row.status === 20 ? '并退款' : '' }}
          </el-button>
          <el-button
            v-if="row.status === 20"
            link
            type="primary"
            v-hasPermi="['member:pet-service-order:update']"
            @click="onStart(row.id)"
          >
            开始服务
          </el-button>
          <el-button
            v-if="row.status === 20 || row.status === 30"
            link
            type="success"
            v-hasPermi="['member:pet-service-order:update']"
            @click="openComplete(row)"
          >
            结束并待确认
          </el-button>
          <el-dropdown v-hasPermi="['member:pet-service-order:update']" @command="(cmd) => onStatus(row.id, cmd)">
            <el-button link type="primary">改状态</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :command="20">待服务</el-dropdown-item>
                <el-dropdown-item :command="30">服务中</el-dropdown-item>
                <el-dropdown-item :command="40">待确认</el-dropdown-item>
                <el-dropdown-item :command="50">已完成</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <Dialog v-model="completeVisible" title="结束服务并上传过程照片" width="560px">
    <el-form label-width="100px">
      <el-form-item label="过程照片" required>
        <UploadImgs v-model="completePhotos" :limit="9" />
      </el-form-item>
      <el-form-item label="说明">
        <span class="text-gray-500 text-13px">至少上传 3 张服务过程照片，提交后订单进入「待确认」</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="completeVisible = false">取消</el-button>
      <el-button type="primary" :loading="completeLoading" @click="submitComplete">提交待确认</el-button>
    </template>
  </Dialog>

  <Dialog v-model="rescheduleVisible" title="改期" width="480px">
    <el-form label-width="100px">
      <el-form-item label="预约日期" required>
        <el-date-picker
          v-model="rescheduleForm.appointDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="选择日期"
          class="!w-100%"
        />
      </el-form-item>
      <el-form-item label="开始时间" required>
        <el-time-picker
          v-model="rescheduleForm.appointTimeStart"
          value-format="HH:mm:ss"
          placeholder="开始时间"
          class="!w-100%"
        />
      </el-form-item>
      <el-form-item label="结束时间" required>
        <el-time-picker
          v-model="rescheduleForm.appointTimeEnd"
          value-format="HH:mm:ss"
          placeholder="结束时间"
          class="!w-100%"
        />
      </el-form-item>
      <el-form-item label="说明">
        <span class="text-gray-500 text-13px">仅待服务订单可改期，新时段需有剩余名额</span>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rescheduleVisible = false">取消</el-button>
      <el-button type="primary" :loading="rescheduleLoading" @click="submitReschedule">确认改期</el-button>
    </template>
  </Dialog>

  <Dialog v-model="detailVisible" title="服务订单详情" width="720px">
    <div v-loading="detailLoading">
      <el-descriptions v-if="detail" :column="2" border>
        <el-descriptions-item label="订单编号">{{ detail.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ detail.userNickname || detail.userId }}</el-descriptions-item>
        <el-descriptions-item label="服务">{{ serviceTypeText(detail.serviceType) }}</el-descriptions-item>
        <el-descriptions-item label="套餐">{{ skuText(detail.serviceType, detail.skuCode) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTag(detail.status)">{{ statusText(detail.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="预约时间">
          {{ detail.appointDate }}
          {{ (detail.appointTimeStart || '').slice(0, 5) }}-{{ (detail.appointTimeEnd || '').slice(0, 5) }}
        </el-descriptions-item>
        <el-descriptions-item label="应付金额">
          ¥{{ ((detail.priceFen || 0) / 100).toFixed(2) }}
          <span v-if="detail.discountPriceFen" class="text-gray-400 ml-8px">
            （原价 ¥{{ ((detail.originalPriceFen || 0) / 100).toFixed(2) }}，券减 ¥{{
              (detail.discountPriceFen / 100).toFixed(2)
            }}）
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="退款">
          <el-tag v-if="detail.refundStatus === 10" type="warning">退款中</el-tag>
          <el-tag v-else-if="detail.refundStatus === 20" type="success">已退款</el-tag>
          <span v-else>无</span>
        </el-descriptions-item>
        <el-descriptions-item label="联系地址" :span="2">
          {{ detail.region || '' }}{{ detail.detailAddress || '' }}
        </el-descriptions-item>
        <el-descriptions-item label="门禁说明" :span="2">
          {{ detail.accessNote || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="特殊备注" :span="2">
          {{ detail.specialNote || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="宠物" :span="2">
          <template v-if="detailPets.length">
            <el-tag v-for="p in detailPets" :key="p.id" class="mr-8px mb-4px" type="info">
              {{ p.name }}（{{ speciesText(p.species) }}{{ p.breed ? '·' + p.breed : '' }}）
            </el-tag>
          </template>
          <span v-else-if="detail.petIds?.length">ID: {{ detail.petIds.join(', ') }}</span>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="评价" :span="2">
          <span v-if="detail.rating != null">{{ detail.rating }} 分 · {{ detail.comment || '无文字评价' }}</span>
          <span v-else>未评价</span>
        </el-descriptions-item>
        <el-descriptions-item label="过程照" :span="2">
          <div v-if="detail.photoUrls?.length" class="flex flex-wrap gap-8px">
            <el-image
              v-for="(url, idx) in detail.photoUrls"
              :key="url"
              :src="url"
              :preview-src-list="detail.photoUrls"
              :initial-index="idx"
              fit="cover"
              class="w-80px h-80px rounded-4px"
            />
          </div>
          <span v-else>暂无</span>
        </el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts" name="MemberPetServiceOrder">
import { dateFormatter } from '@/utils/formatTime'
import * as OrderApi from '@/api/member/petServiceOrder'
import * as PetProfileApi from '@/api/member/petProfile'

const message = useMessage()

const loading = ref(true)
const total = ref(0)
const list = ref<OrderApi.PetServiceOrderVO[]>([])
const activeSummaryKey = ref('')
type SummaryCard = {
  key: string
  label: string
  value: string
  clickable?: boolean
}
const summaryCards = ref<SummaryCard[]>([
  { key: 'todayCreated', label: '今日下单', value: '0', clickable: true },
  { key: 'todayActive', label: '履约中', value: '0', clickable: true },
  { key: 'todayCompleted', label: '今日完成', value: '0', clickable: true },
  { key: 'todayCancelled', label: '今日取消', value: '0', clickable: true },
  { key: 'todayAmount', label: '今日完成实收', value: '¥0.00', clickable: true },
  { key: 'pendingService', label: '待服务(全量)', value: '0', clickable: true }
])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined as number | undefined,
  serviceType: undefined as number | undefined,
  status: undefined as number | undefined,
  statusList: undefined as number[] | undefined,
  createTime: undefined as string[] | undefined
})
const queryFormRef = ref()

const todayCreateTimeRange = () => {
  const d = new Date()
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return [`${y}-${m}-${day} 00:00:00`, `${y}-${m}-${day} 23:59:59`]
}

/** 点击今日看板卡片：按对应条件筛选列表 */
const onSummaryClick = (item: SummaryCard) => {
  if (item.clickable === false) return
  // 再次点击同一卡片则取消筛选
  if (activeSummaryKey.value === item.key) {
    activeSummaryKey.value = ''
    queryParams.status = undefined
    queryParams.statusList = undefined
    queryParams.createTime = undefined
    queryParams.pageNo = 1
    getList()
    return
  }
  activeSummaryKey.value = item.key
  queryParams.pageNo = 1
  queryParams.userId = undefined
  queryParams.serviceType = undefined
  queryParams.status = undefined
  queryParams.statusList = undefined
  queryParams.createTime = undefined
  switch (item.key) {
    case 'todayCreated':
      queryParams.createTime = todayCreateTimeRange()
      break
    case 'todayActive':
      queryParams.createTime = todayCreateTimeRange()
      queryParams.statusList = [20, 30, 40]
      break
    case 'todayCompleted':
    case 'todayAmount':
      queryParams.createTime = todayCreateTimeRange()
      queryParams.status = 50
      break
    case 'todayCancelled':
      queryParams.createTime = todayCreateTimeRange()
      queryParams.status = 60
      break
    case 'pendingService':
      queryParams.status = 20
      break
  }
  getList()
}

const completeVisible = ref(false)
const completeLoading = ref(false)
const completeId = ref<number>()
const completePhotos = ref<string[]>([])

const rescheduleVisible = ref(false)
const rescheduleLoading = ref(false)
const rescheduleForm = reactive({
  id: 0,
  appointDate: '',
  appointTimeStart: '',
  appointTimeEnd: ''
})

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<OrderApi.PetServiceOrderVO | null>(null)
const detailPets = ref<PetProfileApi.PetProfileVO[]>([])

const loadTodaySummary = async () => {
  try {
    const s = await OrderApi.getPetServiceOrderTodaySummary()
    summaryCards.value = [
      { key: 'todayCreated', label: '今日下单', value: String(s.todayCreatedCount || 0), clickable: true },
      { key: 'todayActive', label: '履约中', value: String(s.todayActiveCount || 0), clickable: true },
      { key: 'todayCompleted', label: '今日完成', value: String(s.todayCompletedCount || 0), clickable: true },
      { key: 'todayCancelled', label: '今日取消', value: String(s.todayCancelledCount || 0), clickable: true },
      {
        key: 'todayAmount',
        label: '今日完成实收',
        value: `¥${((s.todayCompletedAmountFen || 0) / 100).toFixed(2)}`,
        clickable: true
      },
      { key: 'pendingService', label: '待服务(全量)', value: String(s.pendingServiceCount || 0), clickable: true }
    ]
  } catch {
    /* ignore */
  }
}

const serviceTypeText = (v?: number) =>
  ({ 1: '代遛', 2: '帮喂', 3: '洗澡', 4: '美容' }[v || 0] || '-')
const skuText = (type?: number, sku?: string) => {
  if (type === 2) return sku === 'extended' ? '加时照看' : '标准帮喂'
  if (type === 3) return sku === 'extended' ? 'SPA洗护' : '标准洗澡'
  if (type === 4) return sku === 'extended' ? '精致造型' : '标准美容'
  return sku === 'extended' ? '加时60min' : '标准30min'
}
const statusText = (v?: number) =>
  ({ 10: '待支付', 20: '待服务', 30: '服务中', 40: '待确认', 50: '已完成', 60: '已取消' }[v || 0] || '未知')
const statusTag = (v?: number) =>
  ({ 10: 'warning', 20: 'primary', 30: '', 40: 'warning', 50: 'success', 60: 'info' }[v || 0] || 'info') as any
const speciesText = (v?: number) => ({ 1: '狗', 2: '猫', 3: '其他' }[v || 0] || '宠物')

const openDetail = async (id: number) => {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  detailPets.value = []
  try {
    detail.value = await OrderApi.getPetServiceOrder(id)
    const ids = detail.value?.petIds || []
    if (ids.length) {
      const pets = await Promise.all(
        ids.map(async (petId) => {
          try {
            return await PetProfileApi.getPetProfile(petId)
          } catch {
            return null
          }
        })
      )
      detailPets.value = pets.filter(Boolean) as PetProfileApi.PetProfileVO[]
    }
  } catch (e: any) {
    message.error(e?.message || '加载详情失败')
    detailVisible.value = false
  } finally {
    detailLoading.value = false
  }
}

const getList = async () => {
  loading.value = true
  try {
    const data = await OrderApi.getPetServiceOrderPage(queryParams)
    list.value = data.list
    total.value = data.total
    await loadTodaySummary()
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  // 表单搜索时清除看板下钻的多状态/今日时间条件，避免与 status 冲突
  activeSummaryKey.value = ''
  queryParams.statusList = undefined
  queryParams.createTime = undefined
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  activeSummaryKey.value = ''
  queryParams.statusList = undefined
  queryParams.createTime = undefined
  queryParams.pageNo = 1
  getList()
}

const onStatus = async (id: number, status: number) => {
  await OrderApi.updatePetServiceOrderStatus({ id, status })
  message.success('状态已更新')
  await getList()
}

const onStart = async (id: number) => {
  try {
    await message.confirm('确认开始服务并打卡？')
    await OrderApi.startPetServiceOrder(id)
    message.success('已开始服务')
    await getList()
  } catch {}
}

const onAdminCancel = async (row: OrderApi.PetServiceOrderVO) => {
  const tip =
    row.status === 20
      ? `确认取消订单 #${row.id}？已支付将自动发起退款并退还优惠券。`
      : `确认取消待支付订单 #${row.id}？`
  try {
    const { value } = await ElMessageBox.prompt(tip, '取消订单', {
      confirmButtonText: '确认取消',
      cancelButtonText: '返回',
      inputPlaceholder: '取消原因（选填）',
      type: 'warning'
    })
    await OrderApi.cancelPetServiceOrder({ id: row.id, reason: value || undefined })
    message.success(row.status === 20 ? '已取消并发起退款' : '已取消')
    await getList()
  } catch {}
}

const openComplete = (row: OrderApi.PetServiceOrderVO) => {
  completeId.value = row.id
  completePhotos.value = row.photoUrls?.length ? [...row.photoUrls] : []
  completeVisible.value = true
}

const submitComplete = async () => {
  if (!completeId.value) return
  if (completePhotos.value.length < 3) {
    message.warning('请至少上传 3 张过程照片')
    return
  }
  completeLoading.value = true
  try {
    await OrderApi.completePetServiceOrder({
      id: completeId.value,
      photoUrls: completePhotos.value
    })
    message.success('已提交，等待用户确认')
    completeVisible.value = false
    await getList()
  } finally {
    completeLoading.value = false
  }
}

const openReschedule = (row: OrderApi.PetServiceOrderVO) => {
  rescheduleForm.id = row.id
  rescheduleForm.appointDate = row.appointDate || ''
  rescheduleForm.appointTimeStart = (row.appointTimeStart || '').length === 5
    ? `${row.appointTimeStart}:00`
    : row.appointTimeStart || ''
  rescheduleForm.appointTimeEnd = (row.appointTimeEnd || '').length === 5
    ? `${row.appointTimeEnd}:00`
    : row.appointTimeEnd || ''
  rescheduleVisible.value = true
}

const submitReschedule = async () => {
  if (!rescheduleForm.appointDate || !rescheduleForm.appointTimeStart || !rescheduleForm.appointTimeEnd) {
    message.warning('请完整填写改期时间')
    return
  }
  rescheduleLoading.value = true
  try {
    await OrderApi.reschedulePetServiceOrder({ ...rescheduleForm })
    message.success('改期成功')
    rescheduleVisible.value = false
    await getList()
  } finally {
    rescheduleLoading.value = false
  }
}

onMounted(() => getList())
</script>
