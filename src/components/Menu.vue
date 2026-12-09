<template>
  <el-menu :default-active="active" router class="menu">
    <el-sub-menu v-for="item in menus" :key="item.index" :index="item.index">
      <template #title>{{ item.title }}</template>
      <el-menu-item v-for="child in item.children" :key="child.index" :index="child.index">
        {{ child.title }}
      </el-menu-item>
    </el-sub-menu>
  </el-menu>
</template>

<script setup lang="ts">
interface MenuItem {
  index: string
  title: string
  children?: MenuItem[]
}

const props = withDefaults(defineProps<{ menus?: MenuItem[] }>(), {
  menus: () => [
    {
      index: 'ep',
      title: 'Element Plus 二次封装',
      children: [
        { index: '/table', title: '表格' },
        { index: '/form', title: '表单' },
        { index: '/file', title: '文件上传' },
        { index: '/select', title: '分组选择器' },
        { index: '/segment', title: '自定义分段' },
      ],
    },
    { index: 'creative', title: '创意展示', children: [] },
  ],
})

// 选中项跟着当前路由走，刷新 / 直接进二级页面都能正确高亮
const route = useRoute()
const active = computed(() => route.path)
</script>

<style scoped lang="scss">
// 侧边菜单：紫色系面板，只有「选中 / 未选中」两种状态
.menu {
  --el-menu-bg-color: transparent;
  --el-menu-text-color: #{$plum};
  --el-menu-hover-bg-color: transparent;
  --el-menu-hover-text-color: #{$plum};
  --el-menu-active-color: #{$deep};
  --el-menu-border-color: #{$soft};
  --el-menu-item-height: 45px;
  --el-menu-sub-item-height: 45px;
  --el-menu-item-font-size: 13px;
  --el-menu-base-level-padding: 14px;
  --el-menu-level-padding: 14px;

  width: 240px;
  height: 100%;
  padding: 10px 8px;
  background-image: linear-gradient(180deg, #f8f5fd 0%, #eee8f8 100%);
  border-right: 0;

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    margin-bottom: 2px;
    border-radius: 6px;
    letter-spacing: 0.3px;
    transition: none;

    // 未选中：透明底梅紫字（含悬浮与聚焦）
    &:hover,
    &:focus {
      background-color: transparent;
      color: $plum;
    }
  }

  // 选中：白色胶囊 + 左侧浅紫标记，浮起一层薄阴影
  :deep(.el-menu-item.is-active) {
    background-color: #fff;
    color: $deep;
    font-weight: 600;
    box-shadow: 0 2px 10px rgba(92, 82, 112, 0.14);

    &::before {
      content: '';
      position: absolute;
      top: 11px;
      bottom: 11px;
      left: 3px;
      width: 3px;
      border-radius: 3px;
      background-color: $accent;
    }

    &:hover,
    &:focus {
      background-color: #fff;
      color: $deep;
    }
  }

  // 含激活项的一级菜单标题同步强调
  :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
    color: $deep;
    font-weight: 600;
  }
}
</style>
