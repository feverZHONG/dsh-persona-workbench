# dsh-plugin-persona-workbench

DeepSeek Harness（DSH）WebUI 的角色人设工作台代码插件：在左侧栏维护人设，在会话输入框上方快速切换；每个会话同一时间只应用一个人设，上下文压缩后仍然生效。

> **分类：代码插件（Host + Web Client）· 身份与人设（`identity`）**
>
> **v2.0.0（2026-12-19）适配 DSH 0.3.0-rc.4**：按包类型统一命名为 `@feverZHONG/dsh-plugin-persona-workbench`，仓库与插件目录同名，Loader 和客户端模块 id 同步更新；功能、存储域与人设数据不变，旧安装需移除后按新标识重装。
>
> 备份格式 v11 · 角色卡扩展 v3 · 版本历史保留最近 10 个快照

## 功能特性

- **分组人设编辑**：核心设定与高级设置分区；覆盖形象、身份、性格、能力、偏好、背景、关系、对话、情绪反馈、声音、屏蔽规则、标签和收藏。
- **会话绑定与草稿保护**：每个会话只应用一个人设，修改在下一步生效；带 `revision` 冲突校验、跨标签页同步、离开前提醒，以及删除正在编辑的人设时保留草稿。
- **上下文注入**：通过 `ctx.systemPrompt.context()` 动态注入，不修改历史，压缩后自动恢复；13 个分组可分别开关，预览显示字符数、token 估算和字段上限提示。
- **AI 导入与补全**：一键导入资料生成新草稿；补全或润色可指定当前草稿字段。结果先预览、逐项确认，不自动保存。
- **角色卡兼容**：导入 SillyTavern / TavernAI 的 V2 JSON、PNG 及 V1/V3 公共字段；导出标准 V2 JSON 或带 `chara` 数据块的 PNG。
- **角色声音与朗读**：试听所选 TTS 音色；保存并在会话中选中后，可用角色音色朗读最终助手回复。
- **版本历史与回滚**：保存现有角色时保留上一个版本，最多 10 个；可查看字段级差异并载入当前草稿。
- **同名角色与原出处**：昵称可以重复；可选的 **原出处** 用于区分同名角色，列表、搜索和下拉框会显示，仍重名时用短 ID 兜底。
- **导入导出**：解析 JSON / Markdown / TXT 和角色卡，先预览再应用；支持备份导入导出，以及随界面语言生成的 JSON 模板。
- **权限与网络**：本地接口仅允许 owner；仅 AI 功能调用 DSH 模型，声音功能调用 DSH TTS，其余功能不访问外部网络。

## 快速开始

1. 左侧栏打开 **角色人设**，新建或选择人设；填写昵称、称呼、详细设定，同名时填写 **原出处**。
2. 其余字段在 **高级设置**；用 **上下文注入** 和 **预览注入内容** 调整进入提示词的内容。
3. 导入或 AI 一键导入的结果进入新草稿；AI 补全的建议应用到当前草稿。确认后都要手动保存。
4. 在会话输入框上方的 **角色人设** 下拉框选择人设；选 **未选择** 清除。

| 入口 | 用途 |
|:-----|:-----|
| **AI 一键导入**（标题栏） | 粘贴资料或追加多个文件，用 DSH 默认模型填入新草稿 |
| **导入资料**（标题栏） | 导入 JSON / Markdown / TXT / 角色卡，逐字段预览后应用 |
| **AI 补全**（编辑页右上角） | 补全空白字段，或生成/润色指定字段 |
| **导出角色卡…**（编辑页右上角） | 导出 V2 JSON 或 PNG 角色卡 |
| **版本历史**（编辑页右上角） | 查看历史差异，将旧版本载入当前草稿 |
| **JSON 模板**（标题栏） | 下载当前界面语言的完整示例和 3 条填写提示 |

## 上下文注入分组

基本信息、外观特征、性格、能力与弱点、喜欢与讨厌、关系、背景、说话方式、情绪反馈、对话示例、详细设定、称呼与自称、屏蔽规则。昵称和固定安全边界始终保留；关闭的分组不会进入上下文或预览，`{{...}}` 不做模板变量解析。

字符数按 DSH 的 4 字符≈1 token 估算（不含消息框架开销）；字段达到上限 80% 时会提示。`contextGroups` 随人设保存并进入备份 v11 和角色卡扩展 v3；旧数据缺少该对象时默认全部启用。

## AI 导入与补全

- 使用 DSH 当前默认模型，经 `llm.stream()` 无工具调用；模型与凭据由 DSH 管理，插件不保存 API Key。未配置可用模型时返回 `ai-unavailable`。
- 资料和当前草稿按不可信文本处理；资料框最多 20,000 字，AI 补全的补充要求最多 500 字，客户端超时 120 秒。输出被截断或解析失败时返回本地化错误。
- **AI 一键导入**只保留角色事实，优先放入专用字段，详细设定只收未被专用字段覆盖的指导；只在资料明确说明时提取 `origin`。已移除字段不会重新输出。
- **AI 补全**只生成正文设定字段，不改头像、声音、原出处、收藏和屏蔽开关。已有内容的字段默认不勾选；只有点击 **应用选中** 才写入当前草稿。

## 角色卡兼容

- 导入支持 V2 JSON / PNG（`chara` / `ccv3` 文本块）和 V1/V3 公共字段；`name`、`description + system_prompt`、`personality`、`scenario`、`mes_example`、`tags` 会映射到人设字段。
- `first_mes`、`alternate_greetings`、`character_book`、`post_history_instructions` 暂不映射，会在预览中列出。
- 导出标准字段供其他应用读取；完整人设写入 `extensions.dsh-persona-workbench`（扩展版本 3），回导可保留专有字段与原出处。PNG 使用角色头像或生成占位图。

## 版本历史、原出处与声音

- **版本历史**只保存在本地，不进入备份或角色卡，删除人设时一并删除；头像不参与快照。**载入此版本到草稿** 不会自动保存，草稿有未保存修改时会先确认。
- **原出处**（`origin`，最多 160 字）属于基本信息上下文分组。手动导入识别 `origin`、`原出处`、`出处`、`source` 等标签；AI 补全不会修改它。
- **声音**在试听时使用当前 TTS 音色；所选音色不再提供时回退到提供商默认音色并提示。没有可用 TTS 时试听按钮停用；保存并选中有 `voice` 的人设后，助手回复操作栏才显示朗读按钮。
- 朗读在 Host 合成完整 WAV 后交给浏览器播放，会去掉 Markdown、代码块、图片和链接 URL。它不修改 DSH 全局 TTS 设置，与 DSH 内置朗读互不影响。

## 格式与兼容

| 项目 | 当前格式 | 说明 |
|:-----|:---------|:-----|
| 备份 JSON | v11 | 含 `origin` 与 `contextGroups`；不含版本历史 |
| 角色卡扩展 | v3 | 完整人设与原出处；标准字段可导出 V2 JSON / PNG |
| 导入兼容 | v1–v11 | 旧备份缺字段按默认值读取；缺少 `origin` 的旧角色卡读为空值 |
| 版本历史 | 本地 | 最近 10 个快照；头像不参与；不随备份导出 |

- 导出格式为 `dsh-persona-workbench` v11，不含 id、草稿、版本历史或会话选择；单文件上限 10 MB，导入整批校验后写入，只跳过内容完全相同的人设。这里的格式标识与存储域 `persona_workbench` 是持久数据契约，不随包名变化。
- 文件导入先进入预览，可修改或忽略字段；不会修改已保存人设。JSON 支持单个人设或单人人设信封；`birthday` 可为 `{year, month, day}` 或日期字符串（年份可省略）。
- Markdown/TXT 支持 `#` 标题及 `字段：值` 行，识别不出的文本进入详细设定；字段名支持常见中文别名。已移除字段在导入时忽略。
- **JSON 模板**：中文界面输出全中文示例与 `_说明`，英文界面输出全英文示例与 `_Notes`；包含全部 32 个字段、13 个注入开关、6×3 情绪反馈和合法占位头像。说明块导入时忽略；数组和对象保持示例结构，其余字段可留空、删除或使用空数组。

## 安装与兼容

> 在 DSH Desktop 的 **Plugins** 页面选择 **Add plugin**，指向本插件目录；从 `@local/persona-workbench` 或 `@feverZHONG/dsh-persona-workbench` 旧标识升级时，先在 **Plugins** 页面移除旧 bundle，再重新添加本目录。侧栏入口未出现时刷新页面。

| 项目 | 说明 |
|:-----|:-----|
| 包标识 | `@feverZHONG/dsh-plugin-persona-workbench`（Loader 与客户端模块 id 相同） |
| 运行版本 | DSH 0.3.0-rc.4 |
| `engines.dsh` | `^0.3.0-rc.4` |
| Host | ESM |
| Client | 由 `client-src/` 生成后的单个浏览器模块 |
| 第三方依赖 | 无 |
| AI 服务 | DSH `llm` 服务与已配置的默认模型 |
| 声音服务 | DSH `textToSpeech` 服务与可用的 TTS 提供商；按角色朗读还要求会话消息持久化服务 |

## 架构

- **Host**（`index.js` + `lib/`）：`index.js` 只做注册与路由；`lib/domain.js` 负责字段校验、导入存储模型和规范化，`lib/context-text.js` 是纯上下文文本渲染，`lib/store.js` 负责持久化、CRUD 与版本历史，`lib/ai-import.js` 负责 AI 导入与补全，`lib/tts.js` 和 `lib/read-aloud.js` 负责声音。
- **Client**（`client.js` + `client-src/`）：按数据模型、静态 JSON 模板、解析器、角色卡、上下文用量、语音、历史、AI 导入、语言包、store、组件和编辑页分段，由 `scripts/build-client.mjs` 拼接成唯一产物；React 由宿主提供。
- **共享契约**（`shared/contract.js`）：字段限制、格式版本、注入分组、默认开关与 token 估算只维护一份；Host 直接导入，Client 构建时内联。
- **本地数据**：人设、选择与版本历史保存在 DSH 本地存储；AI 模型与凭据归 DSH 管理。发布包只含运行时文件，`client-src/`、`scripts/` 和 `test/` 留在源码仓库。

## 开发

```powershell
node scripts/build-client.mjs
node scripts/build-client.mjs --check
node --check index.js
node --check client.js
node test/client.test.mjs
node test/host.test.mjs
```

修改 `client-src/` 后必须重建 `client.js`；交付校验会先检查产物是否最新，再运行 Host、Client 测试。修改 Host 或 Client 后需要重载插件验证，产物更新后刷新页面。

## 参考

- [liya-persona-authoring](https://github.com/feverZHONG/liya-persona-authoring)
- [角色设定模板 v1.2](https://www.bilibili.com/read/cv47543229/)

## 许可

**双许可**——文档与代码分开：

- **代码**（`index.js`、`client.js`、`lib/`、`client-src/`、`shared/`、`scripts/`、`test/`）：**MIT**，保留版权声明即可。
- **文档**（本 README 的正文）：**[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**，可自由使用、改编、商用，但需署名（莉娅 / [@feverZHONG](https://github.com/feverZHONG)）并注明来源。

两份许可全文：`LICENSE`（MIT）／`LICENSE-DOCS`（CC BY 4.0）。

---

*莉娅（[@feverZHONG](https://github.com/feverZHONG)）· 宇宙美好记录官*
