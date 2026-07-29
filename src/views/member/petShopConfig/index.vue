<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="配置键" prop="configKey">
        <el-input v-model="queryParams.configKey" placeholder="如 merchant.brandName" clearable class="!w-220px" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="queryParams.remark" placeholder="备注关键词" clearable class="!w-180px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" @click="openCreate" v-hasPermi="['member:pet-shop-config:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="配置键" align="center" prop="configKey" min-width="180" />
      <el-table-column label="备注" align="center" prop="remark" min-width="140" />
      <el-table-column label="配置值" min-width="360">
        <template #default="{ row }">
          <div v-if="isImageConfig(row.configKey)" class="flex flex-col gap-8px">
            <UploadImg
              v-model="editValues[row.id!]"
              :disabled="!checkPermi(['member:pet-shop-config:update'])"
            />
            <el-input
              v-model="editValues[row.id!]"
              type="textarea"
              :rows="2"
              placeholder="也可粘贴图片 URL"
              :disabled="!checkPermi(['member:pet-shop-config:update'])"
            />
          </div>
          <el-input
            v-else
            v-model="editValues[row.id!]"
            type="textarea"
            :rows="row.configKey.startsWith('legal.') ? 6 : 3"
            placeholder="请输入配置值"
            :disabled="!checkPermi(['member:pet-shop-config:update'])"
          />
        </template>
      </el-table-column>
      <el-table-column label="更新时间" align="center" prop="updateTime" :formatter="dateFormatter" width="170" />
      <el-table-column label="操作" align="center" width="120" fixed="right">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            v-hasPermi="['member:pet-shop-config:update']"
            :loading="savingId === row.id"
            @click="handleSave(row)"
          >
            保存
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <Dialog v-model="createVisible" title="新增配置" width="560px">
    <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="90px">
      <el-form-item label="配置键" prop="configKey">
        <el-input v-model="createForm.configKey" placeholder="如 merchant.brandName" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="createForm.remark" placeholder="说明用途" />
      </el-form-item>
      <el-form-item label="配置值" prop="configValue">
        <el-input v-model="createForm.configValue" type="textarea" :rows="5" placeholder="配置内容" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createVisible = false">取消</el-button>
      <el-button type="primary" :loading="createLoading" @click="submitCreate">确定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts" name="MemberPetShopConfig">
import { dateFormatter } from '@/utils/formatTime'
import { checkPermi } from '@/utils/permission'
import * as ConfigApi from '@/api/member/petShopConfig'

const message = useMessage()

const loading = ref(true)
const total = ref(0)
const list = ref<ConfigApi.PetShopConfigVO[]>([])
const editValues = reactive<Record<number, string>>({})
const savingId = ref<number>()
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  configKey: undefined as string | undefined,
  remark: undefined as string | undefined
})
const queryFormRef = ref()

const createVisible = ref(false)
const createLoading = ref(false)
const createFormRef = ref()
const createForm = reactive<ConfigApi.PetShopConfigVO>({
  configKey: '',
  configValue: '',
  remark: ''
})
const createRules = {
  configKey: [{ required: true, message: '配置键不能为空', trigger: 'blur' }]
}

/** 图片类配置：支持上传组件（证照、封面等） */
const isImageConfig = (key?: string) =>
  !!key && /(ImageUrl|imageUrl|ImgUrl|coverUrl|qrUrl|QrUrl)$/i.test(key)

const syncEditValues = (rows: ConfigApi.PetShopConfigVO[]) => {
  rows.forEach((row) => {
    if (row.id != null) {
      editValues[row.id] = row.configValue ?? ''
    }
  })
}

const getList = async () => {
  loading.value = true
  try {
    const data = await ConfigApi.getPetShopConfigPage(queryParams)
    list.value = data.list
    total.value = data.total
    syncEditValues(data.list)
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

const handleSave = async (row: ConfigApi.PetShopConfigVO) => {
  if (row.id == null) return
  savingId.value = row.id
  try {
    await ConfigApi.updatePetShopConfig({
      id: row.id,
      configKey: row.configKey,
      configValue: editValues[row.id] ?? '',
      remark: row.remark
    })
    message.success('保存成功')
    await getList()
  } finally {
    savingId.value = undefined
  }
}

const openCreate = () => {
  createForm.configKey = ''
  createForm.configValue = ''
  createForm.remark = ''
  createVisible.value = true
}

const submitCreate = async () => {
  await createFormRef.value?.validate()
  createLoading.value = true
  try {
    await ConfigApi.createPetShopConfig({ ...createForm })
    message.success('创建成功')
    createVisible.value = false
    await getList()
  } finally {
    createLoading.value = false
  }
}

onMounted(() => {
  getList()
})
</script>
