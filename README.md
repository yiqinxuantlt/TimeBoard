# TimeBoard

TimeBoard 是一个个人自用的本地日程任务规划 Web App，结合「今日时间轴」「任务看板」「任务池 Inbox」「专注计时」和「每日复盘」，用于安排学习、实验、代码调试和日常计划。

这个项目不包含账号系统、登录注册、后端服务、云同步或多人协作。所有数据都保存在当前浏览器的 `localStorage` 中。

## 项目定位

TimeBoard 更像一个移动端个人效率 App，而不是后台管理网页。

它主要解决这些问题：

- 今天几点做什么
- 当前任务处于什么状态
- 临时想到的任务先放在哪里
- 当前应该专注推进哪件事
- 晚上如何快速复盘并安排明天

## 核心功能

### 今日

- 今日日期、标题和节奏提示
- 醒目的今日完成度卡片
- 本周日期条，日期下方显示任务提示点
- 今日时间轴，按开始时间排序
- 未安排任务区域
- 昨日或过期未完成任务重排提醒
- 任务池 Inbox 入口
- 每日复盘入口
- 右下角悬浮添加按钮

### 看板

- 待处理、进行中、已完成三列任务状态
- 任务总数和本周完成率
- 横向滚动移动端看板
- 任务卡片展示标题、描述、时间、优先级、标签和子任务进度
- 点击任务进入详情并切换状态

### 任务池 Inbox

- 只输入标题、没有日期的任务会进入任务池
- 支持安排到今天、明天或指定日期
- 支持按优先级和标签筛选
- 任务池任务不会污染今日完成率和看板三列

### 添加与编辑任务

- 使用底部弹窗，不使用浏览器 `prompt`
- 快速层包含标题、日期、时间、状态、优先级
- 高级信息折叠区包含描述、标签、子任务
- 支持从模板创建任务
- 支持保存任务为模板
- 支持删除、完成、状态切换和子任务勾选

### 专注

- 选择当前任务
- 番茄钟计时器
- 支持开始、暂停、重置、完成任务
- 数据结构已支持记录任务专注分钟数

### 统计

- 今日完成率
- 今日完成任务数量
- 本周完成任务数量
- 任务状态分布
- 最近 7 天复盘记录

### 我的

- 本地主题设置：浅色、深色、跟随系统
- 数据导出为 JSON
- 从 JSON 导入数据
- 清空全部数据
- 关于应用和本地存储说明

## 数据与隐私

TimeBoard 是本地优先的个人工具。

- 任务数据保存在浏览器 `localStorage`
- 不上传数据
- 不需要账号
- 不连接后端
- 不进行云同步
- 清空浏览器数据会影响 TimeBoard 数据
- 建议定期使用「我的」页面中的数据导出功能备份 JSON

当前主要本地数据包括：

- `timeboard.tasks`
- `timeboard.projects`
- `timeboard.taskTemplates`
- `timeboard.dailyReviews`
- `timeboard.settings`

## 技术栈

- React
- TypeScript
- Vite
- Tailwind CSS
- lucide-react
- localStorage
- Capacitor Android

## 本地运行

安装依赖：

```bash
npm install
```

启动开发服务：

```bash
npm run dev
```

默认访问：

```text
http://127.0.0.1:5173/
```

构建 Web 版本：

```bash
npm run build
```

## Android APK

项目已经接入 Capacitor Android，可以生成本地测试用 APK。

生成 debug APK：

```bash
npm run apk:debug
```

生成位置：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

说明：当前 APK 是 debug 构建，适合个人本地安装测试，不是正式签名发布包。

## 项目结构

```text
src/
  components/      复用 UI 组件
  pages/           五个底部导航页面
  hooks/           本地存储等 React hooks
  types/           任务、项目、模板、复盘类型
  utils/           日期、统计、存储、重排、模板工具
  data/            示例任务数据

android/           Capacitor Android 工程
scripts/           APK 构建脚本
docs/              设计和实现计划文档
```

## 当前状态

TimeBoard 目前已经实现本地任务规划 MVP 和第二阶段增强，包括：

- 移动端高保真 App 风格界面
- 今日时间轴
- 三列任务看板
- 任务池 Inbox
- 未完成任务重排
- 每日复盘
- 任务模板
- JSON 导入导出
- 主题切换
- Android debug APK 构建

## 后续方向

- 项目和标签管理界面
- 更完整的专注记录统计
- 每日复盘与未完成任务联动增强
- 导入数据前的可视化预览与合并确认
- 更细致的移动端交互动画
- 正式 release APK 签名与版本管理
