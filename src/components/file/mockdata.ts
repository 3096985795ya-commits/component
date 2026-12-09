// 文件组件：类型 + 假数据

import type { UploadUserFile } from 'element-plus'

// 文件列表的预览形式：文字列表 / 图片列表 / 照片墙
export type FilePreviewType = 'text' | 'picture' | 'picture-card'

// 文件列表初始值（文件列表现在由父组件传入 / 维护，这里只给个空数组做默认值）
export const fileList: UploadUserFile[] = []
