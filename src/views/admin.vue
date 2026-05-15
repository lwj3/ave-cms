<script setup lang='ts'>
import { showToast } from 'vant'
import {
  adminLogin,
  createActivity,
  deleteActivity,
  getActivities,
  getAdminConfig,
  saveAdminConfig,
  uploadImage,
} from '~/api/admin'
import type { ActivityRow, ConfigRow } from '~/api/admin'
import { resolveAssetUrl } from '~/utils/asset'

// ===== 登录态 =====
const token = ref(localStorage.getItem('admin_token') || '')
const loginForm = reactive({ username: '', password: '' })
const logging = ref(false)

// 视图状态：列表 / 编辑（提前定义以供上方函数引用）
const viewMode = ref<'list' | 'edit'>('list')

async function doLogin() {
  if (!loginForm.username || !loginForm.password) {
    showToast({ message: '账号密码必填' })
    return
  }
  logging.value = true
  try {
    const res = await adminLogin(loginForm.username, loginForm.password)
    localStorage.setItem('admin_token', res.token)
    token.value = res.token
    showToast({ message: '登录成功' })
    await loadActivities()
    viewMode.value = 'list'
  }
  catch (e: any) {
    showToast({ message: e?.message || '登录失败' })
  }
  finally {
    logging.value = false
  }
}

function logout() {
  localStorage.removeItem('admin_token')
  token.value = ''
}

// ===== 视图状态：列表 / 编辑 =====
// (viewMode 已在顶部声明)

// ===== 活动选择 =====
const activities = ref<ActivityRow[]>([])
const currentActivity = ref<string>('default')

const currentActivityName = computed(() => {
  const a = activities.value.find(x => x.id === currentActivity.value)
  return a?.name || currentActivity.value
})

async function loadActivities() {
  if (!token.value)
    return
  try {
    const list = await getActivities()
    activities.value = list || []
  }
  catch (e: any) {
    showToast({ message: e?.message || '加载活动列表失败' })
  }
}

async function enterEdit(id: string) {
  currentActivity.value = id
  viewMode.value = 'edit'
  await loadAll()
}

function backToList() {
  viewMode.value = 'list'
  // 返回列表时刷新最新活动信息
  loadActivities()
}

async function onCreateActivity() {
  // eslint-disable-next-line no-alert
  const id = (prompt('输入新活动 id（字母数字下划线/短横线，唯一）：') || '').trim()
  if (!id)
    return
  // eslint-disable-next-line no-alert
  const name = (prompt('输入活动名称（可选）：', id) || id).trim()
  // eslint-disable-next-line no-alert
  const copyFrom = (prompt('从哪个已有活动复制配置（默认 default，留空则不复制）？', 'default') ?? 'default').trim()
  try {
    await createActivity({ id, name, copyFrom: copyFrom || undefined })
    showToast({ message: '创建成功' })
    await loadActivities()
    await enterEdit(id)
  }
  catch (e: any) {
    showToast({ message: e?.message || '创建失败' })
  }
}

async function onDeleteActivityById(id: string) {
  if (!id || id === 'default') {
    showToast({ message: '不能删除默认活动' })
    return
  }
  // eslint-disable-next-line no-alert
  if (!confirm(`确定删除活动 ${id} 及其所有配置？`))
    return
  try {
    await deleteActivity(id)
    showToast({ message: '删除成功' })
    await loadActivities()
    if (currentActivity.value === id) {
      currentActivity.value = 'default'
      viewMode.value = 'list'
    }
  }
  catch (e: any) {
    showToast({ message: e?.message || '删除失败' })
  }
}

async function onDeleteCurrent() {
  await onDeleteActivityById(currentActivity.value)
}

function formatTime(s?: string) {
  if (!s)
    return ''
  try {
    const d = new Date(s)
    if (Number.isNaN(d.getTime()))
      return s
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  catch (e) {
    return s
  }
}

// ===== 数据模型 =====
interface ModuleI18n {
  title?: string
  content_html?: string
}
interface ModuleItem {
  id: string
  type: 'rich' | 'ranking' | 'contact'
  badge?: string
  links?: Record<string, string>
  i18n: Record<string, ModuleI18n>
  // 仅前端辅助：将 links/badge JSON 编辑中间态以文本保存
  _linksText?: string
}

const LOCALES = ['zh-cn', 'en'] as const
type Locale = typeof LOCALES[number]

// 主题色
const theme = reactive({
  primary: '#F49308',
  bg: '#111111',
  thirdColor: '#818e9d',
  borderColor: '#383e46',
  mainColor: '#FFFFFF',
})

// 活动标题（按 locale）
const siteTitle = reactive<Record<Locale, string>>({ 'zh-cn': '', 'en': '' })

// 分享文案（按 locale），支持占位符 {name} {url}
const shareText = reactive<Record<Locale, string>>({ 'zh-cn': '', 'en': '' })

// 头图（按 locale）
const banner = reactive<Record<Locale, string>>({ 'zh-cn': '', 'en': '' })

// CTA
const cta = reactive({ token: '', chain: '', name: '', fallback: '' })

// 排行接口
const rankingSourceText = ref('') // JSON 字符串

// 动态模块列表
const modules = ref<ModuleItem[]>([])

// 当前编辑语言（仅影响 title/content_html 输入区）
const activeLocale = ref<Locale>('zh-cn')
const activeTab = ref(0)
const loading = ref(false)
const saving = ref(false)

function makeEmptyI18n(): Record<string, ModuleI18n> {
  const o: Record<string, ModuleI18n> = {}
  for (const l of LOCALES)
    o[l] = { title: '', content_html: '' }
  return o
}

function normalizeModule(raw: any): ModuleItem {
  const i18n = makeEmptyI18n()
  if (raw && raw.i18n) {
    for (const l of LOCALES) {
      const cur = raw.i18n[l] || {}
      i18n[l] = { title: cur.title || '', content_html: cur.content_html || '' }
    }
  }
  return {
    id: raw?.id || `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type: (raw?.type as ModuleItem['type']) || 'rich',
    badge: raw?.badge || '',
    links: raw?.links || undefined,
    i18n,
    _linksText: raw?.links ? JSON.stringify(raw.links, null, 2) : '',
  }
}

// ===== 加载 =====
async function loadAll() {
  if (!token.value)
    return
  loading.value = true
  // 重置表单状态，避免上一个活动的数据残留
  resetForm()
  try {
    const rows = await getAdminConfig(currentActivity.value)
    applyRows(rows)
  }
  catch (e: any) {
    showToast({ message: e?.message || '加载失败' })
    if (/Unauthorized|Token/i.test(e?.message || ''))
      logout()
  }
  finally {
    loading.value = false
  }
}

function tryParse(v: any) {
  if (typeof v !== 'string')
    return v
  try {
    return JSON.parse(v)
  }
  catch (e) {
    return v
  }
}

function resetForm() {
  Object.assign(theme, {
    primary: '#F49308',
    bg: '#111111',
    thirdColor: '#818e9d',
    borderColor: '#383e46',
    mainColor: '#FFFFFF',
  })
  for (const l of LOCALES) {
    siteTitle[l] = ''
    shareText[l] = ''
    banner[l] = ''
  }
  Object.assign(cta, { token: '', chain: '', name: '', fallback: '' })
  rankingSourceText.value = ''
  modules.value = []
}

function applyRows(rows: ConfigRow[]) {
  for (const r of rows) {
    const v = r.value_type === 'json' ? tryParse(r.value) : r.value
    switch (r.cfg_key) {
      case 'theme.primary':
        theme.primary = v
        break
      case 'theme.bg':
        theme.bg = v
        break
      case 'theme.thirdColor':
        theme.thirdColor = v
        break
      case 'theme.borderColor':
        theme.borderColor = v
        break
      case 'theme.mainColor':
        theme.mainColor = v
        break
      case 'site.title':
        if (r.locale === 'zh-cn' || r.locale === 'en')
          siteTitle[r.locale] = v || ''
        break
      case 'share.text':
        if (r.locale === 'zh-cn' || r.locale === 'en')
          shareText[r.locale] = v || ''
        break
      case 'banner.image':
        if (r.locale === 'zh-cn' || r.locale === 'en')
          banner[r.locale] = v
        break
      case 'cta.join':
        Object.assign(cta, v || {})
        break
      case 'ranking.source':
        rankingSourceText.value = JSON.stringify(v || {}, null, 2)
        break
      case 'modules.list': {
        const arr = Array.isArray(v) ? v : []
        modules.value = arr.map(normalizeModule)
        break
      }
    }
  }
}

// ===== 上传 =====
async function onUploadBanner(file: File, lang: Locale) {
  try {
    const r = await uploadImage(file)
    banner[lang] = r.url
    showToast({ message: '上传成功' })
  }
  catch (e: any) {
    showToast({ message: e?.message || '上传失败' })
  }
}

async function onUploadInline(e: Event, target: { set: (url: string) => void }) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file)
    return
  try {
    const r = await uploadImage(file)
    target.set(r.url)
    showToast({ message: '上传成功' })
  }
  catch (err: any) {
    showToast({ message: err?.message || '上传失败' })
  }
  input.value = ''
}

// 向动态模块插入图片
function insertImageToModule(e: Event, idx: number) {
  onUploadInline(e, {
    set: (url) => {
      const m = modules.value[idx]
      if (!m)
        return
      const cur = m.i18n[activeLocale.value]?.content_html || ''
      // 存入的是后端返回的原始 URL（可能为 /uploads/xxx），由前端渲染时 resolveAssetUrl 补全
      m.i18n[activeLocale.value] = {
        ...(m.i18n[activeLocale.value] || {}),
        content_html: `${cur}\n<img src="${url}" />`,
      }
    },
  })
}

// ===== 模块操作 =====
function addModule(type: ModuleItem['type'] = 'rich') {
  modules.value.push(normalizeModule({
    id: `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type,
  }))
}
function removeModule(idx: number) {
  // eslint-disable-next-line no-alert
  if (!confirm('确定删除该模块？'))
    return
  modules.value.splice(idx, 1)
}
function moveUp(idx: number) {
  if (idx <= 0)
    return
  const arr = modules.value
  const tmp = arr[idx - 1]
  arr[idx - 1] = arr[idx]
  arr[idx] = tmp
}
function moveDown(idx: number) {
  const arr = modules.value
  if (idx >= arr.length - 1)
    return
  const tmp = arr[idx + 1]
  arr[idx + 1] = arr[idx]
  arr[idx] = tmp
}

// ===== 保存 =====
function buildPayload(): ConfigRow[] {
  const list: ConfigRow[] = []

  // theme
  list.push({ cfg_key: 'theme.primary', locale: '*', value_type: 'text', value: theme.primary })
  list.push({ cfg_key: 'theme.bg', locale: '*', value_type: 'text', value: theme.bg })
  list.push({ cfg_key: 'theme.thirdColor', locale: '*', value_type: 'text', value: theme.thirdColor })
  list.push({ cfg_key: 'theme.borderColor', locale: '*', value_type: 'text', value: theme.borderColor })
  list.push({ cfg_key: 'theme.mainColor', locale: '*', value_type: 'text', value: theme.mainColor })

  // site title
  for (const lang of LOCALES)
    list.push({ cfg_key: 'site.title', locale: lang, value_type: 'text', value: siteTitle[lang] || '' })

  // share text
  for (const lang of LOCALES)
    list.push({ cfg_key: 'share.text', locale: lang, value_type: 'text', value: shareText[lang] || '' })

  // banner
  for (const lang of LOCALES)
    list.push({ cfg_key: 'banner.image', locale: lang, value_type: 'image', value: banner[lang] || '' })

  // cta
  list.push({ cfg_key: 'cta.join', locale: '*', value_type: 'json', value: { ...cta } })

  // ranking
  let rs: any = {}
  try {
    rs = JSON.parse(rankingSourceText.value || '{}')
  }
  catch (e) {
    throw new Error('排行接口配置不是合法 JSON')
  }
  list.push({ cfg_key: 'ranking.source', locale: '*', value_type: 'json', value: rs })

  // modules.list
  const arr: any[] = []
  for (const m of modules.value) {
    const item: any = {
      id: m.id,
      type: m.type,
      i18n: {},
    }
    for (const l of LOCALES) {
      const cur = m.i18n[l] || {}
      item.i18n[l] = { title: cur.title || '', content_html: cur.content_html || '' }
    }
    if (m.type === 'rich' && m.badge)
      item.badge = m.badge
    if (m.type === 'contact') {
      try {
        item.links = JSON.parse(m._linksText || '{}')
      }
      catch (e) {
        throw new Error(`模块[${m.id}] links 不是合法 JSON`)
      }
    }
    arr.push(item)
  }
  list.push({ cfg_key: 'modules.list', locale: '*', value_type: 'json', value: arr })
  return list
}

async function doSave() {
  saving.value = true
  try {
    const payload = buildPayload()
    const r = await saveAdminConfig(payload, currentActivity.value)
    showToast({ message: `已保存 ${r.updated} 项（活动：${currentActivity.value}）` })
  }
  catch (e: any) {
    showToast({ message: e?.message || '保存失败' })
  }
  finally {
    saving.value = false
  }
}

const TYPE_LABELS: Record<ModuleItem['type'], string> = {
  rich: '富文本',
  ranking: '实时排行',
  contact: '联系我们',
}

// ===== 实时预览（与表单 reactive 双向绑定）=====
const showPreview = ref(true)
// 预览面板使用的语言，默认跟随模块编辑语言 activeLocale
const previewLocale = ref<Locale>('zh-cn')
watch(activeLocale, (l) => {
  previewLocale.value = l
})

// 主题变量以 inline 形式注入到预览容器，不污染全局
const previewVars = computed<Record<string, string>>(() => ({
  '--p-primary': theme.primary || '#F49308',
  '--p-bg': theme.bg || '#111111',
  '--p-third': theme.thirdColor || '#818e9d',
  '--p-border': theme.borderColor || '#383e46',
  '--p-main': theme.mainColor || '#FFFFFF',
}))

const previewBanner = computed(() => resolveAssetUrl(banner[previewLocale.value] || ''))
const previewTitle = computed(() => siteTitle[previewLocale.value] || '')
const previewShareText = computed(() => {
  const name = cta.name || ''
  const url = `${location.origin}${location.pathname}?lang=${previewLocale.value === 'zh-cn' ? 'cn' : 'en'}`
  return (shareText[previewLocale.value] || '')
    .replace(/\{name\}/g, name)
    .replace(/\{url\}/g, url)
})
const previewModules = computed(() => modules.value.map((m) => {
  const cur = m.i18n[previewLocale.value] || m.i18n['zh-cn'] || { title: '', content_html: '' }
  let parsedLinks: Record<string, string> | undefined
  if (m.type === 'contact') {
    try { parsedLinks = JSON.parse(m._linksText || '{}') }
    catch (e) { parsedLinks = m.links }
  }
  return {
    id: m.id,
    type: m.type,
    badge: m.badge || '',
    links: parsedLinks,
    title: cur.title || '',
    content_html: cur.content_html || '',
  }
}))

onMounted(async () => {
  if (token.value) {
    await loadActivities()
    viewMode.value = 'list'
  }
})
</script>

<template>
  <div class="admin-page">
    <!-- 未登录 -->
    <div v-if="!token" class="login-box">
      <h2 class="t-title">配置后台 · 登录</h2>
      <div class="form">
        <input v-model="loginForm.username" placeholder="账号" class="ipt">
        <input v-model="loginForm.password" type="password" placeholder="密码" class="ipt">
        <button class="btn primary" :disabled="logging" @click="doLogin">
          {{ logging ? '登录中...' : '登录' }}
        </button>
      </div>
      <p class="hint">默认账号 admin / admin123（请尽快在 server/.env 修改）</p>
    </div>

    <!-- 已登录：活动列表 -->
    <div v-else-if="viewMode === 'list'" class="admin-main">
      <header class="topbar">
        <span class="title">配置后台 · 活动列表</span>
        <div class="actions">
          <button class="btn" @click="loadActivities">刷新</button>
          <button class="btn primary" @click="onCreateActivity">+ 新建活动</button>
          <button class="btn ghost" @click="logout">退出</button>
        </div>
      </header>

      <p v-if="!activities.length" class="hint pad-16">暂无活动，点击右上“新建活动”。</p>

      <div class="act-grid">
        <div v-for="a in activities" :key="a.id" class="act-card" @click="enterEdit(a.id)">
          <div class="act-name">
            {{ a.name || a.id }}
            <span v-if="a.id === 'default'" class="act-badge">默认</span>
          </div>
          <div class="act-id">id: {{ a.id }}</div>
          <div class="act-time">创建于 {{ formatTime(a.created_at) }}</div>
          <div class="act-ops" @click.stop>
            <button class="btn sm" @click="enterEdit(a.id)">编辑</button>
            <button class="btn sm ghost danger" :disabled="a.id === 'default'" @click="onDeleteActivityById(a.id)">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 已登录：编辑某活动配置 -->
    <div v-else class="admin-main">
      <header class="topbar">
        <div class="flex items-center gap-8px">
          <button class="btn" @click="backToList">← 返回列表</button>
          <span class="title">编辑活动：{{ currentActivityName }} <small class="act-id-inline">({{ currentActivity }})</small></span>
        </div>
        <div class="actions">
          <button class="btn ghost danger" :disabled="currentActivity === 'default'" title="删除当前活动" @click="onDeleteCurrent">删除活动</button>
          <button class="btn" @click="loadAll">刷新</button>
          <button class="btn primary" :disabled="saving" @click="doSave">
            {{ saving ? '保存中...' : '保存全部' }}
          </button>
          <button class="btn ghost" @click="logout">退出</button>
        </div>
      </header>

      <nav class="tabs">
        <span :class="{ active: activeTab === 0 }" @click="activeTab = 0">基础</span>
        <span :class="{ active: activeTab === 1 }" @click="activeTab = 1">模块</span>
        <span :class="{ active: activeTab === 2 }" @click="activeTab = 2">排行接口</span>
        <span class="ml-auto preview-toggle" @click="showPreview = !showPreview">
          {{ showPreview ? '隐藏预览 »' : '« 显示预览' }}
        </span>
      </nav>

      <div class="edit-layout" :class="{ 'with-preview': showPreview }">
        <div class="edit-pane">

      <!-- 基础 -->
      <section v-show="activeTab === 0" class="panel">
        <h3>活动标题（同步 document.title）</h3>
        <div v-for="lang in LOCALES" :key="lang" class="row">
          <span class="lang-tag">{{ lang }}</span>
          <input v-model="siteTitle[lang]" class="ipt flex-1" placeholder="活动标题">
        </div>

        <h3>主题色</h3>
        <div class="grid-2">
          <label>主色 <input v-model="theme.primary" type="color"><input v-model="theme.primary" class="ipt"></label>
          <label>背景 <input v-model="theme.bg" type="color"><input v-model="theme.bg" class="ipt"></label>
          <label>辅文字 <input v-model="theme.thirdColor" type="color"><input v-model="theme.thirdColor" class="ipt"></label>
          <label>边框 <input v-model="theme.borderColor" type="color"><input v-model="theme.borderColor" class="ipt"></label>
          <label>主文字 <input v-model="theme.mainColor" type="color"><input v-model="theme.mainColor" class="ipt"></label>
        </div>

        <h3>头图</h3>
        <div v-for="lang in LOCALES" :key="lang" class="row">
          <span class="lang-tag">{{ lang }}</span>
          <input v-model="banner[lang]" class="ipt flex-1" placeholder="图片 URL">
          <input
            type="file" accept="image/*"
            @change="(e) => {
              const f = (e.target as HTMLInputElement).files?.[0]
              if (f) onUploadBanner(f, lang)
            }"
          >
          <img v-if="banner[lang]" :src="resolveAssetUrl(banner[lang])" class="thumb">
        </div>

        <h3>立即报名（CTA）</h3>
        <div class="grid-2">
          <label>token <input v-model="cta.token" class="ipt"></label>
          <label>chain <input v-model="cta.chain" class="ipt"></label>
          <label>显示名 <input v-model="cta.name" class="ipt"></label>
          <label>fallback URL <input v-model="cta.fallback" class="ipt"></label>
        </div>

        <h3>分享文案</h3>
        <p class="hint">
          点击页面分享按钮时复制到剪贴板的文本；支持占位符：<code>{name}</code> = 项目名（取自 CTA 显示名），<code>{url}</code> = 带语言参数的活动链接
        </p>
        <div v-for="lang in LOCALES" :key="`share-${lang}`" class="row">
          <span class="lang-tag">{{ lang }}</span>
          <textarea v-model="shareText[lang]" rows="6" class="ipt flex-1" placeholder="分享文案，支持换行与占位符 {name} / {url}"></textarea>
        </div>
      </section>

      <!-- 模块 -->
      <section v-show="activeTab === 1" class="panel">
        <div class="flex items-center gap-12px mb-12px flex-wrap">
          <div class="lang-switch">
            <span :class="{ active: activeLocale === 'zh-cn' }" @click="activeLocale = 'zh-cn'">zh-cn</span>
            <span :class="{ active: activeLocale === 'en' }" @click="activeLocale = 'en'">en</span>
          </div>
          <span class="hint">该切换仅影响以下表单中的 title / content；badge / links 不分语言</span>
          <div class="ml-auto flex gap-8px">
            <button class="btn" @click="addModule('rich')">+ 富文本模块</button>
            <button class="btn" @click="addModule('ranking')">+ 实时排行</button>
            <button class="btn" @click="addModule('contact')">+ 联系我们</button>
          </div>
        </div>

        <p v-if="!modules.length" class="hint">暂无模块，点击右上“+”按钮新增</p>

        <div v-for="(m, idx) in modules" :key="m.id" class="module-card">
          <div class="module-head">
            <h3 class="flex-1">
              <span class="order-badge">#{{ idx + 1 }}</span>
              {{ m.i18n[activeLocale]?.title || '未命名模块' }}
              <small>({{ TYPE_LABELS[m.type] }} · id: {{ m.id }})</small>
            </h3>
            <div class="flex gap-6px items-center">
              <select v-model="m.type" class="ipt sm">
                <option value="rich">富文本</option>
                <option value="ranking">实时排行</option>
                <option value="contact">联系我们</option>
              </select>
              <button class="btn" :disabled="idx === 0" title="上移" @click="moveUp(idx)">↑</button>
              <button class="btn" :disabled="idx === modules.length - 1" title="下移" @click="moveDown(idx)">↓</button>
              <button class="btn ghost danger" title="删除" @click="removeModule(idx)">删除</button>
            </div>
          </div>

          <label>id（全局唯一，不可重复）
            <input v-model="m.id" class="ipt">
          </label>

          <label>title（{{ activeLocale }}）
            <input v-model="m.i18n[activeLocale].title" class="ipt">
          </label>

          <template v-if="m.type === 'rich'">
            <label>badge（语言无关，可选）
              <input v-model="m.badge" class="ipt">
            </label>
            <label>content（{{ activeLocale }}，HTML/富文本）
              <textarea v-model="m.i18n[activeLocale].content_html" rows="6" class="ipt"></textarea>
              <span class="upload-inline">
                插入图片：
                <input type="file" accept="image/*" @change="(e) => insertImageToModule(e, idx)">
              </span>
            </label>
            <details v-if="m.i18n[activeLocale].content_html" class="preview">
              <summary>预览</summary>
              <div class="preview-body" v-html="m.i18n[activeLocale].content_html"></div>
            </details>
          </template>

          <template v-if="m.type === 'contact'">
            <label>links（JSON：键为名称，值为 URL）
              <textarea v-model="m._linksText" rows="6" class="ipt mono"></textarea>
            </label>
          </template>

          <template v-if="m.type === 'ranking'">
            <p class="hint">实时排行模块不需额外内容，接口数据来源请在“排行接口”Tab配置。</p>
          </template>
        </div>
      </section>

      <!-- 排行接口 -->
      <section v-show="activeTab === 2" class="panel">
        <h3>排行接口配置</h3>
        <p class="hint">
          字段：<code>url</code>、<code>method</code>、<code>params</code>、<code>headers</code>、<code>picker</code>（按 dot 路径从响应中抽取数据，例如 <code>data</code>）
        </p>
        <textarea v-model="rankingSourceText" rows="14" class="ipt mono"></textarea>
      </section>
        </div>

        <!-- 右侧实时预览面板（与表单 reactive 双向绑定） -->
        <aside v-if="showPreview" class="preview-pane">
          <div class="preview-bar">
            <span class="preview-title">实时预览</span>
            <div class="preview-lang">
              <span :class="{ active: previewLocale === 'zh-cn' }" @click="previewLocale = 'zh-cn'">zh-cn</span>
              <span :class="{ active: previewLocale === 'en' }" @click="previewLocale = 'en'">en</span>
            </div>
          </div>
          <div class="phone-frame">
            <div class="phone-body" :style="previewVars">
              <!-- 顶部 banner -->
              <div v-if="previewBanner" class="pv-banner">
                <img :src="previewBanner" alt="">
              </div>
              <div v-if="previewTitle" class="pv-site-title">{{ previewTitle }}</div>

              <!-- 动态模块 -->
              <template v-for="m in previewModules" :key="m.id">
                <div v-if="m.type === 'rich' && (m.title || m.content_html)" class="pv-card">
                  <div class="pv-card-title">
                    <span>{{ m.title }}</span>
                    <span v-if="m.badge" class="pv-badge">{{ m.badge }}</span>
                  </div>
                  <div v-if="m.content_html" class="pv-content" v-html="m.content_html"></div>
                </div>

                <div v-else-if="m.type === 'ranking'" class="pv-card">
                  <div class="pv-card-title">
                    <span>{{ m.title || '实时排行' }}</span>
                  </div>
                  <div class="pv-rank-placeholder">[ 排行榜数据运行时加载 ]</div>
                </div>

                <div v-else-if="m.type === 'contact' && (m.title || m.links)" class="pv-card">
                  <div v-if="m.title" class="pv-card-title">
                    <span>{{ m.title }}</span>
                  </div>
                  <div v-if="m.links" class="pv-links">
                    <span v-for="(url, key) in m.links" :key="key" class="pv-link">{{ key }}</span>
                  </div>
                </div>
              </template>

              <p v-if="!previewModules.length" class="pv-empty">暂无模块，在“模块”Tab中添加</p>

              <!-- 底部 CTA -->
              <div class="pv-footer-pad"></div>
              <div v-if="cta.name || cta.token" class="pv-cta">立即报名</div>
            </div>
          </div>
          <details class="pv-share">
            <summary>分享文案预览（{{ previewLocale }}）</summary>
            <pre>{{ previewShareText || '(未配置)' }}</pre>
          </details>
        </aside>
      </div>

      <div v-if="loading" class="loading-mask">加载中...</div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-page {
  min-height: 100vh;
  background: #0f1115;
  color: #e6e6e6;
  font-size: 14px;
}

.login-box {
  max-width: 420px;
  margin: 80px auto;
  padding: 32px;
  background: #1a1d23;
  border-radius: 12px;
  border: 1px solid #2a2f37;

  .t-title { font-size: 20px; margin-bottom: 24px; text-align: center; }
  .form { display: flex; flex-direction: column; gap: 12px; }
  .hint { color: #818e9d; font-size: 12px; margin-top: 16px; text-align: center; }
}

.ipt {
  background: #0f1115;
  color: #e6e6e6;
  border: 1px solid #2a2f37;
  border-radius: 6px;
  padding: 8px 10px;
  outline: none;
  width: 100%;
  font-size: 13px;
}
textarea.ipt { resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.ipt.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

.btn {
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid #2a2f37;
  background: #1a1d23;
  color: #e6e6e6;
  cursor: pointer;
  font-size: 13px;

  &.primary { background: #F49308; border-color: #F49308; color: #000; font-weight: 600; }
  &.ghost { background: transparent; }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
}

.admin-main {
  max-width: 1080px;
  margin: 0 auto;
  padding: 16px 20px 80px;
  position: relative;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #2a2f37;
  flex-wrap: wrap;
  gap: 12px;

  .title { font-size: 18px; font-weight: 600; }
  .actions { display: flex; gap: 8px; }
  .activity-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .mr-6px { margin-right: 6px; }
  .act-id-inline { color: #818e9d; font-weight: 400; font-size: 13px; margin-left: 6px; }
}

.pad-16 { padding: 16px; }

.act-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  padding: 20px 0;
}

.act-card {
  background: #1a1d23;
  border: 1px solid #2a2f37;
  border-radius: 12px;
  padding: 16px 18px;
  cursor: pointer;
  transition: border-color 0.15s, transform 0.15s;

  &:hover {
    border-color: #F49308;
    transform: translateY(-2px);
  }

  .act-name {
    font-size: 16px;
    color: #fff;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .act-badge {
    display: inline-block;
    padding: 1px 8px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 500;
    background: #F49308;
    color: #000;
  }

  .act-id {
    color: #818e9d;
    font-size: 12px;
    margin-top: 6px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .act-time {
    color: #818e9d;
    font-size: 12px;
    margin-top: 4px;
  }

  .act-ops {
    margin-top: 14px;
    display: flex;
    gap: 8px;
  }
}

.btn.sm { padding: 4px 10px; font-size: 12px; }

.tabs {
  display: flex;
  gap: 16px;
  padding: 12px 0;

  span {
    padding: 6px 12px;
    border-radius: 6px;
    cursor: pointer;
    color: #818e9d;
    &.active { background: #2a2f37; color: #fff; }
  }
}

.panel {
  background: #1a1d23;
  border: 1px solid #2a2f37;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 16px;

  h3 { font-size: 15px; margin: 16px 0 10px; color: #fff; }
  h3:first-child { margin-top: 0; }
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  label {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #818e9d;
    font-size: 12px;

    input[type=color] { width: 32px; height: 28px; padding: 0; border: 1px solid #2a2f37; border-radius: 4px; background: transparent; }
  }
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;

  .lang-tag { padding: 2px 8px; background: #2a2f37; border-radius: 4px; font-size: 12px; }
  .flex-1 { flex: 1 1 240px; }
  .thumb { height: 40px; border-radius: 4px; border: 1px solid #2a2f37; }
}

.lang-switch {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  background: #2a2f37;
  border-radius: 6px;
  margin-bottom: 16px;

  span {
    padding: 4px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    color: #818e9d;
    &.active { background: #F49308; color: #000; }
  }
}

.module-card {
  border: 1px solid #2a2f37;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;

  label {
    display: block;
    color: #818e9d;
    font-size: 12px;
    margin-bottom: 12px;

    .ipt { margin-top: 4px; }
  }

  .upload-inline {
    display: inline-block;
    margin-top: 6px;
    color: #818e9d;
    font-size: 12px;
  }
}

.module-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;

  h3 { margin: 0; font-size: 15px; color: #fff; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  small { color: #818e9d; font-weight: 400; font-size: 12px; }
}

.order-badge {
  display: inline-block;
  padding: 2px 8px;
  background: #F49308;
  color: #000;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.ipt.sm {
  width: auto;
  padding: 4px 8px;
  font-size: 12px;
}

.btn.danger { color: #ff6b6b; border-color: #4a2a2a; }

.preview {
  background: #0f1115;
  border: 1px dashed #2a2f37;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 12px;
  color: #e6e6e6;

  summary { cursor: pointer; color: #F49308; font-size: 12px; }
  .preview-body { margin-top: 8px; }
}

.loading-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
}
</style>
