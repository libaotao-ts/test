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
import { uploadImageGenerateText } from '@/utils/api'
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
  // 先写入一次性会话数据，create-clone 首帧可同步读取，不依赖 IndexedDB hydration。
  // 这是跨路由传递预览数据的兜底；接口详情仍会在预览页中刷新。
  try {
    sessionStorage.setItem('create-clone-preview', JSON.stringify({
      character: data,
      characters: arr,
      characterId
    }))
  } catch (error) {
    console.warn('保存复制预览数据失败:', error)
  }

  store.curClone = data
  store.ocArr = arr
  const clonePath = route.params.lang ? `/${route.params.lang}/create-clone` : '/create-clone'
  router.push({
    path: clonePath,
    query: { returnTo: route.fullPath, characterId }
  })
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
    height: 100%;
    background-color: #20182e;

    .top-message {
      left: 200px;
      &:dir(rtl) {
        left: auto;
        right: 200px;
      }
    }

    .content {
      margin-left: 220px;
      &:dir(rtl) {
        margin-left: unset;
        margin-right: 220px;
      }
      width: 100%;
      position: relative;
      padding: 0 15px;
      padding-top: 70px;

      @media (max-width: 767px) {
        padding-top: 100px;
      }
      .header {
        margin-top: 5px;
        height: 320px;
        border: 1px solid #5f576b;
        border-radius: 24px;
        position: relative;
        overflow: hidden;

        .create-bg {
          width: 100%;
          height: 100%;
          background-image: url('@/assets/pic/create-topimg3.png');
          background-size: cover;
          background-repeat: no-repeat;
          background-position: 0% center;
          position: relative;

          .banner-copy {
            position: absolute;
            top: 44px;
            left: 56px;
            max-width: 58%;
            pointer-events: none;
          }

          .banner-title {
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
            font-weight: 800;
            font-size: 30px;
            line-height: 1.1;
            color: #ffffff;
            text-shadow: 0 0 12px rgba(121, 228, 255, 0.55), 0 0 20px rgba(163, 109, 255, 0.45);
          }

          .banner-subtitle {
            margin: 18px 0 0;
            font-size: 15px;
            line-height: 1.25;
            color: #9C93A9;
            max-width: 95%;
          }
        }

        .create-entries {
          position: absolute;
          left: 56px;
          bottom: 40px;
          z-index: 2;
          display: flex;
          align-items: stretch;
          gap: 14px;
        }

        .entry-card {
          display: flex;
          align-items: center;
          gap: 14px;
          width: 280px;
          padding: 14px 16px;
          border: 0;
          border-radius: 18px;
          font: inherit;
          text-align: start;
          color: #fff;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;

          @media (hover: hover) {
            &:hover {
              transform: translateY(-2px);
            }
          }

          .entry-icon {
            flex: none;
            width: 44px;
            height: 44px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;

            svg {
              width: 24px;
              height: 24px;
            }
          }

          .entry-copy {
            display: flex;
            flex-direction: column;
            gap: 6px;
            min-width: 0;
          }

          .entry-title {
            font-size: 17px;
            font-weight: 700;
            line-height: 1.2;
          }

          .entry-desc {
            font-size: 12px;
            line-height: 1.35;
            font-weight: 400;
          }
        }

        // 图生文 / 自定义：两个入口共用同一套深色半透明样式（原自定义卡片的样式）
        .entry-card-image,
        .entry-card-custom {
          background: rgba(43, 37, 56, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(6px);

          .entry-icon {
            background: rgba(139, 92, 246, 0.24);
            color: #c9b8ff;
          }

          .entry-desc {
            color: #b9b2c6;
          }

          @media (hover: hover) {
            &:hover {
              box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
              filter: brightness(1.08);
            }
          }
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-page {
      .content {
        margin-left: 0;
        &:dir(rtl) {
          margin-right: 0;
        }

        .header {
          height: 220px;

          .create-bg {
            background-position: 50% center;

            .banner-copy {
              top: 24px;
              left: 20px;
              max-width: 62%;
            }

            .banner-title {
              font-size: 14px;
              gap: 2px;
            }

            .banner-subtitle {
              max-width: 75%;
              margin-top: 10px;
              font-size: 10px;
              line-height: 1.2;
            }
          }

          .create-entries {
            left: 24px;
            right: 24px;
            bottom: 14px;
            gap: 8px;
          }

          .entry-card {
            flex: 1;
            width: auto;
            min-width: 0;
            gap: 6px;
            padding: 8px;
            border-radius: 12px;

            .entry-icon {
              width: 28px;
              height: 28px;
              border-radius: 8px;

              svg {
                width: 16px;
                height: 16px;
              }
            }

            .entry-copy {
              gap: 2px;
            }

            .entry-title {
              font-size: 11px;
              line-height: 1.2;
            }

            // 移动端保留副标题，放在入口标题下方；缩小字号避免挤高按钮
            .entry-desc {
              display: block;
              font-size: 8px;
              line-height: 1.2;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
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
