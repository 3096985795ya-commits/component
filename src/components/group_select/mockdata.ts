// 分组选择器：类型 + 假数据

// 单个选项
export interface GroupSelectItem {
  label: string // 选项文字，如城市名
  value: string | number // 选项值
  color?: string // 颜色，默认 #d7d1dc
}

// 单个分组：标题 + 选项列表
interface GroupSelectGroup {
  label: string // 分组标题，如省份名，显示在选项上面
  list: GroupSelectItem[] // 选项列表，显示在标题下面
  collapse?: boolean // 是否折叠，默认 false（展开）
}

// 传入的 list：分组数组，用 v-for 循环渲染（其他文件会用到，需要导出）
export type GroupSelectList = GroupSelectGroup[]

// 抛给父组件的选中信息：以后要加别的字段直接往这里加
export interface GroupSelectInfo {
  _label: Map<string | number, string> // value -> 文字 的映射
  _color: Map<string | number, string> // value -> 颜色 的映射
}

// 假数据：省份 + 城市
export const groupSelectList: GroupSelectList = [
  {
    label: '广东省',
    list: [
      { label: '广州', value: 'guangzhou' },
      { label: '深圳', value: 'shenzhen' },
      { label: '珠海', value: 'zhuhai' },
      { label: '佛山', value: 'foshan' },
      { label: '东莞', value: 'dongguan' },
    ],
  },
  {
    label: '江苏省',
    collapse: true,
    list: [
      { label: '南京', value: 'nanjing' },
      { label: '苏州', value: 'suzhou' },
      { label: '无锡', value: 'wuxi' },
      { label: '常州', value: 'changzhou' },
      { label: '南通', value: 'nantong' },
    ],
  },
  {
    label: '浙江省',
    collapse: true,
    list: [
      { label: '杭州', value: 'hangzhou' },
      { label: '宁波', value: 'ningbo' },
      { label: '温州', value: 'wenzhou' },
      { label: '嘉兴', value: 'jiaxing' },
      { label: '绍兴', value: 'shaoxing' },
    ],
  },
  {
    label: '四川省',
    collapse: true,
    list: [
      { label: '成都', value: 'chengdu' },
      { label: '绵阳', value: 'mianyang' },
      { label: '德阳', value: 'deyang' },
      { label: '乐山', value: 'leshan' },
      { label: '宜宾', value: 'yibin' },
    ],
  },
  {
    label: '山东省',
    collapse: true,
    list: [
      { label: '济南', value: 'jinan' },
      { label: '青岛', value: 'qingdao' },
      { label: '烟台', value: 'yantai' },
      { label: '潍坊', value: 'weifang' },
      { label: '临沂', value: 'linyi' },
    ],
  },
  {
    label: '湖北省',
    collapse: true,
    list: [
      { label: '武汉', value: 'wuhan' },
      { label: '宜昌', value: 'yichang' },
      { label: '襄阳', value: 'xiangyang' },
      { label: '荆州', value: 'jingzhou' },
      { label: '黄石', value: 'huangshi' },
    ],
  },
]
