<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { getFeedbackMessageList, sendFeedbackMessage } from '@/utils/api'
import { useMainStore } from '@/store/main'
import { safeBackNavigate } from '@/utils/navigation-back'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const mainStore = useMainStore()
const userId = computed(() => {
  const value = route.params.userId
  return Array.isArray(value) ? (value[0] || '') : (value || '')
})

const message = ref('')
const messageTouched = ref(false)
const isSending = ref(false)
// 进入页面时从 feedbackbyname 接口拿到的字段，发送时原样带上
const isReply = ref(false)

// 右上角历史记录（Mailbox）弹框
const isMailboxOpen = ref(false)
const isHistoryLoading = ref(false)
const historyMessages = ref([])

const messageError = computed(() => {
  if (!messageTouched.value) return ''
  if (!message.value.trim()) return t('feedback.messageRequired')
  if (message.value.trim().length < 10) return t('feedback.messageMinLength')
  return ''
})

// 校验口径和 messageError 保持一致：必填且至少 10 个字符
const isMessageValid = computed(() => message.value.trim().length >= 10)

const validateMessage = () => {
  messageTouched.value = true
}

// 当前登录用户 id：store 里的 user_id 优先（/v3/ai/userinfo 返回，游客模式也会有一个游客 id），
// 拿不到时用 localStorage.currentUserId —— 它也是 http.js 组装 x-user-id 的那份数据。
const currentUserId = computed(() => {
  if (typeof window === 'undefined') return ''
  return String(mainStore.user?.user_id || localStorage.getItem('currentUserId') || '')
})

/**
 * URL 上的 userId 是否就是当前登录用户本人。
 *
 * 这个页面是公开路由（/:lang?/feedback/:userId），userId 直接拿来做接口的 name 参数，
 * 所以前端这里挡一层做防御纵深：不是本人的 id 就不发任何请求。
 * 注意真正的鉴权必须在后端 —— 由它校验 x-user-id 与请求里的 name 是否属于同一个人，
 * 前端拦不住伪造的请求。这里只是让正常用户少走一条越权路径。
 *
 * 三态：true 一致；false 明确不一致（要拦）；null 还判不了（两边有一边为空），不拦。
 */
const isOwnFeedback = computed(() => {
  if (!userId.value || !currentUserId.value) return null
  return userId.value === currentUserId.value
})

let notOwnFeedbackWarned = false
// 确认不是本人时拦住请求并提示一次（只提示一次，避免每次交互都弹）
const blockedByNotOwnFeedback = () => {
  if (isOwnFeedback.value !== false) return false
  if (!notOwnFeedbackWarned) {
    notOwnFeedbackWarned = true
    console.warn('[feedback] URL 上的 userId 不是当前登录用户，已拦截请求:', {
      urlUserId: userId.value,
      currentUserId: currentUserId.value
    })
    ElMessage.error(t('feedback.notYours'))
  }
  return true
}

// 用户信息是异步的：进页面时如果还判不出来（store 里没有 user、localStorage 也没有），
// 等它到位后再判一次；确认不是本人时，把可能已经按 URL 上那个 id 拉回来的列表清掉。
watch(isOwnFeedback, (value) => {
  if (value !== false) return
  blockedByNotOwnFeedback()
  historyMessages.value = []
}, { immediate: true })

// 返回体是一条反馈记录，也可能是记录数组，每条记录内部才是消息列表
const pickRecordList = (res) => {
  if (Array.isArray(res)) return res.filter((item) => item && typeof item === 'object')
  if (res && typeof res === 'object') return [res]
  return []
}

const pickIsReply = (res) => {
  const record = pickRecordList(res).find((item) => item.isReply !== undefined)
  return record ? record.isReply : false
}

// ---------- 历史记录（Mailbox） ----------

// 展示格式固定成图中这种 "October 14, 2026 at 09:28 AM"
const historyDateFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
const historyTimeFormatter = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })

// createdAt 是 UTC 的 ISO 串（2026-10-14T01:28:28.672Z），这里按访问者本地时区展示
const formatTimestamp = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return `${historyDateFormatter.format(date)} at ${historyTimeFormatter.format(date)}`
}

// 记录结构：{ isReply, userId, createdAt, message: [{ role, msg, createdAt }] }
const pickMessageList = (res) => pickRecordList(res).flatMap((record) => {
  if (Array.isArray(record.message)) return record.message
  if (typeof record.msg === 'string') return [record]
  return []
})

const buildHistory = (res) => pickMessageList(res)
  .map((item) => ({
    msg: typeof item?.msg === 'string' ? item.msg : '',
    time: formatTimestamp(item?.createdAt)
  }))
  .filter((item) => item.msg || item.time)
// 接口按时间正序返回，弹框里把最新的放在最前面
  .reverse()

// 进页面和打开弹框都走这个：一次请求同时拿到 isReply 和历史上报记录
const fetchFeedbackHistory = async() => {
  if (!userId.value) return
  // URL 上的 id 不是当前登录用户：不请求，避免越权把别人的反馈记录拉回来
  if (blockedByNotOwnFeedback()) return
  isHistoryLoading.value = true
  try {
    const res = await getFeedbackMessageList({ name: userId.value })
    isReply.value = pickIsReply(res)
    historyMessages.value = buildHistory(res)
  } catch (error) {
    console.error('getFeedbackMessageList error:', error)
  } finally {
    isHistoryLoading.value = false
  }
}

const openMailbox = () => {
  // 同上：不是本人的 id 就不打开信箱（里面只会是别人的记录 / 空列表）
  if (blockedByNotOwnFeedback()) return
  isMailboxOpen.value = true
  fetchFeedbackHistory()
}

const closeMailbox = () => {
  isMailboxOpen.value = false
}

// 左上角返回：走项目统一的安全回退。历史里没有站内上一页时回落到首页，
// 直接 router.back() 在带 redirect 的链路上会跳到错的页面（见 utils/navigation-back.js）
const goBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home'
  })
}

const handleSubmit = async() => {
  validateMessage()
  if (!isMessageValid.value || isSending.value) return
  // 兜底：URL 上没拿到 userId 就没有提交对象，避免以空 name 发一条无效数据
  // （正常进不来：路由上 userId 是必填段，空 id 连页面都匹配不上，这里只是防御）
  if (!userId.value) return
  // 兜底：不是本人的 id 时不允许冒名提交（按钮本身也会是禁用态）
  if (blockedByNotOwnFeedback()) return
  isSending.value = true
  try {
    await sendFeedbackMessage({
      name: userId.value,
      message: { role: 'user', msg: message.value.trim() },
      isReply: isReply.value
    })
    ElMessage({ message: t('feedback.sendSuccess'), type: 'success' })
    // 发送成功后清空输入框，并复位校验状态，避免空内容立刻报错
    message.value = ''
    messageTouched.value = false
  } catch (error) {
    console.error('sendFeedbackMessage error:', error)
    ElMessage({ message: t('feedback.sendFailed'), type: 'error' })
  } finally {
    isSending.value = false
  }
}

onMounted(fetchFeedbackHistory)
</script>

<template>
	<main class="feedback-page">
		<button
			type="button"
			class="page-back pointer"
			:aria-label="t('creatorPage.back')"
			:title="t('creatorPage.back')"
			@click="goBack"
		>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path d="M15 4.8 7.8 12 15 19.2"></path>
			</svg>
		</button>

		<h1>{{ t('feedback.title') }}</h1>

		<section class="feedback-card" :aria-label="t('feedback.formTitle')">
			<button class="replies-button" type="button" :aria-label="t('feedback.viewReplies')" @click="openMailbox">
				<svg class="replies-icon" viewBox="0 0 1024 1024" aria-hidden="true">
					<path d="M114.751999 1023.99899a32 32 0 0 1-30.912-40.384l42.88-158.271998H98.047999A98.175999 98.175999 0 0 1 0 727.294993V98.047999C0 44.032 44.032 0 98.047999 0H925.949991c54.015999 0 98.047999 44.032 98.047999 98.047999v236.799998a32 32 0 0 1-63.999999 0v-236.799998A34.048 34.048 0 0 0 925.949991 63.999999H98.047999A34.112 34.112 0 0 0 63.999999 98.047999v629.246994c0 18.816 15.296 34.048 34.048 34.048h70.527999a31.808 31.808 0 0 1 30.848 40.383999l-30.592 112.895999L377.599996 767.229993a31.936 31.936 0 0 1 18.496-5.888h103.486999a32 32 0 0 1 0 63.999999h-93.311999l-273.086997 192.767998a31.36 31.36 0 0 1-18.432 5.888z" fill="#d81e06"></path>
					<path d="M787.198992 839.614992a237.119998 237.119998 0 0 1-236.863997-236.799998A237.119998 237.119998 0 0 1 787.199992 365.951996c130.559999 0 236.799998 106.239999 236.799998 236.862998 0 130.559999-106.239999 236.799998-236.799998 236.799998z m0-409.663996c-95.295999 0-172.863998 77.503999-172.863998 172.863998s77.567999 172.799998 172.863998 172.799998 172.799998-77.503999 172.799999-172.799998-77.503999-172.863998-172.799999-172.863998z" fill="#d81e06"></path>
					<path d="M865.726992 665.662993h-98.239999a32 32 0 0 1-32-31.999999v-92.607999a32 32 0 0 1 63.999999 0v60.607999h66.24a32 32 0 0 1 0 63.999999zM582.334994 312.255997H201.663998a32 32 0 0 1 0-63.999999h380.670996a32 32 0 0 1 0 63.999999zM416.830996 534.526995H201.663998a32 32 0 0 1 0-64H416.829996a32 32 0 0 1 0 64z" fill="#d81e06"></path>
				</svg>
			</button>

			<div class="form-heading">
				<svg class="heading-icon" viewBox="0 0 1024 1024" aria-hidden="true">
					<path d="M160 128h704A96 96 0 0 1 960 224v490.944a96 96 0 0 1-96 96H640.64l-102.528 152.128a32 32 0 0 1-53.312-0.256l-99.84-151.872H160a96 96 0 0 1-96-96V224A96 96 0 0 1 160 128z m480.64 618.944h223.36a32 32 0 0 0 32-32V224a32 32 0 0 0-32-32h-704a32 32 0 0 0-32 32v490.944a32 32 0 0 0 32 32h225.024a64 64 0 0 1 53.44 28.8l73.408 111.744 75.712-112.32a64 64 0 0 1 53.056-28.16z" fill="#1296db"></path>
					<path d="M224 320m32 0l512 0q32 0 32 32l0 0q0 32-32 32l-512 0q-32 0-32-32l0 0q0-32 32-32Z" fill="#1296db"></path>
					<path d="M224 512m32 0l256 0q32 0 32 32l0 0q0 32-32 32l-256 0q-32 0-32-32l0 0q0-32 32-32Z" fill="#1296db"></path>
				</svg>
				<h2>{{ t('feedback.formTitle') }}</h2>
			</div>
			<p class="form-hint" :class="{ 'is-blocked': isOwnFeedback === false }">
				{{ isOwnFeedback === false ? t('feedback.notYours') : t('feedback.hint') }}
			</p>

			<label class="input-field">
				<svg class="field-icon user-icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
					<path d="M513 240.79m-176.93 0a176.93 176.93 0 1 0 353.86 0 176.93 176.93 0 1 0-353.86 0Z" fill="currentColor"></path>
					<path d="M816.26 820.13c41.23 0 71.39-39.12 60.75-78.96-41.25-154.55-188.53-268.9-364.01-268.9s-322.76 114.35-364.01 268.9c-10.63 39.84 19.52 78.96 60.75 78.96h606.52z" fill="currentColor"></path>
				</svg>
				<input type="text" :value="userId" :aria-label="t('feedback.userId')" readonly />
			</label>

			<div class="message-field" :class="{ 'has-error': messageError }">
				<label class="input-field message-box">
					<svg class="field-icon message-icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
						<path d="M853.333333 85.333333H170.666667a85.333333 85.333333 0 0 0-85.333334 85.333334v768l170.666667-170.666667h597.333333a85.333333 85.333333 0 0 0 85.333334-85.333333V170.666667a85.333333 85.333333 0 0 0-85.333334-85.333334z" fill="currentColor"></path>
					</svg>
					<textarea v-model="message" :aria-label="t('feedback.message')" aria-describedby="message-error" :placeholder="t('feedback.message')" @blur="validateMessage"></textarea>
				</label>
				<div id="message-error" class="message-error">{{ messageError }}</div>
			</div>

			<button
				class="submit-button"
				type="button"
				:disabled="!isMessageValid || isSending || isOwnFeedback === false"
				@click="handleSubmit"
			>
				<span class="submit-icon" aria-hidden="true">➤</span>
				<span>{{ t('feedback.submit') }}</span>
			</button>
		</section>

		<transition name="fade">
			<div v-if="isMailboxOpen" class="mailbox-mask" @click.self="closeMailbox">
				<div class="mailbox-panel" role="dialog" aria-modal="true" :aria-label="t('feedback.mailbox')">
					<div class="mailbox-header">
						<h3 class="mailbox-title">{{ t('feedback.mailbox') }}</h3>
						<button class="mailbox-close" type="button" :aria-label="t('common.close')" @click="closeMailbox">
							<svg viewBox="0 0 24 24" aria-hidden="true">
								<path d="M4 4l16 16M20 4L4 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>
							</svg>
						</button>
					</div>

					<div class="mailbox-body">
						<p v-if="isHistoryLoading" class="mailbox-tip">{{ t('common.loading') }}...</p>
						<p v-else-if="!historyMessages.length" class="mailbox-tip">{{ t('feedback.empty') }}</p>
						<div v-else class="mailbox-list">
							<div v-for="(item, index) in historyMessages" :key="index" class="mailbox-item">
								<span class="mailbox-avatar" aria-hidden="true">
									<svg viewBox="0 0 40 40">
										<circle cx="20" cy="12" r="7.5" fill="none" stroke="#34c759" stroke-width="3"></circle>
										<path d="M5.5 36.5a14.5 14.5 0 0 1 29 0" fill="none" stroke="#2196ed" stroke-width="3" stroke-linecap="round"></path>
									</svg>
								</span>
								<div class="mailbox-content">
									<div class="mailbox-time">{{ item.time }}</div>
									<div class="mailbox-bubble">{{ item.msg }}</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</transition>
	</main>
</template>

<style lang="scss" scoped>
.feedback-page {
	position: relative;
	min-height: 100vh;
	box-sizing: border-box;
	padding: 96px 24px 80px;
	overflow: hidden;
	background: linear-gradient(110deg, #627ee6 0%, #7860ba 100%);
	font-family: Arial, Helvetica, sans-serif;
	color: #333;
}

/* 左上角返回：和 creator-info 的头像按钮同一套观感（白色描边箭头 + 悬浮圆底） */
.page-back {
	position: absolute;
	top: 24px;
	left: 24px;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 36px;
	height: 36px;
	padding: 0;
	border: 0;
	border-radius: 50%;
	background: transparent;
	color: #fff;
	cursor: pointer;
	transition: background-color 0.2s ease;

	&:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	svg {
		display: block;
		width: 24px;
		height: 24px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
}

h1 {
	margin: 0 auto 34px;
	color: #fff;
	font-size: 21px;
	font-weight: 600;
	line-height: 1.3;
	text-align: center;
}

.feedback-card {
	position: relative;
	width: min(100%, 556px);
	min-height: 531px;
	box-sizing: border-box;
	margin: 0 auto;
	padding: 82px 23px 38px;
	border-radius: 8px;
	background: #fff;
	box-shadow: 0 3px 12px rgba(0, 0, 0, 0.38);
}

.replies-button {
	position: absolute;
	top: 17px;
	right: 19px;
	width: 22px;
	height: 22px;
	padding: 0;
	border: 0;
	background: transparent;
	color: #ff4141;
	cursor: pointer;
}

.replies-icon,
.heading-icon {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	font-weight: 700;
	line-height: 1;
}

.replies-icon {
	display: block;
	width: 22px;
	height: 22px;
}

.form-heading {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
}

.heading-icon {
	display: block;
	width: 24px;
	height: 24px;
}

h2 {
	margin: 0;
	font-size: 24px;
	font-weight: 400;
	line-height: 1.3;
}

.form-hint {
	margin: 26px 0 40px;
	color: #999;
	font-size: 14px;
	text-align: center;
}

.form-hint.is-blocked {
	color: #ff4b4b;
}

.input-field {
	display: flex;
	align-items: center;
	width: 100%;
	height: 55px;
	box-sizing: border-box;
	margin-bottom: 36px;
	padding: 0 14px;
	border: 1px solid #d0d0d0;
	border-radius: 4px;
	color: #999;
}

.input-field input,
.input-field textarea {
	min-width: 0;
	flex: 1;
	margin-left: 8px;
	border: 0;
	outline: 0;
	background: transparent;
	color: #777;
	font: inherit;
	font-size: 16px;
}

.input-field textarea {
	height: 100%;
	box-sizing: border-box;
	padding: 14px 14px 14px 0;
	resize: vertical;
}

.input-field textarea::placeholder {
	color: #999;
	opacity: 1;
}

.message-field {
	position: relative;
	margin-bottom: 16px;
}

.message-box {
	position: relative;
	display: block;
	height: auto;
	min-height: 125px;
	margin-bottom: 0;
	padding: 0;
	border: 0;
	overflow: visible;
}

.message-field::before {
	position: absolute;
	top: -6px;
	left: 12px;
	z-index: 2;
	padding: 0 6px;
	background: #fff;
	color: #333;
	content: 'Message';
	font-size: 12px;
	line-height: 1;
	opacity: 0;
	pointer-events: none;
}

.message-field:focus-within::before {
	opacity: 1;
}

.message-box textarea {
	display: block;
	width: 100%;
	height: 125px;
	min-height: 125px;
	margin: 0;
	padding: 7px 14px 14px 40px;
	border: 1px solid #d0d0d0;
	border-radius: 4px;
	resize: vertical;
}

.message-box:focus-within textarea {
	border: 1px solid #292929;
	padding: 7px 14px 14px 40px;
	outline: 0;
}

.input-field:focus-within {
	border: 1px solid #292929;
}

.message-box textarea:focus::placeholder {
	color: transparent;
}

.field-icon {
	position: relative;
	display: block;
	flex: 0 0 auto;
	width: 20px;
	height: 20px;
	background: #858585;
}

.user-icon {
	width: 20px;
	height: 20px;
	background: transparent;
	color: #858585;
}

.message-icon {
	position: absolute;
	top: 12px;
	left: 14px;
	z-index: 1;
	width: 20px;
	height: 20px;
	margin: 0;
	background: transparent;
	color: #858585;
	pointer-events: none;
}

.message-field.has-error .message-box,
.message-field.has-error .message-box textarea {
	border-color: #ff5252;
}

.message-field.has-error .message-box textarea:not(:focus)::placeholder {
	color: #ff5252;
}

.message-field.has-error .message-icon,
.message-field.has-error::before {
	color: #ff5252;
}

.message-error {
	display: block;
	height: 20px;
	box-sizing: border-box;
	margin: 8px 0 0 20px;
	color: #ff4b4b;
	font-size: 12px;
}

.submit-button {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
	width: 100%;
	height: 43px;
	border: 0;
	border-radius: 4px;
	background: #2196ed;
	color: #fff;
	font-size: 16px;
	letter-spacing: 1px;
	cursor: pointer;
}

.submit-button:disabled {
	background: #8dc4f2;
	cursor: default;
}

.submit-icon {
	font-size: 21px;
	line-height: 1;
}

/* ---------- 历史记录（Mailbox）弹框 ---------- */

.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}

.mailbox-mask {
	position: fixed;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	z-index: 9999;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	padding: 8px;
	background: rgba(0, 0, 0, 0.45);
}

.mailbox-panel {
	display: flex;
	flex-direction: column;
	width: min(100%, 620px);
	height: min(100%, 660px);
	box-sizing: border-box;
	overflow: hidden;
	border: 1px solid #e6e6e6;
	border-radius: 6px;
	background: #fff;
	box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2);
}

.mailbox-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex: 0 0 auto;
	padding: 26px 20px 18px 16px;
}

.mailbox-title {
	margin: 0;
	color: #1a1a1a;
	font-size: 20px;
	font-weight: 700;
	line-height: 1;
}

.mailbox-close {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 18px;
	height: 18px;
	padding: 0;
	border: 0;
	background: transparent;
	color: #1a1a1a;
	cursor: pointer;

	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
}

.mailbox-body {
	flex: 1;
	min-height: 0;
	padding: 26px 16px 16px;
	overflow-x: hidden;
	overflow-y: auto;
}

.mailbox-tip {
	margin: 20px 0 0;
	color: #9b9b9b;
	font-size: 13px;
	text-align: center;
}

.mailbox-item {
	display: flex;
	align-items: flex-start;
	gap: 13px;
}

.mailbox-item + .mailbox-item {
	margin-top: 20px;
}

.mailbox-avatar {
	display: block;
	flex: 0 0 auto;
	width: 24px;
	height: 24px;
	margin-top: 1px;

	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
}

.mailbox-content {
	min-width: 0;
}

.mailbox-time {
	margin-bottom: 10px;
	color: #9b9b9b;
	font-size: 13px;
	line-height: 1.2;
}

.mailbox-bubble {
	display: inline-block;
	max-width: 100%;
	box-sizing: border-box;
	padding: 13px 17px;
	border-radius: 5px;
	background: #f4f5f7;
	color: #111;
	font-size: 14px;
	line-height: 1.4;
	overflow-wrap: anywhere;
	white-space: pre-wrap;
}

@media (max-width: 600px) {
	.feedback-page {
		padding: 56px 16px 40px;
	}

	.page-back {
		top: 12px;
		left: 12px;
	}

	h1 {
		font-size: 18px;
	}

	.feedback-card {
		min-height: auto;
		padding: 70px 20px 28px;
	}

	.form-hint {
		margin-bottom: 30px;
	}

	.input-field {
		margin-bottom: 24px;
	}

	.message-field,
	.submit-button {
		margin-bottom: 24px;
	}

	.submit-button {
		margin-bottom: 0;
	}
}
</style>
