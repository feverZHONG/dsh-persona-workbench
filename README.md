# dsh-persona-workbench

DeepSeek Harness（DSH）WebUI 的角色人设工作台插件：在左侧栏维护角色人设，在会话聊天输入框上方快速切换；每个会话同一时间只应用一个角色人设，且上下文压缩后仍然生效。

> **v1.5.0（2026-12-15）适配 DSH 0.3.0-rc.2**：新增可选的自称与设备称呼；填写后在动态上下文生成固定称呼规则，未填写的可选字段不生成对应规则。

## 功能特性

- **角色人设工作台**：左侧栏 **角色人设** 入口打开管理页，支持新建、编辑、删除；名字唯一，说明可选。
- **必填人设字段**：名字、称呼（角色对用户的称呼）、身份和人设内容为必填项；动态上下文会明确写入身份与称呼。
- **可选称呼规则**：除必填的「称呼」外，可再填写「自称」和「设备称呼」；填写后动态上下文会生成对应规则，要求只使用指定称呼并约束转述归属、第三人称自称和设备主语用词。未填写的可选字段不生成规则，也不增加全局禁用词。
- **旧数据兼容**：v1.1.0 之前保存、缺少称呼或身份的人设仍可加载和注入；编辑保存时须补齐，不自动推断。
- **注入预览**：在编辑表单中一键查看当前表单保存后真正会注入的动态上下文；预览与运行时使用同一生成函数，包含固定安全边界。
- **JSON 导入/导出**：导出已保存的全部人设（不含草稿与会话选择），格式为 v2；导入兼容 v1/v2，按名字（忽略大小写）跳过已存在项，先全量校验再一次性写入，失败不会部分导入；单文件上限 2 MB。
- **标签与收藏**：每个人设最多 10 个标签（每个最多 32 字符），可标记收藏；两者随 JSON 导入导出。
- **列表搜索与筛选**：人设列表可按名字、称呼、身份、标签、说明和人设内容搜索，并可只看收藏。
- **复制人设**：在编辑表单中点击 **复制人设**，把当前表单内容复制为带唯一名字的新草稿，保存后生效。
- **内置模板**：支持从技术评审、写作伙伴、知识讲解三个内置模板新建草稿；模板只预填表单，保存后才会写入人设库。
- **会话快速调用**：聊天输入框上方固定显示角色人设下拉选择，当前会话可随时切换；每个会话同一时间只应用一个选择，选择 **未选择** 可清除。
- **压缩后仍生效**：人设通过 `ctx.systemPrompt.context()` 作为动态运行时上下文注入。DSH 压缩移除旧快照后，下一次模型请求会自动重新注入当前人设。
- **修改同步**：会话选择只保存人设 id。工作台修改并保存后，所有使用该人设的会话在下一步读取新内容，不需要重新选择。
- **单会话隔离**：选择按会话 id 保存，不继承给新会话、分支会话或子智能体；新建人设也不会自动应用到任何会话。
- **编辑保护**：未保存草稿在切换主面板时保留，刷新或关闭页面前会提示；保存带 `revision` 版本校验，其他标签页已更新时提示冲突。
- **跨标签页同步**：通过 BroadcastChannel 和窗口聚焦/可见性刷新同步工作台与工具栏；正在编辑的人设被其他位置删除时，草稿会保留为新人设。
- **本地持久化**：人设与会话选择保存在本地 DSH 存储域 `persona_workbench` 中，重启后保留。
- **零额外工具**：不新增智能体工具，不访问外部网络；本地接口仅允许 owner 访问。

## 界面入口

| 入口 | 位置 | 作用 |
|:-----|:-----|:-----|
| 角色人设 | 左侧栏面板列表 | 打开角色人设工作台 |
| 角色人设下拉框 | 会话聊天输入框上方 | 为当前会话选择唯一角色人设 |
| 打开工作台 | 快速调用栏右侧 | 跳转工作台，并优先定位当前会话所选人设 |

## 使用方式

1. 点击左侧栏 **角色人设**，打开工作台。
2. 点击 **新建人设**，填写名字、称呼（角色对用户的称呼）、身份、说明和人设内容，然后保存；其中名字、称呼、身份和人设内容必填，自称与设备称呼可选。
3. 打开任意会话，在输入框上方的 **角色人设** 下拉框中选择人设；选择其他名称会替换当前选择，选择 **未选择** 会清除选择。
4. 回到工作台修改同一个人设并保存后，所有正在使用它的会话会在下一步同步使用新内容，无需重新选择；工具栏中的名称也会随之更新。
5. 删除人设会同时清除所有会话对它的选择。
6. 在编辑表单中点击 **预览注入内容**，查看当前表单保存后会传给模型的最终动态上下文。
7. 使用标题栏 **导入 JSON** / **导出 JSON** 进行批量备份或迁移；导入不会覆盖同名已有人设。
8. 编辑人设时可在 **标签** 中填写逗号分隔的标签，勾选 **收藏**；列表上方支持搜索和 **只看收藏**。
9. 编辑已保存人设时点击 **复制人设**，会把当前表单内容复制为带唯一名字的新草稿；保存后才会新增。
10. 点击标题栏的 **从模板新建…**，选择模板后表单会预填对应内容；当前草稿有未保存修改时，切换模板前会先确认，修改后保存即可。
11. 填写自称或设备称呼后，可在 **预览注入内容** 中查看生成的固定称呼规则。

工作台支持未保存离开提示、删除确认、删除前脏数据提醒；切换主面板不会丢失未保存草稿。

## 工作原理

### 动态上下文

Host 半在每次模型组装时通过 `ctx.systemPrompt.context()` 注册一个必需的运行时上下文：

```js
ctx.systemPrompt.context({
  name: 'persona-workbench:persona',
  order: 90,
  required: true,
  interpolate: false,
  text: context => currentPersonaText(context),
})
```

- 上下文文本按 `session.id` 读取该会话当前选中的人设。
- 上下文头部会写入名字、身份、称呼（角色对用户的称呼）和可选说明；对用户的称呼会生成固定规则（只使用该称呼，转述时也归属到该称呼）。填写自称或设备称呼时再追加对应规则；旧数据缺少称呼或身份时省略对应行，原有人设内容照常注入。
- DSH 把动态上下文存成可重建的 `runtime-context` 快照；上下文压缩移除该快照后，下一次模型尝试会自动重新注入当前人设。
- `interpolate: false` 保证人设内容里的 `{{...}}` 不会被当作模板变量解析。
- 该动态上下文仅在当前 DSH profile 启用本插件时注册。

### 数据流

```mermaid
flowchart LR
    W[左侧栏工作台] -->|保存人设| D[(persona_workbench)]
    T[会话工具栏] -->|选择 persona id| D
    D --> P[systemPrompt.context 动态上下文]
    P --> M[下一次模型请求]
    M --> C{上下文压缩?}
    C -->|是| R[下一次请求重新注入当前人设]
```

## 数据与存储

- 存储域：`persona_workbench`（版本 1，单表 `state`）。
- 人设记录：`id`、`name`（名字）、`userAddress`（称呼，角色对用户的称呼）、`selfAddress`（自称）、`deviceAddress`（设备称呼）、`identity`（身份）、`description`（说明）、`tags`（标签数组）、`favorite`（收藏）、`prompt`（人设内容）、`revision`、`createdAt`、`updatedAt`。
- 会话选择：`sessionId -> personaId`；一个人设可以被多个会话选择，但一个会话只有一个选择。
- 删除人设时清除所有指向它的选择；`selections` 中的 id 会做存在性校验。
- 限制：名字最多 80 字符，称呼、自称、设备称呼各最多 80 字符，身份最多 240 字符，说明最多 240 字符，人设内容最多 16000 字符，标签最多 10 个且每个最多 32 字符；名字唯一（忽略大小写）。
- 旧数据：缺少称呼或身份的历史记录按空值读取；缺少 `selfAddress`/`deviceAddress` 按空字符串读取，缺少 `tags`/`favorite` 按空数组/false 读取；仍可注入原有人设内容，编辑保存时必须补齐称呼和身份。

### JSON 格式

- 导出结构：`{ "format": "dsh-persona-workbench", "version": 3, "exportedAt": "...", "personas": [{ "name", "userAddress", "selfAddress", "deviceAddress", "identity", "description", "tags", "favorite", "prompt" }] }`；不包含 id、revision、时间戳、会话选择或未保存草稿。
- 导入接受上述 `format` 和 `version: 1`、`2` 或 `3`；按名字（忽略大小写）跳过已存在项，其余生成新 id、`revision: 1` 和当前时间戳。
- v1 文件不读取 `tags`/`favorite`，按空数组/false 处理；v1/v2 文件不读取 `selfAddress`/`deviceAddress`，按空字符串处理。每个条目通过字段长度校验。为了兼容旧备份，缺少 `userAddress` 或 `identity` 的条目按空值导入，与旧数据加载规则一致。
- 导入先校验整个文件再一次性写入；任一条目校验失败则不会导入任何内容。单文件及请求上限为 2 MB。

## 架构

- **Host 半**（`index.js`）：打开存储域、注册 owner-only HTTP 路由、维护序列化写入链、提供动态上下文。无 Host 第三方依赖。
- **Client 半**（`client.js`）：单文件浏览器模块；注册左侧栏入口、`main` 工作台页和 `conversation.input.dock` 快速调用栏；内置中英文字典；持有工作台草稿、搜索筛选、注入预览、导入/导出和跨标签页同步状态。
- **Host 路由**（均为同源 JSON 接口，要求认证 Peer 且仅允许 owner）：

| 路由 | 作用 |
|:-----|:-----|
| `GET /persona-workbench/state` | 读取人设与会话选择 |
| `POST /persona-workbench/personas/save` | 新建或更新人设；更新时校验 `expectedRevision` |
| `POST /persona-workbench/personas/preview` | 用给定字段生成最终注入文本；与运行时使用同一生成函数 |
| `POST /persona-workbench/personas/import` | 批量导入人设；跳过同名项，校验后一次性写入 |
| `POST /persona-workbench/personas/delete` | 删除人设并清理相关选择 |
| `POST /persona-workbench/sessions/select` | 为当前会话设置或清除唯一选择 |

- **Slot 注册**：

| Slot | 标识 | 作用 |
|:-----|:-----|:-----|
| `sidebar.panellist` | `persona-workbench` | 左侧栏入口图标 |
| `main` | key `persona-workbench` | 工作台主面板 |
| `conversation.input.dock` | `persona-workbench` | 会话输入框上方快速调用栏 |

## 安装

在 DSH Desktop 的 **Plugins** 页面选择 **Add plugin**，指向本插件目录即可安装；代理侧也可以调用 `plugin_manager` 的 `install_bundle`，目标填本目录的绝对路径。

安装后如侧栏入口未立即出现，刷新当前 DSH 页面即可。

## 兼容性

| 项目 | 值 |
|:-----|:-----|
| DSH 运行版本 | 0.3.0-rc.2 |
| `engines.dsh` | `^0.3.0-rc.2` |
| Host 入口 | ESM（Node 内置模块） |
| Client 入口 | 浏览器单文件模块（React 由宿主提供） |
| 第三方依赖 | 无 |
| 构建步骤 | 无 |

## 开发

```powershell
node --check index.js
node --check client.js
node test/host.test.mjs
```

Host 逻辑测试覆盖 CRUD、称呼/身份必填校验、可选自称/设备称呼与称呼规则、标签与收藏校验、每会话单选、人设更新后上下文读取最新文本、旧数据兼容、注入预览、JSON 导入（v1/v2/v3）去重与原子校验、删除清理、并发写、版本冲突、重启持久化、权限校验。

本工作区使用 `dsh-plugin-delivery` skill 的 CLI 做校验、版本提交与推送：

```powershell
node .dsh/skills/dsh-plugin-delivery/scripts/plugin-delivery.mjs validate plugins/dsh-persona-workbench
node .dsh/skills/dsh-plugin-delivery/scripts/plugin-delivery.mjs release plugins/dsh-persona-workbench --version X.Y.Z --message "Describe the update"
node .dsh/skills/dsh-plugin-delivery/scripts/plugin-delivery.mjs publish plugins/dsh-persona-workbench --repo feverZHONG/dsh-persona-workbench
```

修改插件文件后通过 `plugin_manager` 的 `set_plugin` 重新组合；涉及界面变化时刷新页面后确认侧栏入口、工作台和工具栏。

## 目录结构

```text
dsh-persona-workbench/
├─ index.js                 # Host：存储、路由、动态上下文
├─ client.js                # Client：工作台、工具栏、locale
├─ cordis.patch.yml         # Bundle 插件行
├─ package.json             # 清单与导出
├─ icon.svg                 # 原始图标
├─ locale/
│  ├─ en.json               # 英文显示元数据
│  └─ zh.json               # 中文显示元数据
└─ test/
   └─ host.test.mjs         # Host 逻辑回归测试
```

## 相关仓库

- [liya-persona-authoring](https://github.com/feverZHONG/liya-persona-authoring) —— 给 AI agent 写身份文件的方法论与角色设定模板

## 许可

**双许可**——代码与文档分开：

- **代码**（`index.js`、`client.js`、`test/`）：**MIT** —— 保留版权声明即可使用、修改和再发行。
- **文档**（本 README 的正文）：**[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** —— 可自由使用、改编和商用，但需署名（莉娅 / [@feverZHONG](https://github.com/feverZHONG)）并注明来源。

许可全文见仓库根目录的 `LICENSE` 与 `LICENSE-DOCS`。

---

*DSH 角色人设工作台 · v1.5.0 · [feverZHONG](https://github.com/feverZHONG)*
