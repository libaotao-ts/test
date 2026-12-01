import pinia from '@/store'
import { defineStore } from 'pinia'
// import { unlockAllPhoto } from '@/utils/api'
import type { Chat, MessageType1, MessageType2 } from '@/definition/chat'
import { cloneDeep } from 'lodash-es'

const isValidMemoryLimit = (value: unknown) => {
  const limit = Number(value)
  return Number.isFinite(limit) && limit > 0
}

// 进入剧场聊天模式前正在看的普通会话。
// 剧场会话是临时挂进 chatArr 的，离开聊天页 / 剧场时会整体移除；
// 移除后必须回到用户进入剧场前的那个普通会话，而不是 chatArr 里的第一条，
// 否则用户以为还在原来的聊天里，之后的礼物等消息会写进临时剧场会话，随后丢失。
let lastNormalConversationBeforeStory = ''

const characterInfoHook = defineStore('info', {
  state: () => ({
    chatArr: [], // 所有聊天会话历史数组
    pinnedConversationIds: [] as string[], // 置顶对话ID数组
    curConversationId: '' as string, // 当前正在看那个对话ID
    // 每个会话的未读回复数：只有「不是当前正在看的会话」收到回复时才累加，
    // 切过去看（或点开）就清空。用来替代以前「收到回复就把页面强行切过去」的行为。
    unreadCounts: {} as Record<string, number>,
    // 灵感建议：按会话分开存（key = conversationId）。
    // 原来是一个全局数组，两个角色同时点灵感时，A 的响应会写到 B 的界面上、
    // 先点的那份还会被切会话清掉；改成按会话存之后互不影响。
    inspirationAutoReply: {
      byConversation: {} as Record<string, string[]>
    },
    // 当前账号最近一次模型接口返回的配置，随 info store 一起持久化到 IndexedDB。
    modelCatalog: {
      memory_slider: {},
      current_conversation_tokens: 0,
      current_conversation_model_id: '',
      models: []
    } as any,
    // 非空时表示把模型和记忆上限套用到了所有角色会话。
    allCharactersModelId: null as string | null,
    allCharactersMemoryLimit: null as number | null,
    // 每个会话保存的记忆上限；面板取消时不写入，只有点击储存才更新。
    conversationMemoryLimits: {} as Record<string, number>,
    // 用户真正保存过模型/记忆的会话。系统自动补的默认值不算，
    // 用来判断开启全局时要不要把当前选择同时落到会话。
    explicitConversationModels: {} as Record<string, boolean>,
    // 不在 chatArr 里的会话（例如故事会话）也需要保存自己的基础模型。
    conversationModelSnapshots: {} as Record<string, string>,
    explicitConversationMemoryLimits: {} as Record<string, boolean>,
    // 某个会话是否退出全局模型/记忆套用；不存在或 false = 跟随全局。
    conversationGlobalModelDisabled: {} as Record<string, boolean>,
    // 自动生图全局默认值：一旦开启不会被单个会话关闭操作清除。
    autoGenGlobalEnabled: false,
    // 不在会话列表里的会话（例如只在剧场里的故事会话）自己的自动生图开关。
    // 会话在 chatArr 里时以 item.auto_gen 为准，这里只做兜底。
    conversationAutoGenOverrides: {} as Record<string, boolean>,
    model: '',
    searchHistory: [], // 搜索历史
    cloneData: {}, // 创建oc数据
    curClone: null as any, // create-clone页面当前展示的角色数据
    ocArr: [] as any[], // create-clone页面可克隆的角色列表
    pendingCharacterForRole: null as any // 角色详情页待展示的临时角色信息（已预请求）
  }),

  getters: {
    character: (state: any) => {
      return (
        state.chatArr.find((item) => item.init.conversation === state.curConversationId)?.info ?? {}
      )
    },
    chat: (state: any) => {
      return state.chatArr.find((item) => item.init.conversation === state.curConversationId) ?? {}
    }
  },

  actions: {
    setCurConversation(conversationId: string) {
      const exists = this.chatArr.find((item) => item.init.conversation === conversationId)
      if (!exists) {
        console.warn('conversation not found:', conversationId)
        return
      }
      this.curConversationId = conversationId
      // 切到这个会话就等于看过了，清掉未读角标
      this.markConversationRead(conversationId)
    },
    // 清掉某个会话的未读角标
    markConversationRead(conversationId: string) {
      if (!conversationId || !this.unreadCounts[conversationId]) return
      delete this.unreadCounts[conversationId]
    },
    // 写入某个会话的灵感建议（列表为空时直接删掉这条记录）
    setInspiration(conversationId: string, list: unknown[] = []) {
      const id = String(conversationId || '')
      if (!id) return

      const next = { ...(this.inspirationAutoReply.byConversation || {}) }
      const normalized = (Array.isArray(list) ? list : [])
        .filter((item) => typeof item === 'string' && item.trim())
      if (normalized.length) {
        next[id] = normalized
      } else {
        delete next[id]
      }
      this.inspirationAutoReply = { byConversation: next }
    },
    // 收起某个会话的灵感面板；不传会话 id 时按当前会话处理
    clearInspiration(conversationId = '') {
      const id = String(conversationId || this.curConversationId || '')
      if (!id) return

      const current = this.inspirationAutoReply.byConversation || {}
      if (!current[id]) return
      const next = { ...current }
      delete next[id]
      this.inspirationAutoReply = { byConversation: next }
    },
    // 清空所有会话的灵感建议（切换语言、清空数据时用）
    clearAllInspiration() {
      this.inspirationAutoReply = { byConversation: {} }
    },
    // 非当前会话收到回复：只累加未读，不切页面，由用户自己决定什么时候点进去
    markConversationUnread(conversationId: string) {
      if (!conversationId) return
      this.unreadCounts[conversationId] = Number(this.unreadCounts[conversationId] || 0) + 1
    },
    // 剧场 → 聊天模式：把剧场会话临时挂进会话列表，聊天页就能按普通会话渲染气泡。
    // 最多保留最近 3 个剧场会话，A/B/C 切换时各自的聊天实例可以继续复用。
    // moveToFirst 只在剧场有明确的聊天返回入口时开启；从 Story 流直接进入聊天
    // 没有聊天返回目标，临时会话不应抢到聊天列表顶部。
    activateStoryChat(newChat: Chat, { moveToFirst = true }: { moveToFirst?: boolean } = {}) {
      // 记下进入剧场聊天前正在看的普通会话，退出剧场会话时回到这里。
      const previousConversationId = String(this.curConversationId || '')
      const previousIsNormal = this.chatArr.some(
        (item: any) => !item.isStorySession && item.init?.conversation === previousConversationId
      )
      if (previousIsNormal) lastNormalConversationBeforeStory = previousConversationId
      const storyChats = this.chatArr
        .filter((item: any) => item.isStorySession && item.storySessionId !== newChat.storySessionId)
        .slice(0, 2)
      const normalChats = this.chatArr.filter((item: any) => !item.isStorySession)
      this.chatArr = moveToFirst
        ? [newChat, ...storyChats, ...normalChats]
        : [...normalChats, ...storyChats, newChat]
      this.curConversationId = newChat.init.conversation
      this.markConversationRead(newChat.init.conversation)
    },
    deactivateStoryChat() {
      const hadActive = this.chatArr.some(
        (item: any) => item.isStorySession && item.init?.conversation === this.curConversationId
      )
      const remaining = this.chatArr.filter((item: any) => !item.isStorySession)
      if (remaining.length === this.chatArr.length) return
      this.chatArr = remaining
      if (hadActive) {
        const remembered = remaining.find(
          (item: any) => item.init?.conversation === lastNormalConversationBeforeStory
        )
        this.curConversationId = remembered?.init.conversation
          ?? remaining[0]?.init.conversation
          ?? ''
        this.markConversationRead(this.curConversationId)
      }
      lastNormalConversationBeforeStory = ''
    },
    addChat(newChat: Chat) {
      // 新会话在全局开启时，先把当时的全局值写成本会话原本值。
      // 这样以后退出全局时，仍能恢复到创建会话时继承的模型和记忆上限。
      // 复制顶层对象，避免为了写入本地快照而污染调用方持有的 newChat。
      const chat = { ...newChat } as any
      const conversationId = chat.init?.conversation
      if (conversationId && this.allCharactersModelId && isValidMemoryLimit(this.allCharactersMemoryLimit)) {
        chat.model = this.allCharactersModelId
        this.conversationMemoryLimits[conversationId] = Number(this.allCharactersMemoryLimit)
      }
      if (conversationId && this.autoGenGlobalEnabled && chat.auto_gen === undefined) {
        chat.auto_gen = true
      }
      this.chatArr.unshift(chat)
      this.curConversationId = conversationId
      this.setInspiration(conversationId, chat.init.topic)
      this.markConversationRead(conversationId)
    },
    getConversationModel(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init?.conversation === id) as any
      const localModel = target?.model || this.conversationModelSnapshots[id] || ''
      if (this.conversationGlobalModelDisabled[id]) return localModel
      return this.allCharactersModelId || localModel
    },
    getConversationBaseModel(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init?.conversation === id) as any
      return target?.model || this.conversationModelSnapshots[id] || ''
    },
    setConversationModel(modelId: string, conversationId = '', explicit = true) {
      const id = conversationId || this.curConversationId
      if (!id || !modelId) return
      const target = this.chatArr.find((item) => item.init?.conversation === id) as any
      if (target) target.model = modelId
      this.conversationModelSnapshots[id] = modelId
      this.model = modelId
      if (explicit) this.explicitConversationModels[id] = true
    },
    isConversationModelExplicit(conversationId = '') {
      const id = conversationId || this.curConversationId
      return Boolean(this.explicitConversationModels[id])
    },
    setConversationAutoGen(conversationId = '', enabled = false) {
      const id = conversationId || this.curConversationId
      if (!id) return
      this.conversationAutoGenOverrides[id] = Boolean(enabled)
      const target = this.chatArr.find((item: any) => item.init?.conversation === id) as any
      if (target) {
        target.auto_gen = Boolean(enabled)
        if (enabled) delete target.autoGenDisabled
      }
    },
    enableAutoGenForAll() {
      this.autoGenGlobalEnabled = true
      // 「套用到所有角色」优先于单个会话之前的选择
      this.conversationAutoGenOverrides = {}
      this.chatArr.forEach((item: any) => {
        // 重新选择「Apply to all characters」时要撤销此前的单会话关闭标记；
        // 否则该会话虽然重新确认开启全局，右侧栏再次打开仍会被旧的
        // autoGenDisabled 逻辑读成关闭状态。
        delete item.autoGenDisabled
        item.auto_gen = true
      })
    },
    isConversationAutoGenEnabled(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item: any) => item.init?.conversation === id) as any
      if (target?.auto_gen !== undefined) return Boolean(target.auto_gen)
      // 故事会话不在 chatArr 里，用按会话存的选择兜底。
      // 必须用 `in` / 直接读取，不能 hasOwnProperty：Vue 的 computed 不会通过
      // hasOwnProperty 追踪 key 的新增/删除，故事设置里的自动生图开关会不刷新。
      if (id && id in this.conversationAutoGenOverrides) {
        return Boolean(this.conversationAutoGenOverrides[id])
      }
      return Boolean(this.autoGenGlobalEnabled)
    },
    hasConversationAutoGenState(conversationId = '') {
      const id = conversationId || this.curConversationId
      if (!id) return false
      const target = this.chatArr.find((item: any) => item.init?.conversation === id) as any
      if (target?.auto_gen !== undefined) return true
      return id in this.conversationAutoGenOverrides
    },
    markConversationAutoGenDisabled(conversationId = '') {
      const id = conversationId || this.curConversationId
      if (!id) return
      this.conversationAutoGenOverrides[id] = false
      const target = this.chatArr.find((item: any) => item.init?.conversation === id) as any
      if (target) {
        target.auto_gen = false
        target.autoGenDisabled = true
      }
    },
    setModelCatalog(catalog: any) {
      if (!catalog || !Array.isArray(catalog.models)) return
      this.modelCatalog = {
        ...catalog,
        models: catalog.models.map((item: any) => ({ ...item }))
      }
    },
    applyModelToAll(modelId: string | null, memoryLimit: number | null = null) {
      const normalizedMemoryLimit = Number(memoryLimit)
      this.allCharactersModelId = modelId || null
      this.allCharactersMemoryLimit = modelId && isValidMemoryLimit(normalizedMemoryLimit)
        ? normalizedMemoryLimit
        : null
    },
    clearModelForAll() {
      this.allCharactersModelId = null
      this.allCharactersMemoryLimit = null
    },
    setConversationGlobalModelDisabled(conversationId = '', disabled = true) {
      const id = conversationId || this.curConversationId
      if (!id) return
      if (disabled) this.conversationGlobalModelDisabled[id] = true
      else delete this.conversationGlobalModelDisabled[id]
    },
    isConversationGlobalModelDisabled(conversationId = '') {
      const id = conversationId || this.curConversationId
      return Boolean(this.conversationGlobalModelDisabled[id])
    },
    clearConversationGlobalModelDisabled(conversationId = '') {
      const id = conversationId || this.curConversationId
      if (id) delete this.conversationGlobalModelDisabled[id]
    },
    clearAllConversationGlobalDisabled() {
      this.conversationGlobalModelDisabled = {}
    },
    // 全局配置保存后，已有会话固定使用自己的模型/记忆；之后新建会话不写入该标记，继续跟随全局。
    // 对于尚未在本地建立快照的旧会话，用开启全局前的值补齐，避免冻结后读到空值。
    freezeExistingGlobalConversations(
      excludeConversationId = '',
      fallbackModelId: string | null = null,
      fallbackMemoryLimit: number | null = null,
      conversationIds: string[] | null = null
    ) {
      const excludedId = String(excludeConversationId || '')
      // 只冻结真正参与过服务端恢复的会话；否则恢复列表里被过滤掉的会话
      // 也会被本地打上 disabled 标记，本地和服务端状态就对不上了。
      const allowedIds = Array.isArray(conversationIds) ? new Set(conversationIds) : null
      this.chatArr.forEach((item: any) => {
        const id = item?.init?.conversation
        if (!id || id === excludedId) return
        if (allowedIds && !allowedIds.has(id)) return
        if (!item.model && fallbackModelId) item.model = fallbackModelId
        if (!isValidMemoryLimit(this.conversationMemoryLimits[id]) && isValidMemoryLimit(fallbackMemoryLimit)) {
          this.conversationMemoryLimits[id] = Number(fallbackMemoryLimit)
        }
        this.conversationGlobalModelDisabled[id] = true
      })
      if (excludedId) delete this.conversationGlobalModelDisabled[excludedId]
    },
    getConversationMemoryLimit(conversationId = '') {
      const id = conversationId || this.curConversationId
      if (this.conversationGlobalModelDisabled[id]) return Number(this.conversationMemoryLimits[id] || 0)
      if (this.allCharactersModelId && isValidMemoryLimit(this.allCharactersMemoryLimit)) {
        return Number(this.allCharactersMemoryLimit)
      }
      return Number(this.conversationMemoryLimits[id] || 0)
    },
    getConversationBaseMemoryLimit(conversationId = '') {
      const id = conversationId || this.curConversationId
      return Number(this.conversationMemoryLimits[id] || 0)
    },
    setConversationMemoryLimit(limit: number, conversationId = '', explicit = true) {
      const id = conversationId || this.curConversationId
      if (!id || !isValidMemoryLimit(limit)) return
      this.conversationMemoryLimits[id] = Number(limit)
      if (explicit) this.explicitConversationMemoryLimits[id] = true
    },
    isConversationMemoryExplicit(conversationId = '') {
      const id = conversationId || this.curConversationId
      return Boolean(this.explicitConversationMemoryLimits[id])
    },
    updateChat(newChat: Chat, conversationId: string) {
      const target = this.chatArr.find((item) => item.init.conversation === conversationId)
      if (target) {
        const response = newChat as any
        target.init.messageNew = response.message
          ? { ...response.message }
          : { greeting_blocks: response.greeting_blocks, id: response.id, ts: response.ts }
      }
    },
    // 根据当前会话剩余消息刷新会话列表预览，编辑/撤回消息后使用。
    refreshChatPreview(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (!target) return

      const latest = [...(target.messages || [])].reverse().find((item: any) => {
        if (item?.type) return false
        const message = item?.message || item
        return typeof message?.content === 'string' ||
          Array.isArray(message?.greeting_blocks)
      })
      if (latest) {
        target.init.messageNew = {
          ...(latest.message || latest)
        }
      } else {
        delete target.init.messageNew
      }
    },
    changeChat(conversationId: string, refreshInspirationAutoReply = true) {
      this.setCurConversation(conversationId)
      // 灵感建议改成按会话存之后，切会话显示各自的那份，不再清空
      //（以前这里会清空全局灵感，导致"先点的那个角色的灵感不显示"）。
      // 形参保留是为了兼容既有调用方（传 false 的调用点语义不变）。
      void refreshInspirationAutoReply
    },
    searchChangeChat(conversationId: string) {
      const exists = this.chatArr.find((item) => item.init.conversation === conversationId)
      if (exists) {
        this.changeChat(conversationId)
      }
    },
    /**
     * 把会话挪到列表第一位。
     *
     * 注意这里不再改 curConversationId：上一个版本会顺手切过去，表现为
     * 「和多个角色聊天时，别的角色一回复，页面就被强行跳过去」。
     * 现在按会话分两种情况：
     * - 就是用户正在看的那条：顺带清掉未读（本来就在看着）
     * - 不是：只记一条未读，列表上出现角标，切不切换交给用户点击
     */
    moveConversationToFirst(conversationId: string) {
      const index = this.chatArr.findIndex((item) => item.init.conversation === conversationId)
      if (index === -1) return

      const [item] = this.chatArr.splice(index, 1)
      this.chatArr.unshift(item)

      if (item.init.conversation === this.curConversationId) {
        this.markConversationRead(item.init.conversation)
      } else {
        this.markConversationUnread(item.init.conversation)
      }
    },
    removeChat(conversationId: string) {
      const index = this.chatArr.findIndex((item) => item.init.conversation === conversationId)
      if (index !== -1) {
        this.chatArr.splice(index, 1)
        this.unpinChat(conversationId)
        delete this.conversationMemoryLimits[conversationId]
        delete this.explicitConversationModels[conversationId]
        delete this.explicitConversationMemoryLimits[conversationId]
        delete this.conversationGlobalModelDisabled[conversationId]
        // 会话都删了，别在列表里留一个再也点不掉的未读角标
        this.markConversationRead(conversationId)
        if (conversationId === this.curConversationId) {
          this.curConversationId = this.chatArr[0]?.init.conversation ?? ''
          // 兜底切到的那条会话此刻就展示着，同样算已读
          this.markConversationRead(this.curConversationId)
        }
      }
    },
    // 置顶对话
    pinChat(conversationId: string) {
      if (!conversationId || this.pinnedConversationIds.includes(conversationId)) return
      this.pinnedConversationIds.unshift(conversationId)
    },
    // 取消置顶对话
    unpinChat(conversationId: string) {
      const index = this.pinnedConversationIds.indexOf(conversationId)
      if (index !== -1) {
        this.pinnedConversationIds.splice(index, 1)
      }
    },
    // 切换置顶状态
    togglePinChat(conversationId: string) {
      if (this.pinnedConversationIds.includes(conversationId)) {
        this.unpinChat(conversationId)
      } else {
        this.pinChat(conversationId)
      }
    },
    clearChat() {
      this.chatArr = []
      this.pinnedConversationIds = []
      this.curConversationId = ''
      this.unreadCounts = {}
      this.conversationMemoryLimits = {}
      this.conversationModelSnapshots = {}
      this.explicitConversationModels = {}
      this.explicitConversationMemoryLimits = {}
      this.conversationGlobalModelDisabled = {}
      this.clearAllInspiration()
    },
    addMessage(message: MessageType1 | MessageType2, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages.push(message)
      }
    },
    // 根据索引删除message的某一项
    removeMessageByIndex(index: number, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages.splice(index, 1)
      }
    },
    // 更改最后一条消息的属性
    updateLastMessage(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        const index = target.messages.length - 1
        if (index !== -1) {
          target.messages[index] = {
            ...target.messages[index],
            ...data
          }
        }
      }
    },
    // 根据conversationId修改当前对话某些字段信息
    updateCharacterMessage(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages = data
      }
    },
    removeMessage(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages.pop()
      }
    },
    // 清空对话历史, 重新开始对话 (每个角色仅有一个对话实例)
    restartMessage(conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.messages = []
        target.ts = Date.now()
      }
    },
    unlockOnePhoto(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        const i = target.info.photos.findIndex((item) => item.sku === data.sku)
        if (i !== -1) {
          // 创建新对象确保响应式更新
          target.info.photos[i] = {
            ...target.info.photos[i],
            large: data.large,
            small: data.small
          }
        }
      }
    },
    // 聊天图片解锁
    unlockChatPhoto(data: any) {
      // 从 this.chatArr 中找到 sku 对应的图片，解锁
      const target = this.chatArr.find((item) => item.init.conversation === this.curConversationId)
      if (target) {
        // 聊天里的生成图片不一定带 sku，按 sku 或原图地址两种方式匹配。
        const index = target.messages.findIndex((t: any) => {
          if (data?.sku && t?.sku == data.sku) return true
          const messageImage = t?.image || t?.message?.image || ''
          return Boolean(messageImage) && [
            data?.large,
            data?.small,
            data?.blur
          ].filter(Boolean).includes(messageImage)
        })
        if (index != -1) {
          // 创建新对象确保响应式更新。注意不要动 masked：
          // masked 控制的是同一条消息里「文字内容」的模糊遮罩（跟订阅状态走），
          // 解锁图片不应该顺带把文字也放出来；这里只标记图片已解锁。
          const previous = target.messages[index]
          target.messages[index] = {
            ...previous,
            image: data.large,
            paid: true,
            imageUnlocked: true,
            // 部分消息把图片放在 message.image 上，这里一起替换，
            // 否则渲染时仍会优先取到旧的模糊地址。
            ...(previous?.message && typeof previous.message === 'object'
              ? { message: { ...previous.message, image: data.large } }
              : {})
          }
        }
      }
    },
    unlockAllPhoto(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.info.photos = data
      }
    },
    // 从角色相簿删除一张照片（按 sku 匹配，用户生成照片无 sku 时按 large 匹配）
    removePhoto(photo: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target && Array.isArray(target.info?.photos)) {
        target.info.photos = target.info.photos.filter((p: any) => {
          if (photo?.sku !== null && photo?.sku !== undefined) {
            return p.sku !== photo.sku
          }
          return p.large !== photo.large
        })
      }
    },
    updateCharacterInfo(data: any, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) => item.init.conversation === id)
      if (target) {
        target.info.user_role.name = data.name
        target.info.user_role.gender = data.gender
        target.info.user_role.persona = data.persona
      }
    },
    // 用最新的 characterGroups user_info 更新本地会话角色快照。
    // 只合并 user_info，不覆盖聊天中的其它角色字段或 user_role。
    updateCharacterUserInfo(info: any, characterUuid = '') {
      if (!characterUuid || !info || typeof info.user_info !== 'object' || !info.user_info) return
      this.chatArr.forEach((target: any) => {
        if (target.info?.uuid !== characterUuid) return
        target.info = {
          ...target.info,
          user_info: { ...info.user_info }
        }
      })
    },
    // 更新角色头像/封面等图片 URL（用于 URL 过期后刷新）
    // conversationId 可以是 conversation ID 或 character UUID，两者都会匹配
    updateCharacterImages(data: { avatar?: string; cover?: string; photos?: any[] }, conversationId = '') {
      const id = conversationId || this.curConversationId
      const target = this.chatArr.find((item) =>
        item.init.conversation === id || item.info?.uuid === id
      )
      if (target) {
        if (data.avatar) target.info.avatar = data.avatar
        if (data.cover) target.info.cover = data.cover
        if (data.photos) target.info.photos = data.photos
      }
    },
    // 用最新的角色数据覆盖本地会话里的角色信息（编辑角色后同步聊天页展示）
    // characterUuid 为该角色的 uuid
    updateChatCharacterInfo(info: any, characterUuid = '') {
      if (!characterUuid || !info) return
      const target = this.chatArr.find((item) => item.info?.uuid === characterUuid)
      if (target) {
        // 用新对象合并，避免外部仍持有旧的引用导致不更新
        target.info = { ...target.info, ...info }
      }
    },
    // 新增搜索历史
    addSearchHistory(data: any) {
      const index = this.searchHistory.findIndex((item) => item === data)
      if (index === -1) {
        this.searchHistory.unshift(data)
      } else {
        this.searchHistory.splice(index, 1)
        this.searchHistory.unshift(data)
      }
    },
    // 删除搜索历史
    removeSearchHistory(data: any) {
      const index = this.searchHistory.findIndex((item) => item === data)
      if (index !== -1) {
        this.searchHistory.splice(index, 1)
      }
    },
    // 清除搜索历史
    clearSearchHistory() {
      this.searchHistory = []
    },
    // 创建oc数据缓存
    setCloneData(data: any) {
      const copied = cloneDeep(data)
      this.cloneData = copied
    },
    //清除数据
    async clearData() {
      try {
        this.chatArr = []
        this.pinnedConversationIds = []
        this.curConversationId = ''
        this.unreadCounts = {}
        this.inspirationAutoReply = { byConversation: {} }
        this.model = ''
        this.modelCatalog = {
          memory_slider: {},
          current_conversation_tokens: 0,
          current_conversation_model_id: '',
          models: []
        }
        this.allCharactersModelId = null
        this.allCharactersMemoryLimit = null
        this.conversationMemoryLimits = {}
        this.explicitConversationModels = {}
        this.explicitConversationMemoryLimits = {}
        this.conversationModelSnapshots = {}
        this.conversationGlobalModelDisabled = {}
        this.autoGenGlobalEnabled = false
        this.conversationAutoGenOverrides = {}
        // 清理旧版本曾使用的全局自动生图 localStorage 状态；全局状态现在只由本 store 持久化。
        try {
          localStorage.removeItem('chat-auto-gem-all-characters')
        } catch {
          // 隐私模式等场景无法访问 localStorage 时忽略
        }
        this.searchHistory = []
        this.cloneData = {}
      } catch (err) {
        console.log('clearData error', err)
      }
    }
  }
  // persist: true
})

// 导出 store 类型
export type CharacterInfoStore = ReturnType<typeof characterInfoHook>

export function useCharacterInfo(): CharacterInfoStore {
  return characterInfoHook(pinia)
}
