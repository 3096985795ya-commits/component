<template>
  <div class="page-split">
    <!-- 左侧：单选 / 多选切换 -->
    <div class="page-split-main">
      <!-- 多选：数组变量 -->
      <GroupSelect
        v-if="panelData.multiple"
        v-model:value="multipleValue"
        :list="groupSelectList"
        :width="panelData.width"
        :height="panelData.height"
        :line-count="panelData.lineCount"
        :btn-name="panelData.btnName"
        :color-config="colorConfig"
        @change="onChange"
      />

      <!-- 单选：单值变量 -->
      <GroupSelect
        v-else
        v-model:value="singleValue"
        :list="groupSelectList"
        :multiple="false"
        :width="panelData.width"
        :height="panelData.height"
        :line-count="panelData.lineCount"
        :btn-name="panelData.btnName"
        :color-config="colorConfig"
        @change="onChange"
      />
    </div>

    <!-- 右侧：功能面板，显示切换和选中项 -->
    <Panel>
      <Form
        :item-array="panelItems"
        :data="panelData"
        label-width="64px"
        form-item-width="100%"
      />

      <p class="explain">已选：{{ selectedText || '无' }}</p>
    </Panel>
  </div>
</template>

<script setup lang="ts">
import GroupSelect from '@/components/group_select/index.vue'
import Form from '@/components/form/index.vue'
import Panel from '@/components/Panel.vue'
import type { FormItem } from '@/components/form/mockdata'
import { groupSelectList as mockGroupSelectList, type GroupSelectInfo } from '@/components/group_select/mockdata'

// 父组件传响应式数据：子组件里切折叠时视图才能跟着变
const groupSelectList = reactive(mockGroupSelectList)

const panelItems = computed<FormItem[]>(() => {
  const items: FormItem[] = [
    { label: '多选', key: 'multiple', eltype: 'switch' },
    { label: '按钮名', key: 'btnName', eltype: 'input', placeholder: '默认「城市」' },
    { label: '宽度', key: 'width', eltype: 'input', placeholder: '如 320px' },
    { label: '高度', key: 'height', eltype: 'input', placeholder: '如 300px' },
    {
      label: '每行个数',
      key: 'lineCount',
      eltype: 'input',
      datatype: 'number',
      min: 1,
      placeholder: '不填自动换行',
    },
  ]

  // 颜色相关只在多选时出现，放在最下面
  if (panelData.multiple) {
    items.push(
      { label: '颜色', key: 'colorShow', eltype: 'switch' },
      { label: '透明度', key: 'colorAlpha', eltype: 'switch' },
    )
  }

  return items
})

const panelData = reactive({
  multiple: true,
  btnName: '城市',
  colorShow: false,
  colorAlpha: false,
  width: '400px',
  height: '320px',
  lineCount: '3',
})

// 颜色选择器配置
const colorConfig = computed(() => ({
  show: panelData.colorShow,
  showAlpha: panelData.colorAlpha,
  predefine: ['#d7d1dc', '#21b273', '#219ddb', '#e769ce'],
}))

// 多选用数组，单选用单个值，互不影响；给默认值后组件会立刻抛一次 change
const multipleValue = ref<Array<string | number>>(['guangzhou', 'shenzhen'])
const singleValue = ref<string | number>('')

// 子组件抛出的选中信息（_label 是 value -> 文字，_color 是 value -> 颜色），只存一份
const info = ref<GroupSelectInfo>({
  _label: new Map<string | number, string>(),
  _color: new Map<string | number, string>(),
})

const onChange = (value: GroupSelectInfo) => {
  info.value = value
}

// 根据当前模式取选中值，再用子组件给的映射取文字
const selectedText = computed(() => {
  const values = panelData.multiple
    ? multipleValue.value
    : singleValue.value === ''
      ? []
      : [singleValue.value]

  return values.map((value) => info.value._label.get(value) ?? value).join('、')
})

// 切换单选 / 多选时清空上一次的选中项
watch(
  () => panelData.multiple,
  () => {
    multipleValue.value = []
    singleValue.value = ''
  },
)
</script>
