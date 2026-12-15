# dsh-persona-workbench

DeepSeek Harness（DSH）WebUI 的角色人设工作台插件：在左侧栏维护人设，在会话输入框上方快速切换；每个会话同一时间只应用一个人设，上下文压缩后仍然生效。界面采用扁平化设计。

> **v1.13.2（2026-12-15）适配 DSH 0.3.0-rc.2**：内部拆分为 Host 领域/存储/路由/AI 模块，Client 改由 `client-src/` 生成，字段限制与格式版本统一到共享契约；行为不变。

## 功能

- **人设编辑**：分组折叠表单；昵称、称呼（角色对用户的称呼）和详细设定必填。高级设置包含形象、身份、生日/星座、MBTI、角色背景、关系网络、对话、说话风格、结构化情绪反馈、角色声音、屏蔽 emoji/时间、标签和收藏。
- **会话绑定**：每个会话只有一个选择；保存后，使用该人设的会话下一步自动使用新内容；删除人设时清理选择。
- **动态上下文**：Host 通过 `ctx.systemPrompt.context()` 注入当前人设，不修改历史；DSH 压缩移除快照后自动重新注入；`{{...}}` 不做模板变量解析。
- **编辑保护与同步**：切换主面板保留草稿，离开/刷新前提示；保存带 `revision` 校验；跨标签页用 BroadcastChannel 同步；正在编辑的人设被删除时保留为新人设草稿。
- **导入导出**：**导入资料** 解析 JSON/Markdown/TXT 后先预览；**导入备份/导出 JSON** 用于批量迁移；**JSON 模板** 可下载单人人设模板。
- **AI 一键导入**：粘贴角色资料或一次追加多个 JSON / Markdown / TXT 文件，用当前 DSH 默认模型填入新草稿。只保留与角色相关的设定，来源、作者、模板提示等无关内容会被过滤；明确的细节优先进入高级设置的对应字段，其余整理进详细设定，且不会把已填入高级设置的内容重复写入详细设定。当前草稿有未保存修改或结果缺少必填/超限时先提示确认。不会自动保存。
- **权限与网络**：本地接口仅允许 owner 访问；除 AI 一键导入调用默认模型外，其余功能不访问外部网络。

## 使用

1. 左侧栏点击 **角色人设**，新建人设；填写昵称、称呼、详细设定，其他字段在 **高级设置**。
2. 在会话输入框上方的 **角色人设** 下拉框选择人设；选 **未选择** 清除。
3. 编辑后保存，点击 **预览注入内容** 查看最终上下文。所有导入（含 AI）都需手动保存。
4. 标题栏 **AI 一键导入**：粘贴角色资料或追加多个文件，点击 **AI 填写**；检查并确认后填入新草稿。
5. 标题栏 **导入资料**：选择文件后逐字段检查，再应用到新草稿；**从模板新建…**、**复制人设**、搜索和收藏用于快速整理。

## AI 一键导入

- 使用 DSH 当前默认模型，经 `llm.stream()` 发起一次无工具调用；模型、提供商与 API 凭据由 DSH 模型设置管理，插件不保存或配置 API Key。未配置默认模型时返回 `ai-unavailable`。
- 客户端发送空白 JSON 结构和字段标签；结构来自 `PERSONA_JSON_TEMPLATE`，标签与限制来自 `IMPORT_FIELD_DEFS`，新增字段会自动纳入提示。
- 模型先做相关性筛查：忽略来源、作者、平台、模板/使用说明、链接、广告、免责声明以及与角色无关的评论；只保留角色事实和可归入人设背景的作品出处。随后把有明确依据的事实填入对应的专用/高级字段；`prompt`（详细设定）只收未匹配到专用字段的角色资料，已写入其他字段的事实不会重复写入。资料中没有的昵称或称呼不会被猜测。
- **追加文件（可多选）** 可一次选择多个 JSON / Markdown / TXT 文件，内容追加到资料框而不覆盖已输入文本。
- 资料框最多 20,000 字，客户端 120 秒超时；模型输出被截断或调用失败时返回本地化错误。粘贴的资料会发送给默认模型提供商；生成结果可能不完整，填入后请检查。

## 导入格式

- 文件导入先进入预览，可逐字段修改或忽略，再生成新的未保存草稿；不会自动保存或修改已保存人设。
- JSON 支持单个人设对象或只含一个人设的导出信封；`birthday` 可为 `{year, month, day}` 或日期字符串（年份可省略），`zodiac` 由生日自动推导。
- Markdown/TXT 支持 `#` 标题及 `字段：值` 行；识别不到字段的文本进入详细设定；字段名支持常见中文别名。
- 导出格式为 `dsh-persona-workbench` v7，不含 id、草稿或会话选择；导入兼容 v1–v7，跳过同名项，整批校验后写入，单文件上限 10 MB。旧备份缺失字段按空值或默认值读取，v6 单段情绪反馈转入补充说明。详细字段以工作台下载的 JSON 模板为准。

## 技术信息

- **Host**（`index.js`）：入口只负责注册动态上下文与路由；领域模型/校验在 `lib/domain.js`，存储与 CRUD 在 `lib/store.js`，HTTP 工具在 `lib/http.js`，AI 导入在 `lib/ai-import.js`，TTS 音色在 `lib/tts.js`。
- **Client**（`client.js`）：由 `client-src/` 的各功能段生成到单个浏览器模块；包含数据模型、解析器、AI 导入、语言包、store、组件、编辑页和注册入口；React 由宿主提供。
- **共享契约**（`shared/contract.js`）：字段限制、导入导出格式版本和 AI 输入上限只维护一份；Host 直接导入，Client 构建时内联。
- 人设与会话选择保存在本地，重启后保留；字段长度、列表数量、图片大小等由 Host 校验，超限时保存会返回对应错误。

## 安装与兼容

- 在 DSH Desktop 的 **Plugins** 页面选择 **Add plugin**，指向本插件目录；侧栏入口未出现时刷新页面。
- 运行版本 DSH 0.3.0-rc.2；`engines.dsh` 为 `^0.3.0-rc.2`；Host ESM，Client 为生成后的浏览器模块；无第三方依赖，Client 由仓库内的 `scripts/build-client.mjs` 生成。
- AI 一键导入要求 DSH `llm` 服务与已配置的默认模型。

## 开发

```powershell
node scripts/build-client.mjs
node --check index.js
node --check client.js
node test/client.test.mjs
node test/host.test.mjs
```

修改 `client-src/` 后必须重新生成 `client.js`；`node scripts/build-client.mjs --check` 可检查生成物是否过期。Host 测试覆盖 CRUD、字段校验、动态上下文、导入、权限、持久化与 AI 路由；Client 测试覆盖解析、预览、AI 字段结构与预检，构建测试确保 `client.js` 与源码一致。发布使用 `dsh-plugin-delivery` skill 的 `validate`、`release`、`publish` 子命令。

## 参考与许可

- [liya-persona-authoring](https://github.com/feverZHONG/liya-persona-authoring)、[角色设定模板 v1.2](https://www.bilibili.com/read/cv47543229/)。
- 代码 MIT，文档 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；全文见 `LICENSE`、`LICENSE-DOCS`。

---

*DSH 角色人设工作台 · v1.13.2 · [feverZHONG](https://github.com/feverZHONG)*
