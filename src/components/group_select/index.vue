<template>
  <el-popover
    :visible="open"
    :width="width"
    placement="bottom-start"
    :popper-style="{ padding: '0', borderRadius: '10px', overflow: 'hidden' }"
  >
    <!-- 默认只显示按钮（宽度随文字 + padding 自适应），点击弹出 / 收起内容 -->
    <template #reference>
      <el-button
        ref="triggerRef"
        class="group-select-trigger"
        :class="{ 'is-open': open }"
        @click="open = !open"
      >
        <span>{{ btnName }}</span>
        <el-icon class="group-select-trigger-arrow"><ArrowDown /></el-icon>
      </el-button>
    </template>

    <!-- 内容面板：宽度由 popover 控制，height 控制内容高度 -->
    <div ref="panelRef" class="group-select-panel" :style="{ height }">
      <!-- 搜索框：固定在最上面，不参与滚动；输入即筛选 -->
      <el-input
        v-model="searchText"
        class="group-select-search"
        placeholder="搜索分组或选项"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <!-- 分组列表：占满剩余高度，超出滚动 -->
      <div class="group-select-body">
        <!-- 分组数组：每项上面是 label，下面是 list -->
        <div v-for="(group, index) in list" v-show="isVisible(group)" :key="`${group.label}-${index}`" class="group-select-group">
          <!-- 分组标题：点击折叠 / 展开，最右侧是本组全选 -->
          <div class="group-select-label" @click="group.collapse = !group.collapse">
            <span class="group-select-label-text">{{ group.label }}</span>
            <el-icon class="group-select-label-arrow">
              <ArrowDown v-if="!group.collapse" />
              <ArrowRight v-else />
            </el-icon>

            <!-- 本组全选 / 全不选 / 部分选中（只多选有） -->
            <el-checkbox
              v-if="multiple"
              class="group-select-label-check"
              :model-value="groupCheckState(group).checked"
              :indeterminate="groupCheckState(group).indeterminate"
              @click.stop
              @change="toggleSelect('group', group)"
            />
          </div>

          <!-- multiple 为 true：复选框，v-model:value 是数组 -->
          <el-checkbox-group
            v-if="multiple"
            v-show="!group.collapse"
            v-model="model"
            :class="optionsClass"
            :style="optionsStyle"
          >
            <el-checkbox v-for="item in group.list" v-show="isVisible(group, item)" :key="item.value" :value="item.value">
              <el-color-picker
                v-if="colorConfig.show"
                v-model="item.color"
                class="group-select-option-color"
                size="small"
                :show-alpha="colorConfig.showAlpha"
                :predefine="colorConfig.predefine"
                @click.stop.prevent
                @change="onColorChange(item)"
              />
              {{ item.label }}
            </el-checkbox>
          </el-checkbox-group>

          <!-- multiple 为 false：单选框，v-model:value 是单个值 -->
          <el-radio-group
            v-else
            v-show="!group.collapse"
            v-model="model"
            :class="optionsClass"
            :style="optionsStyle"
          >
            <el-radio v-for="item in group.list" v-show="isVisible(group, item)" :key="item.value" :value="item.value">
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </div>
      </div>

      <!-- 底部按钮：固定在最下面 -->
      <div class="group-select-footer">
        <!-- 全选 / 全不选 / 反选：只有多选时才有 -->
        <template v-if="multiple">
          <el-button size="small" @click="toggleSelect('all')">全选</el-button>
          <el-button size="small" @click="toggleSelect('none')">全不选</el-button>
          <el-button size="small" @click="toggleSelect('reverse')">反选</el-button>
        </template>

        <el-button size="small" @click="toggleCollapse(true)">折叠</el-button>
        <el-button size="small" @click="toggleCollapse(false)">展开</el-button>
      </div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowRight, Search } from '@element-plus/icons-vue'
import type { GroupSelectInfo, GroupSelectItem, GroupSelectList } from './mockdata'

const props = withDefaults(
  defineProps<{
    list: GroupSelectList // 分组数组：[{ label, list: [{ label, value, color }], collapse }]
    multiple?: boolean // 是否多选：
    width?: string // 弹层宽度，默认 320px
    height?: string // 弹层内容高度，默认 auto；内容超出时内部滚动
    btnName?: string // 触发按钮的文字，默认「城市」
    lineCount?: number | string // 一行显示几个选项，默认 0（自动换行）；支持表单传进来的数字字符串
    colorConfig?: {
      show?: boolean // 是否显示颜色选择器（仅多选），默认 false
      showAlpha?: boolean // 是否支持透明度
      predefine?: string[] // 预定义颜色
    }
  }>(),
  {
    multiple: true,
    width: '400px',
    height: 'auto',
    btnName: '城市',
    lineCount: 0,
    colorConfig: () => ({ show: false }),
  },
)

const emit = defineEmits<{
  // 选中项变化：抛给父组件选中项对应的文字
  (e: 'change', info: GroupSelectInfo): void
}>()

// 选中项：v-model:value
// 约定：multiple 为 true 时是数组，为 false 时是单个值
const model = defineModel<any>('value')

// 弹层自己控制开合：点颜色选择器面板时不能被当成“外部点击”关掉
const open = ref(true)
const triggerRef = ref<any>()
const panelRef = ref<HTMLElement>()

const onDocumentPointerDown = (event: PointerEvent) => {
  const target = event.target as HTMLElement | null
  if (!target) return

  // 弹层内部、触发按钮、颜色选择器面板都算“内部”
  if (
    panelRef.value?.contains(target) ||
    triggerRef.value?.$el?.contains(target) ||
    target.closest('.el-color-picker__panel')
  ) {
    return
  }

  open.value = false
}

watch(open, (value) => {
  if (value) document.addEventListener('pointerdown', onDocumentPointerDown, true)
  else document.removeEventListener('pointerdown', onDocumentPointerDown, true)
})

onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown, true))

// 抛给父组件的信息：里面是 _label / _color，change 时整个抛出去；以后要加字段直接加在这里
const infoMap = reactive<GroupSelectInfo>({
  _label: new Map<string | number, string>(),
  _color: new Map<string | number, string>(),
})
const allValues: Array<string | number> = []
  // 遍历list获取需要的数据
props.list.forEach((group) =>
  group.list.forEach((item) => {
    item.color ??= '#d7d1dc'
    infoMap._label.set(item.value, item.label)
    infoMap._color.set(item.value, item.color)
    allValues.push(item.value)
  }),
)

// 选颜色时同步到 infoMap，父组件能拿到最新的颜色映射（清空时回落到默认色）
const onColorChange = (item: GroupSelectItem) => {
  infoMap._color.set(item.value, item.color ?? '#d7d1dc')
}

// 搜索：输入即生效（list 量级不大，直接算）
const searchText = ref('')

// 是否显示：不传 item 判断分组（组内任一选项命中即可），传了 item 判断选项
const isVisible = (group: GroupSelectList[number], item?: GroupSelectItem) => {
  const kw = searchText.value.trim()
  if (!kw || group.label.includes(kw)) return true

  return item
    ? item.label.includes(kw)
    : group.list.some((groupItem) => groupItem.label.includes(kw))
}

// 当前筛选出来的所有可选值
const visibleValues = computed(() => {
  if (!searchText.value.trim()) return allValues
  return props.list.flatMap((group) =>
    group.list.filter((item) => isVisible(group, item)).map((item) => item.value),
  )
})

// 每组的复选框状态：直接由选中值和当前显示的选项算
const groupCheckState = (group: GroupSelectList[number]) => {
  const selected: Array<string | number> = Array.isArray(model.value) ? model.value : []
  const items = group.list.filter((item) => isVisible(group, item))
  const count = items.filter((item) => selected.includes(item.value)).length

  return {
    checked: count === items.length,
    indeterminate: count > 0 && count < items.length,
  }
}

// 筛选变化后：选中项不在筛选范围内的直接取消
watch(searchText, () => {
  const values = visibleValues.value

  if (props.multiple) {
    const selected: Array<string | number> = Array.isArray(model.value) ? model.value : []
    const next = selected.filter((value) => values.includes(value))
    if (next.length !== selected.length) model.value = next
  } else if (model.value !== '' && model.value != null && !values.includes(model.value)) {
    model.value = ''
  }
}, { immediate: true },)

// 折叠 / 展开所有分组：直接改 prop.list，不额外定义变量
const toggleCollapse = (collapse: boolean) => {
  props.list.forEach((group) => {
    group.collapse = collapse
  })
}

// 全选 / 全不选 / 反选 / 单组全选：type 为 group 时传对应的 group
const toggleSelect = (
  type: 'all' | 'none' | 'reverse' | 'group',
  group?: GroupSelectList[number],
) => {
  const selected: Array<string | number> = Array.isArray(model.value) ? model.value : []

  // 单组：已全选就取消本组，否则补齐本组
  if (type === 'group') {
    if (!group) return
    const groupValues = group.list
      .filter((item) => isVisible(group, item))
      .map((item) => item.value)
    const checked = groupValues.every((value) => selected.includes(value))

    model.value = checked
      ? selected.filter((value) => !groupValues.includes(value))
      : [...new Set([...selected, ...groupValues])]
    return
  }else if (type === 'all') {
    model.value = [...visibleValues.value]
  } else if (type === 'none') {
    model.value = []
  } else {
    model.value = visibleValues.value.filter((value) => !selected.includes(value))
  }
}

// 选项排列：lineCount 有值时按固定列数，否则自动换行
const optionsClass = computed(() => [
  'group-select-options',
  { 'is-grid': Number(props.lineCount) > 0 },
])
const optionsStyle = computed(() => {
  const count = Number(props.lineCount)
  return count > 0 ? { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` } : undefined
})

// 选中项变化：把 value 对应的 label 抛给父组件，以后要加别的字段直接往 info 里加
// immediate：有默认值时挂载后立刻抛一次，父组件能直接显示选中项
watch(
  model,
  (value) => {
    if (value === undefined) return

    emit('change', infoMap)
  },
  { deep: true, immediate: true },
)
</script>

<style scoped lang="scss">
@use './style.scss';
</style>
