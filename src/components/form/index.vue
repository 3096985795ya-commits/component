<template>
  <el-form
    ref="formRef"
    :model="data"
    :rules="formRules.rules"
    class="form"
    :style="{
      '--form-label-width': labelWidth,
      '--form-required-width': formRules.hasRequired ? '9px' : '0px',
      '--form-required-gap': formRules.hasRequired ? '4px' : '0px',
    }"
  >
    <el-form-item
      v-for="item in fields"
      :key="item.key"
      :label="item.label"
      :prop="item.key"
      :class="`form-item--${item.label_pos || labelPos}`"
      :style="{ width: item.width || formItemWidth }"
    >
      <!-- label 前的小图标：icon 传 assets/img/formIcon 下的文件名，没传就不显示 -->
      <template #label>
        <span class="form-item-label">
          <img
            v-if="item.icon"
            class="form-item-label-icon"
            :src="getImgUrl(`formIcon/${item.icon}`)"
            alt=""
          />
          {{ item.label }}
        </span>
      </template>

      <!-- 按类型自定义控件：<template #input="{ item, data }"> -->
      <slot :name="item.eltype || 'input'" :item="item" :data="data">
        <!-- 下拉框：multiple 为 true 时多选 + 折叠标签 -->
        <el-select
          v-if="item.eltype === 'select'"
          v-model="data[item.key]"
          :multiple="item.multiple"
          :collapse-tags="item.multiple"
          :collapse-tags-tooltip="item.multiple"
          :placeholder="item.placeholder"
          :disabled="item.disabled"
          :allow-create="item.allowCreate ?? false"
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
        <el-radio-group
          v-else-if="item.eltype === 'radio'"
          v-model="data[item.key]"
          :disabled="item.disabled"
        >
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
          v-else-if="item.eltype === 'checkbox'"
          v-model="data[item.key]"
          :disabled="item.disabled"
        >
          <el-checkbox
            v-for="opt in item.list ?? []"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </el-checkbox>
        </el-checkbox-group>

        <!-- 日期：datatype 指定具体形式（date / datetime / month…），format 指定显示格式 -->
        <el-date-picker
          v-else-if="item.eltype === 'date'"
          v-model="data[item.key]"
          :type="(item.datatype as DatePickerType) || 'date'"
          :format="item.format"
          :placeholder="item.placeholder"
          :disabled="item.disabled"
          clearable
          popper-class="form-popper"
        />
        <!-- 开关 -->
        <el-switch
          v-else-if="item.eltype === 'switch'"
          v-model="data[item.key]"
          :disabled="item.disabled"
        />

        <!-- 文件上传：limit / drag / explain / preview_type / accept 都映射到文件组件上 -->
        <FileComp
          v-else-if="item.eltype === 'file'"
          v-model:files="data[item.key]"
          :limit="item.limit"
          :drag="item.drag"
          :explain="item.explain"
          :preview_type="item.preview_type"
          :accept="item.accept"
          :disabled="item.disabled"
        />

        <!-- 兜底：输入框-->
        <el-input
          v-else
          v-model="data[item.key]"
          :type="item.datatype"
          :rows="item.line ?? 3"
          :maxlength="item.maxlength"
          :min="item.min"
          :max="item.max"
          :step="item.step"
          :disabled="item.disabled"
          :show-password="item.datatype=='password'"
          show-word-limit
          :placeholder="item.placeholder"
          clearable
          resize="none"
        />
      </slot>
    </el-form-item>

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
import type {
  DatePickerType,
  FormInstance,
  FormItemRule,
} from "element-plus";
import { getImgUrl } from "@/assets/ts/asset";
import FileComp from "@/components/file/index.vue";
import {
  formItems,
  type FormItemField,
  type FormLabelPos,
  type FormModel,
  type OperateItem,
} from "./mockdata";

const props = withDefaults(
  defineProps<{
    labelWidth?: string; // 每项 label 的宽度，字符串，如 '80px'
    formItemWidth?: string; // el-form-item的宽度，字符串，如 '50%'
    itemArray?: FormItemField[]; // 表单项
    labelPos?: FormLabelPos; // 整体标签位置，默认 left；表单项自己定义了 label_pos 就以它为准
    data?: FormModel; // 表单数据，传入前要深拷贝避免污染数据，直接作为 el-form 的 model
    operate?: OperateItem[]; // 底部按钮，结构同表格的操作列
  }>(),
  {
    labelWidth: "110px",
    formItemWidth: "calc(50% - 6px)",
    labelPos: "left",
    itemArray: () => formItems,
    data: () => ({}),
    operate: () => [],
  },
);

const emit = defineEmits<{
  (e: "operate-click", payload: { label: string }): void;
}>();

// 表单项：key 没传就用 label 当字段名
type FieldWithKey = FormItemField & { key: string };

const fields = computed<FieldWithKey[]>(() =>
  props.itemArray.map((item) => ({ ...item, key: item.key || item.label })),
);

// data 里没有的字段先补上空值
fields.value.forEach((item) => {
  if (props.data[item.key] === undefined) {
    props.data[item.key] =
      item.eltype === "checkbox" ||
      item.eltype === "file" ||
      (item.eltype === "select" && item.multiple)
        ? []
        : item.eltype === "switch"
          ? false
          : "";
  }
});

// 一次遍历：收集校验规则，同时记下有没有必传项
const formRules = computed(() => {
  const rules: Record<string, FormItemRule[]> = {};
  let hasRequired = false;

  fields.value.forEach((item) => {
    if (!item.rules?.length) return;

    rules[item.key] = item.rules;
    if (item.rules.some((rule) => rule.required)) hasRequired = true;
  });

  return { rules, hasRequired };
});

// 主动校验：通过返回 true，不通过返回 false（不往外抛错）
const formRef = ref<FormInstance>();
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
