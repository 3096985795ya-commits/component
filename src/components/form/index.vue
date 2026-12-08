<template>
  <el-form
    ref="formRef"
    :model="data"
    :rules="rules"
    class="form"
    :style="{ '--form-label-width': labelWidth }"
  >
    <el-form-item
      v-for="item in itemArray"
      :key="item.key"
      :label="item.label"
      :prop="item.key"
      :class="`form-item--${item.label_pos || 'left'}`"
      :style="{ width: item.width || formItemWidth }"
    >
      <!-- 多行文本：默认 3 行，行数可用 line 指定，禁止拖动调整大小 -->
      <el-input
        v-if="item.type === 'textarea'"
        v-model="data[item.key]"
        type="textarea"
        :rows="item.line ?? 3"
        :placeholder="item.placeholder"
        resize="none"
      />

      <!-- 下拉框：multiple 为 true 时多选 + 折叠标签 -->
      <el-select
        v-else-if="item.type === 'select'"
        v-model="data[item.key]"
        :multiple="item.multiple"
        :collapse-tags="item.multiple"
        :collapse-tags-tooltip="item.multiple"
        :placeholder="item.placeholder"
        clearable
        filterable
        default-first-option
        popper-class="form-popper"
      >
        <el-option
          v-for="opt in item.list ?? []"
          :key="opt.value"
          :label="opt.label"
          :value="opt.value"
        />
      </el-select>

      <!-- 单选组 -->
      <el-radio-group v-else-if="item.type === 'radio'" v-model="data[item.key]">
        <el-radio
          v-for="opt in item.list ?? []"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </el-radio>
      </el-radio-group>

      <!-- 多选组 -->
      <el-checkbox-group
        v-else-if="item.type === 'checkbox'"
        v-model="data[item.key]"
      >
        <el-checkbox
          v-for="opt in item.list ?? []"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </el-checkbox>
      </el-checkbox-group>

      <!-- 日期：datetype 指定具体类型（date / datetime / month…），format 指定显示格式 -->
      <el-date-picker
        v-else-if="item.type === 'date'"
        v-model="data[item.key]"
        :type="item.datetype || 'date'"
        :format="item.format"
        :placeholder="item.placeholder"
        clearable
        popper-class="form-popper"
      />

      <!-- 开关 -->
      <el-switch
        v-else-if="item.type === 'switch'"
        v-model="data[item.key]"
      />

      <!-- 兜底：单行输入框 -->
      <el-input
        v-else
        v-model="data[item.key]"
        :placeholder="item.placeholder"
      />
    </el-form-item>

    <!-- 自定义内容：插在表单项后面，作为 el-form 的子节点 -->
    <slot />

    <!-- 底部按钮：配置项同表格的操作列（label + type） -->
    <div v-if="operate.length" class="form-footer">
      <el-button
        v-for="btn in operate"
        :key="btn.label"
        :class="`form-btn--${btn.type}`"
        :type="btn.type"
        @click="emit('operate-click', { label: btn.label })"
      >
        {{ btn.label }}
      </el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import type { FormInstance, FormItemRule } from "element-plus";
import {
  formItems,
  type FormItem,
  type FormModel,
  type OperateItem,
} from "./mockdata";

const props = withDefaults(
  defineProps<{
    labelWidth?: string; // 每项 label 的宽度，字符串，如 '80px'
    formItemWidth?: string; // 每一项（el-form-item）的宽度，字符串，如 '50%'
    itemArray?: FormItem[]; // 表单里的每一项
    data?: FormModel; // 表单数据，传入前要深拷贝避免污染数据，直接作为 el-form 的 model
    operate?: OperateItem[]; // 底部按钮，结构同表格的操作列
  }>(),
  {
    labelWidth: "80px",
    formItemWidth: "calc(50% - 6px)",
    itemArray: () => formItems,
    data: () => ({}),
    operate: () => [],
  },
);

const emit = defineEmits<{
  (e: "operate-click", payload: { label: string }): void;
}>();

// data 里没有的字段先补上空值：多选（checkbox / select multiple）给 []，其余给 ''
props.itemArray.forEach((item) => {
  if (props.data[item.key] === undefined) {
    props.data[item.key] =
      item.type === "checkbox" || (item.type === "select" && item.multiple)
        ? []
        : item.type === "switch"
          ? false
          : "";
  }
});

// 从 itemArray 里收集校验规则：只有配了 rules 的字段才参与校验
const rules = computed(() => {
  const result: Record<string, FormItemRule[]> = {};

  props.itemArray.forEach((item) => {
    if (item.rules?.length) result[item.key] = item.rules;
  });

  return result;
});

const formRef = ref<FormInstance>();

// 主动校验：通过返回 true，不通过返回 false（不往外抛错）
const validate = async () => {
  try {
    return (await formRef.value?.validate()) ?? false;
  } catch {
    return false;
  }
};

defineExpose({ validate });
</script>

<style lang="scss">
@use "./style.scss";
</style>
