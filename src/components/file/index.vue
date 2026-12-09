<template>
  <div
    ref="rootRef"
    :class="['file', { 'file--drag': drag, 'file--card': listType === 'picture-card' }]"
  >
    <el-upload
      ref="uploadRef"
      v-model:file-list="files"
      class="file-upload"
      :drag="drag"
      :list-type="listType"
      :disabled="disabled"
      :multiple="limit !== 1"
      :limit="limit"
      :accept="accept"
      :show-file-list="listType === 'picture-card'"
      :on-preview="previewFile"
      :on-exceed="onExceed"
      :auto-upload="false"
    >
      <!-- 拖拽模式：整块虚线区域可拖拽、也可点击 -->
      <div v-if="drag" class="file-drop">
        <img class="file-drop-icon" :src="getImgUrl('formIcon/drag_upload.svg')" alt="" />
        <p class="file-text">将文件拖到此处，或点击上传</p>
      </div>

      <!-- 照片墙模式（非拖拽）：一个加号方块 -->
      <div v-else-if="listType === 'picture-card'" class="file-plus">
        <el-icon><Plus /></el-icon>
      </div>

      <!-- 普通模式：一个可点击的上传按钮 -->
      <div v-else class="file-button">
        <img class="file-button-icon" :src="getImgUrl('formIcon/upload.svg')" alt="" />
        <span>上传文件</span>
      </div>

      <!-- 上传区域下方的说明文字 -->
      <template v-if="explain" #tip>
        <div class="file-explain">{{ explain }}</div>
      </template>
    </el-upload>

    <!-- 文字列表 / 图片列表（照片墙继续用 Element 自带的列表） -->
    <div v-if="files.length && listType !== 'picture-card'" :class="['file-list', `file-list--${listType}`]">
      <div v-for="(file, index) in files" :key="file.uid" class="file-item">
        <img
          v-if="listType === 'picture'"
          class="file-item-thumb"
          :src="file.url"
          alt=""
          @click="previewFile(file)"
        />
        <el-icon v-else class="file-item-icon" @click="previewFile(file)">
          <Document />
        </el-icon>

        <!-- 文件名：直接是可编辑输入框，无边框无底色 -->
        <input
          v-model="file.name"
          class="file-item-name"
          :title="file.name"
          @focus="renameFrom = file.name"
          @blur="onNameBlur(file)"
          @keyup.enter="onNameBlur(file)"
        />

        <el-icon class="file-item-del" @click="files.splice(index, 1)"><Close /></el-icon>
      </div>
    </div>

    <!-- 图片预览 -->
    <el-image-viewer
      v-if="previewVisible"
      :url-list="[previewUrl]"
      @close="previewVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import type { UploadFile, UploadInstance, UploadProps, UploadRawFile, UploadUserFile } from 'element-plus'
import { Close, Document, Plus } from '@element-plus/icons-vue'
import { genFileId } from 'element-plus'
import { getImgUrl } from '@/assets/ts/asset'
import type { FilePreviewType } from './mockdata'

const props = withDefaults(
  defineProps<{
    drag?: boolean // 是否支持拖拽上传，默认 false
    explain?: string // 上传区下方的说明文字
    preview_type?: FilePreviewType // 文件列表的预览形式，默认 text
    limit?: number // 上传数量限制；为 1 时只能单选，否则多选
    accept?: string // 可选文件类型，如 'image/*,.pdf'
    disabled?: boolean // 是否禁用，默认 false
  }>(),
  { drag: false },
)

// 文件列表：由父组件通过 v-model:files 传入
const files = defineModel<UploadUserFile[]>('files', { default: () => [] })

const listType = computed(() => props.preview_type || 'text')

// 预览
const previewVisible = ref(false)
const previewUrl = ref('')

const uploadRef = ref<UploadInstance>()
const rootRef = ref<HTMLElement>()

// 新增文件后把滚动区域置底（文字 / 图片列表是自己的 .file-list，照片墙是 Element 的列表）
const scrollListToBottom = async () => {
  await nextTick()

  const list = rootRef.value?.querySelector('.file-list, .el-upload-list--picture-card')
  if (list instanceof HTMLElement) list.scrollTop = list.scrollHeight
}

watch(
  () => files.value.length,
  (length, prevLength) => {
    if (length > prevLength) scrollListToBottom()
  },
)

// 超过数量限制：limit 为 1 时直接替换已有文件，否则提示
const onExceed: UploadProps['onExceed'] = async (rawFiles) => {
  if (props.limit !== 1) {
    ElMessage.warning(`最多只能上传 ${props.limit} 个文件`)
    return
  }

  const rawFile = rawFiles[0] as UploadRawFile | undefined
  if (!rawFile) return

  // 只允许一个：先把列表清空，等 Element 内部列表跟 props 同步完，再把新文件加进去
  files.value = []
  await nextTick()

  rawFile.uid = genFileId()
  uploadRef.value?.handleStart(rawFile)
}

const previewFile = (file: UploadUserFile | UploadFile) => {
  // 文字列表里的文件没有 url，用本地文件临时生成一个
  const url = file.url || (file.raw ? URL.createObjectURL(file.raw) : '')
  if (!url) return

  previewUrl.value = url
  previewVisible.value = true
}

// 改名：输入框失焦 / 回车时弹确认（focus 时在模板里直接记下原文件名）
const renameFrom = ref('')
// 回车会先弹窗、紧接着失焦又触发一次，用这个标记避免叠出两个弹窗
let confirming = false

const onNameBlur = async (file: UploadUserFile) => {
  if (confirming) return

  const next = (file.name ?? '').trim()
  const from = renameFrom.value

  // 没改动 / 改成空值：还原
  if (!next || next === from) {
    file.name = from || file.name
    return
  }

  confirming = true

  const ok = await ElMessageBox.confirm(
    `确认将文件名由【${from}】修改为【${next}】吗？`,
    '修改文件名',
    { confirmButtonText: '确定', cancelButtonText: '取消' },
  )
    .then(() => true)
    .catch(() => false)

  file.name = ok ? next : from
  // 回车和失焦都能触发，改完同步一次，避免后面再弹一次
  renameFrom.value = file.name

  // 改名成功：让对应输入框失焦
  // （弹窗关闭有过渡动画，Element 可能动画结束后才把焦点还给输入框，所以稍等一下再判断）
  if (ok) {
    setTimeout(() => {
      const active = document.activeElement
      if (active instanceof HTMLElement && active.classList.contains('file-item-name')) {
        active.blur()
      }
    }, 300)
  }

  confirming = false
}
</script>

<style scoped lang="scss">
@use './style.scss';
</style>
