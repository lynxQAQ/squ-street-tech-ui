---
name: squ-street-tech-ui
description: 在 Vue 3 或 WebView 应用中接入和使用 squ-street-tech-ui，按公开接口选择组件、设置 Street-Tech 主题、绑定交互状态和配置浮层。用户要求使用或排查此组件库时启用。
license: Apache-2.0
---

# 使用 Street-Tech UI

## 接入应用

1. 沿用应用的包管理器和锁文件。预发布版本通过项目提供的 `.tgz` 文件接入，登记在 npm registry 的版本可直接安装。项目所需的 peer 依赖是 Vue `^3.5.42` 和 Reka UI `^2.8.0`。
2. 从 `squ-street-tech-ui` 导入具名组件和类型，在应用入口导入一次 `squ-street-tech-ui/style.css`。包内含预编译样式及滑块修复，可直接用于应用构建。
3. 用 `StTheme` 包住需要主题的区域。`project` 是默认预设，`acid` 使用荧光黄绿色。在主题容器上调整 `--st-accent`、`--st-on-accent`、`--st-radius` 等 CSS 变量。使用组件已声明的 `class` 和部位专用的 `*-class` 定制节点。

```vue
<script setup lang="ts">
import { StButton, StTheme } from 'squ-street-tech-ui'
</script>

<template>
  <StTheme preset="acid">
    <StButton texture="twill">加入频道</StButton>
  </StTheme>
</template>
```

## 绑定组件

- 选项状态用 `StSegmentedControl` 的字符串 `v-model`。选项切换内容面板时，用 `StTabSelector` 的 `#panel="{ option }"`，给每个选项唯一的 `value`。
- `StSlider` 的 `v-model` 为 `number[]`，单值也写作 `[value]`。传入用于键盘和读屏的 `label`，用 `@value-commit` 接收最终值。
- `StDialog` 和 `StDrawer` 用 `v-model:open` 或 `#trigger`，并提供 `title`。菜单组合对应的 `Trigger`、`Content` 和 `Item`，用 `@select` 接收选项操作。
- 浮层挂载顺序为组件的 `to`、最近的 `StTheme`、祖先组件通过 `provideStreetTechConfig` 提供的 `portalTarget`、`body`。给 WebView 设置目标时，验证目标在浮层打开前已挂载，且具有所需的主题变量。
- 图标按键需要可访问名称。按钮和页签默认静音，宿主可通过 `provideStreetTechConfig` 传入自己的音效资源 URL。

## 查阅与验证

- 从包内 [README](../../README.md) 的「组件接口」查阅属性、事件和插槽。单独复制技能目录时，查阅 [项目 README](https://github.com/lynxQAQ/squ-street-tech-ui#readme) 或安装包随附的 README。具体版本的 TypeScript 声明可从包根入口查看。
- 源码仓库可用 `pnpm storybook` 对照示例。Storybook 的 `DemoIcon` 和试样组件属于演示环境。接入应用时提供自己的插槽内容。
- 接入后运行宿主项目的类型检查和构建。涉及菜单、对话框或滑块时，用真实页面验证浮层挂载、可访问名称和键盘交互。
