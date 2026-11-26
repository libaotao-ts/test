<template>
  <!-- 点击复制于区域的图片第一个弹出这个 -->
  <div class="create-clone" :class="[isBelow ? 'create-clone-below' : '']">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu"></side-menu>

    <!-- 顶部栏 -->
    <div class="top-message">
      <img
        @click="safeBack()"
        class="back-arrow pointer"
        src="@/assets/pic/back-arrow.png"
        alt=""
      />
    </div>

    <div class="create-clone-content">

      <!-- 左侧人物信息 -->
      <div class="clone-content" v-if="curClone" :class="[isBelow ? 'clone-content-below' : '']">
        <div class="chat-main-avatar">
          <img :src="curClone.avatar" :alt="t('chat.avatarAlt')" v-if="curClone.avatar" />
          <img :src="curClone.cover" :alt="t('chat.avatarAlt')" v-else />
          <p>{{ curClone.name || curClone.theme }}</p>
        </div>
        <div class="clone-title">{{ t('create.opening') }}</div>
        <div class="clone-box">
          <div class="clone-text">{{ curClone.greeting || '' }}</div>
        </div>
        <div class="clone-title" v-if="curClone.bio">{{ t('chat.intro') }}</div>
        <div class="clone-box" v-if="curClone.bio">
          <div class="clone-text">{{ curClone.bio || '' }}</div>
        </div>
        <div class="clone-title" v-if="curClone.description">{{ t('create.personality') }}</div>
        <div class="clone-box" v-if="curClone.description">
          <div class="personality-scroll">
            <div class="clone-text personality-text" v-for="i in personText(curClone.description)">
              {{ i }}
            </div>
          </div>
        </div>
        <div class="create-submit-btn pointer" @click="clickCreate">{{ t('create.create') }}</div>
      </div>

      <!-- 右侧人物信息 -->
      <div class="clone-right" v-if="curClone && !isBelow">
        <div class="sidebar-body">
          <div class="mt-0 right_sidebar_logo">
            <!-- 角色头像 -->
            <figure class="avatar avatar-xl">
              <img :src="curClone.cover" :alt="t('chat.imageAlt')" />
            </figure>
            <!-- 角色信息 -->
            <div class="chat-member-details">
              <div class="member-details">
                <ul>
                  <li class="info-name">
                    <div class="left">
                      {{ curClone.name || curClone.theme }}
                      <img :src="genderImg(curClone.gender)" alt="" />
                    </div>
                  </li>
                  <li class="intro text-ellipsis">
                    <span>{{ t('chat.intro') }}</span>
                    {{ curClone.bio }}
                  </li>
                  <li class="tags">
                    <div class="item" v-for="(item, index) in curClone.personality" :key="index">
                      {{ item }}
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- 其他clone模版 -->
        <div class="right-group">
          <div class="role-play-item" v-for="i in ocArr">
            <!-- 模版box -->
            <div class="role-play-item-box">
              <!-- 左侧图片 -->
              <div class="item-box-left">
                <div class="left-img-box"><img v-lazyload="i.cover" alt="" /></div>
              </div>
              <!-- 右侧信息 -->
              <div class="item-box-right">
                <!-- 角色名字 -->
                <div class="role-play-item-name">
                  <p>{{ i.name || i.theme }}</p>
                  <img :src="genderImg(i.gender)" alt="" />
                </div>
                <!-- 角色标签 -->
                <div class="role-play-item-tags">
                  <div class="item" v-for="(item, index) in (Array.isArray(i.personality) ? i.personality : (i.personality ? [i.personality] : [])).slice(0, 2)" :key="index">
                    {{ item }}
                  </div>
                </div>
                <!-- 角色介绍 -->
                <div class="role-play-item-intro">
                  {{ i.bio }}
                </div>
                  <!-- 使用按钮 -->
                <div class="role-play-item-btn pointer" @click="clickClone(i, ocArr)">
                  {{ i.chat_count }} {{ t('create.used') }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { safeBackNavigate } from '@/utils/navigation-back'
import { queryCharacter } from '@/utils/api'
import { useMediaQuery } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { defineEmits, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

useSetFontSize()

const isBelow = useMediaQuery('(max-width: 767px)')
const isShowSide = ref(false)
const router = useRouter()
const store = useCharacterInfo()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const { t } = useI18n()
const emit = defineEmits(['back', 'clone'])
const route = useRoute()

const safeBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'create'
  })
}

const clickBack = () => {
  router.back()
}

//获取数据
// onMounted(() => {
//   if (route.query.curClone) {
//     curClone.value = JSON.parse(route.query.curClone)
//   }
//   if (route.query.ocArr) {
//     ocArr.value = JSON.parse(route.query.ocArr)
//   }
// })
const curClone = ref(null)
const ocArr = ref([])

const readClonePreview = () => {
  try {
    const raw = sessionStorage.getItem('create-clone-preview')
    if (!raw) return null
    const preview = JSON.parse(raw)
    const characterId = String(route.query.characterId || '')
    if (characterId && String(preview.characterId || preview.character?.uuid || preview.character?.character_id || preview.character?.id || '') !== characterId) return null
    return preview
  } catch (error) {
    console.warn('读取复制预览数据失败:', error)
    return null
  }
}

const normalizeCloneCharacter = (data) => {
  if (!data || typeof data !== 'object') return null
  return {
    ...data,
    uuid: String(data.uuid || data.character_id || data.id || ''),
    name: data.name || data.theme || '',
    theme: data.theme || data.name || '',
    avatar: data.avatar || data.cover || '',
    cover: data.cover || data.avatar || '',
    gender: String(data.gender || 'female').toLowerCase(),
    greeting: data.greeting || '',
    bio: data.bio || data.intro || '',
    description: data.description || '',
    personality: Array.isArray(data.personality)
      ? data.personality
      : (data.personality ? [data.personality] : [])
  }
}

const applyCloneCharacter = (data) => {
  const normalized = normalizeCloneCharacter(data)
  if (normalized) curClone.value = normalized
}

const applyCloneList = (list) => {
  ocArr.value = (Array.isArray(list) ? list : [])
    .map(normalizeCloneCharacter)
    .filter(Boolean)
}

const initData = async() => {
  const characterId = String(route.query.characterId || '')
  const preview = readClonePreview()
  // 首帧优先读 sessionStorage，保证点击后立即进入预览页，不被 store 恢复阻塞。
  if (preview?.character) applyCloneCharacter(preview.character)
  if (preview?.characters?.length) applyCloneList(preview.characters)

  if (!curClone.value && store.curClone && (!characterId || String(store.curClone.uuid || store.curClone.character_id || store.curClone.id || '') === characterId)) {
    applyCloneCharacter(store.curClone)
  }
  if (!ocArr.value.length && store.ocArr?.length) applyCloneList(store.ocArr)

  // 后台恢复 store，仅在页面仍没有数据时补充。
  await store.$hydrate()
  await mainStore.$hydrate?.()
  if (!curClone.value) {
    if (store.curClone && (!characterId || String(store.curClone.uuid || store.curClone.character_id || store.curClone.id || '') === characterId)) {
      applyCloneCharacter(store.curClone)
    } else if (route.query.curClone) {
      try {
        applyCloneCharacter(JSON.parse(route.query.curClone))
      } catch (error) {
        console.warn('解析复制模板参数失败:', error)
      }
    }
  }
  if (!ocArr.value.length) {
    if (store.ocArr?.length) {
      applyCloneList(store.ocArr)
    } else if (route.query.ocArr) {
      try {
        applyCloneList(JSON.parse(route.query.ocArr))
      } catch (error) {
        console.warn('解析复制模板列表参数失败:', error)
      }
    }
  }

  if (!curClone.value && characterId && user.value?.user_id) {
    try {
      const res = await queryCharacter({
        userId: user.value.user_id,
        characterId: [characterId]
      })
      const info = Array.isArray(res) ? res[0] : null
      if (info?.uuid) {
        applyCloneCharacter(info)
        store.curClone = info
      }
    } catch (error) {
      console.error('获取复制模板详情失败:', error)
    }
  }
}
watch(
  () => route.query,
  () => {
    initData()
  },
  { deep: true, immediate: true }
)

// 处理人物文本
const personText = (str) => {
  if (str) {
    const arr = str.split('\n')
    const result = arr.slice(0, 6)
    if (arr.length > 6) {
      result[5] = result[5] + '...'
    }
    return result
  } else {
    return ''
  }
}

// 性别icon
const genderImg = (data) => {
  const str = data.toLowerCase()
  return require(`@/assets/pic/${str}.png`)
}

// 点击克隆
// const clickClone = (data) => {
//   emit('clone', data, ocArr.value)
// }
const clickClone = (data, arr) => {
  store.curClone = data
  store.ocArr = arr
  curClone.value = data
  ocArr.value = arr
}


// 创建oc数据跳转到create-center创作中心页
const clickCreate = async() => {
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  try {
  // 重新拉取模板最新数据，拿到新的签名 URL（旧的签名 URL 可能已过期）
    let freshData = curClone.value
    try {
      const res = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [curClone.value?.uuid]
      })
      const info = Array.isArray(res) ? res[0] : null
      if (info?.uuid) {
        freshData = normalizeCloneCharacter({ ...curClone.value, ...info })
      }
    } catch (error) {
      console.warn('重新拉取模板数据失败，使用原数据:', error)
    }

    store.setCloneData(freshData)
    try {
      sessionStorage.removeItem('create-clone-preview')
    } catch {
      // ignore storage cleanup errors
    }
    // 透传来源页，保证创建页的返回按钮回到最初进入的位置
    const returnTo = typeof route.query.returnTo === 'string' ? route.query.returnTo : route.fullPath
    router.push({
      path: '/create-center',
      query: {
        action: 'clone',
        returnTo
      }
    })
    emit('back')
  } finally {
    loading.close()
  }
}


// 去除本身
// const filterOc = () => {
//   const newArr = props.ocArr.filter(item => item.uuid !== props.curClone.uuid)
//   return newArr
// }
</script>

<style lang="scss" scoped>
  .create-clone {
    position: relative;
    display: flex;
    background-color: #20182e;

    ::-webkit-scrollbar:horizontal {
      width: 0;
      height: 0;
      display: none;
    }

    ::-webkit-scrollbar {
      width: 0;
      height: 0;
      display: none;
    }

    .top-message {
      position: fixed;
      top: 0;
      right: 0;
      left: 200px;
      z-index: 10;
      padding-right: 15px;

      .back-arrow {
        margin-left: 20px;
      }
    }

    .sidebar-menu {
      z-index: 1000;
    }

    .sidebar-mask {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(0, 0, 0, 0.5); /* 半透明黑色背景 */
      z-index: 98; /* 比侧边栏(99)低，比内容高 */
      animation: fadeIn 0.3s ease;
    }

    .top-message {
      position: fixed;
      top: 0;
      right: 0;
      z-index: 999;
      width: 100%;
      height: 70px;
      background-color: #20182e;
      display: flex;
      align-items: center;
      justify-content: flex-start;

      &:dir(rtl) {
        left: auto;
        right: 200px;
      }

      img {
        width: 20px;
        height: 20px;
      }
    }

    .create-clone-content {
      flex: 1;
      margin-left: 200px;
      // min-height: 100vh;
      max-height: 1200px;
      display: flex;
      position: relative;
      padding: 0 15px;
      padding-top: 70px;
      overflow: hidden;

      &:dir(rtl) {
        margin-left: unset;
        margin-right: 200px;
      }
    }

    .back-btn {
      position: absolute;
      top: 20px;
      left: 20px;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    .clone-content {
      flex: 1;
      padding: 0 20px;
      overflow: auto;
      .chat-main-avatar {
        width: 200px;
        border-radius: 50%;
        margin: 20px auto;
        margin-top: 0;
        padding-top: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;

        img {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          object-fit: cover;
          object-position: center top;
        }

        p {
          font-size: 18px;
          font-weight: 700;
          color: #fff;
          margin-top: 5px;
          text-align: center;
        }
      }

      .clone-title {
        color: #fff;
        font-size: 20px;
        font-weight: bold;
        font-style: italic;
        text-decoration: underline;
      }

      .clone-box {
        width: 100%;
        padding: 10px 25px;
        border-radius: 20px;
        background-color: #332940;
        margin: 20px 0;

        .clone-text {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 4;
          overflow: hidden;
          text-overflow: ellipsis;
          color: #b3a6bf;
        }
      }

      .create-submit-btn {
        width: 60%;
        height: 56px;
        color: #fff;
        background: linear-gradient(to right, #9d74fe, #814fff);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 18px;
        border-radius: 8px;
        margin: auto;
        margin-bottom: 20px;
      }

      .personality-scroll {
        max-height: 200px;
        overflow: auto;

        .personality-text {
          display: block;
          overflow: visible;
        }
      }

      .personality-scroll::-webkit-scrollbar {
        width: 6px;
        height: 6px;
        display: block;
      }

      .personality-scroll::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.3);
        border-radius: 3px;
      }

      .personality-scroll::-webkit-scrollbar-track {
        background: transparent;
      }
    }

    .clone-content-below {
      padding: 0 20px;
    }

    .clone-right {
      padding: 15px;
      height: 100vh;
      width: 360px;
      background-color: #1c1427;
      overflow: auto;

      .sidebar-body {
        padding: 0;
      }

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

      .right-group {
        padding-top: 5px;
        padding-left: 5px;
        padding-right: 5px;
        padding-bottom: 30px;

        .role-play-item {
          width: 100%;
          margin: 30px 0;

          .role-play-item-box {
            width: 100%;
            display: flex;
            align-items: stretch;
            background-color: #323344;
            border-radius: 16px;

            .item-box-left {
              width: 120px;
              flex-shrink: 0;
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
              display: flex;
              flex-direction: column;
              border-radius: 0 10px 10px 0;
              padding: 10px 15px;
              overflow: hidden;

              .role-play-item-name {
                color: #fff;
                font-size: 18px;
                font-weight: 500;
                display: flex;
                align-items: center;

                p {
                  display: -webkit-box;
                  -webkit-box-orient: vertical;
                  -webkit-line-clamp: 2;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  margin-bottom: 0;
                }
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
                  padding: 5px;
                }
              }

              .role-play-item-intro {
                display: -webkit-box;
                -webkit-box-orient: vertical;
                -webkit-line-clamp: 2;
                overflow: hidden;
                text-overflow: ellipsis;
                font-size: 14px;
                line-height: 1.4;
                max-height: calc(1.4em * 2);
                flex-shrink: 0;
              }

              .role-play-item-btn {
                width: auto;
                min-width: 120px;
                max-width: 100%;
                height: 34px;
                margin-top: 8px;
                align-self: center;
                flex-shrink: 0;
                background: linear-gradient(to right, #9d74fe, #814fff);
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #fff;
                font-weight: 500;
                font-size: 12px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                padding: 0 8px;
              }
            }
          }
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-clone {
      .create-clone-content {
        margin-left: 0;

        &:dir(rtl) {
          margin-right: 0;
        }
      }

      .top-message {
        left: 0;

        &:dir(rtl) {
          left: auto;
          right: 0;
        }
      }
    }
  }
</style>
