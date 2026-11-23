<template>
  <!-- 我的创作+我的人设+复制自的部分 -->
  <div class="creation" v-loading="loading">
    <!-- my creation -->
    <div class="tit">{{ $t('create.myCreation') }}</div>
    <div
      class="creation-container"
      :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
      v-if="ocList.length"
      ref="userCreationRef"
    >
      <div @click="goChat(item)" class="item pointer" v-for="item in ocList" :key="item.uuid">
        <img class="pic" :src="item.avatar || item.cover" alt="" @error="handleImgError(item)" />
        <div class="mask"></div>
        <div class="item-info">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <div class="used-box">{{ checkStatus(item.review_status) }}</div>
        </div>
        <div class="card-btns">
          <div class="edit-box pointer" @click.stop="clickEdit(item)">
            <el-icon>
              <EditPen />
            </el-icon>
          </div>
          <div class="edit-box pointer" @click.stop="clickDelete(item, false)">
            <el-icon>
              <Delete />
            </el-icon>
          </div>
        </div>
      </div>
      <div class="loading-img" v-if="userLoading">
        <img src="@/assets/pic/loading.svg" alt="" />
      </div>
      <div ref="usertargetRef" class="bottom-loading"></div>
    </div>
    <div class="show_more" v-show="showMoreBtn" @click="expandList">{{ $t('create.showMore') }}</div>
    <div class="show_less" v-show="isExpanded" @click="collapseList">{{ $t('create.showLess') }}</div>
    <div class="creation-default" v-if="!ocList.length">
      <div class="default-img">
        <img src="@/assets/pic/creat-default.png" alt="" />
      </div>
      <div class="default-text">
        {{ $t('create.wantCompanionPrefix') }}
        <span class="pointer" @click="clickCreate">{{ $t('create.create') }}</span>
        {{ $t('create.firstCharacterSuffix') }}
      </div>
    </div>

    <!-- 我的人设 -->
    <div class="persona-head">
      <div class="tit">{{ $t('create.myPersona') }}</div>
    </div>
    <div class="creation-container" :class="[isBelow ? 'minlist' : '']" ref="personaCreationRef">
      <!-- 新增人设卡片（第一个位置） -->
      <div class="item pointer add-persona-card" @click="goCreatePersona">
        <div class="add-persona-inner">
          <span class="add-icon">+</span>
          <span class="add-text">{{ $t('create.add') }}</span>
        </div>
      </div>
      <div @click="clickEdit(item, true)" class="item pointer" v-for="item in sortedPersonaList" :key="item.uuid">
        <img class="pic" :src="item.avatar || item.cover" alt="" @error="handleImgError(item)" />
        <div class="mask"></div>
        <div class="item-info">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <!-- 默认人设标记 / 设为默认人设按钮 -->
          <div
            v-if="item.is_default"
            class="default-badge"
          >
            {{ $t('persona.isDefault') }}
          </div>
          <div
            v-else
            class="set-default-btn pointer"
            @click.stop="setDefaultPersona(item)"
          >
            {{ $t('persona.setDefault') }}
          </div>
        </div>
        <div class="card-btns">
          <div class="edit-box pointer" @click.stop="clickEdit(item, true)">
            <el-icon>
              <EditPen />
            </el-icon>
          </div>
          <div v-if="!item.is_default" class="edit-box pointer" @click.stop="clickDelete(item, true)">
            <el-icon>
              <Delete />
            </el-icon>
          </div>
        </div>
      </div>
    </div>
    <div class="show_more" v-show="personaShowMoreBtn" @click="expandPersonaList">{{ $t('create.showMore') }}</div>
    <div class="show_less" v-show="isPersonaExpanded" @click="collapsePersonaList">{{ $t('create.showLess') }}</div>

    <!-- clone模版 -->
    <div class="tit">{{ $t('create.cloneFrom') }}</div>
    <div
      class="creation-container"
      :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
      v-if="ocArr.length"
    >
      <div @click="clickClone(item)" class="item pointer" v-for="item in ocArr" :key="item.uuid">
        <img class="pic" v-lazyload="item.avatar || item.cover" alt="" />
        <div class="mask"></div>
        <div class="item-info">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <div class="used-box">{{ item.chat_count }} {{ $t('create.used') }}</div>
        </div>
      </div>
      <div class="loading-img" v-if="isLoadingMore">
        <img src="@/assets/pic/loading.svg" alt="" />
      </div>
      <div ref="targetRef" class="bottom-loading"></div>
    </div>
  </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { deleteOcCharacter, getCharacterCollection, queryCharacter, updateOcCharacter, userChat } from '@/utils/api'
import { getCachedCreatedImageTemplates, preloadCreatedImageTemplates } from '@/utils/createTemplateCache'
import { CREATE_CENTER_LIST_STALE_KEY } from '@/config/constant.ts'
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core'
import { EditPen } from '@element-plus/icons-vue'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, defineEmits, inject, onActivated, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { bindDefaultPersonaToConversation, cacheDefaultPersonaId, clearPersonaFromAllConversations, clearPersonaListCache, mergeLocalDefaultIntoPersonaList, readCachedDefaultPersonaId, refreshPersonaListCache, sortCharactersByRecentEdit, sortPersonaList } from '@/utils/chatPersona'
import { useRowExpand } from '@/hook/useRowExpand'
const store = useCharacterInfo()
const { chatArr } = storeToRefs(store)
const mainStore = useMainStore()
const route = useRoute()
const action = inject('actionDialog') // action弹窗
const { user } = storeToRefs(mainStore)
const router = useRouter()
const { t } = useI18n()
const isBelow = useMediaQuery('(max-width: 500px)')
const emit = defineEmits(['clone'])
const ocUserArr = ref([]) // 用户创建的OC数据
const ocArr = ref([]) // OC数据
const personaList = ref([]) // 我的人设（单独从 characterCollection 获取）
// 默认人设排在最前（紧跟「新增」卡片之后），其余按最近修改时间从新到旧。
const sortedPersonaList = computed(() => sortPersonaList(personaList.value))
// 我的创作（仅 OC，过滤掉人设 entity_type === 'profile'）
// 编辑保存过的角色排最前，其余保持接口顺序。
const ocList = computed(() => sortCharactersByRecentEdit(
  ocUserArr.value.filter((item) => item.entity_type !== 'profile')
))
const targetRef = ref(null)
const usertargetRef = ref(null)
const isLoading = ref(false)
const morePage = ref(1)
// 是否还有下一页
// （用户创建的OC数据）
const isUserMore = ref(false)
// （模版OC数据）
const isMore = ref(false)
// 用户加载
const userLoading = ref(false)
// 「我的创作」翻页请求进行中：和 userLoading 分开，避免首屏/后台刷新挡住翻页判断
const userLoadingMore = ref(false)
// 模版加载
const isLoadingMore = ref(false)
const loading = ref(true)
const userMorePage = ref(1)
// 「我的创作」的折叠/展开：超过一行就折叠成一行 + 显示「展开更多」
const {
  containerRef: userCreationRef,
  showMoreBtn,
  isExpanded,
  refresh: checkShowMore,
  expand: expandList,
  collapse: collapseList,
  reset: resetShowMore
} = useRowExpand()
// 「我的人设」同理（原来这一块完全没有折叠）
const {
  containerRef: personaCreationRef,
  showMoreBtn: personaShowMoreBtn,
  isExpanded: isPersonaExpanded,
  refresh: checkPersonaShowMore,
  expand: expandPersonaList,
  collapse: collapsePersonaList,
  reset: resetPersonaShowMore
} = useRowExpand()

watch(ocUserArr, () => {
  resetShowMore()
  checkShowMore()
})
watch(personaList, () => {
  resetPersonaShowMore()
  checkPersonaShowMore()
})
watch(route.fullPath, () => {
  resetShowMore()
  resetPersonaShowMore()
  checkShowMore()
  checkPersonaShowMore()
})

const preloadCreateTags = () => preloadCreatedImageTemplates({
  userId: user.value?.user_id || '',
  page: 1,
  entity_type: 'profile'
}).catch((error) => {
  console.error('预加载创建标签失败:', error)
})

onMounted(async() => {
  await mainStore.$hydrate()
  if (user.value) {
    preloadCreateTags()
    queryOCUser(1)
    queryOC(1)
    fetchPersonaList()
  } else {
    watch(user, async(newValue) => {
      if (newValue) {
        preloadCreateTags()
        queryOCUser(1)
        queryOC(1)
        fetchPersonaList()
      }
    })
  }
  checkShowMore()
  checkPersonaShowMore()

  useIntersectionObserver(
    targetRef,
    ([{ isIntersecting }]) => {
      if (isIntersecting) {
        loadMoreData()
      }
    },
    { threshold: 0.2 }
  )
})

onActivated(() => {
  fetchPersonaList()
  if (route.query.action === 'create') {
    // 只把 OC 插进「我的创作」；人设（entity_type === 'profile'）属于「我的人设」，
    // 由上面的 fetchPersonaList 重新拉取展示。旧版本会把新建人设一并插进这里，
    // 于是刷新后（服务端列表不含人设）卡片又消失。
    let created = null
    try {
      created = JSON.parse(localStorage.getItem('character') || 'null')
    } catch {
      created = null
    }
    localStorage.removeItem('character')
    if (created && created.entity_type !== 'profile') {
      ocUserArr.value.unshift(created)
    }
    router.replace({ path: route.path })
    // queryOCUser(userMorePage.value)
  } else if (route.query.action === 'edit') {
    if (user.value) {
      queryOCUser(1)
    }
    router.replace({ path: route.path })
  } else {
    sessionStorage.removeItem(CREATE_CENTER_LIST_STALE_KEY)
    queryOCUser(1)
  }
  checkShowMore()
  checkPersonaShowMore()
})

// 追加分页数据时按 uuid 去重：服务端分页在并发或数据变动时可能把同一张卡
// 放进相邻页，刷新请求也可能夹在两次翻页之间返回，直接 concat 会出现重复卡片。
const appendUniqueByUuid = (list, additions) => {
  const seen = new Set(list.map((item) => String(item?.uuid || '')).filter(Boolean))
  const next = additions.filter((item) => {
    const uuid = String(item?.uuid || '')
    return !uuid || !seen.has(uuid)
  })
  return list.concat(next)
}

// 获取OC数据
const queryOC = async(page = 1) => {
  try {
    const params = {
      userId: user.value?.user_id,
      page
    }
    const cached = page === 1 ? getCachedCreatedImageTemplates(params) : null
    const res = cached || await preloadCreatedImageTemplates(params)

    const characters = res.role_templates?.characters || []

    if (characters.length > 0) {
      if (page === 1) {
        ocArr.value = characters
      } else {
        ocArr.value = appendUniqueByUuid(ocArr.value, characters)
      }

      isMore.value = res.role_templates.has_more
      // 后端没带 page 时退回本次请求的页码，避免下一次拼出 NaN
      morePage.value = Number(res.role_templates.page) || page
    } else {
      if (page === 1) {
        ocArr.value = []
      }
    }
  } catch (error) {
    console.error(error)
  } finally {
    isLoadingMore.value = false
    loading.value = false
  }
}

// 获取用户创建的OC数据
// 我的创作：和「个人中心 → 角色」用同一个接口（characterCollection type 0），
// 两处看到的角色完全一致（同一个人的同一份数据）。
//
// 注意这个接口返回的是列表用的摘要字段（uuid / name / 封面 / 状态 …），
// 所以：
// - 封面统一映射到 avatar / cover 上，卡片和「刷新图片」逻辑照旧能用；
// - 缺少 review_status 时按「可聊天」处理（和个人中心角色列表一致：点卡片直接进聊天，不卡状态）；
// - 编辑要用的完整资料由 clickEdit 按 uuid 再拉一次。
const queryOCUser = async(page = 1) => {
  try {
    // 底部加载圈只为「还没有内容的首次加载」和「翻页追加」显示。
    // page=1 且列表已有数据时是后台刷新（编辑/创建返回、从探索页切回来都会触发），
    // 卡片已经渲染着，再闪一个圈纯属噪音 —— 这正是那个出现在卡片下方的圆圈。
    userLoading.value = page > 1 || !ocUserArr.value.length
    const res = await getCharacterCollection({
      userId: user.value?.user_id,
      type: 0,
      page
    })
    const rawList = Array.isArray(res?.data)
      ? res.data
      : (Array.isArray(res) ? res : [])
    const characters = rawList.map((item) => ({
      ...item,
      uuid: String(item?.uuid || item?.character_id || ''),
      avatar: item?.avatar || item?.cover || item?.webp_cover || item?.thumbnail_cover || '',
      cover: item?.cover || item?.webp_cover || item?.thumbnail_cover || item?.avatar || '',
      review_status: item?.review_status || 'approved'
    }))

    if (characters.length > 0) {
      if (page === 1) {
        ocUserArr.value = characters
      } else {
        ocUserArr.value = appendUniqueByUuid(ocUserArr.value, characters)
      }

      isUserMore.value = Boolean(res?.has_more ?? res?.hasMore)
      userMorePage.value = Number(res?.page) || page
    } else {
      if (page === 1) {
        ocUserArr.value = []
        isUserMore.value = false
        userMorePage.value = 1
      }
    }
  } catch (error) {
    console.error(error)
  } finally {
    userLoading.value = false
    userLoadingMore.value = false
    loading.value = false
  }
}

// 获取我的人设列表
const fetchPersonaList = async() => {
  if (!user.value?.user_id) return
  try {
    const res = await getCharacterCollection({ userId: user.value.user_id, type: 3, page: 1 })
    personaList.value = mergeLocalDefaultIntoPersonaList(res?.data || [])
  } catch (error) {
    console.error('获取人设列表失败:', error)
  }
}

// 删除OC数据
const deleteOC = async(uuid) => {
  const loading = ElLoading.service({
    lock: true,
    text: 'deleting',
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  // 注意：此处不吞掉异常。后端删除失败时必须让调用方感知到，
  // 否则外层仍会继续清理本地人设数据，造成前后端不一致。
  try {
    const res = await deleteOcCharacter({
      userId: user.value?.user_id,
      characterId: uuid
    })

    // 后端可能返回 HTTP 200 但 success:false（业务删除失败的常见形态），
    // 这种情况不会抛异常。必须显式抛错，否则调用方会照常清理本地数据，
    // 造成「后端没删掉、本地却清理了」的前后端不一致。
    if (!res.success) {
      throw new Error(res?.message || `delete character failed: ${uuid}`)
    }

    ocUserArr.value = ocUserArr.value.filter((item) => item.uuid != uuid)
    // 同步移除聊天页中该角色对应的会话
    const chat = chatArr.value.find((c) => c.info?.uuid === uuid)
    if (chat?.init?.conversation) {
      store.removeChat(chat.init.conversation)
    }

    console.log('get 响应:', res)
  } finally {
    loading.close()
  }
}

// 加载更多数据的函数
// 底部哨兵在滚动、图片懒加载、加载圈插入时都会反复触发回调；
// 必须用「翻页请求进行中」的标记挡住重复请求，否则弱网下上一页还没回来，
// 同一个 page 会被并发请求多次（列表里出现重复卡片）。
const loadMoreData = async() => {
  if (isUserMore.value && !userLoadingMore.value) {
    userLoadingMore.value = true
    userLoading.value = true
    queryOCUser(userMorePage.value + 1)
  }

  if (isMore.value && !isLoadingMore.value) {
    isLoadingMore.value = true
    queryOC(morePage.value + 1)
  }
}

// 点击克隆
const clickClone = (data) => {
  emit('clone', data, ocArr.value)
}

// 点击创建
const clickCreate = () => {
  // returnTo：让创建页的返回按钮回到当前页面，而不是被历史兜底逻辑带到别处
  router.push({ path: '/create-center', query: { returnTo: route.fullPath } })
}

// 去创建人设
const goCreatePersona = () => {
  router.push({ path: '/create-center', query: { action: 'persona', returnTo: route.fullPath } })
}

// 设为默认人设（默认人设全局只有一个，设置后其余人设自动取消默认）
const setDefaultPersona = async(item) => {
  if (!item || item.is_default) return
  const confirmed = await action({
    title: t('persona.setDefault'),
    message: t('persona.setDefaultConfirm', { name: item.name }),
    type: 'warn',
    confirmText: t('common.ok')
  })
  if (!confirmed) return

  try {
    const res = await updateOcCharacter({
      uuid: item.uuid,
      userId: user.value?.user_id,
      entity_type: 'profile',
      set_default: true
    })
    if (!res?.success) {
      ElMessage.error(t('persona.setDefaultFailed'))
      return
    }
    // 本地同步：仅该项为默认
    personaList.value = personaList.value.map((p) => ({
      ...p,
      is_default: p.uuid === item.uuid
    }))
    // 记下新的默认人设：列表接口没回 is_default 时，各页面的排序靠它兜底
    cacheDefaultPersonaId(item.uuid)
    clearPersonaListCache(user.value?.user_id)
    await refreshPersonaListCache(user.value?.user_id)
    ElMessage.success(t('persona.setDefaultSuccess'))
  } catch (error) {
    console.error('设为默认人设失败:', error)
    ElMessage.error(t('persona.setDefaultFailed'))
  }
}

// 清理各会话中记录的人设 id（人设被删除时调用，使其回落到默认人设）
// 清理各会话中记录的人设 id（人设被删除时调用，使其回落到默认人设）
// 具体读写放在 utils/chatPersona.js：会话→人设映射只能有一个出处，
// 否则这里和侧栏各写一份、早晚不同步
const clearPersonaFromConversations = (personaUuid) => {
  clearPersonaFromAllConversations(personaUuid)
}

// 点击删除
// isPersona 用于区分「我的创作」里的角色和「我的人设」里的人设：
// 两者的确认文案不同（角色 / 人设），对应 create.deleteCharacterConfirm 与 persona.deleteConfirm。
const clickDelete = async(data, isPersona = false) => {
  // 默认人设不可删除
  if (data?.is_default) {
    action({
      title: t('common.warning'),
      message: t('persona.cannotDeleteDefault'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  try {
    const result = await action({
      title: t('common.delete'),
      type: 'confuse',
      message: t(isPersona ? 'persona.deleteConfirm' : 'create.deleteCharacterConfirm')
    })
    if (result) {
      await deleteOC(data.uuid)
      if (isPersona) {
        clearPersonaListCache(user.value?.user_id)
        await refreshPersonaListCache(user.value?.user_id)
      }
      // 删除后清理各会话的记录，使这些会话回落到默认人设
      clearPersonaFromConversations(data.uuid)
      personaList.value = personaList.value.filter((item) => item.uuid !== data.uuid)
    } else {
    // ElMessage.error(t('create.deleteCharacterCancel'))
      console.log('delete canceled')
    }
  } catch (error) {
    console.error('delete character failed:', error)
    ElMessage.error(t('create.deleteCharacterFailed') || '删除失败，请重试')
  }
}

// 点击编辑：列表接口（characterCollection）只返回摘要字段，而编辑页要用完整资料
// （简介 / 性格 / 背景 / 对话风格 / 可见性 …），所以先按 uuid 拉一次完整角色再进编辑页；
// 拉取失败时回落到列表项，至少 uuid / 名字还在，不至于点不动。
// 人设列表进来时显式标记 entity_type：详情接口不一定返回这个字段，
// 丢了它编辑页会把「人设」当成普通角色，重新露出开场白等 OC 专属字段。
const clickEdit = async(data, isPersonaEdit = false) => {
  const uuid = String(data?.uuid || data?.character_id || '')
  if (!uuid) return

  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  try {
    const res = await queryCharacter({
      userId: user.value?.user_id,
      characterId: [uuid]
    })
    const info = Array.isArray(res) ? res[0] : null
    store.curClone = {
      ...data,
      ...(info?.uuid ? info : {}),
      uuid,
      ...(isPersonaEdit ? { entity_type: 'profile' } : {})
    }
  } catch (error) {
    console.error('获取角色详情失败:', error)
    store.curClone = { ...data, uuid, ...(isPersonaEdit ? { entity_type: 'profile' } : {}) }
  } finally {
    loading.close()
  }

  router.push({
    path: '/create-center',
    query: {
      action: 'edit',
      returnTo: route.fullPath
    }
  })
}

// 记录已刷新过图片的角色，避免重复请求
const refreshImgIds = new Set()
// 用户创建角色的头像/封面是带签名的临时 URL，过期后 403，重新拉取刷新
// 现在如果图片加载失败，只拉取一次，避免频繁请求
const handleImgError = async(item) => {
  const characterId = item?.uuid
  if (!characterId || !user.value?.user_id || refreshImgIds.has(characterId)) return

  refreshImgIds.add(characterId)

  try {
    const res = await queryCharacter({
      userId: user.value.user_id,
      characterId: [characterId]
    })
    const info = Array.isArray(res) ? res[0] : null
    if (info?.uuid) {
      if (info.cover) item.cover = info.cover
      if (info.avatar) item.avatar = info.avatar
    }
    refreshImgIds.delete(characterId)
  } catch (error) {
    refreshImgIds.delete(characterId)
    ElMessage.error(t('create.refreshCreationImageFailed') || '刷新创作图片失败，请重试')
    console.error('refresh creation image url failed:', error)
  }
}


// 判断审核状态
const checkStatus = (status) => {
  if (status === 'pending') {
    return t('create.pending')
  } else if (status === 'approved') {
    return t('create.goChat')
  } else {
    return t('create.rejected')
  }
}

// 点击聊天
const goChat = (item) => {
  if (item.review_status === 'approved') {
    const loading = ElLoading.service({
      lock: true,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)'
    })
    // 查找聊天记录
    if (chatArr.value.some((chat) => chat.info.uuid === item.uuid)) {
      // 如果存在聊天记录，直接跳转
      const targetChat = chatArr.value.find((chat) => chat.info.uuid === item.uuid)
      const conversationId = targetChat?.init?.conversation
      loading.close()
      store.changeChat(conversationId)
      router.push('/chat')
    } else {
      createNewChatData(item, loading)
    }
  } else if (item.review_status === 'pending') {
    action({
      title: t('create.pending'),
      type: 'warn',
      message: t('create.reviewPendingWait')
    })
  } else {
    action({
      title: t('create.rejected'),
      type: 'fail',
      message: t('create.reviewRejectedCreateNew')
    })
  }
}

// 创建角色聊天
const createNewChatData = async(character, loading) => {
  try {
    const defaultPersonaId = readCachedDefaultPersonaId()
    const autoGen = store.autoGenGlobalEnabled
    const res = await userChat({
      userId: user.value?.user_id,
      character: character.uuid,
      auto_gen: autoGen
    })
    console.log('init chat 响应:', res)
    const obj = {
      info: character,
      init: res,
      messages: [],
      ts: new Date(),
      auto_gen: autoGen
    }
    store.addChat(obj)
    loading.close()
    store.changeChat(obj.init.conversation)
    // 新会话显式绑定「当时的默认人设」：之后改默认人设不会影响这个会话
    bindDefaultPersonaToConversation(obj.init.conversation, defaultPersonaId)
    router.push('/chat')
  } catch (error) {
    loading.close()
    console.error('init chat 请求失败:', error)
  }
}
</script>

<style lang="scss" scoped>
  .creation {
    :deep(.el-loading-mask) {
      background: linear-gradient(rgba(56, 34, 85, 0.55), rgba(56, 34, 85, 0.35));
    }
    padding-bottom: 40px;

    .tit {
      width: 100%;
      line-height: 36px;
      font-weight: 500;
      font-size: 18px;
      color: white;
      margin-top: 10px;
      margin-bottom: 10px;
    }

    .persona-head {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .tit {
        margin: 0;
      }
    }

    .add-persona-card {
      border: 2px dashed rgba(255, 255, 255, 0.35) !important;
      background: rgba(255, 255, 255, 0.04);
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.55) !important;
      }

      .add-persona-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;

        .add-icon {
          font-size: 56px;
          font-weight: 300;
          color: rgba(255, 255, 255, 0.65);
          line-height: 1;
        }

        .add-text {
          font-size: 18px;
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }

    // 默认人设标记 / 设为默认人设按钮（覆盖在卡片信息区）
    .default-badge {
      width: fit-content;
      margin: 12px auto 0;
      padding: 4px 14px;
      border-radius: 100px;
      background: linear-gradient(to right, #9d74fe, #814fff);
      color: #fff;
      font-size: 12px;
      font-weight: 500;
      text-align: center;
    }

    .set-default-btn {
      width: fit-content;
      margin: 12px auto 0;
      padding: 4px 14px;
      border-radius: 100px;
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.35);
      color: #e6e0f5;
      font-size: 12px;
      text-align: center;

      &:hover {
        background: rgba(130, 110, 254, 0.35);
        border-color: #826efe;
        color: #fff;
      }
    }

    .creation-container {
      width: 100%;
      display: grid;
      gap: 15px;
      // minmax 的下限用 min() 夹一层：容器比 13rem 还窄时（大字号 + 窄栏）
      // 直接用 13rem 当列下限会把列撑得比容器宽，于是冒出一条横向滚动条。
      // 夹住之后最窄也就等于容器宽度，永远不溢出。
      grid-template-columns: repeat(auto-fill, minmax(min(13rem, 100%), 1fr));
      // 这里永远不该出现滚动条，两个方向都裁掉：
      // ① 列数是按容器宽度算出来的，横向本就不会溢出（除非字号把 13rem 顶得比容器还宽，
      //    上面 minmax(min()) 已经夹住了）；
      // ② 关键：卡片悬浮是 transform: scale(1.05)，而「变换后的盒子」按规范要算进容器的
      //    可滚动区域 —— 280px 高的卡片放大后上下各多出 3.5px，overflow: auto 就会
      //    因此冒出一条滚动条（鼠标一移上去内容就"滑"一下）。
      // 收起状态本来就靠内联的 overflow: hidden 裁剪、展开状态高度是 auto 无需滚动,
      // 所以这里写 hidden 不会挡住任何正常滚动。
      overflow: hidden;
      align-items: stretch;
      position: relative;
      transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), overflow 0.4s;
      will-change: max-height;
      &::-webkit-scrollbar {
        display: none;
      }

      .item {
        width: 100%;
        // 栅格项默认 min-width: auto，会被卡片内部内容（比如 nowrap 的长名字）
        // 的 min-content 顶开，把 1fr 轨道撑得比容器宽 —— 允许收缩就没这问题
        min-width: 0;
        height: 280px;
        border-radius: 16px;
        border: 1px solid var(--, #3b3148);
        position: relative;
        overflow: hidden;
        transition: transform 0.3s ease;

        .pic {
          width: 100%;
          height: 100%;
          object-fit: cover;
          // 卡片里的角色头像同样贴顶裁切，避免竖版图把头顶裁掉
          object-position: center top;
          transition: transform 0.35s ease;
        }

        // 悬浮：卡片轻微放大，卡片内的图片放大并顺时针旋转 10°
        // （与探索页 scrollCard 保持一致）
        // 排除「新增」虚线卡片：它是占位卡片、没有图片，放大后虚线边框会被容器的
        // overflow 裁掉，只剩一条竖线，看起来像坏掉
        @media (hover: hover) {
          &:not(.add-persona-card):hover {
            transform: scale(1.05);
            z-index: 2;

            .pic {
              transform: scale(1.25) rotate(10deg);
            }
          }
        }

        .mask {
          width: 100%;
          height: 60%;
          border-radius: 16px;
          position: absolute;
          z-index: 9;
          bottom: 0;
          left: 0;
          background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302e3b);
        }

        .item-info {
          width: 100%;
          height: 125px;
          padding: 16px 0;
          position: absolute;
          z-index: 9;
          bottom: 0;
          left: 0;

          .title {
            color: white;
            font-size: 18px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            padding: 0 12px;
            text-align: center;
          }

          .used-box {
            width: fit-content;
            max-width: calc(100% - 24px);
            height: 30px;
            border-radius: 15px;
            padding: 5px 10px;
            background-color: rgba(252, 251, 252, 0.25);
            color: #fff;
            font-size: 14px;
            margin-left: 50%;
            transform: translate(-50%, 0);
            display: flex;
            align-items: center;
            justify-content: center;
            margin-top: 20px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .card-btns {
          position: absolute;
          top: 10px;
          right: 6px;
          z-index: 10;
          display: flex;
          gap: 6px;

          .edit-box {
            border-radius: 50%;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: rgba(0, 0, 0, 1);
            color: #fff;
            transition: background-color 0.2s ease, color 0.2s ease,
              box-shadow 0.2s ease, transform 0.2s ease;

            // 悬浮：底色转紫、图标变高亮黄、圆形光晕 + 放大。
            // 图标是 el-icon 的 SVG（走 currentColor），改 color 就行，不用上遮罩；
            // 按钮本身是正圆，box-shadow 会跟着圆走，不会像矩形盒子那样在圆角外留方框。
            @media (hover: hover) {
              &:hover {
                background-color: #4b3a7a;
                color: #ffef63;
                box-shadow: 0 0 10px rgba(157, 116, 254, 0.75);
                transform: scale(1.12);
              }
            }

            // 按下：缩回去一点，给一点按压反馈
            &:active {
              transform: scale(0.98);
            }
          }
        }
      }

      // 列表底部的加载圈：单独占一整行，落在卡片行下方。
      // 容器是 grid，用 grid-column: 1 / -1 跨满一行即可把它排到所有卡片之后；
      // 不能再用绝对定位 —— 容器高度就等于卡片行的高度（且 overflow: hidden），
      // 钉在 bottom: 0 只会压在最后一行卡片上。
      .loading-img {
        grid-column: 1 / -1;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .bottom-loading {
        position: absolute;
        bottom: 0;
        width: 100%;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    .show_more,
    .show_less {
      z-index: 10;
      width: 100%;
      text-align: center;
      color: #826efe;
      font-size: 16px;
      cursor: pointer;
      position: relative;
      background: rgba(48, 46, 59, 0.95);
      border-radius: 0 0 16px 16px;
      margin-top: -10px;
      padding: 18px 0 12px 0;
      box-shadow: 0 -4px 24px -8px rgba(130, 110, 254, 0.12);

      // 展开箭头
      &::after {
        content: '▼';
        display: inline-block;
        margin-left: 8px;
        font-size: 14px;
        color: #b3a6bf;
        vertical-align: middle;
        transition: transform 0.2s;
      }

      &:hover {
        color: #fff;
        background: linear-gradient(90deg, #826efe 0%, #6a5acd 100%);
        box-shadow: 0 -6px 32px -8px rgba(130, 110, 254, 0.18);

        &::after {
          transform: scale(1.1);
          color: #fff;
        }
      }
    }

    .show_less {
      margin-top: 6px;
      &::after {
        content: '▲';
      }
    }

    .loading-active {
      padding-bottom: 40px;
    }

    .minlist {
      grid-template-columns: 1fr 1fr;
    }

    .creation-default {
      width: 100%;

      .default-img {
        margin-top: 10px;
        margin-bottom: 10px;
        width: 100%;
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          width: 200px;
          height: 100px;
        }
      }

      .default-text {
        text-align: center;
        color: #b3a6bf;
        font-size: 16px;

        span {
          color: #826efe;
        }
      }
    }
  }
</style>
