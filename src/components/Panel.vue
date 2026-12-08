<template>
  <aside class="panel" :class="{ 'is-collapsed': !visible }">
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
  gap: 14px;
  padding: 14px 16px 16px;
  overflow: auto;
  white-space: nowrap;

  // 开关
  :deep(.el-switch) {
    --el-switch-on-color: #{$plum};
    --el-switch-off-color: #{$soft};
  }

  // 下拉框本体
  :deep(.el-select) {
    width: 100%;

    .el-select__wrapper {
      padding: 4px 8px;
      border-radius: 8px;
      background-color: #fff;
      box-shadow: 0 0 0 1px #{$soft} inset;
      font-size: 12px;

      &.is-focused {
        box-shadow: 0 0 0 1px #{$plum} inset;
      }
    }

    .el-select__placeholder {
      color: #a89fb8;
      font-size: 12px;
    }

    .el-select__placeholder.is-transparent {
      color: #a89fb8;
    }

    // 多选时的标签
    .el-tag {
      --el-tag-bg-color: #f5f1fd;
      --el-tag-border-color: #e3d9f6;
      --el-tag-text-color: #{$plum};
      font-size: 12px;
    }

    .el-select__caret {
      color: $plum;
    }
  }

  // 按钮
  :deep(.el-button--primary) {
    --el-button-bg-color: #{$plum};
    --el-button-border-color: #{$plum};
    --el-button-text-color: #fff;
    --el-button-hover-bg-color: #{$deep};
    --el-button-hover-border-color: #{$deep};
    --el-button-active-bg-color: #{$deep};
    --el-button-active-border-color: #{$deep};
  }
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

// 插槽内容里的行样式（插槽由父页面提供，需 :slotted）
:slotted(.panel-item) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: $plum;
  font-size: 13px;
  white-space: nowrap;
}

:slotted(.panel-label) {
  color: $plum;
  font-size: 13px;
  white-space: nowrap;
}
</style>

<style lang="scss">
// 下拉弹层 teleport 到 body，需要用 popper-class 指定（页面里传 popper-class="panel-popper"）
.panel-popper {
  border-radius: 10px;
  border-color: $soft;
  box-shadow: 0 6px 20px rgba(92, 82, 112, 0.14);
  padding: 4px;

  .el-select-dropdown__item {
    height: 28px;
    border-radius: 6px;
    color: $plum;
    font-size: 12px;
    line-height: 28px;
    padding: 0 10px;

    &.is-hovering,
    &:hover {
      color: $deep;
      background-color: #f8f5fd;
    }

    &.is-selected {
      color: $plum;
      background-color: #f5f1fd;
      font-weight: 600;
    }
  }

  // 多选时右侧的勾跟随主题色
  &.is-multiple .el-select-dropdown__item.is-selected:after {
    background-color: #{$plum};
  }
}
</style>
