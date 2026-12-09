<template>
  <aside :class="['panel', { 'is-collapsed': !visible }]">
    <!-- 展开态 -->
    <div v-show="visible" class="panel-expanded">
      <div class="panel-header">
        <span class="panel-title">{{ title }}</span>
        <el-button class="panel-toggle" text size="small" @click="visible = false">隐藏</el-button>
      </div>

      <div class="panel-body">
        <!-- 内容由当前路由对应的页面通过插槽提供 -->
        <slot />
      </div>
    </div>

    <!-- 收起态：垂直居中的双箭头（DArrowLeft 造型） -->
    <button v-show="!visible" class="panel-expand" aria-label="展开面板" @click="visible = true">
      <svg class="panel-arrow" viewBox="0 0 1024 1024" aria-hidden="true">
        <path
          fill="currentColor"
          d="M529.408 149.376a29.12 29.12 0 0 1 41.728 0 30.59 30.59 0 0 1 0 42.688L259.264 511.936l311.872 319.936a30.59 30.59 0 0 1-.512 43.264 29.12 29.12 0 0 1-41.216-.512L197.76 534.272a32 32 0 0 1 0-44.672zm256 0a29.12 29.12 0 0 1 41.728 0 30.59 30.59 0 0 1 0 42.688L515.264 511.936l311.872 319.936a30.59 30.59 0 0 1-.512 43.264 29.12 29.12 0 0 1-41.216-.512L453.76 534.272a32 32 0 0 1 0-44.672z"
        />
      </svg>
    </button>
  </aside>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title?: string }>(), { title: '功能面板' })

const visible = ref(true)
</script>

<style scoped lang="scss">
@use 'sass:map';

.panel {
  display: flex;
  flex: 0 0 260px;
  flex-direction: column;
  width: 260px;
  overflow: hidden;
  border-radius: 10px;
  background: #f5f1fd; // 与表头同色
  transition:
    flex-basis 0.2s,
    width 0.2s;

  &.is-collapsed {
    flex-basis: 40px;
    width: 40px;
  }
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 0 16px;
  white-space: nowrap;
}

// 展开态：避免宽度动画时内容换行导致上下跳动
.panel-expanded {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.panel-title {
  color: $deep;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.panel-toggle {
  flex-shrink: 0;
  color: $plum;
  font-size: 12px;
}

.panel-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px 16px;
  overflow: auto;
  white-space: nowrap;
}

// 面板里的二级标题：一行「标题 + 右侧操作」
:deep .panel-subhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  // 二级标题上方的分隔线（第一个二级标题不加）
  padding-top: 8px;
  border-top: 1px solid $soft;
}

// 字号与顶部标题一致
:deep .panel-subhead-text {
  color: $deep;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

// 二级标题下面的小标题（如「增加表单项 / 编辑表单项」）
:deep .panel-subtitle {
  color: $plum;
  font-size: 12px;
  white-space: nowrap;
}

// 二级标题下面的说明文字：字号比二级标题小，允许换行
:deep(.explain) {
  margin-top:-4px;
  color: #a89fb8;
  font-size: 12px;
  white-space: normal;
}

// 二级标题右侧的按钮组（新增 / 保存 / 取消）
:deep .subhead-btns {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

// 面板里的操作按钮：新增 / 保存 / 取消共用尺寸、圆角、字距，只差配色
// 悬浮、聚焦、按下都不变色
:deep .add-btn,
:deep .cancel-btn {
  height: 28px;
  padding: 0 14px;
  margin: 0;
  border-radius: 6px;
  font-size: 12px;
  letter-spacing: 0.3px;
  box-shadow: none;
  --el-button-hover-bg-color: var(--el-button-bg-color);
  --el-button-hover-border-color: var(--el-button-border-color);
  --el-button-hover-text-color: var(--el-button-text-color);
  --el-button-active-bg-color: var(--el-button-bg-color);
  --el-button-active-border-color: var(--el-button-border-color);
  --el-button-active-text-color: var(--el-button-text-color);
  --el-button-outline-color: transparent;
}

// 新增 / 保存：跟表格操作列同一套浅底同色字
:deep .add-btn {
  --el-button-bg-color: #{map.get($btn-tones, primary, bg)};
  --el-button-border-color: #{map.get($btn-tones, primary, border)};
  --el-button-text-color: #{map.get($btn-tones, primary, text)};
}

// 取消：白底浅紫边
:deep .cancel-btn {
  --el-button-bg-color: #fff;
  --el-button-border-color: #{$soft};
  --el-button-text-color: #{$plum};
}

// 占满面板剩余高度、超出内部滚动（给表格 / 列表这类内容用）
:deep .panel-fill {
  flex: 1;
  min-height: 0;
}

// 收起态按钮：垂直居中
.panel-expand {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  .panel-arrow {
    width: 20px;
    height: 20px;
    color: map.get($btn-tones, primary, text); // 与「详情」按钮文字同色
    opacity: 0.9;
    filter: blur(0.3px);
    transition:
      color 0.2s,
      opacity 0.2s,
      filter 0.2s,
      transform 0.2s;
  }

  &:hover .panel-arrow {
    color: $deep;
    opacity: 1;
    filter: none;
    transform: translateX(-3px);
  }
}
</style>
