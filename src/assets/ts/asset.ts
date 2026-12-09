// 静态资源：assets/img 下的图片
// 用法：getImgUrl('formIcon/name.svg')、getImgUrl('logo.png')

// 构建时把所有图片收集成「路径 -> url」的表（小图会被 Vite 内联成 data URL）
const images = import.meta.glob('../img/**/*.{png,jpg,jpeg,gif,svg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

// 传 assets/img 后面的相对路径；找不到返回空字符串，方便模板里 v-if
export const getImgUrl = (path: string) => images[`../img/${path}`] ?? ''
