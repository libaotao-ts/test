<template>
  <div class="chat-right-sidebar-wrapper">
    <!-- Right sidebar -->
    <div class="sidebar-body">
    <div class="mt-0 right_sidebar_logo">
      <!-- 顶部大图 -->
      <figure class="avatar avatar-xl">
        <img :src="displayCharacter.cover || displayCharacter.avatar" :alt="t('chat.imageAlt')" />
      </figure>

      <!-- 具体信息 -->
      <div class="chat-member-details">
        <!-- 角色信息 -->
        <div class="member-details">
          <ul>
            <li class="info-name">
              <div class="left">
                {{ displayCharacter.name || displayCharacter.theme }}
                <img :src="genderImg(displayCharacter.gender)" alt="" />
              </div>
              <div class="pointer" @click="gotoRole">{{ $t('chat.profile') }} ></div>
            </li>
            <li class="intro text-ellipsis">
              <span>{{ $t('chat.intro') }}</span>
              {{ displayCharacter.bio }}
            </li>
            <li class="tags">
              <div class="item" v-for="(item, index) in (displayCharacter.personality || [])" :key="index">
                {{ item }}
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <!-- 栏目 -->
  <div class="right-sidebar-head share-media">
    <div class="about-media-tabs" style="border: none">
      <!-- 选择标签 -->
      <nav class="functional-tabs">
        <div class="nav nav-tabs" id="nav-tab">
          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'gallary' }"
            @click="activeTab = 'gallary'"
            id="nav-home-tab"
            data-bs-toggle="tab"
            href="#gallary-image"
            ref="rightNav1"
          >
            {{ $t('chat.gallery') }}
          </a>
          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'video' }"
            @click="activeTab = 'video'"
            id="nav-video-tab"
            data-bs-toggle="tab"
            href="#video-tab"
          >
            {{ $t('chat.video') }}
          </a>
          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'role' }"
            @click="activeTab = 'role'"
            id="nav-profile-tab2"
            data-bs-toggle="tab"
            href="#role-play"
            v-if="displayCharacter.role_play"
          >
            {{ $t('chat.rolePlay') }}
          </a>
          <a
            class="nav-item nav-link"
            :class="{ active: activeTab === 'persona' }"
            @click="activeTab = 'persona'"
            id="nav-profile-tab3"
            data-bs-toggle="tab"
            href="#your-persona"
          >
            {{ $t('chat.yourPersona') }}
          </a>
        </div>
      </nav>
      <!-- 标签内容 -->
      <div class="tab-content pt-0" id="nav-tabContent">
        <!-- gallery -->
        <div
          class="tab-pane fade show"
          :class="{ active: activeTab === 'gallary' }"
          id="gallary-image"
        >
          <div class="gallary-image">
            <div class="unlock pointer" @click="clickUnlockAll" v-if="isUnlockAllBtn"></div>
            <div class="gallary-container">
              <div
                @click="clickPhoto(i, true, index)"
                class="item pointer"
                v-for="(i, index) in galleryItems"
                :key="i.sku || ('gen-' + index)"
              >
                <div class="mask" v-if="!i.large">
                  <img src="@/assets/pic/unlockimg.png" alt="" />
                </div>
                <img v-lazyload="i.large" alt="" v-if="i.large" />
                <img v-lazyload="i.blur" alt="" v-else />
                <!-- Make it Move button - only on unlocked character photos -->
                <div v-if="i.large && !i.generated" class="make-it-move pointer" @click.stop="makeItMove(i)">
                  <img src="@/assets/pic/move_img.png" alt="">
                  <span>{{ $t('chat.makeItMove') }}</span>
                </div>
                <!-- 删除按钮 -->
                <div class="delete-btn pointer" @click.stop="deleteGalleryItem(i)">×</div>
              </div>
            </div>
          </div>
        </div>

        <!-- video 影片 -->
        <div class="tab-pane fade" :class="{ active: activeTab === 'video' }" id="video-tab">
          <div class="video-container">
            <div
              class="item"
              v-for="(v, index) in generatedVideos"
              :key="'video-' + index"
            >
              <video :src="v.url" controls></video>
              <div class="delete-btn pointer" @click.stop="deleteGenerated(v)">×</div>
            </div>
            <div class="video-empty" v-if="!generatedVideos.length">
              {{ $t('chat.noVideo') }}
            </div>
          </div>
        </div>

        <!-- roleplay  -->
        <div class="tab-pane fade" :class="{ active: activeTab === 'role' }" id="role-play">
          <div class="role-play-item" v-for="i in (displayCharacter.role_play || [])" :key="i.uuid || i.name">
            <div class="role-play-item-box">
              <!-- 左侧图片 -->
              <div class="item-box-left">
                <div class="left-img-box"><img v-lazyload="i.cover" alt="" /></div>
              </div>
              <!-- 右侧内容 -->
              <div class="item-box-right">
                <!-- 角色名 -->
                <div class="role-play-item-name">
                  {{ i.name || i.theme }}
                  <img :src="genderImg(i.gender)" alt="" />
                </div>
                <!-- 角色标签 -->
                <div class="role-play-item-tags">
                  <div class="item" v-for="(item, index) in i.personality" :key="index">
                    {{ item }}
                  </div>
                </div>
                <!-- 角色介绍 -->
                <div class="role-play-item-intro">
                  {{ i.bio }}
                </div>
                <!-- 按钮 -->
                <div class="role-play-item-btn pointer" @click="enterCharacterChatPage(i, chatArr)">
                  {{ $t('chat.startChat') }}
                </div>
              </div>
            </div>

          </div>
        </div>
        <div class="tab-pane fade" :class="{ active: activeTab === 'persona' }" id="your-persona">
          <div class="persona-tips">
            {{ $t('chat.personaTips') }}
          </div>
          <div class="setName">
            <input type="text" class="set-input" v-model.trim="name" :placeholder="$t('chat.yourNickname')" maxlength="18" />
            <span class="char-count">{{ name.length }}/18</span>
          </div>
          <div class="gender">
            <div class="tit">{{ $t('chat.yourGender') }}</div>
            <div class="gender-group">
              <div class="gender-item pointer" @click="gender = 'male'">
                <div class="gender-doat" :class="gender === 'male' ? 'active' : ''"></div>
                <div class="gender-name">{{ $t('create.male') }}</div>
                <img src="@/assets/pic/male.png" alt="" />
              </div>
              <div class="gender-item pointer" @click="gender = 'female'">
                <div class="gender-doat" :class="gender === 'female' ? 'active' : ''"></div>
                <div class="gender-name">{{ $t('create.female') }}</div>
                <img src="@/assets/pic/female.png" alt="" />
              </div>
              <div class="gender-item pointer" @click="gender = 'non-binary'">
                <div class="gender-doat" :class="gender === 'non-binary' ? 'active' : ''"></div>
                <div class="gender-name">{{ $t('create.nonBinary') }}</div>
                <img src="@/assets/pic/non-binary.png" alt="" />
              </div>
            </div>
          </div>
          <div class="persona">
            <div class="tit">{{ $t('chat.yourPersona') }}</div>
            <div class="persona-input-wrap">
              <textarea
                class="set-input"
                :placeholder="$t('chat.yourPersonaPlaceholder')"
                v-model="persona"
                maxlength="300"
              ></textarea>
              <span class="char-count textarea-count">{{ persona.length }}/300</span>
            </div>
          </div>
          <div class="save pointer" @click="clickSave">{{ $t('common.save') }}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- Right sidebar -->

  <!-- Image -->
  <!-- <vue-easy-lightbox
    :visible="visible"
    :index="photoIndex"
    :imgs="lightImg"
    @hide="hideFn()"
    @on-prev="handlePrev"
    @on-next="handleNext"
    style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
  ></vue-easy-lightbox> -->

  <!-- message-box -->
  <UnlockPhoto />
  </div>
</template>

<script setup>
import { enterCharacterChatPage } from '@/shared/char.ts'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { queryCharacter, unlockAllPhoto, updateCharacter, createRawImageTask, userChat } from '@/utils/api'
import { parseActionParams } from '@/utils/global'
import { CONVERSATION_MESSAGE_TYPE } from '@/config/constant.ts'
import { myClickHandler } from '@/views/frontend/pages/group/myFunctions.js'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import defaultGenderIcon from '@/assets/pic/default.png'
import maleIcon from '@/assets/pic/male.png'
import femaleIcon from '@/assets/pic/female.png'
import nonBinaryIcon from '@/assets/pic/non-binary.png'
import * as bootstrap from 'bootstrap'
import { ElLoading, ElMessage } from 'element-plus'
import { logEvent } from '@/utils/logger'
import { storeToRefs } from 'pinia'
import { computed, onActivated, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const { t } = useI18n()
const { character, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)
const props = defineProps({
  runtimeCharacter: {
    type: Object,
    default: () => ({})
  }
})
const displayCharacter = computed(() => props.runtimeCharacter?.uuid ? props.runtimeCharacter : character.value)

// 当前角色的聊天记录（用于提取聊天中生成的图片/视频）
const currentChat = computed(() => {
  return chatArr.value.find(c => c.info?.uuid === displayCharacter.value.uuid) || null
})

// 聊天中生成的图片（taskImg）
const generatedPhotos = computed(() => {
  const messages = currentChat.value?.messages || []
  return messages
    .filter(m => m.taskImg && m.progress === 100 && !m.error)
    .map(m => ({ url: m.taskImg, taskId: m.taskId }))
})

// 聊天中生成的视频（taskVideo）
const generatedVideos = computed(() => {
  const messages = currentChat.value?.messages || []
  return messages
    .filter(m => m.taskVideo && m.progress === 100 && !m.error)
    .map(m => ({ url: m.taskVideo, taskId: m.taskId }))
})

// 相簿展示：角色照片 + 聊天中生成的图片
const galleryItems = computed(() => {
  const photos = (displayCharacter.value.photos || []).map(p => ({ ...p }))
  const generated = generatedPhotos.value.map(g => ({ large: g.url, generated: true, taskId: g.taskId }))
  return [...photos, ...generated]
})

// 删除聊天中生成的照片/视频（本地移除对应消息）
const deleteGenerated = (item) => {
  const chat = currentChat.value
  if (!chat || !item?.taskId) return
  const index = chat.messages.findIndex(m => m.taskId === item.taskId)
  if (index !== -1) {
    store.removeMessageByIndex(index, chat.init.conversation)
  }
}

// 删除角色相簿照片（本地移除，store 同步到 runtime 展示）
const deletePhoto = (item) => {
  const chat = currentChat.value
  if (!chat) return
  store.removePhoto(item, chat.init.conversation)
}

// 删除相簿里的某一项（角色照片或生成的照片）
const deleteGalleryItem = (item) => {
  if (item.generated) {
    deleteGenerated(item)
  } else {
    deletePhoto(item)
  }
}
const visible = ref(false)
const photoIndex = ref(0)
const lightImg = ref(null)
const isUnlockAllBtn = ref(false)
const rightNav1 = ref()
const activeTab = ref('gallary')

// 角色信息
const name = ref('')
const gender = ref('')
const persona = ref('')

const emit = defineEmits(['lockFn', 'PhotoClick', 'startPolling'])
watch(
  () => route.fullPath,
  (newPath, oldPath) => {
    console.log('路由变化:', oldPath, '→', newPath)
    visible.value = false
    emit('lockFn', false)
    activeTab.value = 'gallary' // 重置为默认选项卡
    lightImg.value = null // 清空图片
  }
)
onMounted(() => {
  console.log('displayCharacter.value', displayCharacter.value)
  if (displayCharacter.value.user_role) {
    name.value = displayCharacter.value.user_role?.name || ''
    gender.value = genderToLowerCase(displayCharacter.value.user_role?.gender || '')
    persona.value = displayCharacter.value.user_role?.persona || ''
  }
  checkUnlock()
  if (!displayCharacter.value.uuid) {
    handleClick()
  }

  // 获取第一个选项卡的 DOM 元素
  const firstTabEl = document.querySelector('#nav-tab a:first-child')
  if (firstTabEl) {
    const firstTab = new bootstrap.Tab(firstTabEl)
    firstTab.show()
  }
})

onActivated(() => {
  if (displayCharacter.value.user_role) {
    name.value = displayCharacter.value.user_role?.name || ''
    gender.value = genderToLowerCase(displayCharacter.value.user_role?.gender || '')
    persona.value = displayCharacter.value.user_role?.persona || ''
  }
})

// 监听 photos 变化更新解锁按钮状态（不触发 bootstrap.Tab，避免 fade transition 导致图片重载）
watch(
  () => displayCharacter.value.photos,
  (newVal) => {
    if (newVal?.length) {
      checkUnlock()
      if (displayCharacter.value.user_role) {
        name.value = displayCharacter.value.user_role?.name || ''
        gender.value = genderToLowerCase(displayCharacter.value.user_role?.gender || '')
        persona.value = displayCharacter.value.user_role?.persona || ''
      }
    }
  },
  { deep: true }
)

//图片点击
const clickPhoto = (data, isAll = false, Index = 0) => {
  if (data.large) {
    if (isAll) {
      lightImg.value = galleryItems.value.map((item) => item.large).filter((img) => img)
      photoIndex.value = Index
    } else {
      lightImg.value = [data.large]
      photoIndex.value = 0
    }
    emit('PhotoClick', lightImg.value, photoIndex.value)
  } else {
    setStore.unlockPhotoDialogModel.showFlag = true
    setStore.unlockPhotoDialogModel.coverImg = data.blur
    setStore.unlockPhotoDialogModel.targetSku = data.sku
    setStore.unlockPhotoDialogModel.needPayGems = data?.price || 50
    setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  }

  logEvent('click_photo', {
    characterId: displayCharacter.value.uuid
  })

  // console.log('input--> data', data)
  // if (data.large) {
  //   if (isAll) {
  //     lightImg.value = character.value.photos.map((item) => item.large).filter((img) => img)
  //     photoIndex.value = index
  //   } else {
  //     lightImg.value = [data.large]
  //     photoIndex.value = 0
  //   }
  //   visible.value = true
  //   emit('lockFn', true)
  // } else {
  //   setStore.unlockPhotoDialogModel.showFlag = true
  //   setStore.unlockPhotoDialogModel.coverImg = data.blur
  //   setStore.unlockPhotoDialogModel.targetSku = data.sku
  //   setStore.unlockPhotoDialogModel.needPayGems = data?.price
  //   setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  // }
}

// const hideFn = () => {
//   visible.value = false
//   emit('lockFn', false)
// }

const gotoRole = () => {
  router.push('/character/' + displayCharacter.value.uuid)
}

// 性别icon
const genderImg = (data) => {
  const str = data?.toLowerCase?.() || ''
  const genderIconMap = {
    male: maleIcon,
    female: femaleIcon,
    'non-binary': nonBinaryIcon
  }
  return genderIconMap[str] || defaultGenderIcon
}

// 小写gender
const genderToLowerCase = (data) => {
  if (data) {
    return data.toLowerCase()
  } else {
    return ''
  }
}

// 解锁全部图片
const clickUnlockAll = async() => {
  const skuList = (displayCharacter.value.photos || [])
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
      const res = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [displayCharacter.value.uuid]
      })

      if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
        store.unlockAllPhoto(res[0].photos)
        // 同步解锁状态到聊天消息中的对应图片
        const unlockedPhotos = res[0].photos.filter(p => p.large)
        unlockedPhotos.forEach(photo => {
          store.unlockChatPhoto(photo)
        })
        mainStore.updateUser()
        mainStore.queryUserHistory()
      }
    } else {
      const obj = parseActionParams(res.action)
      if (obj.action === 'action' && obj.type === 'gems') {
        loading.close()
        setStore.showGemsDialog = true
      } else {
        router.push('/store')
        scrollTo(0, 20000)
      }
    }

    console.log(res)
    loading.close()
    logEvent('click_unlock_all_photo', {
      characterId: displayCharacter.value.uuid
    })
  } catch (error) {
    loading.close()
    console.error('unlock 请求失败:', error)
  }
}

// 判断是否还有需要解锁的图片
const checkUnlock = () => {
  const hasLargeNull = (displayCharacter.value.photos || []).some((photo) => photo?.large === null)
  if (hasLargeNull) {
    isUnlockAllBtn.value = true
  } else {
    isUnlockAllBtn.value = false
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
      character: displayCharacter.value.uuid,
      userId: user.value?.user_id,
      info: {
        name: name.value,
        gender: gender.value,
        persona: persona.value
      }
    })
    store.updateCharacterInfo(res)
    console.log("[Response]: ", res)
    loading.close()
  } catch {
    loading.close()
  }
}

// Make it Move - generate video from image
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
    // Ensure conversation exists
    let conversationId = store.chat?.init?.conversation
    if (!conversationId || store.character?.uuid !== displayCharacter.value.uuid) {
      const initChatRes = await userChat({
        userId: user.value.user_id,
        character: displayCharacter.value.uuid
      })
      conversationId = initChatRes.conversation

      // Set current character chat info
      if (store.character?.uuid !== displayCharacter.value.uuid) {
        store.character = { ...displayCharacter.value }
      }
      if (!store.chat?.init || store.chat.init.conversation !== conversationId) {
        store.addChat({
          info: displayCharacter.value,
          init: initChatRes,
          messages: [],
          ts: new Date()
        })
        store.changeChat(conversationId, false)
      }
    }

    // Create video task
    const res = await createRawImageTask({
      id: -1,
      userId: user.value.user_id,
      character: displayCharacter.value.uuid,
      gender: displayCharacter.value.gender,
      image: photo.large,
      type: 'video'
    })

    // Add task message to chat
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

    // 通知 chat-content 启动轮询（sidebar 已在 chat 页面内，onActivated 不会触发）
    emit('startPolling', res.taskId, false)

    // Navigate to chat page
    router.push('/chat')
  } catch (err) {
    loading.close()
    console.error('make it move failed:', err)

    const action = err?.response?.data?.action
    if (action) {
      const obj = parseActionParams(action)
      if (obj.action == 'gems' || obj.type == 'gems') {
        setStore.showGemsDialog = true
      } else {
        router.push('/store')
      }
    } else {
      ElMessage.error(t('chat.makeItMoveFailed'))
    }
  }
}

const handleClick = myClickHandler
// const handlePrev = (oldIndex, newIndex) => {}
// const handleNext = (oldIndex, newIndex) => {}
</script>

<style lang="scss" scoped>
  .sidebar-body {
    padding: 0;
    width: 322px;

    .mt-0.right_sidebar_logo {
      .avatar {
        width: 100%;
        padding-top: 100%;
        position: relative;
        margin: 0;

        > div {
          position: absolute;
          top: 0;
          left: 0;
          z-index: 9;
          width: 100%;
        }

        img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top;
          border-radius: 0;
        }
      }

      .chat-member-details {
        padding: 0 10px;

        .member-details {
          ul {
            .info-name {
              display: flex;
              justify-content: space-between;
              align-items: center;

              .left {
                flex: 1;
                font-size: 22px;
                font-weight: bold;
                margin-right: 20px;

                img {
                  max-width: 22px;
                  max-height: 22px;
                  margin-left: 5px;
                }
              }

              div {
                font-size: 16px;
              }
            }

            .intro {
              line-clamp: 4;
              -webkit-line-clamp: 4;
              line-height: 24px;
              color: #88898f;
              padding-right: 10px;
              margin-top: 10px;

              span {
                font-weight: 700;
                color: #88898f;
              }
            }

            .tags {
              display: flex;
              flex-wrap: wrap;
              margin-top: 10px;

              .item {
                background: #2b2b2b;
                line-height: 25px;
                padding: 5px 18px;
                border-radius: 6px;
                margin: 0 12px 12px 0;
                font-size: 14px;
              }
            }
          }
        }
      }
    }
  }

  .right-sidebar-head {
    // padding: 0 10px !important;

    nav {
      padding: 0 8px;
      .nav {
        width: 100% !important;

        .nav-item {
          margin-right: 5px;
          padding: 5px 10px;
          flex-grow: 1;
          text-align: center;
        }

        .active {
          border-radius: 10px;
        }

        .nav-item:hover {
          border-radius: 10px;
        }
      }
    }

    .tab-content {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      padding-bottom: 15px;

      .unlock {
        width: 322px;
        height: 70px;
        border-radius: 12px;
        background: url('@/assets/pic/unlock.png') no-repeat;
        background-size: cover;
        margin: 20px 0;
      }

      .delete-btn {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.65);
        color: #fff;
        font-size: 16px;
        line-height: 22px;
        text-align: center;
        z-index: 20;
        user-select: none;
      }

      #gallary-image {
        .gallary-image {
          .gallary-container {
            display: grid;
            grid-template-columns: 1fr 1fr;
            grid-auto-rows: 200px;
            gap: 16px;
            margin-top: 20px;
            padding-bottom: 50px;

            .item {
              width: 150px;
              height: 200px;
              width: 150px;
              border-radius: 16px;
              position: relative;
              overflow: hidden;
              margin-bottom: 16px;

              > img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: top;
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
                  width: 77px;
                  height: 46px;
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
      }

      #video-tab {
        .video-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-auto-rows: 200px;
          gap: 16px;
          margin-top: 20px;
          padding-bottom: 50px;

          .item {
            width: 150px;
            height: 200px;
            border-radius: 16px;
            position: relative;
            overflow: hidden;
            margin-bottom: 16px;

            video {
              width: 100%;
              height: 100%;
              object-fit: cover;
              background: #000;
            }
          }

          .video-empty {
            grid-column: 1 / -1;
            text-align: center;
            color: #88898f;
            font-size: 13px;
            padding: 40px 0;
          }
        }
      }

      #role-play {
        padding-top: 5px;
      }

      .role-play-item {
        // width: 322px;
        width: 100%;
        height: 200px;
        margin: 15px 0;
        position: relative;

        .role-play-item-box {
          width: 90%;
          // height: 180px;
          margin-left: auto;
          margin-right: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background-color: #323344;
          border-radius: 16px;

          .item-box-left {
            // width: 120px;
            width: 40%;
            // height: 100%;
            background-color: #4c3f8c;
            border-radius: 16px;
            flex-shrink: 0;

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
            padding: 5px 15px 30px 20px;

            .role-play-item-name {
              color: #fff;
              font-size: 14px;
              line-height: 24px;
              font-weight: 500;

              img {
                max-width: 20px;
                max-height: 20px;
                margin-left: 5px;
              }
            }

            .role-play-item-tags {
              width: 100%;
              display: flex;
              flex-wrap: wrap;
              margin-top: 5px;

              .item {
                width: fit-content;
                height: fit-content;
                padding: 5px;
                border-radius: 8px;
                background-color: #6357b5;
                margin: 0 5px 5px 0;
                font-size: 10px;
              }
              .item:nth-child(n+5){
                display: none;
              }
            }

            .role-play-item-intro {
              display: -webkit-box;
              -webkit-box-orient: vertical;
              line-clamp: 2;
              -webkit-line-clamp: 2;
              overflow: hidden;
              text-overflow: ellipsis;
              line-height: 15px;
              font-size: 12px;
            }

            .role-play-item-btn {
              // position: absolute;
              // right: 40px;
              // bottom: 0;
              margin-top: 5px;
              width: 50%;
              padding: 4px;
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

      #your-persona {
        padding-bottom: 60px;

        .persona-tips {
          width: 292px;
          color: #666666;
          font-size: 12px;
          margin: 15px 0;
        }

        .setName {
          width: 292px;
          height: 40px;
          border-radius: 20px;
          padding: 0 16px;
          background: var(--tab_select_color, #5f576b);
          color: #8e888f;
          margin-top: 10px;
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
          width: 292px;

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
              width: 292px;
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
          width: 290px;
          height: 39px;
          line-height: 39px;
          border-radius: 8px;
          background: linear-gradient(93.06deg, #9d74fe 0.21%, #814fff 98.89%);
          font-weight: 700;
          font-size: 18px;
          text-align: center;
        }
      }
    }
  }
</style>
