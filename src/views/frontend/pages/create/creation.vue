<template>
  <!-- 我的创作+我的人设+复制自的部分 -->
  <div class="creation" v-loading="loading">
    <div class="creation-layout">
      <!-- 左侧：我的创作 -->
      <section class="creation-main">
        <div class="section-heading">
          <div class="tit">{{ $t('create.myCreation') }}</div>
          <button type="button" class="create-character-btn pointer" @click="clickCreate">
            <span aria-hidden="true">＋</span>
            {{ $t('create.create') }}
          </button>
        </div>
        <div
          class="creation-container creation-main-container"
          :class="[
            isBelow ? 'minlist' : '',
            isLoading ? 'loading-active' : '',
            { 'is-creation-expanded': isExpanded }
          ]"
          ref="userCreationRef"
        >
          <div
            class="item creation-card pointer"
            :class="{ 'is-intro-expanded': activeIntroId === item.uuid }"
            v-for="item in ocList"
            :key="item.uuid"
          >
            <div class="card-media" @click.stop="openImagePreview(item)">
              <img class="pic" :src="item.cover || item.avatar" alt="" @error="handleImgError(item)" />
              <div class="mask"></div>
              <div class="card-btns">
                <div class="edit-box pointer" @click.stop="clickEdit(item)">
                  <el-icon><EditPen /></el-icon>
                </div>
                <div class="edit-box pointer" @click.stop="clickDelete(item, false)">
                  <el-icon><Delete /></el-icon>
                </div>
              </div>
              <div class="card-content">
                <div class="title" :title="item.name">{{ item.name }}</div>
                <div v-if="cardTags(item).length" class="card-tags">
                  <span v-for="tag in cardTags(item).slice(0, 2)" :key="tag">{{ tag }}</span>
                </div>
                <p
                  v-if="cardIntro(item)"
                  class="card-intro"
                  :class="{ 'is-scrollable': activeIntroId === item.uuid }"
                  @click.stop="toggleIntro(item)"
                  :title="activeIntroId === item.uuid ? '点击收起简介' : '点击查看完整简介'"
                >{{ cardIntro(item) }}</p>
                <button type="button" class="chat-btn pointer" @click.stop="goChat(item)">
                  <el-icon><ChatDotRound /></el-icon>
                  {{ $t('create.goChat') }}
                </button>
              </div>
            </div>
          </div>
          <div class="loading-img" v-if="userLoading">
            <img src="@/assets/pic/loading.svg" alt="" />
          </div>
          <div ref="usertargetRef" class="bottom-loading"></div>
        </div>
        <div class="show_more" v-show="showMoreBtn" @click="expandList">
          <span class="show-more-label">{{ $t('create.showMore') }}</span>
          <span class="show-more-arrow" aria-hidden="true">⌄</span>
        </div>
        <div class="show_less" v-show="isExpanded" @click="collapseList">
          <span class="show-more-label">{{ $t('create.showLess') }}</span>
          <span class="show-more-arrow" aria-hidden="true">⌃</span>
        </div>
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
      </section>

      <!-- 右側：我的人設与复制自 -->
      <aside class="creation-side">
        <section class="side-panel persona-panel">
          <div class="section-heading">
            <div class="tit">{{ $t('create.myPersona') }}</div>
            <!-- <span class="quota-badge">{{ sortedPersonaList.length }}/10</span> -->
          </div>
          <!-- <div class="side-panel-description">{{ $t('create.personaSettings') }}</div> -->
          <div
            class="creation-container persona-container"
            :class="[isBelow ? 'minlist' : '', { 'is-persona-expanded': isPersonaExpanded }]"
            ref="personaCreationRef"
          >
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
                <div v-if="item.is_default" class="default-badge">{{ $t('persona.isDefault') }}</div>
                <div v-else class="set-default-btn pointer" @click.stop="setDefaultPersona(item)">{{ $t('persona.setDefault') }}</div>
              </div>
              <div class="card-btns">
                <!-- <div class="edit-box pointer" @click.stop="clickEdit(item, true)"><el-icon><EditPen /></el-icon></div> -->
                <div v-if="!item.is_default" class="edit-box pointer" @click.stop="clickDelete(item, true)"><el-icon><Delete /></el-icon></div>
              </div>
            </div>
          </div>
          <div class="show_more" v-show="personaShowMoreBtn" @click="expandPersonaList">
            <span class="show-more-label">{{ $t('create.showMore') }}</span>
            <span class="show-more-arrow" aria-hidden="true">⌄</span>
          </div>
          <div class="show_less" v-show="isPersonaExpanded" @click="collapsePersonaList">
            <span class="show-more-label">{{ $t('create.showLess') }}</span>
            <span class="show-more-arrow" aria-hidden="true">⌃</span>
          </div>
        </section>

        <section class="side-panel clone-panel">
          <div class="section-heading">
            <div class="tit"><span class="clone-heading-icon">▣</span>{{ $t('create.cloneFrom') }}</div>
            <!-- <button type="button" class="panel-link pointer" @click="loadMoreData">{{ $t('create.showMore') }} <span>›</span></button> -->
          </div>
          <!-- <div class="clone-panel-description">{{ $t('create.cloneFrom') }}</div> -->
          <div
            class="clone-template-list"
            :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
            v-if="ocArr.length"
          >
            <div class="clone-template-card" v-for="item in ocArr" :key="item.uuid">
              <div class="clone-template-image-box pointer" @click.stop="openImagePreview(item)">
                <img class="clone-template-image" v-lazyload="item.avatar || item.cover" alt="" />
              </div>
              <div class="clone-template-info pointer" @click.stop="clickClone(item)">
                <span class="clone-template-name" :title="item.name">{{ item.name }}</span>
                <span v-if="cloneTemplateDescription(item) || item.chat_count" class="clone-template-meta">
                  <span v-if="cloneTemplateDescription(item)">{{ cloneTemplateDescription(item) }}</span>
                  <span v-if="item.chat_count"> · {{ formatChatCount(item.chat_count) }} {{ $t('create.used') }}</span>
                </span>
              </div>
              <button type="button" class="clone-template-use pointer" @click.stop="clickClone(item)">
                {{ $t('newUserOffers.useNow') }}
              </button>
            </div>
            <div class="loading-img" v-if="isLoadingMore"><img src="@/assets/pic/loading.svg" alt="" /></div>
            <div ref="targetRef" class="bottom-loading"></div>
          </div>
        </section>
      </aside>
    </div>
    <vue-easy-lightbox
      :visible="previewVisible"
      :index="previewIndex"
      :imgs="previewImages"
      teleport="body"
      @hide="closeImagePreview"
      style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
    />
  </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { deleteOcCharacter, getCharacterCollection, queryCharacter, updateOcCharacter, userChat } from '@/utils/api'
import { getCachedCreatedImageTemplates, preloadCreatedImageTemplates } from '@/utils/createTemplateCache'
import { CREATE_CENTER_LIST_STALE_KEY } from '@/config/constant.ts'
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core'
import { EditPen, ChatDotRound } from '@element-plus/icons-vue'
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
// 与样式里的手机断点保持一致：手机端展开「我的创作」时直接显示全部卡片，
// 交给页面滚动，避免内部滚动条在 iOS 不显示、行尾卡片被截成半张。
const isPhoneViewport = useMediaQuery('(max-width: 767px)')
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
const cardTags = (item) => {
  const personality = item?.personality
  const fallbackTags = item?.tags
  const tags = Array.isArray(personality)
    ? personality
    : personality
      ? [personality]
      : (Array.isArray(fallbackTags) ? fallbackTags : (fallbackTags ? [fallbackTags] : []))
  return tags.map((tag) => String(tag || '').trim()).filter(Boolean)
}
const cardIntro = (item) => String(item?.bio || item?.intro || '').trim()
const cloneTemplateDescription = (item) => String(item?.description || item?.bio || '').trim().replace(/\s+/g, ' ').slice(0, 28)
const formatChatCount = (value) => {
  const count = Number(value)
  if (!Number.isFinite(count) || count <= 0) return ''
  return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count)
}
const previewVisible = ref(false)
const previewImages = ref([])
const previewIndex = ref(0)
const activeIntroId = ref('')
const toggleIntro = (item) => {
  const id = String(item?.uuid || '')
  activeIntroId.value = activeIntroId.value === id ? '' : id
}
const openImagePreview = (item) => {
  const image = item?.cover || item?.avatar || ''
  if (!image) return
  previewImages.value = [image]
  previewIndex.value = 0
  previewVisible.value = true
}
const closeImagePreview = () => {
  previewVisible.value = false
}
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
// 「我的创作」：1～3 行正常展示，超过 3 行显示「展示更多」；展开后固定展示 3 行，更多角色在列表内滚动。
const {
  containerRef: userCreationRef,
  showMoreBtn,
  isExpanded,
  refresh: checkShowMore,
  expand: expandList,
  collapse: collapseList,
  reset: resetShowMore
} = useRowExpand({ collapsedRows: 3, expandedRows: 3, animate: false, expandAll: isPhoneViewport })
// 「我的人设」：超过一行显示「展示更多」，展开后固定展示两行，超过两行时在容器内滚动。
const {
  containerRef: personaCreationRef,
  showMoreBtn: personaShowMoreBtn,
  isExpanded: isPersonaExpanded,
  refresh: checkPersonaShowMore,
  expand: expandPersonaList,
  collapse: collapsePersonaList,
  reset: resetPersonaShowMore
} = useRowExpand({ collapsedRows: 1, expandedRows: 2, animate: false, horizontal: isBelow })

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
// 横竖屏或窗口宽度切换时，展开方式（内部滚动 / 页面滚动）会变，需要重新判定
watch(isPhoneViewport, () => {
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

  // 复制来的角色（source_type=clone）编辑时继续标记来源：
  // 编辑页据此隐藏公开/私有选项并强制私有，避免绕过复制时的私有约束。
  const isCloneSource = String(store.curClone?.source_type || '').toLowerCase() === 'clone'
  router.push({
    path: '/create-center',
    query: {
      action: 'edit',
      ...(isCloneSource ? { source_type: 'clone' } : {}),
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
      background: linear-gradient(rgba(18, 14, 30, 0.7), rgba(18, 14, 30, 0.55));
    }
    width: 100%;
    padding: 26px 0 56px;
    color: #f8f5ff;

    .creation-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 30%;
      gap: 18px;
      align-items: start;
    }

    .creation-main,
    .creation-side {
      min-width: 0;
    }

    .creation-main {
      padding: 0 2px;
    }

    .creation-side {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .side-panel {
      min-width: 0;
      padding: 20px 18px 18px;
      border: 1px solid rgba(255, 255, 255, 0.035);
      border-radius: 18px;
      background: linear-gradient(145deg, rgba(36, 30, 51, 0.92), rgba(28, 24, 41, 0.96));
      box-shadow: 0 16px 34px rgba(4, 2, 12, 0.16);
    }

    .section-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 36px;
    }

    .tit {
      width: auto;
      margin: 0;
      color: #fff;
      font-size: 20px;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: 0.01em;
    }

    .create-character-btn,
    .panel-link {
      border: 0;
      font: inherit;
      cursor: pointer;
    }

    .create-character-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 34px;
      padding: 0 18px;
      border-radius: 10px;
      color: #382257;
      background: linear-gradient(135deg, #d8c6ff, #9c7aff);
      box-shadow: 0 7px 18px rgba(151, 112, 255, 0.22);
      font-size: 13px;
      font-weight: 700;
      transition: transform 0.2s ease, filter 0.2s ease;

      span {
        font-size: 18px;
        line-height: 1;
      }

      &:hover {
        filter: brightness(1.08);
        transform: translateY(-1px);
      }
    }

    .panel-link {
      padding: 3px 0;
      color: #b8a7f4;
      background: transparent;
      font-size: 12px;

      span {
        margin-left: 3px;
        font-size: 18px;
        vertical-align: -1px;
      }

      &:hover {
        color: #fff;
      }
    }

    .side-panel-description {
      margin: 12px 0 16px;
      color: #928aa5;
      font-size: 11px;
      line-height: 1.45;
    }

    .quota-badge {
      padding: 5px 9px;
      border-radius: 8px;
      color: #f4c879;
      background: rgba(103, 76, 41, 0.28);
      font-size: 11px;
      white-space: nowrap;
    }

    .creation-container {
      width: 100%;
      display: grid;
      align-items: stretch;
      position: relative;
      overflow: hidden;
      transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), overflow 0.4s;
      will-change: max-height;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    .creation-main-container {
      grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
      grid-auto-rows: max-content;
      align-items: start;
      gap: calc(0.5rem + 0.5vw);
      overflow: hidden;

      &.is-creation-expanded {
        max-height: 900px;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: rgba(167, 139, 250, 0.55) transparent;

        &::-webkit-scrollbar {
          width: 5px;
        }

        &::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: rgba(167, 139, 250, 0.55);
        }
      }

      .creation-card {
        height: auto;
        min-width: 0;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.055);
        border-radius: 12px;
        position: relative;
        background: #211c2e;
        cursor: default;
        transition: transform 0.25s ease, box-shadow 0.25s ease;

        @media (hover: hover) {
          &:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 24px rgba(3, 1, 10, 0.3);
          }
        }
      }

      .card-media {
        position: relative;
        width: 100%;
        aspect-ratio: 2 / 3;
        overflow: hidden;
        border-radius: inherit;
        background: #2d263c;
        cursor: pointer;

        .pic {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
        }

        .mask {
          height: 35%;
          background: linear-gradient(to bottom, transparent, rgba(18, 14, 30, 0.35));
        }

        .card-btns {
          display: flex;
          position: absolute;
          z-index: 10;
          top: 9px;
          right: 8px;
          gap: 6px;

          .edit-box {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            color: #fff;
            background-color: rgba(0, 0, 0, 0.82);
            transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;

            .el-icon {
              font-size: 14px;
            }

            @media (hover: hover) {
              &:hover {
                color: #ffef63;
                background-color: #4b3a7a;
                box-shadow: 0 0 10px rgba(157, 116, 254, 0.75);
                transform: scale(1.12);
              }
            }

            &:active {
              transform: scale(0.98);
            }
          }
        }
      }

      .creation-card.is-intro-expanded .card-content {
        box-sizing: border-box;
        height: 100%;
        max-height: 100%;
        overflow: hidden;
        padding: 14px 10px 10px;
        background: rgba(22, 14, 36, 0.97);

        .card-intro.is-scrollable {
          flex: 1 1 auto;
          min-height: 0;
          max-height: none;
          margin-top: 12px;
          padding: 6px;
          overflow-y: auto;
          background: rgba(8, 5, 17, 0.38);
        }
      }

      .card-content {
          box-sizing: border-box;
          display: flex;
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          z-index: 2;
          min-height: 126px;
          max-height: 72%;
          flex-direction: column;
          overflow: hidden;
          padding: 26px 9px 9px;
          background: linear-gradient(to bottom, transparent 0%, rgba(28, 20, 43, 0.78) 28%, rgba(28, 20, 43, 0.98) 100%);

        .title,
        .card-tags {
          flex: 0 0 auto;
        }

        .title {
          overflow: hidden;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.25;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .card-tags {
          display: flex;
          gap: 5px;
          margin-top: 6px;
          overflow: hidden;
          white-space: nowrap;

          span {
            flex: none;
            max-width: 82px;
            overflow: hidden;
            padding: 3px 7px;
            border-radius: 5px;
            color: #d7c8ff;
            background: rgba(128, 95, 213, 0.24);
            font-size: 9px;
            line-height: 1.25;
            text-overflow: ellipsis;
          }
        }

        .card-intro {
          display: -webkit-box;
          min-height: 31px;
          max-height: 31px;
          margin: 6px 0 7px;
          overflow: hidden;
          color: #a9a0b8;
          font-size: 10px;
          line-height: 1.5;
          cursor: pointer;
          text-overflow: ellipsis;
          -webkit-box-orient: vertical;
          line-clamp: 2;
          -webkit-line-clamp: 2;
          transition: max-height 0.25s ease, background-color 0.25s ease;

          &.is-scrollable {
            display: block;
            max-height: none;
            min-height: 0;
            flex: 1 1 auto;
            -webkit-line-clamp: unset;
            padding: 6px;
            border-radius: 6px;
            background: rgba(8, 5, 17, 0.42);
            overflow-y: auto;
            scrollbar-width: thin;
            scrollbar-color: rgba(190, 164, 255, 0.65) transparent;
          }
        }

        .chat-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 27px;
          gap: 4px;
          position: static;
          z-index: auto;
          width: 100%;
          margin-top: auto;
          padding: 0 8px;
          border: 0;
          border-radius: 7px;
          color: #eee9f7;
          background: rgba(255, 255, 255, 0.09);
          font: inherit;
          font-size: 11px;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease;

          .el-icon {
            font-size: 13px;
          }

          &:hover {
            color: #fff;
            background: #6f57b0;
          }
        }
      }
    }

    .creation-main > .creation-container {
      margin-top: 14px;
    }

    .creation-main-container + .show_more {
      display: block;
      position: relative;
      width: fit-content;
      min-width: 120px;
      margin: 12px auto 0;
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(35, 28, 51, 0.96);
      box-shadow: none;
    }

    .creation-main-container + .show_less {
      display: block;
      width: fit-content;
      min-width: 120px;
      margin: 10px auto 0;
      padding: 8px 18px;
      border-radius: 999px;
      background: rgba(35, 28, 51, 0.96);
    }

    .persona-panel {
      .persona-container + .show_more,
      .persona-container + .show_less {
        display: block;
        position: static;
        z-index: auto;
        clear: both;
        width: 100%;
        min-height: 34px;
        margin: 0 !important;
        padding: 12px 0 0;
        background: transparent;
        box-shadow: none;
        transform: none;
      }

      .persona-container + .show_less {
        padding-top: 10px;
      }

      .persona-container {
        grid-template-columns: repeat(auto-fill, minmax(4rem, 1fr));
        grid-auto-rows: max-content;
        align-items: start;
        gap: calc(0.5rem + 0.5vw);
        margin-bottom: 0;
        overflow: hidden;
        transition: none;
        padding: 1px 2px 2px 1px;
        scrollbar-width: thin;
        scrollbar-color: rgba(167, 139, 250, 0.55) transparent;

        &.is-persona-expanded {
          max-height: 348px;
          overflow-y: auto;
        }

        &::-webkit-scrollbar {
          width: 4px;
        }

        &::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: rgba(167, 139, 250, 0.55);
        }

        .item {
          height: auto;
          min-width: 0;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.055);
          border-radius: 12px;
          position: relative;
          background: #211c2e;
          transition: transform 0.25s ease, box-shadow 0.25s ease;

          @media (hover: hover) {
            &:hover {
              transform: translateY(-3px);
              box-shadow: 0 12px 24px rgba(3, 1, 10, 0.3);
            }
          }
        }
      }
    }

    .clone-panel {
      .clone-panel-description {
      margin: 2px 0 14px;
      color: #91889e;
      font-size: 10px;
      line-height: 1.4;
    }

      .clone-heading-icon {
        margin-right: 6px;
        // color: #d4a94f;
        color: #b8a7f4;
        font-size: 16px;
      }

      .clone-template-list {
        width: 100%;
        display: flex;
        max-height: 400px;
        flex-direction: column;
        gap: 8px;
        margin-top: 14px;
        overflow-x: hidden;
        overflow-y: auto;
        padding-right: 4px;
        scrollbar-width: thin;
        scrollbar-color: rgba(167, 139, 250, 0.55) transparent;

        &::-webkit-scrollbar {
          width: 4px;
        }

        &::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: rgba(167, 139, 250, 0.55);
        }

        .clone-template-card {
          display: flex;
          align-items: stretch;
          flex: 0 0 48px;
          width: 100%;
          height: 48px;
          min-height: 48px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.025);
          border-radius: 9px;
          background: rgba(27, 23, 39, 0.78);
          box-sizing: border-box;
          transition: background-color 0.2s ease, transform 0.2s ease;

          &:hover {
            background: rgba(50, 42, 68, 0.9);
            transform: translateY(-1px);
          }
        }

        .clone-template-image-box {
          flex: 0 0 34px;
          width: 34px;
          height: 48px;
          overflow: hidden;
        }

        .clone-template-image {
          display: block;
          width: 34px !important;
          max-width: none;
          height: 48px !important;
          max-height: none;
          object-fit: cover;
          object-position: center;
        }

        .clone-template-info {
          display: flex;
          min-width: 0;
          flex: 1 1 auto;
          flex-direction: column;
          justify-content: center;
          height: 48px;
          gap: 2px;
          padding: 0 8px;
          overflow: hidden;
          cursor: pointer;
        }

        .clone-template-name {
          display: block;
          width: 100%;
          overflow: hidden;
          color: #f0ebf7;
          font-size: 10px;
          font-weight: 700;
          line-height: 1.2;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .clone-template-meta {
          display: block;
          width: 100%;
          overflow: hidden;
          color: #9890a7;
          font-size: 8px;
          line-height: 1.2;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .clone-template-use {
          align-self: center;
          min-width: 48px;
          height: 24px;
          margin-right: 7px;
          padding: 0 8px;
          border: 0;
          border-radius: 7px;
          color: #e8e1f5;
          background: rgba(95, 83, 117, 0.42);
          font: inherit;
          font-size: 9px;
          line-height: 24px;
          text-align: center;
          white-space: nowrap;
          cursor: pointer;
          transition: color 0.2s ease, background-color 0.2s ease;

          &:hover {
            color: #39265e;
            background: #c7aeff;
          }
        }
      }
    }

    .persona-container {
      grid-template-columns: repeat(auto-fill, minmax(4rem, 1fr));
      gap: calc(0.5rem + 0.5vw);

      .item {
        height: auto;
        min-width: 0;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.055);
        border-radius: 12px;
        position: relative;
        background: #211c2e;
        transition: transform 0.25s ease, box-shadow 0.25s ease;

        @media (hover: hover) {
          &:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 24px rgba(3, 1, 10, 0.3);
          }
        }

        &:not(.add-persona-card) {
          aspect-ratio: 2 / 3;
        }

        .pic {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
        }

        .mask {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          z-index: 1;
          width: 100%;
          height: 58%;
          background: linear-gradient(to bottom, transparent, rgba(17, 12, 29, 0.9));
        }

        .item-info {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          z-index: 2;
          display: flex;
          align-items: center;
          flex-direction: column;
          min-width: 0;
          padding: 0 5px 9px;

          .title {
            width: 100%;
            overflow: hidden;
            color: #fff;
            font-size: 12px;
            font-weight: 700;
            line-height: 1.25;
            text-align: center;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .used-box {
            display: none;
          }
        }

        .card-btns {
          display: flex;
          position: absolute;
          top: 6px;
          right: 5px;
          z-index: 4;
          gap: 5px;

          .edit-box {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            color: #fff;
            background: rgba(0, 0, 0, 0.82);
            transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;

            .el-icon {
              font-size: 12px;
            }

            @media (hover: hover) {
              &:hover {
                color: #ffef63;
                background: #4b3a7a;
                box-shadow: 0 0 8px rgba(157, 116, 254, 0.75);
                transform: scale(1.1);
              }
            }

            &:active {
              transform: scale(0.96);
            }
          }
        }
      }
    }

    .add-persona-card {
      aspect-ratio: 2 / 3;
      border: 1px dashed rgba(188, 168, 255, 0.35) !important;
      background: rgba(255, 255, 255, 0.025) !important;

      &:hover {
        border-color: rgba(202, 184, 255, 0.75) !important;
        background: rgba(145, 112, 228, 0.1) !important;
      }

      .add-persona-inner {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        flex-direction: column;
        gap: 8px;

        .add-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          color: #c3b0ff;
          background: rgba(161, 129, 239, 0.18);
          font-size: 25px;
          font-weight: 300;
          line-height: 1;
        }

        .add-text {
          color: #c4bcd3;
          font-size: 12px;
        }
      }
    }

    .default-badge,
    .set-default-btn {
      width: fit-content;
      max-width: 100%;
      margin: 5px auto 0;
      padding: 3px 8px;
      overflow: hidden;
      border-radius: 999px;
      font-size: 9px;
      line-height: 1.2;
      text-align: center;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .default-badge {
      color: #fff;
      background: linear-gradient(135deg, #9b74ed, #7957d3);
      box-shadow: 0 4px 10px rgba(103, 72, 191, 0.3);
    }

    .set-default-btn {
      color: #e9e3f3;
      background: rgba(46, 39, 61, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.08);

      &:hover {
        color: #fff;
        background: rgba(130, 110, 254, 0.42);
        border-color: #826efe;
      }
    }

    .show_more,
    .show_less {
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      gap: 5px;
      margin-top: 7px;
      padding: 8px 0;
      color: #a996e6;
      background: transparent;
      font-size: 11px;
      line-height: 1.2;
      text-align: center;
      cursor: pointer;

      .show-more-label,
      .show-more-arrow {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .show-more-arrow {
        width: 15px;
        height: 15px;
        color: currentColor;
        font-size: 15px;
        line-height: 1;
        transform: translateY(-3px);
      }

      &:hover {
        color: #fff;
      }
    }

    .show_less {
      .show-more-arrow {
        transform: translateY(3px);
      }
    }

    .loading-active {
      padding-bottom: 40px;
    }

    .loading-img {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 56px;
      padding: 12px 0;

      img {
        display: block;
        width: 28px;
        height: 28px;
        object-fit: contain;
      }
    }

    .creation-default {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 330px;
      margin-top: 14px;
      border: 1px dashed rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.025);

      .default-img {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 110px;
        margin-bottom: 12px;

        img {
          width: 190px;
          height: 100px;
          object-fit: contain;
        }
      }

      .default-text {
        color: #928aa5;
        font-size: 13px;
        text-align: center;

        span {
          color: #a996e6;
        }
      }
    }
  }

  @media (max-width: 1050px) {
    .creation {
      .creation-layout {
        grid-template-columns: minmax(0, 1fr) 270px;
        gap: 14px;
      }

      .creation-container {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .persona-container {
        grid-template-columns: repeat(auto-fill, minmax(4rem, 1fr));
        grid-auto-rows: max-content;
        align-items: start;
        gap: calc(0.5rem + 0.5vw);
      }
    }
  }

  @media (max-width: 767px) {
    .creation {
      padding-top: 18px;

      .creation-layout {
        display: block;
      }

      .creation-side {
        margin-top: 22px;
      }

      .side-panel {
        padding: 16px 12px;
      }

      .creation-container,
      .persona-container {
        gap: 10px;
      }

      .creation-main-container {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      // 手机端展开后由页面滚动承载，不再在列表内部开滚动区域
      // （iOS 不显示持久滚动条，固定高度还会把最后一行截成半张卡）
      .creation-main-container.is-creation-expanded {
        max-height: none;
        overflow: visible;
      }

      .creation-container .item {
        height: auto;
      }

      .side-panel.persona-panel {
        padding: 16px 12px;
      }

      .creation-container.persona-container.minlist {
        display: flex;
        flex-wrap: nowrap;
        gap: 10px;
        overflow-x: auto;
        overflow-y: hidden;
        padding-bottom: 4px;
        scrollbar-width: thin;
        scrollbar-color: rgba(167, 139, 250, 0.55) transparent;

        &::-webkit-scrollbar {
          height: 4px;
        }

        &::-webkit-scrollbar-thumb {
          border-radius: 999px;
          background: rgba(167, 139, 250, 0.55);
        }

        .item.pointer {
          flex: 0 0 22vw;
          width: 22vw;
          max-width: 22vw;
          height: auto;
        }
      }

      .persona-panel .persona-container {
        max-height: none;
        margin-bottom: 0;
        overflow: hidden;
      }

      .persona-panel .persona-container.is-persona-expanded {
        max-height: 364px;
        overflow-y: auto;
      }

      .clone-template-list {
        max-height: 400px;
        overflow-y: auto;
      }

      .clone-template-list .clone-template-card {
        flex-basis: 40px;
        height: 40px;
        min-height: 40px;
      }

      .clone-template-list .clone-template-image-box {
        width: 34px;
        height: 40px;
        flex-basis: 34px;
      }

      .clone-template-list .clone-template-image {
        width: 34px !important;
        height: 40px !important;
      }

      .clone-template-list .clone-template-info {
        height: 40px;
      }
    }
  }

  @media (max-width: 500px) {
    .creation {
      .tit {
        font-size: 17px;
      }

      .create-character-btn {
        padding: 0 12px;
      }

      .creation-main-container {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .creation-container.persona-container.minlist .item.pointer {
        width: 22vw;
        height: auto;
      }
    }
  }
</style>
