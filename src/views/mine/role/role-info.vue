<template>
  <div v-if="isLoadingRole" class="role-info-page role-info-page-loading">
    <div class="role-info-bg skeleton-bg">
      <div class="content main_content skeleton-content">
        <main>
          <div class="banxin skeleton-shell">
            <div class="skeleton-back skeleton-block"></div>
            <div class="skeleton-profile">
              <div class="skeleton-avatar skeleton-block"></div>
              <div class="skeleton-name skeleton-block"></div>
              <div class="skeleton-button skeleton-block"></div>
            </div>
            <div class="skeleton-info-card">
              <div class="skeleton-title skeleton-block"></div>
              <div class="skeleton-line skeleton-block"></div>
              <div class="skeleton-line medium skeleton-block"></div>
              <div class="skeleton-line short skeleton-block"></div>
              <div class="skeleton-title second skeleton-block"></div>
              <div class="skeleton-line skeleton-block"></div>
              <div class="skeleton-line medium skeleton-block"></div>
            </div>
            <div class="skeleton-gallery">
              <div class="skeleton-gallery-title skeleton-block"></div>
              <div class="skeleton-gallery-grid">
                <div v-for="index in 6" :key="index" class="skeleton-gallery-item skeleton-block"></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>

  <div class="role-info-page" v-else-if="roleCharacter">
    <div class="role-bg">
      <img :src="roleCharacter.cover" alt="" />
    </div>
    <div class="role-info-bg">
      <perfect-scrollbar class="scroll-area">
        <div class="content main_content">
          <main>
            <div class="banxin">
              <div
                @click="goBackToChat"
                class="back pointer"
                v-if="route.params.characterId === character.uuid"
              >
                <img src="@/assets/pic/back-arrow.png" alt="" />
              </div>
              <div @click="$router.push('/')" class="back pointer" v-else>{{ t('role.home') }}</div>
              <div class="role-profile">
                <img :src="roleCharacter.avatar" alt="" v-if="roleCharacter.avatar" />
                <img :src="roleCharacter.cover" alt="" v-else />
                <div class="role-name-row">
                  <p>{{ roleCharacter.name || roleCharacter.theme }}</p>
                  <CharacterNameActions
                    variant="plain"
                    size="md"
                    :liked="Boolean(roleCharacter.is_like)"
                    :favorited="Boolean(roleCharacter.is_favorite)"
                    :like-count="roleCharacter.stats?.likes ?? 0"
                    :favorite-count="roleCharacter.stats?.favorites ?? 0"
                    :disabled="isInteractionPending"
                    :like-label="$t('common.like')"
                    :favorite-label="$t('common.favorite')"
                    @change="handleNameActionChange"
                  />
                </div>
              </div>
              <div class="action-btns">
                <div
                  class="create-btn pointer"
                  @click="openCreateDialog"
                  v-if="route.params.characterId === character.uuid"
                >
                  {{ t('create.create') }}
                </div>
                <div
                  class="clone-btn pointer"
                  @click="clickClone"
                  v-if="route.params.characterId === character.uuid"
                >
                  {{ t('role.clone') }}
                </div>
                <div
                  class="chat-btn pointer"
                  @click="clickChat"
                  v-if="roleCharacter"
                >
                  {{ t('create.goChat') }}
                </div>
              </div>

              <div class="info-desc">
                <div class="title">{{ t('chat.info') }}</div>
                <p>{{ roleCharacter.bio }}</p>
                <div class="title">{{ t('role.prologue') }}</div>
                <p>{{ roleCharacter.greeting }}</p>
              </div>

              <div class="ai-charactors">
                <div class="title">{{ t('role.aiCharactersForYou') }}</div>
                <div class="nav">
                  <nav>
                    <div class="nav nav-tabs" id="nav-tab">
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'gallary' }"
                        id="nav-home-tab"
                        href="#gallary-image"
                        @click.prevent="switchTab('gallary')"
                      >
                        {{ $t('chat.gallery') }}
                      </a>
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'my-image' }"
                        id="nav-my-image-tab"
                        href="#my-image"
                        @click.prevent="switchTab('my-image')"
                      >
                        {{ $t('chat.myImages') }}
                      </a>
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'my-video' }"
                        id="nav-my-video-tab"
                        href="#my-video"
                        @click.prevent="switchTab('my-video')"
                      >
                        {{ $t('chat.myVideos') }}
                      </a>
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'role-play' }"
                        id="nav-profile-tab2"
                        href="#role-play"
                        v-if="roleCharacter.role_play"
                        @click.prevent="switchTab('role-play')"
                      >
                        {{ $t('chat.rolePlay') }}
                      </a>
                      <a
                        class="nav-item nav-link"
                        :class="{ active: activeTab === 'persona' }"
                        id="nav-profile-tab3"
                        href="#your-persona"
                        @click.prevent="switchTab('persona')"
                      >
                        {{ $t('chat.yourPersona') }}
                      </a>
                    </div>
                  </nav>
                  <div class="tab-content pt-0" id="nav-tabContent">

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'gallary' }"
                      id="gallary-image"
                    >
                      <div class="unlock pointer" v-if="isUnlockAllBtn">
                        <img src="@/assets/pic/unlock-large.png" alt="" @click="clickUnlockAll" />
                      </div>
                      <div class="media-grid">
                        <div
                          @click="clickPhoto(i, true, index)"
                          class="item pointer"
                          v-for="(i, index) in roleCharacter.photos"
                          :key="index"
                        >
                          <div class="mask" v-if="!i.large">
                            <img src="@/assets/pic/unlockimg.png" alt="" />
                          </div>
                          <img v-lazyload="i.large" alt="" v-if="i.large" />
                          <img v-lazyload="i.blur" alt="" v-else />
                          <div v-if="i.large" class="make-it-move pointer" @click.stop="makeItMove(i)">
                            <img src="@/assets/pic/move_img.png" alt="">
                            <span>{{ $t('chat.makeItMove') }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'my-image' }"
                      id="my-image"
                    >
                      <div class="my-media">
                        <div
                          class="my-media-state"
                          v-if="!myImageCards.length"
                        >
                          {{ $t('aiCreation.emptyHistory') }}
                        </div>
                        <div class="media-grid">
                          <div class="item pointer add-image-card" @click="openGenerateMediaDialog('image')">
                            <div class="add-image-inner">
                              <span class="add-icon">+</span>
                              <span class="add-text">{{ $t('chat.newImage') }}</span>
                            </div>
                          </div>
                          <!-- 生成中：进度贴在卡片上，弹框已经关掉 -->
                          <div
                            v-if="pendingMedia && pendingMedia.mediaType === 'image'"
                            class="item pending-media"
                          >
                            <img v-if="pendingMedia.poster" :src="pendingMedia.poster" alt="" />
                            <div class="pending-media-mask">
                              <span class="pending-media-spinner"></span>
                              <span class="pending-media-text">{{ generateProgress }}%</span>
                            </div>
                          </div>
                          <div
                            class="item pointer"
                            v-for="(card, index) in myImageCards"
                            :key="card.clientId"
                            @click="openMyImage(index)"
                          >
                            <img v-lazyload="card.resultUrl" alt="" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'my-video' }"
                      id="my-video"
                    >
                      <div class="my-media">
                        <div
                          class="my-media-state"
                          v-if="!myVideoCards.length"
                        >
                          {{ $t('aiCreation.emptyHistory') }}
                        </div>
                        <div class="media-grid">
                          <div class="item pointer add-image-card" @click="openGenerateMediaDialog('video')">
                            <div class="add-image-inner">
                              <span class="add-icon">+</span>
                              <span class="add-text">{{ $t('chat.newImage') }}</span>
                            </div>
                          </div>
                          <div
                            v-if="pendingMedia && pendingMedia.mediaType === 'video'"
                            class="item pending-media"
                          >
                            <img v-if="pendingMedia.poster" :src="pendingMedia.poster" alt="" />
                            <div class="pending-media-mask">
                              <span class="pending-media-spinner"></span>
                              <span class="pending-media-text">{{ generateProgress }}%</span>
                            </div>
                          </div>
                          <div
                            class="item pointer"
                            v-for="card in myVideoCards"
                            :key="card.clientId"
                            @click="openMyVideo(card)"
                          >
                            <img v-if="card.posterUrl" v-lazyload="card.posterUrl" alt="" />
                            <video
                              v-else
                              :src="card.resultUrl"
                              muted
                              playsinline
                              preload="metadata"
                              @loadedmetadata="showMyVideoCover"
                            ></video>
                            <div class="video-play-badge" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z"></path>
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'role-play' }"
                      id="role-play"
                    >
                      <div class="role-play">
                        <div
                          class="role-play-item"
                          v-for="i in roleCharacter.role_play"
                          :key="i.uuid"
                        >
                          <div class="role-play-item-box">
                            <!-- img -->
                            <div class="item-box-left">
                              <div class="left-img-box"><img v-lazyload="i.cover" alt="" /></div>
                            </div>
                            <div class="item-box-right">
                              <div class="role-play-item-name">
                                {{ i.name || i.theme }}
                                <img :src="genderImg(i.gender)" alt="" />
                              </div>
                              <div class="role-play-item-tags">
                                <div
                                  class="item"
                                  v-for="(item, index) in i.personality"
                                  :key="index"
                                >
                                  {{ item }}
                                </div>
                              </div>
                              <div class="role-play-item-intro">
                                {{ i.bio }}
                              </div>
                              <!-- 按钮 -->
                              <div
                                class="role-play-item-btn pointer"
                                @click="enterCharacterChatPage(i, chatArr)"
                              >
                                {{ t('chat.startChat') }}
                              </div>
                            </div>
                          </div>

                        </div>
                      </div>
                    </div>

                    <div
                      class="tab-pane fade show"
                      :class="{ active: activeTab === 'persona' }"
                      id="your-persona"
                    >
                      <div class="persona-tips">
                        {{ t('chat.personaTips') }}
                      </div>
                      <div class="setName">
                        <input
                          type="text"
                          class="set-input"
                          v-model.trim="name"
                          :placeholder="t('chat.yourNickname')"
                          maxlength="18"
                        />
                        <span class="char-count">{{ name.length }}/18</span>
                      </div>
                      <div class="gender">
                        <div class="tit">{{ t('chat.yourGender') }}</div>
                        <div class="gender-group">
                          <div class="gender-item pointer" @click="gender = 'male'">
                            <div
                              class="gender-doat"
                              :class="gender === 'male' ? 'active' : ''"
                            ></div>
                            <div class="gender-name">{{ t('create.male') }}</div>
                            <img src="@/assets/pic/male.png" alt="" />
                          </div>
                          <div class="gender-item pointer" @click="gender = 'female'">
                            <div
                              class="gender-doat"
                              :class="gender === 'female' ? 'active' : ''"
                            ></div>
                            <div class="gender-name">{{ t('create.female') }}</div>
                            <img src="@/assets/pic/female.png" alt="" />
                          </div>
                          <div class="gender-item pointer" @click="gender = 'non-binary'">
                            <div
                              class="gender-doat"
                              :class="gender === 'non-binary' ? 'active' : ''"
                            ></div>
                            <div class="gender-name">{{ t('create.nonBinary') }}</div>
                            <img src="@/assets/pic/non-binary.png" alt="" />
                          </div>
                        </div>
                      </div>
                      <div class="persona">
                        <div class="tit">{{ t('chat.yourPersona') }}</div>
                        <div class="persona-input-wrap">
                          <textarea
                            class="set-input"
                            :placeholder="t('chat.yourPersonaPlaceholder')"
                            v-model="persona"
                            maxlength="300"
                          ></textarea>
                          <span class="char-count textarea-count">{{ persona.length }}/300</span>
                        </div>
                      </div>
                      <div class="save pointer" @click="clickSave">{{ t('common.save') }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </perfect-scrollbar>
    </div>
    <!-- </perfect-scrollbar> -->
  </div>

  <!-- Image   @on-prev="handlePrev"
    @on-next="handleNext" -->
  <vue-easy-lightbox
    :visible="visible"
    :index="photoIndex"
    :imgs="lightImg"
    @hide="visible = false"
    style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
  ></vue-easy-lightbox>

  <!-- 我的视频：复用历史记录页的全屏预览，保证视频播放与提示词复用体验一致 -->
  <GenerationPreview
    :task="myVideoPreviewTask"
    :open="Boolean(myVideoPreviewTask)"
    @close="myVideoPreviewTask = null"
    @use-prompt="reuseMyVideoPrompt"
  />

  <UnlockPhoto @changeUnlockFlag="handleUnlockFlagChange" />

  <!-- Images / Videos 里的 + New：生图 / 生视频弹窗 -->
  <GenerateMediaDialog
    :open="showGenerateMediaDialog"
    :media-type="generateMediaType"
    :gender="roleCharacter?.gender || ''"
    :generating="isGeneratingMedia"
    @close="showGenerateMediaDialog = false"
    @generate="handleGenerateMedia"
    @custom="goAiCreation"
  />

  <transition name="create-dialog-fade">
    <div
      v-if="showCreateDialog"
      class="create-dialog-mask"
      @click.self="closeCreateDialog"
    >
      <div class="create-dialog" role="dialog" aria-modal="true">
        <div class="create-dialog-options">
          <button type="button" class="create-dialog-btn is-edit pointer" @click="clickEditCharacter">
            {{ t('role.editThisCharacter') }}
          </button>
          <button type="button" class="create-dialog-btn is-create pointer" @click="clickCreateCharacter">
            {{ t('role.createNewCharacter') }}
          </button>
        </div>
        <div class="create-dialog-footer">
          <button
            type="button"
            class="create-dialog-cancel pointer"
            @click="closeCreateDialog"
          >
            {{ t('common.cancel') }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
// import { myClickHandler } from "@/views/frontend/pages/group/myFunctions.js";
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { queryCharacter, unlockAllPhoto, updateCharacter, createRawImageTask, userChat, generateCharacterImage, getRawTaskStatus, getCharacterCollection } from '@/utils/api'
import { useAiCreationStore } from '@/store/aiCreation'
import {
  MEDIA_TYPE,
  getCreateCenterFlowQuery,
  normalizeHistoryCard
} from '@/utils/aiCreation/aiCreationModels'
import { openGemsInsufficientPurchase } from '@/utils/gemsInsufficientPurchase'
import { CONVERSATION_MESSAGE_TYPE } from '@/config/constant.ts'
// import { safeBackNavigate } from '@/utils/navigation-back'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import GenerationPreview from '@/views/frontend/pages/ai-creation/components/GenerationPreview.vue'
import GenerateMediaDialog from './components/GenerateMediaDialog.vue'
import CharacterNameActions from '@/components/CharacterNameActions.vue'
import { ElLoading, ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
// 使用静态导入避免动态路径问题
import femaleIcon from '@/assets/pic/female.png'
import maleIcon from '@/assets/pic/male.png'
import nonBinaryIcon from '@/assets/pic/non-binary.png'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { enterCharacterChatPage } from '@/shared/char.ts'
import { submitCharacterInteraction } from '@/shared/characterInteraction'

useSetFontSize()

const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const aiStore = useAiCreationStore()
const { t } = useI18n()
const { character, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)

const roleCharacter = ref(null)
const isLoadingRole = ref(true)
const visible = ref(false)
const lightImg = ref(null)
const photoIndex = ref(0)
const isUnlockAllBtn = ref(false)

const activeTab = ref('gallary')

const myVideoPreviewTask = ref(null)

const isInteractionPending = ref(false)

const showCreateDialog = ref(false)
const openCreateDialog = () => { showCreateDialog.value = true }
const closeCreateDialog = () => { showCreateDialog.value = false }

// Images / Videos 里的 + New：只负责开关弹窗和默认 tab，生成流程由 handleGenerateMedia 承接
const showGenerateMediaDialog = ref(false)
const generateMediaType = ref('image')

const openGenerateMediaDialog = (type) => {
  generateMediaType.value = type
  showGenerateMediaDialog.value = true
}

// 弹框里的「自定义」：模板快选放不下的自定义风格，直接去 AI Creation 的生图 / 生视频工作区
const goAiCreation = (mediaType = 'image') => {
  showGenerateMediaDialog.value = false
  router.push({
    name: mediaType === 'video' ? 'ai-creation-video' : 'ai-creation-image',
    params: { lang: route.params.lang }
  })
}

// 生成期间禁用按钮并展示进度，避免连点重复扣钻
const isGeneratingMedia = ref(false)
const generateProgress = ref(0)
// 生成中的卡片（弹框关闭后进度显示在列表卡片上）
const pendingMedia = ref(null)
// 生成结果只归属当前角色：按「用户 + 角色」写在本地，不进入用户级创作历史
const generatedMediaEntries = ref([])

let isRolePageActive = true

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

// 与聊天页保持同一套轮询节奏：4s 起，×1.5 递增，上限 20s，总时长 5 分钟
const GENERATE_POLLING = {
  INITIAL_INTERVAL: 4000,
  MULTIPLIER: 1.5,
  MAX_INTERVAL: 20000,
  MAX_DURATION: 5 * 60 * 1000,
  TIMEOUT: 5000
}

const fetchGeneratedResult = async(taskId) => {
  const startedAt = Date.now()
  let interval = GENERATE_POLLING.INITIAL_INTERVAL

  while (isRolePageActive && Date.now() - startedAt < GENERATE_POLLING.MAX_DURATION) {
    await wait(interval)
    interval = Math.min(interval * GENERATE_POLLING.MULTIPLIER, GENERATE_POLLING.MAX_INTERVAL)
    if (!isRolePageActive) break

    let status = null
    try {
      status = await Promise.race([
        getRawTaskStatus(taskId),
        wait(GENERATE_POLLING.TIMEOUT).then(() => Promise.reject(new Error('polling timeout')))
      ])
    } catch {
      // 单次轮询失败不中断任务，交给下一轮
      continue
    }

    const resultUrl = status?.video || status?.image || status?.url || ''
    // TODO(联调后删除)：确认轮询返回的 code / progress / 结果地址
    console.log('[生成测试] 轮询状态:', status)
    if (Number(status?.code) === 200 && resultUrl) return resultUrl
    if (Number(status?.code) === 500 || Number(status?.code) === 404) throw new Error('generation failed')

    const progress = Number(status?.progress) || 0
    if (progress > generateProgress.value) generateProgress.value = Math.min(progress, 99)
  }

  throw new Error('generation timeout')
}

const handleGenerateMedia = async({ item, mediaType, poster } = {}) => {
  if (isGeneratingMedia.value) return

  // if (!user.value?.email) {
  //   setStore.showLogin = true
  //   ElMessage.warning(t('store.userNotLoggedIn'))
  //   return
  // }

  const cost = Number(item?.gems) || 0
  if ((user.value?.gems ?? 0) < cost) {
    openGemsInsufficientPurchase()
    return
  }

  const isVideo = mediaType === 'video'
  // 关掉弹框并切到对应 tab，进度交给列表里的生成中卡片
  showGenerateMediaDialog.value = false
  switchTab(isVideo ? 'my-video' : 'my-image')
  pendingMedia.value = { mediaType: isVideo ? 'video' : 'image', poster: poster || '' }
  isGeneratingMedia.value = true
  generateProgress.value = 0

  try {
    const task = await generateCharacterImage({
      id: item?.id ?? -1,
      userId: user.value?.user_id,
      image: roleCharacter.value?.cover || poster || '',
      character: roleCharacter.value?.uuid,
      gender: roleCharacter.value?.gender,
      type: isVideo ? 'video' : 'album'
    })
    const taskId = task?.taskId
    // TODO(联调后删除)：确认建任务是否真的返回 taskId
    console.log('[生成测试] createGenerateImageTask 返回:', task)
    if (!taskId) throw new Error('missing taskId')

    const resultUrl = await fetchGeneratedResult(taskId)
    // 只写当前角色的本地记录，用户级创作历史那边不参与展示
    const entry = {
      taskId,
      mediaType: isVideo ? MEDIA_TYPE.VIDEO : MEDIA_TYPE.IMAGE,
      resultUrl,
      posterUrl: poster || '',
      prompt: String(item?.prompt || '')
    }
    generatedMediaEntries.value = [
      entry,
      ...generatedMediaEntries.value.filter(item => item.taskId !== taskId)
    ]
    persistMediaEntries(generatedMediaEntries.value)
  } catch (err) {
    // TODO(联调后删除)：把服务端真实原因打出来，避免只看到弹窗却不知道错在哪
    console.warn('[生成测试] 生成失败:', err?.response?.data || err)
    if (err?.response?.data?.action) {
      openGemsInsufficientPurchase()
    } else if (isRolePageActive) {
      // 页面已经切走时不再提示失败，回来时历史接口会补上结果
      ElMessage.error(t('chat.failedStartGenerationTask'))
    }
  } finally {
    isGeneratingMedia.value = false
    generateProgress.value = 0
    pendingMedia.value = null
    // 扣费以服务端为准，结束前刷新余额，避免本地自行加减钻石
    mainStore.updateUser()
  }
}

const name = ref('')
const gender = ref('')
const persona = ref('')


const fontSize = ref(16)
const setFontSize = () => {
  fontSize.value = document.documentElement.style.fontSize
  document.documentElement.style.fontSize = 'clamp(12px, 0.5rem + 0.6vw, 24px)'
}

const goBackToChat = () => {
  console.log('[role-info] goBackToChat called, pushing to /chat')
  router.push('/chat')
}

// const safeBack = () => {
//   safeBackNavigate({
//     router,
//     route,
//     defaultBasePath: 'home',
//     stickyKey: 'role'
//   })
// }

onUnmounted(() => {
  isRolePageActive = false
  document.documentElement.style.fontSize = fontSize.value + 'px'
})

const syncRolePersona = (targetCharacter) => {
  checkUnlock()
  name.value = targetCharacter?.user_role?.name || ''
  gender.value = genderToLowerCase(targetCharacter?.user_role?.gender)
  persona.value = targetCharacter?.user_role?.persona || ''
}

const fetchRoleCharacter = async() => {
  // 优先使用聊天页传递的预请求角色信息
  if (store.pendingCharacterForRole?.uuid === route.params.characterId) {
    roleCharacter.value = store.pendingCharacterForRole
    syncRolePersona(roleCharacter.value)
    // 清空待传递信息，避免重复使用
    store.pendingCharacterForRole = null
    return true
  }

  // 如果没有预请求数据，则调用接口获取
  try {
    const res = await queryCharacter({
      userId: user.value?.user_id,
      characterId: [route.params.characterId]
    })

    if (Array.isArray(res) && res.length > 0) {
      roleCharacter.value = res[0]
      // 合并 store 中本地生成的图片（服务器可能尚未同步）
      const storeCharacter = chatArr.value.find(c => c.info?.uuid === route.params.characterId)?.info
      if (storeCharacter?.photos && roleCharacter.value.photos) {
        const missingPhotos = storeCharacter.photos.filter(p => p.sku === null && p.large && !roleCharacter.value.photos.some(sp => sp.large === p.large))
        if (missingPhotos.length > 0) {
          roleCharacter.value.photos = [...missingPhotos, ...roleCharacter.value.photos]
        }
      }
      syncRolePersona(roleCharacter.value)
      return true
    }
  } catch (err) {
    console.error('fetch role character failed:', err)
  }

  return false
}

onMounted(async() => {
  setFontSize()

  const loaded = await fetchRoleCharacter()

  isLoadingRole.value = false

  if (!loaded) {
    router.push('/')
  }
})

// 每个角色一份本地记录，切角色/切账号各自读自己的那份
const mediaStorageKey = () =>
  `char-media:${user.value?.user_id || 'guest'}:${route.params.characterId || ''}`

const readMediaEntries = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(mediaStorageKey()) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

const persistMediaEntries = entries => {
  try {
    localStorage.setItem(mediaStorageKey(), JSON.stringify(entries.slice(0, 60)))
  } catch {
    // 无痕模式等写不进去时忽略，本次会话仍然正常展示
  }
}

const loadMediaEntries = () => {
  generatedMediaEntries.value = readMediaEntries()
}

watch(
  () => mediaStorageKey(),
  loadMediaEntries,
  { immediate: true }
)

const myMediaCards = computed(() =>
  generatedMediaEntries.value
    .map(entry => normalizeHistoryCard({
      task_id: entry.taskId,
      type: entry.mediaType,
      image: entry.mediaType === MEDIA_TYPE.IMAGE ? entry.resultUrl : '',
      video: entry.mediaType === MEDIA_TYPE.VIDEO ? entry.resultUrl : '',
      cover: entry.posterUrl,
      prompt: entry.prompt
    }))
    .filter(Boolean)
)

const myImageCards = computed(() =>
  myMediaCards.value.filter(card => card.mediaType === MEDIA_TYPE.IMAGE)
)
const myVideoCards = computed(() =>
  myMediaCards.value.filter(card => card.mediaType === MEDIA_TYPE.VIDEO)
)

const switchTab = tab => {
  activeTab.value = tab
  if (tab === 'my-image' || tab === 'my-video') {
    aiStore.hydrateForUser(user.value?.user_id)
  }
}

const openMyImage = (index) => {
  // 保留卡片与索引的对应关系，避免个别无地址的卡片导致灯箱错位。
  const availableItems = myImageCards.value
    .map((card, cardIndex) => ({ url: card.resultUrl, cardIndex }))
    .filter(item => Boolean(item.url))
  const target = availableItems.find(item => item.cardIndex === index)
  if (!target) return
  lightImg.value = availableItems.map(item => item.url)
  photoIndex.value = availableItems.indexOf(target)
  visible.value = true
}

const openMyVideo = (card) => {
  if (!card?.resultUrl) return
  myVideoPreviewTask.value = card
}

// 无封面时轻微 seek 到视频开头，让卡片尽量显示真实首帧而不是黑底
const showMyVideoCover = (event) => {
  const video = event.currentTarget
  if (!video || video.dataset.coverReady === '1') return
  video.dataset.coverReady = '1'
  try {
    video.currentTime = 0.1
  } catch {
    video.currentTime = 0
  }
}

// 全屏预览里复用提示词：写入创作中心后跳转到对应工作区
const reuseMyVideoPrompt = async(prompt) => {
  const task = myVideoPreviewTask.value
  if (!task || !prompt) return
  aiStore.queuePromptReuse(task.mediaType, prompt)
  myVideoPreviewTask.value = null
  await router.push({
    name: task.mediaType === MEDIA_TYPE.VIDEO ? 'ai-creation-video' : 'ai-creation-image',
    params: { lang: route.params.lang },
    query: getCreateCenterFlowQuery(route.query)
  })
}

// 点赞 / 收藏：组件已做本地乐观更新，这里负责提交接口；失败时把父级数据回滚（组件会跟着 props 同步）
const handleNameActionChange = async({ type, active, count }) => {
  const character = roleCharacter.value
  if (!character || isInteractionPending.value) return

  const isLike = type === 'like'
  const previous = {
    is_like: Boolean(character.is_like),
    is_favorite: Boolean(character.is_favorite),
    likes: character.stats?.likes ?? 0,
    favorites: character.stats?.favorites ?? 0
  }

  character.stats = {
    ...(character.stats || {}),
    ...(isLike ? { likes: count } : { favorites: count })
  }
  if (isLike) character.is_like = active
  else character.is_favorite = active

  isInteractionPending.value = true
  const { ok } = await submitCharacterInteraction({
    type,
    active,
    characterId: character.uuid
  })
  isInteractionPending.value = false

  if (ok) return

  character.is_like = previous.is_like
  character.is_favorite = previous.is_favorite
  character.stats = {
    ...(character.stats || {}),
    likes: previous.likes,
    favorites: previous.favorites
  }
}

const clickPhoto = (data, isAll = false, index = 0) => {
  if (data.large) {
    if (isAll) {
      lightImg.value = roleCharacter.value.photos.map((item) => item.large)
      photoIndex.value = index
    } else {
      lightImg.value = data.large
    }
    visible.value = true
  } else {
    setStore.unlockPhotoDialogModel.showFlag = true
    setStore.unlockPhotoDialogModel.targetSku = data.sku
    setStore.unlockPhotoDialogModel.coverImg = data.blur
    setStore.unlockPhotoDialogModel.needPayGems = data?.price || 50
    setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  }
}

// 解锁全部图片
const clickUnlockAll = async() => {
  const skuList = roleCharacter.value.photos
    .filter((item) => item.large === null)
    .map((item) => item.sku)

  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const res = await unlockAllPhoto({
      userId: user.value?.user_id,
      product: skuList
    })

    if (!res.action) {
      const characterRes = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [roleCharacter.value.uuid]
      })

      if (Array.isArray(characterRes[0].photos) && characterRes[0].photos.length > 0) {
        roleCharacter.value.photos = characterRes[0].photos
        store.unlockAllPhoto(characterRes[0].photos)
        mainStore.updateUser()
        mainStore.queryUserHistory()
        checkUnlock()
      }
    } else {
      loading.close()
      openGemsInsufficientPurchase()
    }

    console.log(res)

    loading.close()
  } catch (error) {
    loading.close()
    console.error('unlock 请求失败:', error)
  }
}

// 判断是否还有需要解锁的图片
const checkUnlock = () => {
  const hasLargeNull = roleCharacter.value.photos.some((photo) => photo?.large === null)
  if (hasLargeNull) {
    isUnlockAllBtn.value = true
  } else {
    isUnlockAllBtn.value = false
  }
}

// 解锁弹窗关闭后的回调：刷新角色数据以展示解锁后的图片
const handleUnlockFlagChange = async(flag) => {
  if (!flag) {
    // 弹窗关闭（无论是否成功解锁），重新获取角色数据以刷新图片状态
    await fetchRoleCharacter()
    checkUnlock()
  }
}

// 小写gender
const genderToLowerCase = (data) => {
  if (data) {
    return data.toLowerCase()
  } else {
    return ''
  }
}

// 保存角色信息
const clickSave = async() => {
  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const res = await updateCharacter({
      character: roleCharacter.value.uuid,
      userId: user.value?.user_id,
      info: {
        name: name.value,
        gender: gender.value,
        persona: persona.value
      }
    })
    store.updateCharacterInfo(res)
    console.log(res)
    loading.close()
  } catch (error) {
    loading.close()
    console.log(error)
  }
}

// 性别icon
const genderImg = (data) => {
  const str = data.toLowerCase()
  const genderIconMap = {
    male: maleIcon,
    female: femaleIcon,
    'non-binary': nonBinaryIcon
  }
  return genderIconMap[str] || maleIcon
}

// 点击克隆
const clickClone = () => {
  store.setCloneData(roleCharacter.value)
  router.push({
    path: '/create-center',
    query: {
      action: 'clone'
    }
  })
}
const clickChat = () => {
  enterCharacterChatPage(roleCharacter.value, chatArr.value)
}

// 让他动起来 - 从图片生成视频
const makeItMove = async(photo) => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

  const loading = ElLoading.service({
    lock: true,
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    // 确保有对话会话
    let conversationId = store.chat?.init?.conversation
    if (!conversationId || store.character?.uuid !== roleCharacter.value.uuid) {
      const initChatRes = await userChat({
        userId: user.value.user_id,
        character: roleCharacter.value.uuid
      })
      conversationId = initChatRes.conversation

      // 设置当前角色的聊天信息
      if (store.character?.uuid !== roleCharacter.value.uuid) {
        store.character = { ...roleCharacter.value }
      }
      if (!store.chat?.init || store.chat.init.conversation !== conversationId) {
        store.addChat({
          info: roleCharacter.value,
          init: initChatRes,
          messages: [],
          ts: new Date()
        })
        store.changeChat(conversationId, false)
      }
    }

    // 创建视频任务
    const res = await createRawImageTask({
      id: -1,
      userId: user.value.user_id,
      character: roleCharacter.value.uuid,
      gender: roleCharacter.value.gender,
      image: photo.large,
      type: 'video'
    })

    // 添加任务消息到聊天
    store.addMessage({
      ts: new Date().getTime(),
      type: CONVERSATION_MESSAGE_TYPE.AI,
      taskId: res.taskId,
      taskImg: res.default_image,
      progress: 0,
      rawId: res.taskId,
      isImage: false
    })

    loading.close()

    // 跳转到聊天页面
    router.push('/chat')
  } catch (err) {
    loading.close()
    console.error('make it move failed:', err)

    const action = err?.response?.data?.action
    if (action) {
      openGemsInsufficientPurchase()
    } else {
      ElMessage.error(t('chat.makeItMoveFailed'))
    }
  }
}

const isMyCharacter = computed(() =>
  Boolean(roleCharacter.value?.user_id) &&
  String(roleCharacter.value.user_id) === String(user.value?.user_id || '')
)

const clickEditCharacter = () => {
  const target = roleCharacter.value
  const isMine = isMyCharacter.value

  closeCreateDialog()
  // 两种模式都先缓存角色数据，创作中心用它预填表单
  store.setCloneData(target)
  router.push({
    name: 'create-center',
    query: {
      action: isMine ? 'edit' : 'clone',
      characterId: target?.uuid
    }
  })
}
const clickCreateCharacter = () => {
  if (!user.value?.user_id) {
    closeCreateDialog()
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

  closeCreateDialog()
  store.setCloneData(null)
  router.push({
    name: 'create-center',
    query: {
      action: 'create',
      owned: '1'
    }
  })
}

</script>

<style lang="scss" scoped>
  .role-info-page {
    width: 100%;
    height: 100vh;

    &.role-info-page-loading {
      .skeleton-bg {
        background:
          radial-gradient(circle at top, rgba(111, 76, 255, 0.16), transparent 32%),
          linear-gradient(to bottom, #1b1430, #10002a 68%);
      }

      .skeleton-content {
        padding-top: 40px;
      }

      .skeleton-shell {
        padding-top: 10px;
      }

      .skeleton-block {
        position: relative;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.08);
      }

      .skeleton-block::after {
        content: '';
        position: absolute;
        inset: 0;
        transform: translateX(-100%);
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.12), transparent);
        animation: role-skeleton-shimmer 1.5s infinite;
      }

      .skeleton-back {
        width: 20px;
        height: 20px;
        border-radius: 6px;
        margin-bottom: 24px;
      }

      .skeleton-profile {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 28px;
      }

      .skeleton-avatar {
        width: 108px;
        height: 108px;
        border-radius: 50%;
      }

      .skeleton-name {
        width: 180px;
        height: 22px;
        border-radius: 999px;
        margin-top: 16px;
      }

      .skeleton-button {
        width: 132px;
        height: 42px;
        border-radius: 12px;
        margin-top: 18px;
      }

      .skeleton-info-card {
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.04);
        padding: 20px;
        margin-bottom: 28px;
      }

      .skeleton-title {
        width: 92px;
        height: 18px;
        border-radius: 999px;
        margin-bottom: 14px;

        &.second {
          margin-top: 22px;
        }
      }

      .skeleton-line {
        width: 100%;
        height: 14px;
        border-radius: 999px;
        margin-top: 10px;

        &.medium {
          width: 82%;
        }

        &.short {
          width: 56%;
        }
      }

      .skeleton-gallery-title {
        width: 160px;
        height: 20px;
        border-radius: 999px;
        margin-bottom: 18px;
      }

      .skeleton-gallery-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }

      .skeleton-gallery-item {
        width: 100%;
        aspect-ratio: 1 / 1.35;
        border-radius: 16px;
      }
    }

    .role-bg {
      width: 100%;
      position: fixed;
      top: 0;
      left: 0;
      background: linear-gradient(
        to bottom,
        transparent,
        rgba(31, 1, 79, 0.26) 20.04%,
        #10002a 66.96%
      );

      img {
        width: 100%;
        height: auto;
      }
    }

    .role-info-bg {
      width: 100%;
      height: 100vh;
      background: linear-gradient(
        to bottom,
        transparent,
        rgba(31, 1, 79, 0.26) 20.04%,
        #10002a 66.96%
      );
      position: relative;
      z-index: 9;
      overflow: auto;

      .content {
        width: 100%;
        height: 100%;
        padding: 30px 14px 0;

        main {
          width: 100%;
          height: 100%;

          .banxin {
            max-width: 888px;
            margin: 0 auto;
            position: relative;

            > .back {
              width: 20px;
              height: 20px;
              position: absolute;
              top: 20px;
              left: 0;

              img {
                width: 100%;
                height: 100%;
              }
            }

            > .role-profile {
              // 留出名字 + 点赞/收藏数量的横向空间（原来 200px 会被数字挤掉名字）
              width: 320px;
              max-width: 100%;
              border-radius: 50%;
              margin: 0 auto;
              display: flex;
              flex-direction: column;
              align-items: center;

              img {
                width: 108px;
                height: 108px;
                border-radius: 50%;
                object-fit: cover;
              }

              // 角色名在上、点赞/收藏按钮在下并居中：长名字不会挤压按钮，两种名字长度下排版一致
              .role-name-row {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 10px;
                margin-top: 6px;
              }

              p {
                font-size: 20px;
                font-weight: 700;
                color: #fff;
                margin: 0;
                text-align: center;
              }
            }

            .action-btns {
              position: absolute;
              right: 20px;
              display: flex;
              align-items: center;
              gap: 12px;
            }

            .chat-btn {
              min-width: 80px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 18px;
              font-size: 18px;
              white-space: nowrap;
              padding: 0 18px;
              background: #826efe;
              color: white;
            }

            .clone-btn {
              min-width: 80px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              border: 1px solid #fff;
              border-radius: 18px;
              font-size: 18px;
              white-space: nowrap;
              padding: 0 18px;
              color: #fff;
            }

            .clone-btn:hover {
              background-color: rgba(0, 0, 0, 0.2);
            }

            // 创建：与克隆同尺寸的次级按钮，用半透明底和克隆的白描边区分开
            .create-btn {
              min-width: 80px;
              height: 36px;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 0 18px;
              border: none;
              border-radius: 18px;
              font-size: 18px;
              white-space: nowrap;
              color: #fff;
              background: rgba(255, 255, 255, 0.16);
              backdrop-filter: blur(8px);
              -webkit-backdrop-filter: blur(8px);
              transition: background-color 0.2s ease;
            }

            .create-btn:hover {
              background-color: rgba(255, 255, 255, 0.28);
            }

            // 三个按钮并排后在窄屏容易顶到左侧返回键，整体压缩一档
            @media (max-width: 768px) {
              .action-btns {
                right: 12px;
                gap: 8px;

                .create-btn,
                .clone-btn,
                .chat-btn {
                  min-width: 64px;
                  height: 32px;
                  padding: 0 12px;
                  font-size: 15px;
                  border-radius: 16px;
                }
              }
            }

            > .info-desc {
              width: 100%;
              padding: 40px 0;
              color: white;
              border-bottom: 1px solid #5f576b;
              line-height: 24px;

              .title {
                width: 60px;
                font-size: 24px;
                font-weight: 800;
                font-style: italic;
                border-bottom: 0.1rem solid white;
              }

              p {
                line-height: 24px;
                font-size: 16px;
                color: #ffffffbf;
                margin: 12px 0;
                word-wrap: break-word;
              }

              .prologue {
                font-size: 20px;
                color: white;
              }
            }

            > .ai-charactors {
              .title {
                font-size: 1.3rem;
                text-align: center;
                font-weight: 700;
                font-style: italic;
                color: white;
                margin: 1rem 0;
              }

              .nav {
                display: block;

                .nav-tabs {
                  margin: 0 auto;
                  padding: 0 16px;
                  width: auto;
                  max-width: 100%;
                  height: auto;
                  min-height: 36px;
                  padding: 0;
                  display: flex;
                  flex-wrap: wrap;
                  justify-content: center;
                  gap: 10px;

                  > a {
                    height: 36px;
                    padding: 0 10px;
                    line-height: 36px;
                    border-radius: 4px;
                    background: #ffffff45;
                    font-size: 20px;
                    color: white;
                    margin-right: 0;
                    border: none;
                    white-space: nowrap;
                  }

                  .active {
                    background: #826efe;
                    color: white;
                  }

                  // 五个入口在窄屏下更紧凑，避免标签换行过多
                  @media (max-width: 768px) {
                    gap: 8px;

                    > a {
                      padding: 0 8px;
                      font-size: 16px;
                    }
                  }
                }
              }

              .tab-content {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;

                // 官方画廊、我的图片、我的视频共用同一套网格样式
                #gallary-image,
                #my-image,
                #my-video {
                  width: 100%;

                  .unlock {
                    width: calc(100% - 40px);
                    height: 70px;
                    margin: 20px auto 0 auto;
                    display: flex;
                    align-items: center;
                    justify-content: center;

                    img {
                      max-width: 100%;
                      max-height: 100%;
                    }
                  }

                  // 加载 / 失败 / 空数据提示
                  .my-media-state {
                    padding: 24px 0 0 0;
                    text-align: center;
                    font-size: 16px;
                    color: rgba(255, 255, 255, 0.65);

                    p {
                      margin: 0 0 12px 0;
                    }
                  }

                  .media-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    grid-gap: 20px;
                    padding: 20px 0 40px 0;

                    .add-image-card {
                      background: rgba(255, 255, 255, 0.06);
                      border: 2px dashed rgba(255, 255, 255, 0.25);
                      display: flex;
                      align-items: center;
                      justify-content: center;

                      .add-image-inner {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 8px;

                        .add-icon {
                          font-size: 56px;
                          font-weight: 300;
                          color: rgba(255, 255, 255, 0.6);
                          line-height: 1;
                        }

                        .add-text {
                          font-size: 18px;
                          color: rgba(255, 255, 255, 0.5);
                        }
                      }
                    }

                    .add-image-card:hover {
                      background: rgba(255, 255, 255, 0.1);
                      border-color: rgba(255, 255, 255, 0.4);
                    }

                    .item {
                      width: 100%; // 宽度跟父元素走
                      aspect-ratio: 3 / 4; // 宽:高 = 3:4
                      border-radius: 16px;
                      position: relative;
                      overflow: hidden;
                      background: rgba(255, 255, 255, 0.06);

                      > img,
                      > video {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        display: block;
                      }

                      // 生成中：封面 + 蒙层 + 转圈 + 进度
                      &.pending-media .pending-media-mask {
                        position: absolute;
                        inset: 0;
                        z-index: 10;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        background: rgba(12, 8, 20, 0.6);
                        backdrop-filter: blur(2px);
                        -webkit-backdrop-filter: blur(2px);
                        color: #fff;
                      }

                      .pending-media-spinner {
                        width: 34px;
                        height: 34px;
                        border: 3px solid rgba(255, 255, 255, 0.25);
                        border-top-color: #ffcc66;
                        border-radius: 50%;
                        animation: pending-media-spin 0.8s linear infinite;
                      }

                      .pending-media-text {
                        font-size: 14px;
                        font-weight: 600;
                      }

                      // 我的视频：封面上的播放标识
                      .video-play-badge {
                        width: 48px;
                        height: 48px;
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        background: rgba(0, 0, 0, 0.5);
                        backdrop-filter: blur(11px);
                        color: white;
                        z-index: 10;

                        svg {
                          width: 24px;
                          height: 24px;
                        }
                      }

                      .mask {
                        width: 100%;
                        height: 100%;
                        position: absolute;
                        top: 0;
                        left: 0;
                        background: rgba(0, 0, 0, 0.2);
                        backdrop-filter: blur(8px);
                        z-index: 9;

                        img {
                          max-width: 90px;
                          max-height: 66px;
                          position: absolute;
                          top: 50%;
                          left: 50%;
                          transform: translate(-50%, -50%);
                        }
                      }

                      .make-it-move {
                        position: absolute;
                        bottom: 10px;
                        left: 50%;
                        transform: translateX(-50%);
                        display: flex;
                        align-items: center;
                        background: rgba(0, 0, 0, 0.47);
                        padding: 5px 10px;
                        border-radius: 100px;
                        backdrop-filter: blur(11px);
                        z-index: 10;

                        img {
                          width: 22px;
                          height: 22px;
                        }

                        span {
                          font-size: 12px;
                          font-weight: 600;
                          white-space: nowrap;
                          margin-left: 4px;
                          color: white;
                        }
                      }
                    }
                  }
                }

                #role-play {
                  .role-play {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    grid-auto-rows: 256px;
                    padding: 20px 0 50px 0;
                    gap: 50px;

                    @media (max-width: 768px) {
                        display: flex ;
                        flex-direction: column;
                        justify-content: center ;
                        align-items: center ;
                    }

                    .role-play-item {
                      width: 100%;
                      height: 200px;
                      margin: 15px 0;
                      position: relative;

                      @media (max-width:768px) {
                        width: 80%;
                      }
                      .role-play-item-box {
                        width: 100%;
                        height: 200px;

                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        background-color: #323344;
                        border-radius: 16px;

                        .item-box-left {
                          width: auto;
                          height: 100%;

                          background-color: #4c3f8c;
                          border-radius: 16px;

                          .left-img-box {
                            width: 100%;
                            height: 100%;
                            border: 2px solid #fff;
                            border-radius: 16px;
                            transform: rotate(-10deg);

                            img {
                              width: 100%;
                              height: 100%;
                              object-fit: cover;
                              border-radius: 16px;
                            }
                          }
                        }

                        .item-box-right {
                          flex: 1;
                          height: 100%;
                          border-radius: 0 10px 10px 0;
                          padding: 15px 15px 30px 20px;

                          .role-play-item-name {
                            color: #fff;
                            font-size: 16px;
                            font-weight: 500;

                            img {
                              max-width: 20px;
                              max-height: 20px;
                              margin-left: 5px;
                            }
                          }

                          .role-play-item-tags {
                            display: flex;
                            flex-wrap: wrap;
                            margin-top: 5px;

                            .item {
                              display: inline-block;
                              background-color: #6357b5;
                              border-radius: 8px;
                              margin: 0 5px 5px 0;
                              font-size: 12px;
                              padding: 2px 5px;
                            }
                          }

                          .role-play-item-intro {
                            display: -webkit-box;
                            -webkit-box-orient: vertical;
                            line-clamp: 3;
                            -webkit-line-clamp: 3;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            // line-height: 1.5;
                            font-size: 12px;
                          }

                          .role-play-item-btn {
                            // position: absolute;
                            // left: 50%;
                            // bottom: 0;
                            // width: 120px;
                            // height: 40px;
                            width: 60%;
                            margin-top: 15px;
                            // margin-left: auto;
                            // margin-right: auto;
                            padding: 10px 10px;

                            background: linear-gradient(to right, #9d74fe, #814fff);
                            border-radius: 8px;
                            display: flex;
                            align-items: center;
                            justify-content: center;

                            color: #fff;
                            font-size: 12px;
                            font-weight: 500;
                          }
                        }
                      }
                    }
                  }
                }

                #your-persona {
                  padding-top: 20px;
                  padding-bottom: 80px;

                  .persona-tips {
                    width: 100%;
                    color: #ccc;
                    font-size: 12px;
                    margin: 15px 0;
                  }

                  .setName {
                    width: 100%;
                    height: 40px;
                    border-radius: 20px;
                    padding: 0 16px;
                    background: var(--tab_select_color, #5f576b);
                    color: #8e888f;
                    margin-top: 10px;
                    margin-bottom: 10px;
                    position: relative;
                    display: flex;
                    align-items: center;

                    input {
                      color: white;
                      width: 100%;
                      height: 100%;
                      line-height: 40px;
                      padding-right: 44px;
                    }

                    .char-count {
                      position: absolute;
                      right: 16px;
                      top: 50%;
                      transform: translateY(-50%);
                      color: #8e888f;
                      font-size: 12px;
                      pointer-events: none;
                    }
                  }

                  .gender {
                    margin-bottom: 20px;
                    width: 100%;

                    .tit {
                      line-height: 20px;
                      color: white;
                      font-weight: 700;
                      font-size: 16px;
                      margin: 10px 0;
                    }

                    .gender-group {
                      width: 100%;
                      display: flex;
                      flex-wrap: wrap;

                      .gender-item {
                        display: flex;
                        align-items: center;
                        margin-bottom: 10px;
                        margin-right: 20px;

                        .gender-doat {
                          width: 16px;
                          height: 16px;
                          border: 1px solid #fff;
                          border-radius: 50%;
                        }

                        .active {
                          background-color: #fff;
                        }

                        .gender-name {
                          color: #fff;
                          margin: 0 10px;
                          font-weight: 500;
                        }

                        img {
                          max-width: 20px;
                          max-height: 20px;
                        }
                      }
                    }
                  }

                  .persona {
                    .tit {
                      line-height: 20px;
                      color: white;
                      font-weight: 700;
                      font-size: 16px;
                      margin-bottom: 10px;
                    }

                    .persona-input-wrap {
                      position: relative;

                      textarea {
                        width: 100%;
                        height: 105px;
                        border-radius: 8px;
                        background: #5f576b;
                        padding: 10px;
                        padding-bottom: 22px;
                        overflow: auto;
                        margin-bottom: 12px;
                        color: #fff;
                      }

                      .textarea-count {
                        position: absolute;
                        right: 10px;
                        bottom: 22px;
                        color: #8e888f;
                        font-size: 12px;
                        pointer-events: none;
                      }
                    }
                  }

                  .save {
                    width: 60%;
                    height: 39px;
                    line-height: 39px;
                    border-radius: 8px;
                    background: linear-gradient(93.06deg, #9d74fe 0.21%, #814fff 98.89%);
                    font-weight: 700;
                    font-size: 18px;
                    text-align: center;
                    margin-top: 30px;
                    margin-left: auto;
                    margin-right: auto;
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  @keyframes role-skeleton-shimmer {
    100% {
      transform: translateX(100%);
    }
  }

  .home-hidden {
    height: 100vh;
    overflow: hidden;
  }

  .login {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;
    transform: all 0.5s;
  }

  // ---------- 创建入口弹窗：编辑此角色 / 创建新角色 / 取消 ----------
  .create-dialog-mask {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(15, 6, 23, 0.72);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .create-dialog {
    width: 320px;
    max-width: 100%;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    background: #20182e;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  }

  .create-dialog-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .create-dialog-btn {
    width: 100%;
    min-height: 52px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 14px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    color: #fff;
    cursor: pointer;
    transition: background-color 0.2s ease, opacity 0.2s ease, transform 0.2s ease;

    &:active {
      transform: scale(0.98);
    }

    // 编辑此角色：次级按钮，半透明底
    &.is-edit {
      background: rgba(255, 255, 255, 0.1);
    }

    &.is-edit:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    // 创建新角色：主操作，用主题紫和上面拉开层级
    &.is-create {
      background: linear-gradient(135deg, #826efe, #a48bff);
    }

    &.is-create:hover {
      opacity: 0.9;
    }
  }

  // 取消单独一行，加一条分隔线弱化处理
  .create-dialog-footer {
    padding-top: 14px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  .create-dialog-cancel {
    width: 100%;
    min-height: 46px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 14px;
    background: transparent;
    color: #bba9d8;
    font-size: 15px;
    cursor: pointer;
    transition: color 0.2s ease, background-color 0.2s ease;

    &:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.06);
    }
  }

  @media (max-width: 767px) {
    .create-dialog {
      width: 100%;
      padding: 16px;
      border-radius: 18px;
    }

    .create-dialog-btn {
      min-height: 48px;
      font-size: 15px;
    }

    .create-dialog-cancel {
      min-height: 42px;
      font-size: 14px;
    }
  }

  // 弹窗淡入淡出
  .create-dialog-fade-enter-active,
  .create-dialog-fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .create-dialog-fade-enter-from,
  .create-dialog-fade-leave-to {
    opacity: 0;
  }

  // 生成中卡片的转圈
  @keyframes pending-media-spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
