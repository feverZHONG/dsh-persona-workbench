import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

let loaded
globalThis.window = {
  __ModuleLoader__: {
    load(definition) {
      loaded = definition
    },
  },
}
eval(readFileSync(new URL('../client.js', import.meta.url), 'utf8'))

const hooks = { useEffect() {}, useMemo() {}, useRef() {}, useState() {} }
const module = loaded.factory(() => ({ createElement() {}, ...hooks }))
const { PERSONA_JSON_TEMPLATE, parseProfileJson, parseProfileText, draftFromImportPreview } = module.__test

const template = parseProfileJson(JSON.stringify(PERSONA_JSON_TEMPLATE))
assert.equal(template.draft.name, 'Lia')
assert.equal(template.draft.userAddress, 'you')
assert.equal(template.draft.relationship, 'friend')
assert.equal(template.draft.characterType, 'original')
assert.equal(template.draft.gender, 'undisclosed')
assert.equal(template.draft.tagsText, 'example, friendly')
assert.equal(template.draft.dialogues.length, 1)
assert.ok(template.draft.prompt.length > 0)
assert.ok(template.filledFields.includes('tagsText'))

const selectedPreview = draftFromImportPreview({
  draft: { ...template.draft, relationship: 'other', blockEmoji: true },
  included: {
    name: true,
    tagsText: true,
    relationship: false,
    prompt: false,
    blockEmoji: true,
  },
})
assert.equal(selectedPreview.name, 'Lia')
assert.equal(selectedPreview.tagsText, 'example, friendly')
assert.equal(selectedPreview.relationship, '')
assert.equal(selectedPreview.prompt, '')
assert.equal(selectedPreview.blockEmoji, true)
assert.equal(selectedPreview.gender, 'undisclosed')

const aliases = parseProfileJson(JSON.stringify({
  角色名字: '莉娅',
  称呼: '你',
  角色关系: '恋人',
  角色类型: '历史人物',
  角色声音: 'stella',
  屏蔽emoji: '是',
  屏蔽时间: '开启',
  对话风格: [{ question: '你好', answer: '你好呀。' }],
}))
assert.equal(aliases.draft.name, '莉娅')
assert.equal(aliases.draft.userAddress, '你')
assert.equal(aliases.draft.relationship, 'lover')
assert.equal(aliases.draft.characterType, 'historical')
assert.equal(aliases.draft.voice, 'stella')
assert.equal(aliases.draft.blockEmoji, true)
assert.equal(aliases.draft.blockTime, true)
assert.deepEqual(aliases.draft.dialogues, [{ question: '你好', answer: '你好呀。' }])

const customAttributes = parseProfileJson(JSON.stringify({
  角色名字: '自定义角色',
  称呼: '你',
  性别: '非二元',
  角色关系: '搭档',
  角色类型: '赛博格',
}))
assert.equal(customAttributes.draft.gender, '非二元')
assert.equal(customAttributes.draft.relationship, '搭档')
assert.equal(customAttributes.draft.characterType, '赛博格')

const nuancedAttributes = parseProfileJson(JSON.stringify({
  角色名字: '注释角色',
  称呼: '你',
  性别: '男（自定义）',
  角色关系: '朋友（最好的朋友）',
  角色类型: '原创角色（二创）',
}))
assert.equal(nuancedAttributes.draft.gender, '男（自定义）')
assert.equal(nuancedAttributes.draft.relationship, '朋友（最好的朋友）')
assert.equal(nuancedAttributes.draft.characterType, '原创角色（二创）')

assert.throws(
  () => parseProfileJson(JSON.stringify({ format: 'dsh-persona-workbench', personas: [{}, {}] })),
  error => error.code === 'profile-multiple',
)
assert.throws(
  () => parseProfileJson('{broken'),
  error => error.code === 'profile-invalid-json',
)
assert.throws(
  () => parseProfileText(''),
  error => error.code === 'profile-invalid',
)

const markdown = parseProfileText(`# 莉娅

## 角色头像
![avatar](data:image/png;base64,AAAA)

## 角色简介
来自星海的记录官。

## 角色设定
温柔、认真，喜欢把复杂的事讲清楚。

## 角色关系
- 朋友

## 角色声音
- stella

## 角色类型
- 原创角色

## 屏蔽emoji
- 是

## 屏蔽时间：开启

## 标签
技术，中文、常用

## 对话风格
Q1: 你好
A1: 你好，今天想记录什么？
Q2: 你来自哪里？
A2: 我来自星海。
`)
assert.equal(markdown.draft.name, '莉娅')
assert.equal(markdown.draft.description, '来自星海的记录官。')
assert.equal(markdown.draft.prompt, '温柔、认真，喜欢把复杂的事讲清楚。')
assert.equal(markdown.draft.relationship, 'friend')
assert.equal(markdown.draft.characterType, 'original')
assert.equal(markdown.draft.voice, 'stella')
assert.equal(markdown.draft.blockEmoji, true)
assert.equal(markdown.draft.blockTime, true)
assert.equal(markdown.draft.avatar, 'data:image/png;base64,AAAA')
assert.equal(markdown.draft.tagsText, '技术, 中文, 常用')
assert.equal(markdown.draft.dialogues.length, 2)
assert.equal(markdown.draft.dialogues[0].question, '你好')
assert.equal(markdown.draft.dialogues[1].answer, '我来自星海。')

const plainText = parseProfileText('这是一段没有字段标签的角色介绍。\n第二行。')
assert.equal(plainText.draft.prompt, '这是一段没有字段标签的角色介绍。\n第二行。')
assert.ok(plainText.filledFields.includes('prompt'))

console.log('client tests passed')
