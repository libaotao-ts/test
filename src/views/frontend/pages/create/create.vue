<template>
  <div class="create-page">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu" v-model="isShowSide"></side-menu>

    <div class="content">
      <!-- 导航栏   @callParentLogin="changeLoginFn" -->
      <TopMessage
        class="top-message"
        @showSideMenu="isShowSide = true"
      ></TopMessage>

      <!-- 头部：图生文 / 自定义两个创建入口 -->
      <div class="header">
        <div class="create-bg">
          <div class="banner-copy">
            <h2 class="banner-title">
              <span>{{ $t('create.bannerTitle') }}</span>
            </h2>
            <p class="banner-subtitle">
              {{ $t('create.bannerSubtitle') }}
            </p>
          </div>

          <div class="create-entries">
            <!-- 图生文：选一张图，后端解析出角色信息后进入创建表单并回填 -->
            <button type="button" class="entry-card entry-card-image pointer" @click="startImageToText">
              <span class="entry-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="3" />
                  <circle cx="8.5" cy="9.5" r="1.5" />
                  <path d="M21 15.5 16 10.5 7 19.5" />
                </svg>
              </span>
              <span class="entry-copy">
                <strong class="entry-title">{{ $t('create.entryImageToText') }}</strong>
                <small class="entry-desc">{{ $t('create.entryImageToTextDesc') }}</small>
              </span>
            </button>

            <!-- 自定义：进入创建角色表单手动填写 -->
            <button type="button" class="entry-card entry-card-custom pointer" @click="goCreateCenter">
              <span class="entry-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                  <path d="M4 8h5M15 8h5M4 16h9M19 16h1" />
                  <circle cx="12" cy="8" r="2.2" />
                  <circle cx="16" cy="16" r="2.2" />
                </svg>
              </span>
              <span class="entry-copy">
                <strong class="entry-title">{{ $t('create.entryCustom') }}</strong>
                <small class="entry-desc">{{ $t('create.entryCustomDesc') }}</small>
              </span>
            </button>
          </div>
        </div>
      </div>
      <!-- 我的创作+clone区域 -->
      <Creation @clone="clickClone"></Creation>
    </div>

  </div>
</template>

<script setup>
import TopMessage from '@/components/mine/top-message.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { uploadImageGenerateText, queryCharacter } from '@/utils/api'
import { isCompleteImageToTextResponse } from '@/utils/createImageToTextResponse'
import { preloadImageStyles } from '@/utils/imageStyleCache'
import { saveImageToTextPrefill } from '@/utils/createImageToTextPrefill'
import { useFileDialog } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { inject, onActivated, onDeactivated, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import Creation from './creation.vue'

useSetFontSize()

const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const action = inject('actionDialog') // action弹窗
const { t } = useI18n()
const isShowSide = ref(false)

// 进入创作中心时预加载图片风格，创建表单直接复用缓存。
const preloadStyles = () => preloadImageStyles({
  type: 'oc_image',
  character: '',
  userId: user.value?.user_id || '',
  language: route.params.lang || 'en'
}).catch((error) => {
  console.log('图片风格预加载失败:', error)
})

// 创作中心整页滚动：隐藏右侧滚动条（规则见 global.css）。
// 本页被 keep-alive 缓存，离开时是 deactivated 而不是 unmounted，
// 所以 activated/deactivated 上也要挂/摘，避免把样式留给别的页面。
const HIDE_PAGE_SCROLLBAR_CLASS = 'create-page-scrollbar-hidden'
const hidePageScrollbar = () => document.documentElement.classList.add(HIDE_PAGE_SCROLLBAR_CLASS)
const restorePageScrollbar = () => document.documentElement.classList.remove(HIDE_PAGE_SCROLLBAR_CLASS)

watch(user, (value) => {
  if (value) preloadStyles()
}, { immediate: true })

onMounted(() => {
  preloadStyles()
  hidePageScrollbar()
})
onActivated(hidePageScrollbar)
onDeactivated(restorePageScrollbar)
onUnmounted(restorePageScrollbar)

// 进入创建页时带上来源，保证返回按钮能回到当前页面
const goCreateCenter = () => {
  router.push({ path: '/create-center', query: { returnTo: route.fullPath } })
}

const clickClone = async(data, arr) => {
  const characterId = String(data?.uuid || data?.character_id || data?.id || '')
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    let freshData = data
    try {
      const res = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [characterId]
      })
      const info = Array.isArray(res) ? res[0] : null
      if (info?.uuid) freshData = { ...data, ...info }
    } catch (error) {
      console.warn('重新拉取模板数据失败，使用原数据:', error)
    }

    store.curClone = freshData
    store.ocArr = arr
    store.setCloneData(freshData)
    router.push({
      path: '/create-center',
      query: {
        // 只用 action=clone 标记「复制流程」（编辑页据此强制私有）。
        // 不在这里带 source_type：create-center 会把它透传给创建接口，
        // 后端按「复制热门角色」扣 100 钻石；创作中心「复制自」模板原本不收费。
        action: 'clone',
        returnTo: route.fullPath
      }
    })
  } finally {
    loading.close()
  }
}

// ---------- 图生文入口 ----------
// 与创建角色表单里的「图片生成文字」同一套后端解析逻辑：
// 选图 → 解析出角色字段 → 进入创建表单并回填。文件选择器必须由用户点击直接触发。
const { open: openImageFile, files: imageFiles, reset: resetImageFiles } = useFileDialog({
  multiple: false,
  accept: 'image/png, image/jpeg'
})

const startImageToText = () => {
  openImageFile()
}

const generateTextFromImage = async(file) => {
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const formData = new FormData()
    formData.append('image', file)
    formData.append('userId', user.value?.user_id || '')
    formData.append('detect', 'true')
    formData.append('generate_character_card', 'true')

    const res = await uploadImageGenerateText(formData)
    if (!res || !isCompleteImageToTextResponse(res)) {
      action({
        title: t('common.error'),
        message: t('create.imageToTextFailed'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }

    // 解析结果通过 sessionStorage 带到创建表单，表单页读取后回填（见 takeImageToTextPrefill）
    saveImageToTextPrefill(res, user.value?.user_id || '')
    router.push({ path: '/create-center', query: { returnTo: route.fullPath, mode: 'image-to-text' } })
  } catch (error) {
    console.log('图片生成文字 错误:', error)
    action({
      title: t('common.error'),
      message: t('create.imageToTextFailed'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  } finally {
    loading.close()
    resetImageFiles()
  }
}

watch(imageFiles, (value) => {
  if (!value || !value.length) return
  const file = value[0]
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
    action({
      title: t('common.warning'),
      message: t('create.imageFormatInvalid'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    resetImageFiles()
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    action({
      title: t('common.warning'),
      message: t('create.imageSizeTooLarge'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    resetImageFiles()
    return
  }
  generateTextFromImage(file)
})
</script>

<style lang="scss" scoped>
  .create-page {
    position: relative;
    display: flex;
    min-height: 100%;
    background: #120e1e;

    .top-message {
      left: 200px;
      &:dir(rtl) {
        left: auto;
        right: 200px;
      }
    }

    .content {
      width: calc(100% - 220px);
      min-width: 0;
      position: relative;
      margin-left: 220px;
      padding: 70px 32px 0;

      &:dir(rtl) {
        margin-left: unset;
        margin-right: 220px;
      }

      .header {
        height: 276px;
        margin-top: 14px;
        overflow: hidden;
        border: 1px solid rgba(218, 194, 255, 0.13);
        border-radius: 18px;
        box-shadow: 0 18px 40px rgba(4, 1, 12, 0.22);

        .create-bg {
          width: 100%;
          height: 100%;
          position: relative;
          background-image: url('@/assets/pic/create-topimg3.png');
          background-position: center;
          background-size: cover;
          background-repeat: no-repeat;

          &::after {
            content: '';
            position: absolute;
            inset: 0;
            pointer-events: none;
            background: linear-gradient(90deg, rgba(25, 15, 43, 0.3), transparent 62%);
          }

          .banner-copy {
            position: absolute;
            z-index: 1;
            top: 40px;
            left: 34px;
            max-width: 53%;
            pointer-events: none;
          }

          .banner-title {
            display: flex;
            flex-direction: column;
            gap: 5px;
            margin: 0;
            color: #fff;
            font-size: clamp(24px, 2.5vw, 32px);
            font-weight: 800;
            line-height: 1.15;
            letter-spacing: 0.01em;
            text-shadow: 0 3px 16px rgba(41, 11, 82, 0.8);
          }

          .banner-subtitle {
            max-width: 500px;
            margin: 15px 0 0;
            color: rgba(239, 232, 249, 0.72);
            font-size: 13px;
            line-height: 1.55;
          }
        }

        .create-entries {
          display: flex;
          align-items: stretch;
          gap: 12px;
          position: absolute;
          z-index: 2;
          bottom: 30px;
          left: 34px;
        }

        .entry-card {
          display: flex;
          align-items: center;
          width: 256px;
          min-height: 67px;
          gap: 12px;
          padding: 11px 14px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          color: #fff;
          background: rgba(31, 25, 46, 0.88);
          box-shadow: 0 10px 20px rgba(8, 3, 18, 0.2);
          backdrop-filter: blur(8px);
          font: inherit;
          text-align: start;
          cursor: pointer;
          transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;

          &:hover {
            transform: translateY(-2px);
            background: rgba(52, 40, 74, 0.92);
            box-shadow: 0 14px 28px rgba(8, 3, 18, 0.3);
          }

          .entry-icon {
            display: flex;
            flex: none;
            align-items: center;
            justify-content: center;
            width: 39px;
            height: 39px;
            border-radius: 10px;
            color: #cdbbff;
            background: rgba(154, 119, 246, 0.18);

            svg {
              width: 21px;
              height: 21px;
            }
          }

          .entry-copy {
            display: flex;
            min-width: 0;
            flex-direction: column;
            gap: 4px;
          }

          .entry-title {
            overflow: hidden;
            font-size: 14px;
            font-weight: 700;
            line-height: 1.2;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .entry-desc {
            overflow: hidden;
            color: #aaa1bc;
            font-size: 10px;
            line-height: 1.3;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }

  @media (max-width: 1100px) and (min-width: 768px) {
    .create-page .content {
      padding-right: 20px;
      padding-left: 20px;

      .header .create-bg {
        .banner-copy {
          left: 28px;
          max-width: 56%;
        }

        .create-entries {
          left: 28px;
        }

        .entry-card {
          width: 220px;
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-page {
      .content {
        width: 100%;
        margin-left: 0;
        padding: 100px 12px 0;

        &:dir(rtl) {
          margin-right: 0;
        }

        .header {
          height: 220px;
          margin-top: 0;
          border-radius: 14px;

          .create-bg {
            background-position: 58% center;

            .banner-copy {
              top: 22px;
              left: 18px;
              max-width: 62%;
            }

            .banner-title {
              font-size: 16px;
            }

            .banner-subtitle {
              max-width: 90%;
              margin-top: 9px;
              font-size: 9px;
              line-height: 1.4;
            }
          }

          .create-entries {
            right: 14px;
            bottom: 13px;
            left: 14px;
            gap: 7px;
          }

          .entry-card {
            flex: 1;
            width: auto;
            min-width: 0;
            min-height: 55px;
            gap: 6px;
            padding: 7px;
            border-radius: 9px;

            .entry-icon {
              width: 27px;
              height: 27px;
              border-radius: 7px;

              svg {
                width: 15px;
                height: 15px;
              }
            }

            .entry-copy {
              gap: 2px;
            }

            .entry-title {
              font-size: 10px;
            }

            .entry-desc {
              font-size: 7px;
            }
          }
        }
      }

      .top-message {
        left: 0;
        &:dir(rtl) {
          right: 0;
        }
      }
    }
  }
</style>
