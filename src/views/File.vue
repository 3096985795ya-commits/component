<template>
  <div class="page-split">
    <!-- 左侧：文件组件（撑满高度，列表在内部滚动） -->
    <div class="page-split-main">
      <FileComp
        style="height:100%"
        v-model:files="files"
        :drag="panelData.drag"
        :preview_type="panelData.preview_type"
        :limit="limit"
        :explain="panelData.explain"
        accept=".jpg,.jpeg,.png,.svg"
      />
    </div>

    <!-- 右侧：功能面板 -->
    <Panel>
      <Form
        :item-array="panelItems"
        :data="panelData"
        label-width="64px"
        form-item-width="100%"
      />
    </Panel>
  </div>
</template>

<script setup lang="ts">
import type { UploadUserFile } from 'element-plus'
import FileComp from '@/components/file/index.vue'
import Form from '@/components/form/index.vue'
import Panel from '@/components/Panel.vue'
import type { FormItem } from '@/components/form/mockdata'
import type { FilePreviewType } from '@/components/file/mockdata'

// 文件列表由页面维护，传进组件
const files = ref<UploadUserFile[]>([])

const panelItems: FormItem[] = [
  { label: '拖拽上传', key: 'drag', eltype: 'switch' },
  {
    label: '说明文字',
    key: 'explain',
    eltype: 'input',
    datatype: 'textarea',
    line: 5,
    placeholder: '上传区下方的备注',
  },
  {
    label: '预览形式',
    key: 'preview_type',
    eltype: 'select',
    list: [
      { label: '文字列表', value: 'text' },
      { label: '图片列表', value: 'picture' },
      { label: '照片墙', value: 'picture-card' },
    ],
  },
  { label: '数量', key: 'limit', eltype: 'input', placeholder: '最多上传个数' },
]

const panelData = reactive<{
  drag: boolean
  explain: string
  preview_type: FilePreviewType
  limit: string
}>({
  drag: false,
  explain: '支持上传图片，单个文件不超过 10MB',
  preview_type: 'text',
  limit: '1',
})

// limit 传数字；不填就是不限制
const limit = computed(() => {
  const value = Number(panelData.limit)
  return panelData.limit && value > 0 ? value : undefined
})
</script>
