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
import type { ActivityConfig, ActivityRow } from '~/api/admin'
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

// ===== 新建活动弹窗 =====
const createDialog = reactive({
  visible: false,
  id: '',
  name: '',
  copyFrom: 'default',
  submitting: false,
})

function openCreateDialog() {
  createDialog.id = ''
  createDialog.name = ''
  createDialog.copyFrom = activities.value.find(a => a.id === 'default') ? 'default' : ''
  createDialog.visible = true
}

function closeCreateDialog() {
  if (createDialog.submitting)
    return
  createDialog.visible = false
}

async function confirmCreate() {
  const id = createDialog.id.trim()
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    showToast({ message: '活动 id 仅允许字母数字下划线/短横线，1~64 字符' })
    return
  }
  if (activities.value.some(a => a.id === id)) {
    showToast({ message: '活动 id 已存在' })
    return
  }
  const name = (createDialog.name || id).trim()
  const copyFrom = createDialog.copyFrom.trim()
  createDialog.submitting = true
  try {
    // 始终显式传 copyFrom：空字符串表示明确不复制（后端会区分 undefined 与 空字符串）
    await createActivity({ id, name, copyFrom })
    showToast({ message: '创建成功' })
    createDialog.visible = false
    await loadActivities()
    await enterEdit(id)
  }
  catch (e: any) {
    showToast({ message: e?.message || '创建失败' })
  }
  finally {
    createDialog.submitting = false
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
  // 仅 type=rich 使用：badge（例如“瓜分 200U”）按语言独立存储
  badge?: string
}
// 联系我们单条链接项（前端编辑态）
interface ContactItemEdit {
  type: 'x' | 'telegram' | 'website'
  name: string
  url: string
  logo: string
}

interface ModuleItem {
  id: string
  type: 'rich' | 'ranking' | 'contact'
  // 标题前装饰图标（SVG 代码）
  icon?: string
  links?: Record<string, string>
  // 新结构化链接列表（type=contact）
  items?: ContactItemEdit[]
  // 仅 type=ranking 使用：实时排行接口地址（直接 URL，无需 method/headers）
  api_url?: string
  // 仅 type=ranking 使用：最大显示条数（0 / 未设置 = 不限制）
  max_count?: number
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
  cardBg: '#111111',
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

// 页面 Meta（HTML 片段，会注入到页面 <head>，例如 <meta name="..." content="..." />）
const metaHtml = ref<string>('')

// 动态模块列表
const modules = ref<ModuleItem[]>([])

// 仅保留 Tab 与 loading/saving 状态。模块编辑中英文双列并排，不再需要全局 activeLocale 切换。
const activeTab = ref(0)
const loading = ref(false)
const saving = ref(false)

function makeEmptyI18n(): Record<string, ModuleI18n> {
  const o: Record<string, ModuleI18n> = {}
  for (const l of LOCALES)
    o[l] = { title: '', content_html: '', badge: '' }
  return o
}

function normalizeModule(raw: any): ModuleItem {
  const i18n = makeEmptyI18n()
  if (raw && raw.i18n) {
    for (const l of LOCALES) {
      const cur = raw.i18n[l] || {}
      i18n[l] = {
        title: cur.title || '',
        content_html: cur.content_html || '',
        badge: cur.badge || '',
      }
    }
  }
  // 老数据兼容：顶层 raw.badge 存在，但 i18n 各语言都没填则回填到 zh-cn
  if (raw?.badge) {
    const hasAnyBadge = LOCALES.some(l => i18n[l]?.badge)
    if (!hasAnyBadge)
      i18n['zh-cn'].badge = String(raw.badge)
  }
  // 解析 items（新结构化链接）
  let items: ContactItemEdit[] | undefined
  if (Array.isArray(raw?.items) && raw.items.length > 0) {
    items = raw.items.map((it: any) => ({
      type: it.type || 'x',
      name: it.name || '',
      url: it.url || '',
      logo: it.logo || '',
    }))
  }
  return {
    id: raw?.id || `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type: (raw?.type as ModuleItem['type']) || 'rich',
    icon: raw?.icon || '',
    links: raw?.links || undefined,
    items,
    api_url: raw?.api_url || '',
    max_count: Number.isFinite(Number(raw?.max_count)) && Number(raw?.max_count) > 0
      ? Number(raw.max_count)
      : 0,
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
    const payload = await getAdminConfig(currentActivity.value)
    applyConfig(payload?.config || {})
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

function resetForm() {
  Object.assign(theme, {
    primary: '#F49308',
    bg: '#111111',
    cardBg: '#111111',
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
  metaHtml.value = ''
  modules.value = []
}

function applyConfig(cfg: ActivityConfig) {
  const t = cfg.theme || {}
  if (t.primary)
    theme.primary = t.primary
  if (t.bg)
    theme.bg = t.bg
  // cardBg 未配置时回落到 bg，保证老数据不出空卡片
  theme.cardBg = t.cardBg || t.bg || theme.cardBg
  if (t.thirdColor)
    theme.thirdColor = t.thirdColor
  if (t.borderColor)
    theme.borderColor = t.borderColor
  if (t.mainColor)
    theme.mainColor = t.mainColor

  const titles = cfg.site?.title || {}
  const banners = cfg.banner?.image || {}
  const shares = cfg.share?.text || {}
  for (const l of LOCALES) {
    siteTitle[l] = titles[l] || ''
    banner[l] = banners[l] || ''
    shareText[l] = shares[l] || ''
  }

  Object.assign(cta, { token: '', chain: '', name: '', fallback: '' }, cfg.cta?.join || {})

  metaHtml.value = cfg.meta?.html || ''

  const arr = Array.isArray(cfg.modules?.list) ? cfg.modules!.list! : []
  modules.value = arr.map(normalizeModule)

  // 老数据兼容：若 ranking.source.url 存在但模块未配置 api_url，则回填到第一个 type=ranking 模块
  const legacyUrl = cfg.ranking?.source?.url
  if (legacyUrl) {
    const firstRank = modules.value.find(m => m.type === 'ranking')
    if (firstRank && !firstRank.api_url)
      firstRank.api_url = legacyUrl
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
function insertImageToModule(e: Event, idx: number, lang: Locale) {
  onUploadInline(e, {
    set: (url) => {
      const m = modules.value[idx]
      if (!m)
        return
      const cur = m.i18n[lang]?.content_html || ''
      // 存入的是后端返回的原始 URL（可能为 /uploads/xxx），由前端渲染时 resolveAssetUrl 补全
      m.i18n[lang] = {
        ...(m.i18n[lang] || {}),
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

// ===== 联系我们 items 操作 =====
function addContactItem(m: ModuleItem) {
  if (!m.items)
    m.items = []
  m.items.push({ type: 'x', name: '', url: '', logo: '' })
}

function removeContactItem(m: ModuleItem, idx: number) {
  m.items?.splice(idx, 1)
}

async function onUploadContactLogo(file: File, m: ModuleItem, idx: number) {
  try {
    const r = await uploadImage(file)
    if (m.items && m.items[idx])
      m.items[idx].logo = r.url
    showToast({ message: '上传成功' })
  }
  catch (e: any) {
    showToast({ message: e?.message || '上传失败' })
  }
}

// ===== 保存 =====
function buildConfig(): ActivityConfig {
  const modList: any[] = []
  for (const m of modules.value) {
    const item: any = { id: m.id, type: m.type, i18n: {} }
    if (m.icon)
      item.icon = m.icon
    for (const l of LOCALES) {
      const cur = m.i18n[l] || {}
      const node: any = { title: cur.title || '', content_html: cur.content_html || '' }
      if (m.type === 'rich' && cur.badge)
        node.badge = cur.badge
      item.i18n[l] = node
    }
    if (m.type === 'ranking' && m.api_url)
      item.api_url = String(m.api_url).trim()
    if (m.type === 'ranking') {
      const n = Number(m.max_count)
      if (Number.isFinite(n) && n > 0)
        item.max_count = Math.floor(n)
    }
    if (m.type === 'contact') {
      // 优先使用结构化 items
      if (m.items && m.items.length > 0) {
        item.items = m.items.map(it => ({
          type: it.type,
          name: it.name || '',
          url: it.url || '',
          ...(it.type === 'website' && it.logo ? { logo: it.logo } : {}),
        }))
      }
      else {
        try {
          item.links = JSON.parse(m._linksText || '{}')
        }
        catch (e) {
          throw new Error(`模块[${m.id}] links 不是合法 JSON`)
        }
      }
    }
    modList.push(item)
  }

  return {
    theme: { ...theme },
    site: { title: { ...siteTitle } },
    banner: { image: { ...banner } },
    share: { text: { ...shareText } },
    cta: { join: { ...cta } },
    meta: { html: metaHtml.value || '' },
    modules: { list: modList },
  }
}

async function doSave() {
  saving.value = true
  try {
    const config = buildConfig()
    const r = await saveAdminConfig({ config }, currentActivity.value)
    showToast({ message: `已保存（活动：${r.activity || currentActivity.value}）` })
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
// 预览面板使用的语言，独立于模块编辑语言（点击切换互不干扰）
const previewLocale = ref<Locale>('zh-cn')

// 字段级语言回落：当前语言为空则回落到 zh-cn
function pickI18n(map: Record<string, string> | undefined, l: Locale): string {
  if (!map)
    return ''
  return map[l] || map['zh-cn'] || ''
}

// 主题变量以 inline 形式注入到预览容器，不污染全局
const previewVars = computed<Record<string, string>>(() => ({
  '--p-primary': theme.primary || '#F49308',
  '--p-bg': theme.bg || '#111111',
  '--p-card-bg': theme.cardBg || theme.bg || '#111111',
  '--p-third': theme.thirdColor || '#818e9d',
  '--p-border': theme.borderColor || '#383e46',
  '--p-main': theme.mainColor || '#FFFFFF',
}))

const previewBanner = computed(() => resolveAssetUrl(pickI18n(banner, previewLocale.value)))
const previewTitle = computed(() => pickI18n(siteTitle, previewLocale.value))
const previewShareText = computed(() => {
  const l = previewLocale.value
  const name = cta.name || ''
  const url = `${location.origin}${location.pathname}?lang=${l === 'zh-cn' ? 'cn' : 'en'}`
  return pickI18n(shareText, l)
    .replace(/\{name\}/g, name)
    .replace(/\{url\}/g, url)
})
const previewModules = computed(() => modules.value.map((m) => {
  const l = previewLocale.value
  const cur: ModuleI18n = m.i18n[l] || { title: '', content_html: '', badge: '' }
  const fb: ModuleI18n = m.i18n['zh-cn'] || { title: '', content_html: '', badge: '' }
  let parsedLinks: Record<string, string> | undefined
  if (m.type === 'contact') {
    try {
      parsedLinks = JSON.parse(m._linksText || '{}')
    }
    catch (e) {
      parsedLinks = m.links
    }
  }
  return {
    id: m.id,
    type: m.type,
    icon: m.icon || '',
    badge: cur.badge || fb.badge || '',
    links: parsedLinks,
    items: m.items || [],
    api_url: m.api_url || '',
    max_count: m.max_count || 0,
    title: cur.title || fb.title || '',
    content_html: cur.content_html || fb.content_html || '',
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
      <h2 class="t-title flex items-center gap-8px justify-center">
        <img class="w-30px" src="../assets/images/logo-s.png">
        <span>Ave.ai · 活动配置</span>
      </h2>
      <div class="form">
        <input v-model="loginForm.username" placeholder="账号" class="ipt">
        <input v-model="loginForm.password" type="password" placeholder="密码" class="ipt">
        <button class="btn primary" :disabled="logging" @click="doLogin">
          {{ logging ? '登录中...' : '登录' }}
        </button>
      </div>
      <!-- <p class="hint">默认账号 admin / admin123（请尽快在 server/.env 修改）</p> -->
    </div>

    <!-- 已登录：活动列表 -->
    <div v-else-if="viewMode === 'list'" class="admin-main">
      <header class="topbar">
        <span class="title">AVE活动配置 · 活动列表</span>
        <div class="actions">
          <button class="btn  sm primary" @click="openCreateDialog">+ 新建活动</button>
          <button class="btn sm" @click="loadActivities">刷新</button>
          <button class="btn sm" @click="logout">退出</button>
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
          <button class="btn sm" :disabled="currentActivity === 'default'" title="删除当前活动" @click="onDeleteCurrent">删除活动</button>
          <button class="btn sm" @click="loadAll">刷新</button>
          <button class="btn sm" :disabled="saving" @click="doSave">
            {{ saving ? '保存中...' : '保存全部' }}
          </button>
          <button class="btn sm" @click="logout">退出</button>
        </div>
      </header>

      <nav class="tabs">
        <span :class="{ active: activeTab === 0 }" @click="activeTab = 0">活动信息</span>
        <span :class="{ active: activeTab === 1 }" @click="activeTab = 1">活动内容</span>
        <span class="ml-auto !text-12px" @click="showPreview = !showPreview">
          {{ showPreview ? '隐藏预览 »' : '« 显示预览' }}
        </span>
      </nav>

      <div class="edit-layout" :class="{ 'with-preview': showPreview }">
        <div class="edit-pane">
          <!-- 基础 -->
          <section v-show="activeTab === 0" class="panel">
            <h3>活动标题</h3>
            <div class="i18n-grid">
              <label v-for="lang in LOCALES" :key="`title-${lang}`">
                <span class="lang-tag">{{ lang === 'zh-cn' ? '中文' : '英文' }}</span>
                <input v-model="siteTitle[lang]" class="ipt" placeholder="活动标题">
              </label>
            </div>

            <h3>主题色</h3>
            <div class="grid-2">
              <label class="field-color">
                <span class="field-name">主色</span>
                <div class="color-row">
                  <input v-model="theme.primary" type="color">
                  <input v-model="theme.primary" class="ipt">
                </div>
              </label>
              <label class="field-color">
                <span class="field-name">背景</span>
                <div class="color-row">
                  <input v-model="theme.bg" type="color">
                  <input v-model="theme.bg" class="ipt">
                </div>
              </label>
              <label class="field-color">
                <span class="field-name">卡片背景</span>
                <div class="color-row">
                  <input v-model="theme.cardBg" type="color">
                  <input v-model="theme.cardBg" class="ipt">
                </div>
              </label>
              <label class="field-color">
                <span class="field-name">辅文字</span>
                <div class="color-row">
                  <input v-model="theme.thirdColor" type="color">
                  <input v-model="theme.thirdColor" class="ipt">
                </div>
              </label>
              <label class="field-color">
                <span class="field-name">边框</span>
                <div class="color-row">
                  <input v-model="theme.borderColor" type="color">
                  <input v-model="theme.borderColor" class="ipt">
                </div>
              </label>
              <label class="field-color">
                <span class="field-name">主文字</span>
                <div class="color-row">
                  <input v-model="theme.mainColor" type="color">
                  <input v-model="theme.mainColor" class="ipt">
                </div>
              </label>
            </div>

            <h3>头图</h3>
            <div v-for="lang in LOCALES" :key="lang" class="row">
              <span class="lang-tag">{{ lang === 'zh-cn' ? '中文' : '英文' }}</span>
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

            <h3>分享文案</h3>
            <p class="hint mb-12px text-12px color-[--third-color]">
              点击页面分享按钮时复制到剪贴板的文本；支持占位符：<code>{name}</code> = 项目名（取自 CTA 显示名），<code>{url}</code> = 带语言参数的活动链接
            </p>
            <div class="i18n-grid">
              <label v-for="lang in LOCALES" :key="`share-${lang}`">
                <span class="lang-tag">{{ lang === 'zh-cn' ? '中文' : '英文' }}</span>
                <textarea v-model="shareText[lang]" rows="6" class="ipt" placeholder="分享文案，支持换行与占位符 {name} / {url}"></textarea>
              </label>
            </div>

            <h3>立即报名（CTA）</h3>
            <div class="grid-2">
              <label class="field-text">
                <span class="field-name">token</span>
                <input v-model="cta.token" class="ipt">
              </label>
              <label class="field-text">
                <span class="field-name">chain</span>
                <input v-model="cta.chain" class="ipt">
              </label>
              <label class="field-text">
                <span class="field-name">显示名</span>
                <input v-model="cta.name" class="ipt">
              </label>
              <label class="field-text">
                <span class="field-name">fallback URL</span>
                <input v-model="cta.fallback" class="ipt">
              </label>
            </div>

            <h3>页面 Meta（HTML）</h3>
            <p class="hint mb-12px text-12px color-[--third-color]">
              此处填写的 HTML 片段会注入到页面 <code>&lt;head&gt;</code>，常用于配置 SEO / 分享卡片，例如：
              <code>&lt;meta name="description" content="..." /&gt;</code>、<code>&lt;meta property="og:image" content="..." /&gt;</code>
            </p>
            <textarea
              v-model="metaHtml" rows="6" class="ipt"
              placeholder='<meta name="description" content="活动描述" />&#10;<meta property="og:title" content="活动标题" />'
            />
          </section>

          <!-- 模块 -->
          <section v-show="activeTab === 1" class="panel">
            <div class="flex items-center gap-12px mb-12px flex-wrap">
              <span class="text-12px color-[--third-color]">中英文字段并行展示，可直接对照填写</span>
              <div class="ml-auto flex gap-8px">
                <button class="btn sm" @click="addModule('rich')">+ 富文本模块</button>
                <button class="btn sm" @click="addModule('ranking')">+ 实时排行</button>
                <button class="btn sm" @click="addModule('contact')">+ 联系我们</button>
              </div>
            </div>

            <p v-if="!modules.length" class="hint">暂无模块，点击右上“+”按钮新增</p>

            <div v-for="(m, idx) in modules" :key="m.id" class="module-card">
              <div class="module-head">
                <h3 class="flex-1">
                  <span class="order-badge">#{{ idx + 1 }}</span>
                  {{ m.i18n['zh-cn']?.title || m.i18n.en?.title || '未命名模块' }}
                  <!-- <small>({{ TYPE_LABELS[m.type] }} · id: {{ m.id }})</small> -->
                </h3>
                <div class="flex gap-6px items-center">
                  <select v-model="m.type" class="ipt sm">
                    <option value="rich">富文本</option>
                    <option value="ranking">实时排行</option>
                    <option value="contact">联系我们</option>
                  </select>
                  <button class="btn sm" :disabled="idx === 0" title="上移" @click="moveUp(idx)">↑</button>
                  <button class="btn sm" :disabled="idx === modules.length - 1" title="下移" @click="moveDown(idx)">↓</button>
                  <button class="btn sm ghost danger" title="删除" @click="removeModule(idx)">删除</button>
                </div>
              </div>

              <!-- title 双列 -->
              <div class="i18n-grid">
                <label v-for="lang in LOCALES" :key="`title-${m.id}-${lang}`">
                  <span class="lang-tag">{{ lang === 'zh-cn' ? '中文' : '英文' }} · title</span>
                  <input v-model="m.i18n[lang].title" class="ipt">
                </label>
              </div>

              <label>Iscon（SVG 代码，显示在标题前作为装饰）
                <textarea v-model="m.icon" class="ipt" rows="4" placeholder="粘贴 SVG 代码，如 <svg ...>...</svg>" />
              </label>

              <template v-if="m.type === 'rich'">
                <!-- badge 双列 -->
                <div class="i18n-grid">
                  <label v-for="lang in LOCALES" :key="`badge-${m.id}-${lang}`">
                    <span class="lang-tag">{{ lang === 'zh-cn' ? '中文' : '英文' }} · badge（如:瓜分 200U、share 200u）</span>
                    <input v-model="m.i18n[lang].badge" class="ipt">
                  </label>
                </div>
                <!-- content 双列 -->
                <div class="i18n-grid">
                  <label v-for="lang in LOCALES" :key="`content-${m.id}-${lang}`">
                    <span class="lang-tag">{{ lang === 'zh-cn' ? '中文' : '英文' }} · content (HTML / 富文本)</span>
                    <textarea v-model="m.i18n[lang].content_html" rows="8" class="ipt" />
                    <span class="upload-inline">
                      插入图片：
                      <input type="file" accept="image/*" @change="(e) => insertImageToModule(e, idx, lang)">
                    </span>
                  </label>
                </div>
              </template>

              <template v-if="m.type === 'contact'">
                <div class="contact-items-editor">
                  <div class="flex items-center justify-between mb-8px">
                    <span class="text-12px color-[#818e9d]">联系链接列表（支持 X / Telegram / 官网 三种类型）</span>
                    <button class="btn sm" @click="addContactItem(m)">+ 添加链接</button>
                  </div>
                  <div v-for="(ci, ciIdx) in (m.items || [])" :key="ciIdx" class="contact-item-row">
                    <div class="flex gap-8px items-center flex-wrap">
                      <select v-model="ci.type" class="ipt sm" style="width:100px;">
                        <option value="x">X (Twitter)</option>
                        <option value="telegram">Telegram</option>
                        <option value="website">官网</option>
                      </select>
                      <input v-if="ci.type !== 'website'" v-model="ci.name" class="ipt sm" style="flex:1;min-width:100px;" placeholder="展示名称，如 Ave.ai X">
                      <input v-model="ci.url" class="ipt sm" style="flex:2; min-width:160px;" placeholder="跳转链接 URL">
                      <button class="btn sm" @click="removeContactItem(m, ciIdx)">×</button>
                    </div>
                    <div v-if="ci.type === 'website'" class="flex gap-8px items-center mt-6px">
                      <input v-model="ci.logo" class="ipt sm" style="flex:1;" placeholder="官网 Logo URL">
                      <input
                        type="file" accept="image/*"
                        @change="(e) => {
                          const f = (e.target as HTMLInputElement).files?.[0]
                          if (f) onUploadContactLogo(f, m, ciIdx)
                        }"
                      >
                      <img v-if="ci.logo" :src="resolveAssetUrl(ci.logo)" class="h-24px rounded-4px border-1px border-#2a2f37">
                    </div>
                  </div>
                  <p v-if="!m.items?.length" class="hint text-12px color-[#818e9d]">暂无链接项，点击"+ 添加链接"</p>
                </div>
              </template>

              <template v-if="m.type === 'ranking'">
                <label>接口地址（api_url）
                  <input v-model="m.api_url" class="ipt" placeholder="https://example.com/api/ranking">
                </label>
                <label>最大显示条数（max_count）
                  <input
                    v-model.number="m.max_count"
                    type="number" min="0" step="1"
                    class="ipt" placeholder="0 表示不限制"
                  >
                </label>
                <p class="hint text-12px color-[--third-color]">只显示接口返回的前 N 条数据；填 0 或不填则不限制。</p>
              </template>
            </div>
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
              <!-- 动态模块（不论是否填了内容，类型本身就显示占位） -->
              <template v-for="m in previewModules" :key="m.id">
                <div v-if="m.type === 'rich'" class="pv-card">
                  <div class="pv-card-title">
                    <span class="pv-title-with-icon">
                      <span v-if="m.icon" class="pv-icon" v-html="m.icon"></span>
                      <span>{{ m.title || '未命名模块' }}</span>
                    </span>
                    <span v-if="m.badge" class="pv-badge">{{ m.badge }}</span>
                  </div>
                  <div v-if="m.content_html" class="pv-content" v-html="m.content_html" />
                  <div v-else class="pv-content pv-placeholder">（未填内容）</div>
                </div>

                <div v-else-if="m.type === 'ranking'" class="pv-card">
                  <div class="pv-card-title">
                    <span class="pv-title-with-icon">
                      <span v-if="m.icon" class="pv-icon" v-html="m.icon"></span>
                      <span>{{ m.title || '实时排行' }}</span>
                    </span>
                  </div>
                  <div class="pv-rank-placeholder">
                    [ 排行榜数据运行时加载 ]
                    <template v-if="Number(m.max_count) > 0"> · 取前 {{ Number(m.max_count) }} 条</template>
                  </div>
                </div>

                <div v-else-if="m.type === 'contact'" class="pv-card">
                  <div class="pv-card-title">
                    <span class="pv-title-with-icon">
                      <span v-if="m.icon" class="pv-icon" v-html="m.icon"></span>
                      <span>{{ m.title || '联系我们' }}</span>
                    </span>
                  </div>
                  <!-- 新 items 结构 -->
                  <div v-if="m.items && m.items.length" class="pv-contact-grid">
                    <span
                      v-for="(ci, ciIdx) in m.items"
                      :key="ciIdx"
                      :class="ci.type === 'website' ? 'pv-contact-link-website' : 'pv-contact-link-item'"
                    >
                      <template v-if="ci.type === 'website'">
                        <img v-if="ci.logo" :src="resolveAssetUrl(ci.logo)" class="pv-contact-logo">
                      </template>
                      <template v-else-if="ci.type === 'x'">
                        <span class="pv-contact-icon pv-contact-icon-x">
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                          </svg>
                        </span>
                        <span class="pv-contact-name">{{ ci.name || 'X' }}</span>
                      </template>
                      <template v-else-if="ci.type === 'telegram'">
                        <span class="pv-contact-icon pv-contact-icon-tg">
                          <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">
                            <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
                          </svg>
                        </span>
                        <span class="pv-contact-name">{{ ci.name || 'Telegram' }}</span>
                      </template>
                    </span>
                  </div>
                  <!-- 老 links 兼容 -->
                  <div v-else-if="m.links && Object.keys(m.links).length" class="pv-links">
                    <span v-for="(url, key) in m.links" :key="key" class="pv-link">{{ key }}</span>
                  </div>
                  <div v-else class="pv-content pv-placeholder">（未填 links）</div>
                </div>
              </template>

              <p v-if="!previewModules.length" class="pv-empty">暂无模块，在“模块”Tab中添加</p>

              <!-- 底部 CTA -->
              <div class="pv-footer-pad">
                <div v-if="cta.name || cta.token" class="pv-cta">立即报名</div>
              </div>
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

    <!-- 新建活动弹窗 -->
    <div v-if="createDialog.visible" class="modal-mask" @click.self="closeCreateDialog">
      <div class="modal">
        <div class="modal-head">
          <span>新建活动</span>
          <span class="modal-close" :class="{ disabled: createDialog.submitting }" @click="closeCreateDialog">×</span>
        </div>
        <div class="modal-body">
          <label class="modal-field">
            <span class="field-label">活动 ID <em>*</em></span>
            <input v-model="createDialog.id" class="ipt" placeholder="字母数字下划线/短横线，唯一，1~64 字符" autofocus>
            <span class="field-tip">用于 URL 查询参数 ?activity=xxx，创建后不可修改</span>
          </label>
          <label class="modal-field">
            <span class="field-label">活动名称</span>
            <input v-model="createDialog.name" class="ipt" :placeholder="createDialog.id || '留空则与 id 相同'">
          </label>
          <label class="modal-field">
            <span class="field-label">从已有活动复制配置</span>
            <select v-model="createDialog.copyFrom" class="ipt">
              <option value="">不复制（空白配置）</option>
              <option v-for="a in activities" :key="a.id" :value="a.id">
                {{ a.name || a.id }} ({{ a.id }})
              </option>
            </select>
            <span class="field-tip">将复制所选活动的全部配置（主题、模块、文案等），创建后可继续编辑</span>
          </label>
        </div>
        <div class="modal-foot">
          <button class="btn ghost" :disabled="createDialog.submitting" @click="closeCreateDialog">取消</button>
          <button class="btn primary" :disabled="createDialog.submitting || !createDialog.id" @click="confirmCreate">
            {{ createDialog.submitting ? '创建中...' : '创建' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-page {
  min-height: 100vh;
  color: #e6e6e6;
  background:#000 url('~/assets/images/bg.jpg') left top no-repeat fixed;
  background-size: 100%;
  font-size: 14px;
  width: 100%;
}

.admin-main {
  // max-width: 1080px;
  margin: 0 5%;
  padding: 20px;
  position: relative;
  background: #111;
  backdrop-filter: blur(20px);
  background: linear-gradient(180deg, #111111, #25272a6e);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(260pxpx);
  padding: 24px;
  min-height: 100vh;
  box-sizing: border-box;
}

.login-box {
  background: linear-gradient(180deg, #111111, #25272a6e);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 420px;
  max-width: calc(100vw - 32px);
  padding: 40px;
  border-radius: 12px;
  border: 1px solid #2a2f37;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
  .t-title { font-size: 24px; margin-bottom: 24px; text-align: center; }
  .form { display: flex; flex-direction: column; gap: 20px; }
  .hint { color: #818e9d; font-size: 12px; margin-top: 16px; text-align: center; }
  .ipt,.btn{
    padding: 12px;
  }
}

.ipt {
  background: #0f1115;
  color: #e6e6e6;
  border: 1px solid #2a2f37;
  border-radius: 6px;
  padding: 10px 12px;
  outline: none;
  width: 100%;
  font-size: 14px;
}
textarea.ipt { resize: vertical; font-size:12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.ipt.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

.btn {
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid #2a2f37;
  background: #1a1d23;
  color: #e6e6e6;
  cursor: pointer;
  font-size: 13px;

  &.primary { background: #F49308; border-color: #F49308; color: #000;}
  &.ghost { background: transparent; }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #2a2f37;
  flex-wrap: wrap;
  gap: 12px;

  .title { font-size: 20px; font-weight: 600; }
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

.tabs {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 4px;

  span {
    padding: 6px 12px;
    border-radius: 6px;
    font-size:16px;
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

  h3 { font-size: 16px; margin: 26px 0 10px; color: #fff; }
  h3:first-child { margin-top: 10px; }
}

input[type=file] {
  font-size: 12px;
  color: var(--third-color);
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 16px;

  label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #c2c8d0;
    font-size: 12px;
    min-width: 0;

    .field-name {
      color: #818e9d;
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
    }

    .color-row {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;

      input[type=color] {
        width:18px;
        height: 20px;
        padding: 0;
        border: 1px solid #2a2f37;
        border-radius: 4px;
        background: transparent;
        flex-shrink: 0;
        cursor: pointer;
      }
      .ipt {
        flex: 1 1 0;
        min-width: 0;
      }
    }
  }

  /* 窄屏下变单列，避免输入框过于拥挤 */
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.field-name,.lang-tag,.field-label { font-size: 12px; color: var(--main-color) !important; text-transform: capitalize; }
.module-card label { text-transform: capitalize; }

.row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
  .flex-1 { flex: 1 1 240px; }
  .thumb { height: 40px; border-radius: 4px; border: 1px solid #2a2f37; }
}

.lang-switch {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  background: #2a2f37;
  border-radius: 6px;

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

  h3 { margin: 0; font-size: 14px; color: #fff; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  small { color: #818e9d; font-weight: 400; font-size: 12px; }
}

.contact-item-row {
  padding: 10px 12px;
  margin-bottom: 8px;
  border: 1px solid #2a2f37;
  border-radius: 8px;
  background: #0f1115;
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
  padding: 8px 12px;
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

/* ===== 实时预览面板 ===== */
.preview-toggle {
  cursor: pointer;
  color: #F49308;
  font-size: 13px;
  user-select: none;
  &:hover { text-decoration: underline; }
}

.edit-layout {
  display: block;

  &.with-preview {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 20px;
    align-items: flex-start;
  }
}

.edit-pane { min-width: 0; }

.preview-pane {
  position: sticky;
  top: 12px;
  align-self: flex-start;
  background: #1a1d23;
  border: 1px solid #2a2f37;
  border-radius: 12px;
  padding: 12px;
  max-height: calc(100vh - 24px);
  overflow-y: auto;
}

.preview-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  .preview-title { font-size: 13px; color: #fff; font-weight: 600; }
}

.preview-lang {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  background: #2a2f37;
  border-radius: 6px;

  span {
    padding: 3px 10px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    color: #818e9d;
    &.active { background: #F49308; color: #000; }
  }
}

.phone-frame {
  width: 100%;
  max-width: 360px;
  margin: 0 auto;
  border-radius: 28px;
  border: 8px solid #2a2f37;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
  overflow: hidden;
  background: #000;
}

.phone-body {
  width: 100%;
  height: 560px;
  overflow-y: auto;
  background: var(--p-bg, #111);
  color: var(--p-main, #fff);
  font-size: 12px;
  padding-bottom: 0;
  position: relative;
  display: flex;
  flex-direction: column;

  /* 模块内嵌图片自适应 */
  :deep(img) { max-width: 100%; height: auto; display: block; }
}

.pv-banner img {
  width: 100%;
  display: block;
}

.pv-site-title {
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  padding: 12px 14px 4px;
  color: var(--p-main);
}

.pv-card {
  margin: 12px;
  padding: 12px 14px;
  border: 1px solid var(--p-border, #383e46);
  border-radius: 10px;
  background: var(--p-card-bg, rgba(255, 255, 255, 0.02));
}

.pv-card-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: var(--p-third, #818e9d);
  margin-bottom: 14px;
}

.pv-title-with-icon {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.pv-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px !important;
  height: 16px !important;
  min-width: 16px;
  min-height: 16px;
  max-width: 16px;
  max-height: 16px;
  flex-shrink: 0;
  overflow: hidden;

  :deep(svg) {
    width: 20px !important;
    height: 20px !important;
    display: block;
  }
}

.pv-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  background: transparent;
  color: var(--p-primary);
  border: 1px solid var(--p-primary);
}

.pv-content {
  color: var(--p-main, #fff);
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;

  :deep(a) { color: var(--p-primary); }
  :deep(p) { margin: 0 0 8px; }
  :deep(img) { max-width: 100%; height: auto; display: block; }
}

.pv-rank-placeholder {
  text-align: center;
  padding: 28px 0;
  color: var(--p-third);
  border: 1px dashed var(--p-border);
  border-radius: 8px;
  font-size: 12px;
}

.pv-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pv-link {
  padding: 4px 10px;
  border-radius: 12px;
  background: var(--p-border);
  color: var(--p-main);
  font-size: 11px;
}

/* 联系我们：与实际页面一致 */
.pv-contact-grid {
  display: grid;
  grid-template-columns: auto 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
}

.pv-contact-link-item {
  display: inline-flex;
  align-items: center;
  gap: 3%;
  padding: 0 8px;
  height: 40px;
  min-width: 0;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid var(--p-border, #383e46);
  background: var(--p-border, #111);
  color: var(--p-main, #fff);
  font-size: 14px;
}

.pv-contact-link-website {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 100%;
  background: var(--p-border, #111);
  border: 1px solid var(--p-border, #383e46);
}

.pv-contact-logo {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
}

.pv-contact-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
}

.pv-contact-icon-x {
  background: #000;
  border: 1px solid #333;
}

.pv-contact-icon-tg {
  background: #2AABEE;
}

.pv-contact-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pv-empty {
  text-align: center;
  color: var(--p-third);
  font-size: 12px;
  padding: 40px 12px;
}

.pv-footer-pad {
  margin-top: auto;
  position: sticky;
  bottom: 0;
  padding: 12px;
  background: linear-gradient(to top, var(--p-bg, #111) 70%, rgba(0, 0, 0, 0));
  z-index: 5;
}

.pv-cta {
  height: 40px;
  border-radius: 20px;
  background: var(--p-primary);
  color: #000;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.pv-share {
  margin-top: 12px;
  background: #0f1115;
  border: 1px dashed #2a2f37;
  border-radius: 6px;
  padding: 8px 10px;
  color: #e6e6e6;

  summary { cursor: pointer; color: #F49308; font-size: 12px; }
  pre {
    margin: 8px 0 0;
    white-space: pre-wrap;
    word-break: break-word;
    font-size: 12px;
    color: #c2c8d0;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
}

@media (max-width: 1024px) {
  .edit-layout.with-preview {
    grid-template-columns: minmax(0, 1fr);
  }
  .preview-pane {
    position: relative;
    top: 0;
    max-height: none;
  }
  .phone-body { height: 480px; }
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

/* ===== 新建活动 Modal ===== */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  backdrop-filter: blur(4px);
  animation: fade-in 0.15s ease-out;
}

@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.modal {
  width: 100%;
  max-width: 480px;
  background: #1a1d23;
  border: 1px solid #2a2f37;
  border-radius: 14px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  animation: slide-up 0.2s ease-out;
}

@keyframes slide-up {
  from { transform: translateY(12px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #2a2f37;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
}

.modal-close {
  width: 26px;
  height: 26px;
  line-height: 22px;
  text-align: center;
  border-radius: 50%;
  cursor: pointer;
  color: #818e9d;
  font-size: 20px;
  user-select: none;
  transition: background 0.15s, color 0.15s;

  &:hover { background: #2a2f37; color: #fff; }
  &.disabled { pointer-events: none; opacity: 0.5; }
}

.modal-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 60vh;
  overflow-y: auto;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  .field-label {
    color: #c2c8d0;
    font-size: 13px;
    font-weight: 500;

    em { color: #ff6b6b; font-style: normal; margin-left: 2px; }
  }

  .field-tip {
    color: #6b7785;
    font-size: 11px;
    line-height: 1.5;
  }

  select.ipt { appearance: none; cursor: pointer; }
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 18px 16px;
  border-top: 1px solid #2a2f37;
  background: rgba(0, 0, 0, 0.15);
}

/* ===== 全局样式微调 ===== */
.pv-placeholder {
  text-align: center;
  font-style: italic;
  opacity: 0.6;
  padding: 12px 0;
}

.sm { padding: 8px 12px !important; font-size: 12px !important; }

/* 宽屏下预览面板更宽 */
@media (min-width: 1280px) {
  .edit-layout.with-preview {
    grid-template-columns: minmax(0, 1fr) 360px;
  }
  .phone-frame { max-width: 320px; }
  .phone-body { height: 640px; }
}
.phone-body { height: 640px}

/* 中英文双列并排 */
.i18n-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;

  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;

    .ipt { margin-top: 4px; }
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}
</style>
