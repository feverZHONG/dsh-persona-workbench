# dsh-persona-workbench

DeepSeek Harness（DSH）WebUI 的角色人设工作台插件：在左侧栏维护角色人设，在会话聊天输入框上方快速切换；每个会话同一时间只应用一个角色人设，且上下文压缩后仍然生效。

> **v1.12.1（2026-12-15）适配 DSH 0.3.0-rc.2**：AI 一键导入优先把明确细节填入高级设定的对应字段，并把其余资料整理进必填的详细设定。

## 功能特性

- **角色人设工作台**：左侧栏 **角色人设** 入口打开管理页，支持新建、编辑、删除；昵称唯一，除必填项外均可选。
- **必填人设字段**：仅昵称、称呼（角色对用户的称呼）和详细设定（人设、性格、身份、背景经历、聊天风格、与用户的关系）为必填。
- **分组与折叠**：核心设定常显；其他字段收进可折叠的 **高级设置**，并按“形象与身份 / 资料与背景 / 关系与称呼 / 对话与情绪 / 回复约束 / 标签与收藏”分组。分组标题带图标，必填字段标签后带红色 `*`，高级设置标题显示已填可选字段数量。
- **扁平化界面**：工作台使用 DSH 主题令牌、扁平化按钮与输入框、统一圆角和简洁图标；不依赖渐变和投影，保持清晰、克制的视觉层次。
- **字段说明**：输入框内的占位提示使用半透明文字；填写说明显示在输入框下方或通过半透明占位提示呈现。
- **形象与身份**：高级设置可填形象（图片，最大 256 KB，显示在编辑器和列表）、性别（预设男/女/暂不透露，也可自定义）、角色类型（预设原创角色/二创角色/偶像明星/历史人物/AI 工具/其他，也可自定义）和身份。
- **资料与背景**：可填对外简介、生日（年份可选；填写时月和日必填）、星座（由生日自动计算并锁定，不可手填）、MBTI（可选）和角色背景（出身、经历、世界观等）。
- **关系与称呼**：可填角色关系（预设恋人/朋友/亲人/宠物/其他，也可自定义）、关系网络（每条包含角色名、可选别名、关系和详细内容，可追加多条）以及可选的自称和设备称呼。填写自称或设备称呼后，动态上下文会生成对应规则，要求只使用指定称呼并约束转述归属、第三人称自称和设备主语用词。
- **对话与情绪**：高级设置可填开场白、多轮 Q/A 对话风格、说话风格、角色声音，以及 **屏蔽 emoji** 和 **屏蔽时间** 开关。情绪反馈按 6 种情绪（开心/悲伤/愤怒/恐惧/嫉妒/紧张）× 3 个强度（普通/很强/极强）分格填写，并允许追加一条通用补充说明；旧版单段情绪反馈会保留到补充说明中。开场白、对话风格、说话风格和情绪反馈只作为上下文注入，不会自动发送到会话；角色声音从当前 DSH TTS 配置读取可用音色。
- **旧数据兼容**：v1.1.0 之前保存、缺少称呼的人设仍可加载和注入；编辑保存时须补齐称呼，其他缺失字段按空值或默认值读取，不自动推断。
- **注入预览**：在编辑表单中一键查看当前表单保存后真正会注入的动态上下文；预览与运行时使用同一生成函数，包含固定安全边界。
- **JSON 导入/导出**：导出已保存的全部人设（不含草稿与会话选择），格式为 v7；导入兼容 v1/v2/v3/v4/v5/v6/v7，按名字（忽略大小写）跳过已存在项，先全量校验再一次性写入，失败不会部分导入；单文件上限 10 MB。
- **标签与收藏**：每个人设最多 10 个标签（每个最多 32 字符），可标记收藏；两者随 JSON 导入导出。
- **列表搜索与筛选**：人设列表可按昵称、称呼、身份、性别、生日、星座、MBTI、标签、对外简介、角色背景、开场白、对话、说话风格、情绪反馈、详细设定、角色关系、关系网络（含别名）、角色类型或角色声音搜索，并可只看收藏。
- **复制人设**：在编辑表单中点击 **复制人设**，把当前表单内容复制为带唯一昵称的新草稿，保存后生效。
- **内置模板**：支持从技术评审、写作伙伴、知识讲解三个内置模板新建草稿；模板只预填表单，保存后才会写入人设库。
- **资料导入与 JSON 模板**：标题栏 **导入资料** 从 JSON、Markdown 或 TXT 文件解析出字段后先进入**导入预览**，可逐字段修改或忽略后再应用到新的未保存草稿；取消预览不会改动当前表单，也不会自动保存或覆盖已有人设。**JSON 模板** 可下载单个人设模板。格式与导入规则见下文。
- **AI 一键导入**：标题栏 **AI 一键导入** 打开导入面板；粘贴角色资料后，由当前 DSH 默认模型抽取角色字段，直接填入新的未保存草稿。明确的细节优先进入高级设定的对应字段，无法对应或未单独成项的资料统一整理进必填的详细设定。当前草稿有未保存修改时会先确认替换；不会自动保存。字段结构来自当前单人人设模板，字段标签与限制来自导入字段定义，后续新增字段可继续扩展。
- **会话快速调用**：聊天输入框上方固定显示角色人设下拉选择，当前会话可随时切换；每个会话同一时间只应用一个选择，选择 **未选择** 可清除。
- **压缩后仍生效**：人设通过 `ctx.systemPrompt.context()` 作为动态运行时上下文注入。DSH 压缩移除旧快照后，下一次模型请求会自动重新注入当前人设。
- **修改同步**：会话选择只保存人设 id。工作台修改并保存后，所有使用该人设的会话在下一步读取新内容，不需要重新选择。
- **单会话隔离**：选择按会话 id 保存，不继承给新会话、分支会话或子智能体；新建人设也不会自动应用到任何会话。
- **编辑保护**：未保存草稿在切换主面板时保留，刷新或关闭页面前会提示；保存带 `revision` 版本校验，其他标签页已更新时提示冲突。
- **跨标签页同步**：通过 BroadcastChannel 和窗口聚焦/可见性刷新同步工作台与工具栏；正在编辑的人设被其他位置删除时，草稿会保留为新人设。
- **本地持久化**：人设与会话选择保存在本地 DSH 存储域 `persona_workbench` 中，重启后保留。
- **权限与网络边界**：不新增智能体工具；仅 **AI 一键导入** 会把用户粘贴的资料发送给当前 DSH 默认模型，其余功能不访问外部网络；本地接口仅允许 owner 访问。

## 界面入口

| 入口 | 位置 | 作用 |
|:-----|:-----|:-----|
| 角色人设 | 左侧栏面板列表 | 打开角色人设工作台 |
| 角色人设下拉框 | 会话聊天输入框上方 | 为当前会话选择唯一角色人设 |
| 打开工作台 | 快速调用栏右侧 | 跳转工作台，并优先定位当前会话所选人设 |

## 使用方式

1. 点击左侧栏 **角色人设**，打开工作台。
2. 点击 **新建人设**，填写昵称、称呼（角色对用户的称呼）和详细设定；展开 **高级设置** 可按需填写形象、性别、角色类型、身份、对外简介、生日、MBTI、角色背景、角色关系、关系网络、自称、设备称呼、开场白、对话风格、说话风格、情绪反馈、角色声音、屏蔽 emoji、屏蔽时间、标签和收藏。生日填写时月和日必填，年份可选；星座会随生日自动填写且不可手动修改。关系网络可填写别名；情绪反馈按 6 种情绪 × 3 档填写，并可写补充说明。性别、角色关系、角色类型可从预设建议选择，也可直接输入自定义值。
3. 打开任意会话，在输入框上方的 **角色人设** 下拉框中选择人设；选择其他昵称会替换当前选择，选择 **未选择** 会清除选择。
4. 回到工作台修改同一个人设并保存后，所有正在使用它的会话会在下一步同步使用新内容，无需重新选择；工具栏中的昵称也会随之更新。
5. 删除人设会同时清除所有会话对它的选择。
6. 在编辑表单中点击 **预览注入内容**，查看当前表单保存后会传给模型的最终动态上下文。
7. 使用标题栏 **导入资料** 选择 JSON / Markdown / TXT 后，会先打开导入预览：可逐字段修改或取消勾选，再应用到编辑表单；取消预览不会改动当前草稿，当前草稿有未保存修改时应用前会再次确认。使用 **导入备份** / **导出 JSON** 进行批量备份或迁移。
8. 展开 **高级设置** 后，可在 **标签** 中填写逗号分隔的标签，勾选 **收藏**；列表上方支持搜索和 **只看收藏**。
9. 编辑已保存人设时点击 **复制人设**，会把当前表单内容复制为带唯一昵称的新草稿；保存后才会新增。
10. 点击标题栏的 **从模板新建…**，选择模板后表单会预填对应内容；当前草稿有未保存修改时，切换模板前会先确认，修改后保存即可。
11. 填写自称或设备称呼后，可在 **预览注入内容** 中查看生成的固定称呼规则。
12. 点击 **JSON 模板** 可下载单个人设的 JSON 模板；**导入资料** 会识别 JSON 字段、Markdown 标题和“字段：值”标签，在预览中确认并应用后，仍需在表单中检查并保存。
13. 点击标题栏 **AI 一键导入**，粘贴角色资料后点击 **AI 填写**；当前默认模型会把识别到的字段填入新的未保存草稿。当前草稿有未保存修改时会先确认，填入后仍需在表单中检查并保存。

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
- 上下文会写入昵称、性别（默认「暂不透露」）、可选生日、由生日自动计算的星座、可选 MBTI、可选身份、角色关系、角色类型、关系网络（含别名）、称呼规则、对外简介、可选角色背景、可选开场白、说话风格、情绪反馈（按情绪与强度分条，并附补充说明）和多轮 Q/A 对话示例；开启 **屏蔽 emoji** 或 **屏蔽时间** 时追加对应约束。未填写的可选文本字段不产生对应行，形象、标签、收藏和角色声音不注入上下文。对用户的称呼会生成固定规则（只使用该称呼，转述时也归属到该称呼），填写自称或设备称呼时再追加对应规则；旧数据缺少新字段时省略对应行或使用默认空值，原有人设内容照常注入。
- DSH 把动态上下文存成可重建的 `runtime-context` 快照；上下文压缩移除该快照后，下一次模型尝试会自动重新注入当前人设。
- `interpolate: false` 保证人设内容里的 `{{...}}` 不会被当作模板变量解析。
- 该动态上下文仅在当前 DSH profile 启用本插件时注册。

### AI 一键导入

- 标题栏 **AI 一键导入** 打开扁平化导入面板；用户粘贴角色资料后，客户端把**当前表单的空白 JSON 结构和字段标签**一起提交给 `POST /persona-workbench/personas/ai-import`。
- Host 使用 `ctx.get('agentDefaultModel').currentSelection()` 选择当前默认提供商与模型，并通过 `ctx.get('llm').stream()` 发起一次无工具调用；模型被要求只返回符合该结构的 JSON。Host 只做 JSON 提取并返回文本，不读写人设存储。
- 提取按优先级进行：先填所有有明确依据的专用/高级字段；再把总体设定以及未匹配到专用字段的资料整理进 `prompt`（详细设定），避免资料因没有对应字段而丢失。资料中完全没有的昵称或称呼不会被猜测生成。
- 客户端用同一套资料解析器校验模型返回内容，然后生成**新的未保存草稿**并填入对应输入框；当前草稿有未保存修改时会先确认替换。不会自动保存或修改已保存人设。
- 字段结构与字段标签来自当前 `PERSONA_JSON_TEMPLATE` 和 `IMPORT_FIELD_DEFS`，新增字段只要进入模板和定义，后续一键导入就会自动纳入提示。
- 返回结果会先检查缺少的必填字段以及超长字段/超额列表；存在这些问题或当前草稿有未保存修改时，会先显示确认与问题列表，可返回修改或仍然填入。
- 需要 DSH 已配置默认模型；未配置、调用失败或输出被截断时返回本地化错误，不会改动表单。角色资料最多 20,000 字符，客户端在 120 秒后中止等待，输出长度遵循当前模型的默认上限。
- 模型、提供商与 API 凭据由 DSH 的模型设置统一管理；插件不另行保存 API Key，也不需要额外的 API 配置表单。
- 角色资料会发送给当前默认模型提供商；模型输出可能不完整或有误，填入后请在表单中检查再保存。

### 语音、时间屏蔽与资料导入边界

- **角色声音**：`GET /persona-workbench/tts` 从 `ctx.get('textToSpeech')` 读取当前 TTS 提供商的可用音色；当前 profile 未启用语音合成或朗读配置时，下拉框为空并显示不可用。所选音色随人设保存和导入导出；DSH 内置朗读目前使用自己的全局音色，尚未按角色自动切换。
- **屏蔽开关**：**屏蔽 emoji** 与 **屏蔽时间** 通过人设动态上下文中的模型约束实现，不是输出层过滤器；屏蔽时间不会删除 DSH `time-context` 自行注入的时间提醒。需要硬性过滤或彻底移除时间上下文时，应另行扩展运行时集成。
- **资料导入**：字段识别是启发式的；预览只列出识别出的字段，无法识别的字段需要手动补齐。文件中的外链图片不会自动下载为头像，形象需使用 data URL 或导入后手动上传。导入只生成草稿，不会自动保存或覆盖已有人设。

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
- 人设记录：`id`、`name`（昵称）、`userAddress`（称呼，角色对用户的称呼）、`selfAddress`（自称）、`deviceAddress`（设备称呼）、`identity`（身份）、`description`（对外简介）、`birthday`（`{ year, month, day }`，年份可为空）、`zodiac`（由生日自动推导并保存）、`mbti`、`background`（角色背景）、`speechStyle`（说话风格）、`emotionFeedback`（情绪反馈对象：`happy`/`sad`/`angry`/`fear`/`jealous`/`nervous` 各含 `mild`/`strong`/`extreme`，另有 `note`）、`relationships`（关系网络数组，每条为 `{ name, alias, relation, detail }`）、`relationship`（角色关系：预设 `lover`/`friend`/`family`/`pet`/`other`，或自定义字符串）、`characterType`（角色类型：预设 `original`/`fanwork`/`idol`/`historical`/`ai-tool`/`other`，或自定义字符串）、`avatar`（形象 data URL）、`gender`（性别：预设 `male`/`female`/`undisclosed`，或自定义字符串）、`greeting`（开场白）、`dialogues`（对话风格 Q/A 数组）、`voice`（角色声音，DSH TTS 音色 ID）、`blockEmoji`、`blockTime`、`tags`（标签数组）、`favorite`（收藏）、`prompt`（详细设定）、`revision`、`createdAt`、`updatedAt`。
- 会话选择：`sessionId -> personaId`；一个人设可以被多个会话选择，但一个会话只有一个选择。
- 删除人设时清除所有指向它的选择；`selections` 中的 id 会做存在性校验。
- 限制：昵称最多 80 字符，称呼、自称、设备称呼各最多 80 字符，身份、对外简介各最多 240 字符，性别、角色关系、角色类型各最多 80 字符（支持预设外的自定义值），MBTI 最多 32 字符，角色背景最多 8000 字符，说话风格最多 2000 字符，情绪反馈每格最多 500 字符、补充说明最多 4000 字符，关系网络最多 20 条且每条的角色名/别名/关系各最多 80 字符、详细内容最多 1000 字符，角色声音最多 160 字符，开场白最多 2000 字符，详细设定最多 16000 字符，标签最多 10 个且每个最多 32 字符，对话风格最多 20 轮且每条问答最多 1000 字符，形象图片最大 256 KB；生日年份可为空，填写时月日必填且需为有效日期；昵称唯一（忽略大小写）。
- 旧数据：缺少称呼或身份的历史记录按空值读取；缺少 `selfAddress`/`deviceAddress`/`avatar`/`greeting`/`relationship`/`characterType`/`voice` 按空字符串读取，缺少 `gender` 按 `undisclosed` 读取，缺少 `birthday` 按 `{ year: '', month: '', day: '' }` 读取，缺少 `zodiac`/`mbti`/`background`/`speechStyle` 按空字符串读取，缺少 `emotionFeedback` 按空对象读取（v1.10 的单段情绪反馈文本会自动转入 `note`），缺少 `relationships`/`dialogues`/`tags` 按空数组读取（关系条目缺少 `alias` 按空字符串读取），缺少 `favorite`/`blockEmoji`/`blockTime` 按 false 读取；仍可注入原有人设内容，编辑保存时必须补齐称呼。

### 资料导入与 JSON 模板

- 标题栏 **导入资料** 接受 `.json`、`.md`、`.markdown` 和 `.txt` 文件，解析后先显示**导入预览**，逐一列出识别出的字段；可修改字段值或取消勾选来忽略字段，点击 **应用到编辑表单** 后才生成**新的未保存草稿**，取消预览不会改动当前表单。不会写入、替换或自动保存任何已保存人设；当前草稿有未保存修改时，应用前会再次确认。
- 资料文件上限 10 MB；文件内容在浏览器内解析，不会离开本地。文本优先按 UTF-8 解码，兼容 UTF-16 BOM 和 GB18030 回退。
- **JSON 文件**：可以是单个人设对象，也可以是只含一个人设的导出信封；支持导出字段名以及中文字段名/常见别名。`birthday` 可以是 `{ year, month, day }` 对象，也可以是 `YYYY-MM-DD`（年份可省略为 `MM-DD`）字符串；`zodiac` 由生日自动推导，手填值会被忽略。关系网络为 `{ name, alias, relation, detail }` 数组。情绪反馈可填 6 种情绪 × 3 档的对象；旧版字符串会转入补充说明。多人备份请使用 **导入备份**。
- **Markdown / TXT 文件**：支持 `# 角色名字`、`## 角色设定` 这类标题，或 `角色名字：...`、`角色类型: ...` 这类“字段：值”行；字段名支持常见中文别名。没有可识别字段的纯文本会放入 **详细设定**。若文档开头是未识别的 Markdown 标题且没有名字字段，该标题会用作昵称。
- **生日** 支持 `1995-04-23`、`1995年4月23日`、`04-23`、`4月23日` 等格式；年份可省略。填写时月和日必须齐全，日期必须有效。
- **情绪反馈** 在 JSON 中可使用 `emotionFeedback` 对象：`happy`/`sad`/`angry`/`fear`/`jealous`/`nervous` 各含 `mild`/`strong`/`extreme`，另有 `note`；也兼容中文情绪键和“普通/很/十分”等档位键。Markdown / TXT 中的 `情绪反馈` 段落会整体保存到 `note`，不会自动拆格。
- **对话风格** 段落支持 `Q:` / `A:`、`Q1:` / `A1:`、`问：` / `答：` 等格式，按 Q/A 成对读取；不完整的问答对不会进入草稿。
- **关系网络** 段落建议每行以 `-` 开头，可使用三种写法：`角色名 | 关系 | 详细内容`（沿用旧格式）、`角色名 | 别名 | 关系 | 详细内容`，或带标签的 `角色名：阿澈；别名：小澈；关系：朋友；详情：负责导航`。缺少角色名或关系的条目不进入草稿。
- **屏蔽 emoji / 屏蔽时间 / 收藏** 等开关支持 `true`/`false`、`是`/`否`、`开启`/`关闭` 等值。
- **JSON 模板** 可从标题栏按钮下载；结构示例：

```json
{
  "name": "Lia",
  "userAddress": "you",
  "selfAddress": "Lia",
  "deviceAddress": "terminal",
  "identity": "friendly companion",
  "description": "A short introduction to this persona.",
  "avatar": "",
  "gender": "undisclosed",
  "relationship": "friend",
  "characterType": "original",
  "birthday": { "year": "1995", "month": "04", "day": "23" },
  "mbti": "INTJ",
  "background": "Describe where this persona comes from, what they experienced, and how they see the world.",
  "speechStyle": "Describe how this persona speaks, including catchphrases or verbal habits.",
  "emotionFeedback": {
    "happy": {
      "mild": "Laughs and shares the moment.",
      "strong": "Becomes noticeably excited.",
      "extreme": "Can talk about it for hours."
    },
    "sad": { "mild": "", "strong": "", "extreme": "" },
    "angry": { "mild": "", "strong": "", "extreme": "" },
    "fear": { "mild": "", "strong": "", "extreme": "" },
    "jealous": { "mild": "", "strong": "", "extreme": "" },
    "nervous": { "mild": "", "strong": "", "extreme": "" },
    "note": ""
  },
  "relationships": [
    { "name": "Alex", "alias": "Al", "relation": "friend", "detail": "A close companion who shares the persona's adventures." }
  ],
  "greeting": "Hello! How can I help you today?",
  "dialogues": [
    { "question": "How are you?", "answer": "I am here and ready to help." }
  ],
  "voice": "",
  "blockEmoji": false,
  "blockTime": false,
  "tags": ["example", "friendly"],
  "favorite": false,
  "prompt": "Describe the persona's background, personality, speaking style, and relationship with the user."
}
```

- 模板中的 `avatar` 需要是 `data:image/...;base64,...` 字符串；`voice` 需要在当前 DSH TTS 提供商中存在。导入后仍可手动替换图片或选择音色。
- `gender`、`relationship`、`characterType` 可使用预设值，也可填写任意自定义文本；预设文本与常见标签会自动映射，未识别的非空文本按自定义值保留。
- `birthday` 的 `year` 可留空，但 `month` 和 `day` 必填且需组成有效日期；`zodiac` 不在单人人设模板中手填，由生日自动计算。备份导出会包含推导后的 `zodiac` 字段。
- `background`、`speechStyle` 为可选文本。`emotionFeedback` 的 18 个情绪格与 `note` 均可留空；`note` 也用于保存旧版单段情绪反馈或 Markdown/TXT 自由文本。`relationships` 每个条目需有 `name` 和 `relation`，`alias` 与 `detail` 可选。

### JSON 格式

- 导出结构：`{ "format": "dsh-persona-workbench", "version": 7, "exportedAt": "...", "personas": [{ "name", "userAddress", "selfAddress", "deviceAddress", "identity", "description", "birthday", "zodiac", "mbti", "background", "speechStyle", "emotionFeedback", "relationships", "relationship", "characterType", "avatar", "gender", "greeting", "dialogues", "voice", "blockEmoji", "blockTime", "tags", "favorite", "prompt" }] }`；不包含 id、revision、时间戳、会话选择或未保存草稿。
- 导入接受上述 `format` 和 `version: 1`、`2`、`3`、`4`、`5`、`6` 或 `7`；按名字（忽略大小写）跳过已存在项，其余生成新 id、`revision: 1` 和当前时间戳。
- 版本兼容：v1 只读取核心字段；v2 增加 `tags`/`favorite`；v3 增加 `selfAddress`/`deviceAddress`；v4 增加 `avatar`/`gender`/`greeting`/`dialogues`；v5 增加 `relationship`/`characterType`/`voice`/`blockEmoji`/`blockTime`；v6 增加 `birthday`/`zodiac`/`mbti`/`background`/`speechStyle`/`emotionFeedback`/`relationships`（其中情绪反馈是单段文本）；v7 把 `emotionFeedback` 改为 6×3 结构并给关系条目增加 `alias`，同时兼容读取 v6 的单段文本并转入 `note`。`zodiac` 由 `birthday` 自动推导，导入时会忽略手填值。缺失字段按空字符串、空对象、空数组、false 或 `undisclosed` 处理。为了兼容旧备份，缺少 `userAddress` 或 `identity` 的条目按空值导入；每个条目通过字段长度校验。
- 导入先校验整个文件再一次性写入；任一条目校验失败则不会导入任何内容。单文件及请求上限为 10 MB。

## 架构

- **Host 半**（`index.js`）：打开存储域、注册 owner-only HTTP 路由、维护序列化写入链、提供动态上下文、TTS 配置查询和 AI 导入调用（可选使用 DSH `llm`/`agentDefaultModel` 服务）。无 Host 第三方依赖。
- **Client 半**（`client.js`）：单文件浏览器模块；注册左侧栏入口、`main` 工作台页和 `conversation.input.dock` 快速调用栏；内置中英文字典；持有工作台草稿、搜索筛选、注入预览、AI 一键导入、导入/导出、资料解析与模板下载、以及跨标签页同步状态。
- **Host 路由**（均为同源 JSON 接口，要求认证 Peer 且仅允许 owner）：

| 路由 | 作用 |
|:-----|:-----|
| `GET /persona-workbench/state` | 读取人设与会话选择 |
| `GET /persona-workbench/tts` | 读取当前 TTS 提供商的可用音色；未启用时返回不可用 |
| `POST /persona-workbench/personas/save` | 新建或更新人设；更新时校验 `expectedRevision` |
| `POST /persona-workbench/personas/preview` | 用给定字段生成最终注入文本；与运行时使用同一生成函数 |
| `POST /persona-workbench/personas/import` | 批量导入人设；跳过同名项，校验后一次性写入 |
| `POST /persona-workbench/personas/ai-import` | 用当前默认模型从角色资料中提取字段并返回 JSON；不写入存储 |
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
| AI 一键导入 | 需要 DSH `llm` 服务与已配置的默认模型；未配置时返回 `ai-unavailable` |
| 第三方依赖 | 无 |
| 构建步骤 | 无 |

## 开发

```powershell
node --check index.js
node --check client.js
node test/host.test.mjs
node test/client.test.mjs
```

Host 逻辑测试覆盖 CRUD、三项必填字段（昵称/称呼/详细设定）、可选身份、形象/性别/开场白/对话风格/关系/类型/声音/屏蔽开关校验与注入、生日与星座、MBTI/角色背景/说话风格/三层情绪反馈/关系网络（含别名）的校验与注入、v6 单段情绪反馈迁移、可选自称/设备称呼与称呼规则、标签与收藏校验、每会话单选、人设更新后上下文读取最新文本、旧数据兼容、注入预览、JSON 导入（v1-v7）去重与原子校验、AI 一键导入（模型调用、JSON 提取、不可用、截断与错误处理）、TTS 配置读取、删除清理、并发写、版本冲突、重启持久化、权限校验；Client 测试覆盖 JSON 模板、JSON/Markdown/TXT 解析、导入预览字段选择、资料草稿生成、AI 字段结构生成与缺失/超限预检以及新字段解析。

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
   ├─ host.test.mjs         # Host 逻辑回归测试
   └─ client.test.mjs       # 资料解析与模板回归测试
```

## 相关仓库与参考

- [liya-persona-authoring](https://github.com/feverZHONG/liya-persona-authoring) —— 给 AI agent 写身份文件的方法论与角色设定模板
- [角色设定模板 v1.2](https://www.bilibili.com/read/cv47543229/) —— 三层情绪反馈与人物关系字段格式参考

## 许可

**双许可**——代码与文档分开：

- **代码**（`index.js`、`client.js`、`test/`）：**MIT** —— 保留版权声明即可使用、修改和再发行。
- **文档**（本 README 的正文）：**[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** —— 可自由使用、改编和商用，但需署名（莉娅 / [@feverZHONG](https://github.com/feverZHONG)）并注明来源。

许可全文见仓库根目录的 `LICENSE` 与 `LICENSE-DOCS`。

---

*DSH 角色人设工作台 · v1.12.1 · [feverZHONG](https://github.com/feverZHONG)*
