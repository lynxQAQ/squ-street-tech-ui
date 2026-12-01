# Street-Tech UI

Street-Tech 是一套面向 Vue 3 Web 和 WebView 的组件库，包含按键、表单、导航、浮层与反馈组件。组件通过 CSS 自定义属性共用主题，发布包提供 ESM、TypeScript 声明和预编译样式。

当前版本为 `1.0.0-rc.1`。可通过 [本地 Storybook](#storybook-组件预览) 浏览组件，通过 [SKILL.md](./skills/squ-street-tech-ui/SKILL.md) 向编码助手提供接入约定。

## 安装

### 从本地安装包接入

在源码仓库执行 `pnpm install --frozen-lockfile` 和 `pnpm pack:local`，然后将 `artifacts/squ-street-tech-ui-1.0.0-rc.1.tgz` 复制到业务项目根目录，任选一种安装方式。

```sh
npm install ./squ-street-tech-ui-1.0.0-rc.1.tgz
pnpm add ./squ-street-tech-ui-1.0.0-rc.1.tgz
yarn add squ-street-tech-ui@file:./squ-street-tech-ui-1.0.0-rc.1.tgz
```

宿主需提供 Vue `^3.5.42` 和 Reka UI `^2.8.0`。如果业务项目还未安装其中的依赖，请用同一包管理器补齐。Yarn 4 的示例采用 `.yarnrc.yml` 中的 `nodeLinker: node-modules`。应用的依赖声明及版本由 `package.json` 管理。

### 从 npm registry 接入

预发布包发布后，将上述命令中的文件地址替换为 `squ-street-tech-ui@next`，或使用 `squ-street-tech-ui@1.0.0-rc.1` 固定版本。稳定版发布到 `latest` 后，可直接使用包名安装。

### 在 Vue 中使用

在应用入口导入一次 `squ-street-tech-ui/style.css`，组件和类型从包根按需导入。构建工具需要支持 ESM 和 CSS 导入。应用可以直接使用预编译样式。

```vue
<script setup lang="ts">
import { StButton, StTheme } from 'squ-street-tech-ui'
import 'squ-street-tech-ui/style.css'
</script>

<template>
  <StTheme preset="acid" class="channel-theme">
    <StButton texture="twill">加入频道</StButton>
  </StTheme>
</template>

<style scoped>
.channel-theme {
  --st-accent: #c3a4ff;
  --st-on-accent: #211334;
  --st-radius: 16px;
}
</style>
```

`StTheme` 的 `project` 预设提供石墨色背景和绿色强调色，`acid` 使用荧光黄绿。用 CSS 自定义属性覆盖主题，用组件的 `class` 和 `*-class` 定制对应节点。参见[主题变量](./src/theme.css)。

## 浮层与音效

在 Vue 父组件的 `setup` 中调用 `provideStreetTechConfig`，为后代提供宿主配置。组件的 `to`、最近的 `StTheme`、宿主的 `portalTarget` 按顺序确定挂载位置，默认回退到 `body`。带显式挂载目标的菜单会将该目标传给其子菜单。

```ts
import { ref } from 'vue'
import { provideStreetTechConfig } from 'squ-street-tech-ui'

const portalTarget = ref<HTMLElement | null>(null)
const portalSuspended = ref(false)

provideStreetTechConfig({
  portalTarget,
  portalSuspended,
  sounds: {
    button: '/sounds/button.wav',
    tab: '/sounds/tab.wav',
  },
})
```

按钮和页签默认静音。配置的音效地址由业务应用提供。`portalSuspended` 暂时隐藏对话框、抽屉和下拉菜单，恢复时沿用原先的打开状态。

`ST_LINE_BRIDGE` 提供桥线的 `path`、`width` 和 `height`，可用于在 Canvas 或 SVG 中绘制同一条线。

## Storybook 组件预览

源码开发使用 Node.js 22.12+ 或 24+，以及 `package.json` 指定的 pnpm 版本。pnpm 会按 [pnpm-workspace.yaml](./pnpm-workspace.yaml) 安装冻结依赖和滑块补丁。编译时补丁会随滑块代码进入发布包。

```sh
pnpm install --frozen-lockfile
pnpm storybook
```

打开 [开发预览](http://127.0.0.1:6006)。可从 **基础 → 组件总览** 开始，也可打开单个组件的 Playground 调节属性和组合场景。任意静态站点服务器都可托管 `storybook-static/`，本地可以用以下命令打开 [静态预览](http://127.0.0.1:6007)。[Storybook Vue 与 Vite 文档](https://storybook.js.org/docs/get-started/frameworks/vue3-vite)

```sh
pnpm build-storybook
pnpm preview:storybook
```

## 开发与打包

```sh
pnpm type-check
pnpm test:unit
pnpm build
pnpm pack:local
```

`dist/` 包含 ESM、声明和样式。`pnpm pack:local` 会调用 npm 的打包生命周期重新构建，并将 `.tgz` 放入 `artifacts/`。安装示例使用该归档文件，覆盖按钮、滑块、浮层和图片回退。升版时同步更新示例的 `file:` 依赖文件名。

```sh
pnpm --dir examples/installed install --force --no-frozen-lockfile
pnpm --dir examples/installed type-check
pnpm --dir examples/installed build
pnpm --dir examples/installed preview
```

## 贡献与发布

- 修改公开接口时同步更新组件故事和本文的使用说明。公开组件与类型以 [src/index.ts](./src/index.ts) 为入口。
- GitHub Actions 通过 [ci.yml](./.github/workflows/ci.yml) 执行类型检查、单测、Storybook 静态构建，并用三个包管理器从同一个 `.tgz` 构建独立 Vue 示例。成功后可下载 `storybook` 和 `npm-package` 两个制品。
- 发布时先检查 `npm pack --dry-run` 的文件清单，再从通过 CI 的提交打包。拥有包发布权限后，可用 `npm publish ./artifacts/squ-street-tech-ui-1.0.0-rc.1.tgz --access public --tag next` 发布当前 RC。稳定版使用 `latest` 标签。[npm dist-tag 文档](https://docs.npmjs.com/cli/commands/npm-dist-tag)
- 项目采用 [Apache 2.0](./LICENSE)。发布包随附 Reka UI 滑块代码和 Tailwind 样式的 [第三方许可](./licenses)。
- 编码助手可以使用 [Street-Tech UI 技能](./skills/squ-street-tech-ui/SKILL.md)。该文件也随 npm 包分发。

## 组件选择与参数

### 按键与区域底纹

`StButton`、`StMiniButton`、`StHoldButton` 的 `texture` 接收预设名、导入的图片 URL 或本地 `File`。五种透明平铺纹理位于 `src/textures`，分别是细斜纹 `twill`、双线斜纹 `rib`、交织格纹 `weave`、微孔点阵 `perforated` 和渐变网点 `halftone`。在 Storybook 的 **基础 → 表面纹理 → 纹理试样** 可以实时对比按钮和频道封面。

```vue
<script setup lang="ts">
import { StButton, StTextureLayer } from 'squ-street-tech-ui'
</script>

<template>
  <StButton texture="twill">收藏</StButton>
  <StButton :texture="{ preset: 'weave', width: '60%', height: '80%', intensity: 0.18 }">进入频道</StButton>
  <section class="st-texture-host">
    <StTextureLayer :texture="{ src: '/street-tech/paint-grain.png', size: '48px', intensity: 0.2 }" />
    频道封面
  </section>
</template>
```

| 参数 | 用法 |
| --- | --- |
| `preset` / `src` / `image` | 三选一。用 `preset` 选内置设计，`src` 接受图片 URL、`File` 或 `Blob`，`image` 接受 CSS 图像，例如 `repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 4px)`。 |
| `width`、`height` | 覆盖宽高，默认均为 `100%`。数字表示 px，也可用百分比、rem 等 CSS 长度。局部纹理靠行尾、垂直居中，跟随宿主圆角裁切。 |
| `intensity` | 强度范围 0–1，默认 0.12。设为 0 可直接对比原底色。 |
| `size` | 单块纹样的平铺尺寸，数字表示 px，也可传 `'12px 12px'`。调节覆盖宽高时，纹样密度保持稳定。 |

预设使用当前文字色作油墨，可在按钮或区域上设置 `--st-texture-ink`。自定义图片保留原始颜色与透明度。

### 斜缝按键组

`StButtonGroup` 将一组原生按钮拼成胶囊轮廓。组参数 `angle` 为相对竖直方向的倾角（默认 12°，范围 0–24°），`gap` 为键间距（默认 4px），`height` 为整组高度（默认 52px，最小 44px）。

```vue
<StButtonGroup label="牌桌操作" :angle="12" :gap="4">
  <StButtonGroupItem :ratio="3" mark @click="joinTable">加入牌桌</StButtonGroupItem>
  <StButtonGroupItem :ratio="1" @click="markTable">标记</StButtonGroupItem>
  <StButtonGroupItem :width="64" style="background: #c7fa24; color: #171a10" @click="openDetails">
    详情
  </StButtonGroupItem>
</StButtonGroup>
```

- **宽度**　`width` 支持像素数值或 CSS 宽度（如 `'30%'`、`'5rem'`）。它决定该键分到的整段宽度，间隙从段内扣除。其余按键用 `ratio` 分配剩余空间，默认权重为 1。窄屏放不下时组内可以横向滚动。
- **样式**　子项的 `class`、`style`、`disabled`、`aria-*` 和事件直接落在按钮上。`content-class` 调整内容排版，`mark` 启用主键字形和尾部短斜线，`texture` 复用上面的纹理参数。组外圆角和接缝小圆角分别用 `--st-group-radius` 和 `--st-group-joint-radius` 调整。
- **图标键**　通过默认插槽放入图标，并用 `aria-label` 指明操作。可在 Storybook 的 **操作与表单 → 按键组** 查看双键与三键，或打开 **宽度与单键样式** 调参。

### 组件接口

统一从 `squ-street-tech-ui` 根入口导入。下表属性名按模板写法。

| 组件 | 数据、语义与默认值 | 样式落点 / 插槽 |
| --- | --- | --- |
| `StLine` | 装饰性涂鸦线。`variant` 支持 `straight`（默认，起终点同高的水平划线）、`bridge`（向右上倾斜的桥线）、`z / reverse-z`（正反 Z）、`flick`（折返挑线）、`double`（双划线）、`slash-line`（双斜杠直线）。 | 默认占满父容器宽度、高度为 `1em`。用 `class` 调整宽高，笔色跟随 `--st-accent`。 |
| `StBubble` | `variant` 支持 `speech / reply / system / quote / tip / mini / status / floating`。用 `side="outgoing"` 表示发言方，`reply-to` 写被回复的摘要，`status` 取 `online / away / offline`。 | 正文走默认插槽，`#avatar` 可放头像图框，`#icon` 可替换图标。 |
| `StToastRegion`、`StToast` | 在同一 Region 中放置多条 Toast。Region 的 `position` 支持 `top-right / top-center / center / inline`。Toast 用 `v-model:open` 控制可见性，`title / description` 提供文案，`compact` 启用紧凑布局。 | `variant` 支持 `info / success / warning / error / mission / upload / progress / action`。`show-dots` 和 `show-stripes` 分别控制网点和斜纹。上传与进度提示用 `:progress="百分比"`，操作按钮用 `action-label` 与 `@action`。 |
| `StImgBox` | 单图传 `src / alt`。头像用 `avatar / badge-avatar`，竖幅用 `portrait / poster / story-cover`，横幅用 `card-thumb / illustration / preview / hero`。`gallery` 接收 `items: { src, alt, fallbackSrc? }[]`，显示前四张及剩余数量。 | `caption / badge` 可传文本或同名插槽。`preview-label` 为 `preview` 启用放大按钮，由 `@preview` 打开大图。单图的 `fallback-src` 和相册项的 `fallbackSrc` 均支持字符串或有序数组，主图地址为空或加载失败时按顺序取用。 |
| `StButton` | 默认 `type="button"`、`variant="primary"`、`size="md"`。其他外形为 `secondary / outline / ghost / link / icon-top / icon-left / showcase / pure / graffiti / outstanding / progress / launch`。`tone` 支持 `default / danger / warning / success`。支持 `block`、`loading`、`icon-only`，纯图标传 `aria-label`。 | `class/style` 在按钮，`content-class` 调图文间距。图文键用 `#leading` 放图标，默认插槽放文字。切换状态用 `aria-pressed`。支持 `#trailing`。 |
| `StHoldButton` | `variant="knob"` 为旋钮，`ring` 为进度环（默认）。必填 `label`，`duration` 单位为毫秒，默认 1000。支持 `disabled`。 | 按住指针、空格或回车直到触发 `@complete`，提前释放可取消。图案放 `#icon`，直径用 `--st-hold-size` 调整。 |
| `StMiniButton`、`StButtonBar` | 小键支持 `key / tag / dot`，纯图标传 `label`，切换状态传 `aria-pressed`。工具栏传 `label`，默认插槽放置小键。 | 用 `@click` 处理各项操作，工具栏内用左右方向键切换焦点，可用 `<span role="separator" />` 划分组。 |
| `StInput` | `v-model` 为字符串或数值，支持 `default-value`、`invalid`、`disabled`。将 `id / name / type / placeholder` 和监听器传给原生 input。 | `class / wrapper-style` 在外框，`input-class / style` 在 input。插槽 `leading / trailing`。 |
| `StCheckbox` | `v-model` 为布尔值或 `'indeterminate'`。用 label 包裹或通过 `for/id` 关联。表单传 `name / value`，勾选时提交；启用 `required` 时仅勾选态通过校验。 | `class/style` 在勾选控件，`indicator-class` 在勾选标记。 |
| `StSlider` | `v-model` 为 `number[]`，单值如 `[3]`，区间如 `[2, 8]`。`label` 必填，区间可传有序名称数组。`min / max / step` 控制范围，`@value-commit` 处理提交。 | 默认 `standard`，`stripe-rail` 为斜纹细轨，HUD 可选 `charge-bar / ability-slots / charge-dial`，以及带圆角斜边和分段副轨的 `charge-frame`。`class/style` 在滑块根或 HUD 外框。HUD 轨道粗细用 `--st-hud-rail-size`，竖轨长度用 `--st-hud-vertical-length`。 |
| `StOption` | 独立切换按钮用 `v-model:selected`。用 `as-child` 将外观附到唯一的链接或控件，选中与操作语义由该子控件提供。 | 默认 `diagonal-block`。支持 `highlighted`、`selected` 及子控件的 `aria-current / aria-checked / data-highlighted`。 |
| `StSegmentedControl` | 模式单选，用字符串 `v-model`，传 `aria-label`。`options` 每项为 `{ value, label, disabled?, contour? }`，`value` 唯一。 | `item-class` 设置各选项；图标用 `#icon="{ option, selected }"`。 |
| `StTabSelector` | 切换内容面板，用字符串 `v-model`，`label` 必填。`options` 每项为 `{ value, label, disabled?, badge? }`，`value` 唯一。图片项传 `imageSrc`，图标项传 `iconClass`，加 `hideLabel: true` 可仅显示图标。默认 `edge-frame / md`，`side-nav` 用上下键导航。`step-switch` 可用 `:show-step-numbers="false"` 隐藏序号。 | `list-class / item-class / panel-class`。图标用 `#icon="{ option, selected }"`，页签内容用 `#panel="{ option }"`。 |
| `StSectionHeading` | 用 `as` 指定 `h1` 至 `h6`，默认 `h2`。 | `default / actions` 插槽对应 `title-class / actions-class`。 |
| `StSidebar`、`StNavGroup` | 侧栏外形见 `st_frame_variants`。按需组合 `StSidebarHeader / StSidebarContent / StSidebarFooter`，由父布局提供高度。`StSidebarContent` 的 `#navigation` 放 `StNavItem`，默认固定显示石墨色圆角按钮，选中时使用 `outline` 强调色描边，组名用 `navigation-label`。设置 `list-label="空间"` 时，默认插槽直接放列表项，组标题固定在滚动视口上方。`scroll-label` 可单独命名视口。省略 `list-label` 时，默认插槽可放任意滚动内容。 | 各区域分别传 `class`；Group 有 `actions` 插槽，`list-class` 作用于列表。用 `item-variant` 统一导航项外形，单项 `variant` 优先。 |
| `StNavItem`、`StListRow` | NavItem 有 `href` 时为链接，否则为按钮；支持 `active / compact`。空间项默认使用 `diagonal-block`，选中时显示强调色实底、对比文字。ListRow 用 `title / description` 展示摘要，`interactive` 渲染按钮。 | 均有 `leading / trailing`。NavItem 的 `class/style` 在链接或按钮，`wrapper-class` 在 li。ListRow 提供 `title-class / description-class`。 |
| `StDropdownMenu`、`StContextMenu` | 组合同前缀的 `Trigger / Content / Item / Separator`。`Trigger as-child` 包一个触发器。Item 用 `@select` 执行动作，`@select.prevent` 保持打开，布尔 `v-model` 生成勾选项。 | Content 使用 `plain` 面板，`class/style` 在浮层根节点，`viewport-class` 在可滚动的选项区。`item-variant` 默认 `accent-bar`，单项 `variant` 可覆盖，危险项用 `tone="danger"`。 |
| 菜单的 `Sub / SubTrigger / SubContent` | 在 `Content` 内放同前缀的 `Sub`，其中并列放置 `SubTrigger` 和 `SubContent`。子菜单内可继续放 `Item` 或嵌套 `Sub`。 | 子菜单沿用父菜单的框体、挂载目标和选项变式。可在 `SubContent` 覆盖 `to / item-variant / viewport-class`。默认触发项自带方向箭头，使用 `as-child` 时由插槽提供标记。 |
| `StDialog` | `title` 必填，`description` 可选。用 `v-model:open` 控制或用 `#trigger` 包一个触发器。`#footer="{ close }"` 可在业务动作完成后调用 `close()`。 | `class/style` 在弹窗面板；`overlay-class / header-class / body-class / footer-class` 分别调整遮罩和内容区。 |
| `StDrawer`、`StWheelPicker` | 底部抽屉用 `v-model:open` 控制，`title` 必填，可用 `#trigger` 放入触发器。每个滚轮列通过数字 `v-model` 绑定 `{ value, label }` 选项。 | 默认插槽可排列多个滚轮列，`#footer` 可加入确认和取消操作。 |
| `StScroll` | 给容器指定高度或宽度。默认外形 `slim-rail`，滑块颜色用 `--st-scroll-thumb`。`orientation` 为 `vertical`（默认）、`horizontal` 或 `both`；`fade` 默认开启，`fade-size` 默认 28px。用 `label` 为滚动区域命名。 | `class/style` 在外框，`viewport-class` 在实际滚动节点，`content-class` 在内容层。`@scroll` 接收原生事件。 |

## 规格与查阅

- **弹窗操作**　`cancel-label="取消" confirm-label="保存"` 启用底部按键组。取消键关闭弹窗，确认键使用主题主色并触发 `@confirm`，可在保存成功后将 `open` 设为 `false`。两个标签都可单独使用，`confirm-disabled` 控制确认键的禁用状态。需要自定义键宽或附加操作时，可在 `#footer` 放置自己的 `StButtonGroup`，并给确认项传 `variant="primary"`。
- **按钮图标字重**　`StButton` 图标默认使用 `font-normal`（400）。传 `:icon-weight="600"` 或 `icon-weight="bold"` 可单独调整图标，适用于前后插槽、正文中的 iconfont、纯图标按钮和任务行动键的双箭头。

- **斜杠直线**　`<StLine variant="slash-line" :slash-count="3" :slash-width="6" />` 绘制三笔，每笔水平宽度 6px。默认两笔、每笔 4px，倾角固定为偏离竖直方向 28°。容器变宽时只伸长右侧横线。`slash-count` 支持 0–64，取 0 时只画横线。
- **任务行动键**　`outstanding` 与其他按钮共用主题面板和文字色。外框和双箭头默认使用 `--st-text`，按下、选中（`aria-pressed`）或展开（`aria-expanded`）时使用 `--st-accent`。指定 `tone` 时一起切换为语义色。可用 `--st-outstanding-accent` 单独覆盖默认强调色。默认插槽放行动名称，`#caption` 放小字，`#mark` 放装饰编号，`#trailing` 可替换双箭头。

- **嵌入式页签**　`paged-strip` 的左右键按一屏宽度翻页，点选或键盘导航后更新 `v-model`。`inset-segment` 的首尾项贴合外框。两者默认均为胶囊形，可在组件上设置 `style="--st-tabs-frame-radius: 8px"`。图片与纯图标项仍通过 `label` 提供可访问名称。
- **滚动容器**　默认滑块取 `--st-line-bright`，拖动区域在精细指针下为 14px，在触屏上增至 24px。内容与拖动区域之间默认留出 2px，可用 `--st-scroll-gap` 调整。仅在下方还有内容时，视口底部才渐隐；读到末行会完整显示。`:fade="false"` 可切换自然滚动。`StDialog` 的无边框正文也支持这个开关。Storybook 的 **容器与媒体 → 滚动区 → 八种滚动条对照** 可直接拖动各款横、竖轨。
- 按钮的 `xs / sm / compact / md / lg / xl / 2xl` 基准高度依次为 24 / 32 / 36 / 40 / 48 / 56 / 60px。上下图文键会为两行内容增加高度。Storybook 的 **操作与表单 → 按钮 → 特殊按键 · 六类交互** 可试用频道键、长按机构与富文本工具栏。页签支持 `xs / sm / md / lg`。
- **文字按钮**　`pure` 在悬停或键盘聚焦时将字色从 `--st-muted` 提至 `--st-text`。`graffiti` 默认使用斜体，在相同状态下从左向右画出带折角的主题色下划线。启用减少动态效果时，笔迹直接显现。两款示例均在 **操作与表单 → 按钮 → 按钮规格与交互状态**。
- `StButton / StNavItem / StListRow / StSegmentedControl` 共用 `:contour="{ intensity, points, seed }"`（强度 0–1、缺口数 0–6、整数种子）。`hover-light` 默认开启，网点、斜纹和扫光可用 `show-dots / show-stripes / hover-sweep` 开启。分段选项可用 `option.contour` 覆盖组值。
- **弹窗布局**　`StDialog` 支持以下三个 `variant`。默认标题取 `title`，可用 `#header` 定制标题内容。默认插槽放正文，`#footer` 可定制操作区。默认显示关闭键，可用 `:closable="false"` 隐藏。三种布局均可在 Storybook 的 **浮层与反馈 → 对话框** 中预览。

  | variant | 布局 |
  | --- | --- |
  | `plain`（默认） | 矩形外壳内各区独立成块。圆形关闭键位于标题与正文的接缝。 |
  | `cut-corner` | 标题融入外壳，右上方留出斜切角与圆形关闭键的位置。 |
  | `stepped` | 标题在左侧，正文右上沿抬高，底部可独立放置操作。 |

- 可枚举的外形列表从根入口取 `st_dialog_variants / st_frame_variants / st_option_variants / st_tab_variants / st_scroll_variants`。弹窗变体类型为 `StDialogVariant`。完整类型见[公共导出](./src/index.ts)。
- 滑块步进以 `min` 为起点。例如 `min=0.05`、`step=0.2` 的下一档为 `0.25`。仓库通过 [Reka UI 2.8.0 补丁](./patches/reka-ui@2.8.0.patch) 保留小数精度，升级依赖时运行 [controls.test.ts](./src/__tests__/controls.test.ts) 复验。
- Storybook 按基础、操作与表单、导航、容器与媒体、浮层与反馈、组合场景分类。基础 → 组件总览可调节圆角、主题色和明暗模式；组合场景提供可操作的频道工作台与任务通讯示例。

## 扩展约定

- 新外形复用 `variant`，有限取值导出联合类型。可编辑状态沿用对应的 `v-model` 契约，多个选项以稳定的 `value` 标识；图标、操作区和复杂内容通过插槽传入。
- 新增内部样式入口按部位命名为 `<部位>Class?: HTMLAttributes['class']`。用 `@layer components` 放置可覆盖的默认布局；包装已有 Tailwind 控件时用 `cn(默认类, 调用方类)` 合并冲突。原生属性与监听器保留在实际交互节点。
