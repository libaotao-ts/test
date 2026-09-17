<template>
  <div class="create-center">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu"></side-menu>

    <div class="create-center-container" :class="[isBleow ? 'create-center-container-bleow' : '']">
      <!-- 顶部栏 -->
      <div class="top-message">
        <img
          @click="safeBack()"
          class="back-arrow pointer"
          src="@/assets/pic/back-arrow.png"
          alt=""
        />
      </div>
      <!-- 创造盒子 -->
      <div class="create-center-box">
        <!-- 角色名 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.characterName') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-input">
          <input
            type="text"
            :placeholder="$t('create.characterNamePlaceholder')"
            class="form-control"
            maxlength="50"
            v-model="name"
          />
          <div class="input-count">{{ name ? name.length : 0 }}/50</div>
        </div>

        <!-- 角色性别 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.genderImmutable') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-gender">
          <div class="create-gender-item pointer" @click="gender = 'male'">
            <div class="doat" :class="gender === 'male' ? 'active' : ''">
              <el-icon size="10" color="#000" v-if="gender === 'male'"><Select /></el-icon>
            </div>
            <div class="gender-item-name">{{ $t('create.male') }}</div>
          </div>
          <div class="create-gender-item pointer" @click="gender = 'female'">
            <div class="doat" :class="gender === 'female' ? 'active' : ''">
              <el-icon size="10" color="#000" v-if="gender === 'female'"><Select /></el-icon>
            </div>
            <div class="gender-item-name">{{ $t('create.female') }}</div>
          </div>
          <div class="create-gender-item pointer" @click="gender = 'non-binary'">
            <div class="doat" :class="gender === 'non-binary' ? 'active' : ''">
              <el-icon size="10" color="#000" v-if="gender === 'non-binary'"><Select /></el-icon>
            </div>
            <div class="gender-item-name">{{ $t('create.nonBinary') }}</div>
          </div>
        </div>

        <!-- 角色图片 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.characterPhoto') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-info">
          {{ $t('create.photoFormatTips') }}
        </div>
        <div class="create-tips">
          {{ $t('create.uploadPolicyTips') }}
        </div>
        <div class="create-photo" :class="[isBleow ? 'create-photo-mobel' : '']">
          <div
            class="create-select-item pointer"
            @click="uploadImg"
            :class="[isBleow ? 'create-photo-bleow' : '']"
          >
            <div class="cover-img" v-if="cover"><img :src="cover" alt="" /></div>
            <div class="default-photo" v-else>
              <div class="upload-icon"><img src="@/assets/pic/upload.png" alt="" /></div>
              <div class="default-photo-text">{{ $t('create.setCoverImage') }}</div>
            </div>
          </div>
          <div
            class="create-select-item pointer"
            @click="uploadImg"
            :class="[isBleow ? 'create-photo-bleow' : '']"
          >
            <div class="avatar-img" v-if="avatar"><img :src="avatar" alt="" /></div>
            <div class="default-photo" v-else>
              <div class="upload-icon"><img src="@/assets/pic/upload.png" alt="" /></div>
              <div class="default-photo-text">{{ $t('create.setAvatarImage') }}</div>
            </div>
          </div>
          <button
            type="button"
            class="create-select-item generate-with-ai"
            data-testid="generate-with-ai"
            @click="openAiCreation"
          >
            <span class="generate-with-ai-icon" aria-hidden="true">✦</span>
            <strong>{{ t('create.generateWithAi') }}</strong>
            <small>{{ t('create.openAiCreation') }}</small>
          </button>
        </div>

        <!-- 角色标签 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.characterTags') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-tags">
          <div class="create-tags-title">
            {{ $t('create.tagsPrompt') }}
          </div>
          <div class="create-tags-group">
            <div v-for="i in tags" :key="i" class="tags-group-item pointer">
              <el-icon @click="removeTag(i)">
                <CloseBold />
              </el-icon>
              {{ i }}
            </div>
          </div>
          <div class="create-add-tags pointer" @click="clickAddTags">+ {{ $t('create.addTags') }}</div>
          <div class="create-tags-container" v-if="showTags">
            <div class="select-tags-title">
              {{ $t('create.selectTagsTitle', { count: tags.length, max: 10 }) }}
              <el-icon
                size="16"
                class="right-icon pointer"
                :class="{ rotated: isExpanded }"
                @click="toggleIcon"
              >
                <ArrowRightBold />
              </el-icon>
            </div>
            <template v-if="isExpanded">
              <div
                v-for="i in tagsArr"
                :key="i.name"
                class="select-tags-item pointer"
                :class="tags.includes(i.name) ? 'active' : ''"
                @click="clickTags(i)"
              >
                <div class="select-doat" :class="tags.includes(i.name) ? 'active' : ''">
                  <el-icon size="14" color="#000" v-if="tags.includes(i.name)"><Select /></el-icon>
                </div>
                <div class="select-name">{{ i.name }}</div>
                <div class="select-right">
                  <img src="@/assets/pic/fire.png" alt="" />
                  <span>{{ i.count }}</span>
                </div>
              </div>
            </template>
          </div>
        </div>

        <!-- 角色介绍 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.intro') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-aiwrite info-textarea" @click.stop="focusTextarea($event)">
          <el-input
            v-model="intro"
            type="textarea"
            :autosize="{ minRows: 5 }"
            :placeholder="$t('create.introPlaceholder')"
          />
          <div class="ai-write-btn pointer ai-writer" @click.stop="clickAiWrite(0)">
            <span>{{ $t('create.aiWriter') }}</span>
          </div>
        </div>

        <!-- 角色性格 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.personality') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>

        <div class="create-info" style="margin-bottom: 15px">
          {{ $t('create.personalityGuide') }}
        </div>

        <div class="create-aiwrite" @click.stop="focusTextarea($event)">
          <el-input
            v-model="personality"
            type="textarea"
            :autosize="{ minRows: 3, maxRows: 8 }"
            :placeholder="$t('create.personalityPlaceholder')"
          />
          <div class="ai-write-btn pointer" @click.stop="clickAiWrite(1)">
            <span>{{ $t('create.aiWriter') }}</span>
          </div>
        </div>

        <!-- 开场语 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.opening') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-info" style="margin-bottom: 15px">
          {{ $t('create.openingGuide') }}
        </div>
        <div class="create-aiwrite" @click.stop="focusTextarea($event)">
          <el-input
            v-model="greeting"
            type="textarea"
            :autosize="{ minRows: 3 }"
            :placeholder="$t('create.openingPlaceholder')"
          />
          <div class="ai-write-btn pointer" @click.stop="clickAiWrite(2)">
            <span>{{ $t('create.aiWriter') }}</span>
          </div>
        </div>

        <!-- 角色可见性 -->
        <div class="create-title">
          <div class="create-text">{{ $t('create.visibility') }}</div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <div class="create-visibility">
          <div class="create-visibility-item">
            <div
              class="visibility-doat pointer"
              :class="isPublic ? 'active' : ''"
              @click="isPublic = true"
            >
              <el-icon color="#000" v-if="isPublic">
                <Check />
              </el-icon>
            </div>
            <div class="visibility-name">{{ $t('create.visibilityPublic') }}</div>
          </div>
          <div class="create-visibility-item">
            <div
              class="visibility-doat pointer"
              :class="isPublic ? '' : 'active'"
              @click="isPublic = false"
            >
              <el-icon color="#000" v-if="!isPublic">
                <Check />
              </el-icon>
            </div>
            <div class="visibility-name">{{ $t('create.visibilityPrivate') }}</div>
          </div>
          <div class="create-visibility-info">
            {{ $t('create.visibilityGuide') }}
          </div>
        </div>

        <div class="create-bottom-btn">
          <div class="create-submit-btn pointer" @click="submit">
            {{ isEditMode ? $t('create.update') : $t('create.create') }}
          </div>
          <div class="create-cancle-btn pointer" @click="cancle">{{ $t('create.cancel') }}</div>
        </div>
      </div>
    </div>
  </div>
  <ImgCorpper
    v-model:dialogVisibleCorpper="dialogVisibleCorpper"
    @confirm="imgConfirm"
    :imgUrl="imgUrl"
  ></ImgCorpper>
</template>

<script setup>
import ImgCorpper from '@/components/mine/img-corpper.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useCreateCharacterDraftStore } from '@/store/createCharacterDraft'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { addOcCharacter, getAiText, getTags, updateOcCharacter, uploadImage } from '@/utils/api'
import { base64ToFile } from '@/utils/global'
import { safeBackNavigate } from '@/utils/navigation-back'
import { useFileDialog, useMediaQuery } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

useSetFontSize()

const isBleow = useMediaQuery('(max-width: 767px)')
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const draftStore = useCreateCharacterDraftStore()
const { user } = storeToRefs(mainStore)
const { cloneData } = storeToRefs(store)
const action = inject('actionDialog') // action弹窗
const router = useRouter()
const { t } = useI18n()

const safeBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'create'
  })
}

const name = ref('')
const gender = ref('')
const imgUrl = ref('')
const avatar = ref('')
const cover = ref('')
const intro = ref('')
const personality = ref('')
const greeting = ref('')
const tags = ref([])
const isPublic = ref(true)
const tagsArr = ref([])
const showTags = ref(false)
const isExpanded = ref(true)
const dialogVisibleCorpper = ref(false)
const originFile = ref(null)
const coverUrl = ref('')
const avatarUrl = ref('')

const editingCharacterId = computed(() =>
  route.query.action === 'edit' ? String(route.query.characterId || cloneData.value?.uuid || '') : ''
)
const isEditMode = computed(() => Boolean(editingCharacterId.value))

const restoreDraft = ({ draft, selectedGeneration }) => {
  name.value = draft.name || ''
  gender.value = draft.gender || ''
  avatar.value = draft.avatar || ''
  cover.value = draft.cover || ''
  intro.value = draft.intro || ''
  personality.value = draft.personality || ''
  greeting.value = draft.greeting || ''
  tags.value = Array.isArray(draft.tags) ? [...draft.tags] : []
  isPublic.value = typeof draft.isPublic === 'boolean' ? draft.isPublic : true
  coverUrl.value = draft.coverUrl || ''
  avatarUrl.value = draft.avatarUrl || ''

  if (selectedGeneration?.url) {
    cover.value = selectedGeneration.url
    avatar.value = selectedGeneration.url
    coverUrl.value = selectedGeneration.url
    avatarUrl.value = selectedGeneration.url
  }
}

const fillFormFromCharacter = (character) => {
  if (!character) return

  name.value = character.name || character.theme || ''
  gender.value = character.gender || ''
  avatar.value = character.avatar || ''
  cover.value = character.cover || ''
  intro.value = character.bio || ''
  tags.value = Array.isArray(character.personality) ? [...character.personality] : []
  personality.value = character.description || ''
  greeting.value = character.greeting || ''
  avatarUrl.value = character.avatar || ''
  coverUrl.value = character.cover || ''
}

onMounted(() => {
  const returnContext = draftStore.takeReturnContext(user.value?.user_id || '')
  getTagsList()

  if (returnContext?.draft) {
    restoreDraft(returnContext)
  } else if (
    (route.query.action === 'clone' || route.query.action === 'edit') &&
    cloneData.value
  ) {
    fillFormFromCharacter(cloneData.value)
  }
})

const openAiCreation = () => {
  const token = draftStore.saveDraft(user.value?.user_id || '', {
    name: name.value,
    gender: gender.value,
    avatar: avatar.value,
    cover: cover.value,
    intro: intro.value,
    personality: personality.value,
    greeting: greeting.value,
    tags: [...tags.value],
    isPublic: isPublic.value,
    coverUrl: coverUrl.value,
    avatarUrl: avatarUrl.value
  })
  router.push({
    name: 'ai-creation-image',
    params: { lang: route.params.lang },
    query: { source: 'create-center', draftToken: token }
  })
}

const toggleIcon = () => (isExpanded.value = !isExpanded.value)

const { open, files } = useFileDialog({
  multiple: false,
  accept: 'image/png, image/jpeg'
})

watch(files, (value) => {
  if (!value.length) return
  if (value[0].type !== 'image/png' && value[0].type !== 'image/jpeg') {
    action({
      title: t('common.warning'),
      message: t('create.imageFormatInvalid'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (value[0].size > 5 * 1025 * 1024) {
    action({
      title: t('common.warning'),
      message: t('create.imageSizeTooLarge'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  } else {
    originFile.value = value[0]
    const reader = new FileReader()
    reader.readAsDataURL(value[0])
    reader.onload = () => {
      imgUrl.value = reader.result
      dialogVisibleCorpper.value = true
    }
  }
})

const uploadImg = () => {
  open()
}

const imgConfirm = async(data) => {
  if (data) {
    const loading = ElLoading.service({
      lock: true,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })

    const file = base64ToFile(data, new Date().getTime())
    const formData = new FormData()
    formData.append('image', file)

    const coverFile = new FormData()
    coverFile.append('image', originFile.value)

    try {
      const res = await uploadImage(formData)
      if (res.url) {
        avatarUrl.value = res.url
      }

      const res2 = await uploadImage(coverFile)
      if (res2.url) {
        coverUrl.value = res2.url
      }

      if (imgUrl.value) {
        cover.value = imgUrl.value
      }

      if (data) {
        avatar.value = data
      }
      loading.close()
      dialogVisibleCorpper.value = false
    } catch (error) {
      dialogVisibleCorpper.value = false
      console.log('uploadImage 错误:', error)
      loading.close()
    }
  } else {
    dialogVisibleCorpper.value = false
    action({
      title: t('create.uploadErrorTitle'),
      message: t('create.uploadValidImage'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  }
}

const focusTextarea = (event) => {
  const container = event.currentTarget
  const textarea = container.querySelector('textarea')
  if (textarea) {
    textarea.focus()
  }
}

// 点击add tags
const clickAddTags = () => {
  showTags.value = true
  isExpanded.value = true
}

// 获取tags列表
const getTagsList = async() => {
  try {
    const res = await getTags()
    console.log('get 响应:', res)
    if (Array.isArray(res) && res.length > 0) {
      tagsArr.value = res
    }
  } catch (error) {
    console.log('get 错误:', error)
  }
}

// 选择标签
const clickTags = (data) => {
  const index = tags.value.findIndex((item) => item === data.name)
  if (index === -1) {
    if (tags.value.length < 10) {
      tags.value.push(data.name)
    }
  } else {
    tags.value.splice(index, 1)
  }
}

// 删除标签
const removeTag = (data) => {
  const index = tags.value.findIndex((item) => item === data)
  if (index !== -1) {
    tags.value.splice(index, 1)
  }
}

// 点击AI生成文字
const clickAiWrite = (type) => {
  const data = {
    type: type + '',
    text: ''
  }
  if (type === 0) {
    data.text = intro.value
  } else if (type === 1) {
    data.text = personality.value
  } else if (type === 2) {
    data.text = greeting.value
  }

  if (!data.text.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.aiWriteNeedDetails'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  // 后端只认 text，将角色名与性别拼进 text 作为上下文，避免 AI 重新编造名字或性别
  const contextParts = []
  if (name.value.trim()) {
    contextParts.push(`Character name: ${name.value.trim()}`)
  }
  if (gender.value) {
    contextParts.push(`Gender: ${gender.value}`)
  }
  if (contextParts.length) {
    data.text = `${contextParts.join('. ')}. ${data.text}`
  }

  aiWrite(data)
}

// ai生成文字
const aiWrite = async(data) => {
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const abortController = new AbortController()
  const timeoutId = setTimeout(() => {
    abortController.abort()
  }, 30000)

  try {
    const res = await getAiText(
      {
        type: data.type,
        text: data.text
      },
      {
        timeout: 30000,
        maxRetry: 0,
        signal: abortController.signal,
        silent: true
      }
    )
    clearTimeout(timeoutId)
    console.log('get 响应:', res)
    if (res) {
      if (res === 'Generation failed, please try again.') {
        action({
          title: t('create.sorry'),
          message: t('create.generationFailedTryAgain'),
          type: 'fail',
          confirmText: t('common.ok')
        })
        return
      }

      if (data.type === '0') {
        intro.value = res
      } else if (data.type === '1') {
        personality.value = res
      } else if (data.type === '2') {
        greeting.value = res
      }
    } else {
      action({
        title: t('create.aiWriteErrorTitle'),
        message: t('create.aiWriteFailedNeedDetails'),
        type: 'fail',
        confirmText: t('common.ok')
      })
    }
    loading.close()
  } catch (error) {
    clearTimeout(timeoutId)
    console.log('get 错误:', error)
    loading.close()
    action({
      title: t('create.sorry'),
      message: t('create.generationFailedTryAgain'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  }
}

// 提交创建
const submit = async() => {
  if (!name.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterName'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!gender.value) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterGender'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!cover.value) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterBackground'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!tags.value.length) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterTags'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!intro.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterDescription'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!personality.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterPersonality'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (personality.value.trim().length < 10) {
    action({
      title: t('common.warning'),
      message: t('create.needPersonalityMin10'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!greeting.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterGreeting'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  const obj = {
    userId: user.value.user_id,
    name: name.value,
    gender: gender.value,
    avatar: avatarUrl.value,
    cover: coverUrl.value,
    intro: intro.value,
    personality: personality.value,
    greeting: greeting.value,
    tags: tags.value,
    is_public: isPublic.value
  }

  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    // 编辑：带上 uuid 调更新接口；新建：走创建接口
    const editingId = editingCharacterId.value
    const res = editingId
      ? await updateOcCharacter({ ...obj, uuid: editingId })
      : await addOcCharacter(obj)
    const isSuccess = editingId ? Boolean(res?.success) : Boolean(res?.uuid)

    if (isSuccess) {
      draftStore.clearDraft(user.value?.user_id || '')
      const result = action({
        title: t('common.success'),
        message: editingId ? t('create.updateSuccess') : t('create.createSuccess'),
        type: 'success',
        confirmText: t('common.ok')
      })
      if (result) {
        if (editingId) {
          // 更新成功后回到角色详情页看结果（详情页会重新拉一次接口）
          router.push({
            name: 'character',
            params: {
              lang: route.params.lang,
              characterId: editingId
            }
          })
        } else {
          localStorage.setItem('character', JSON.stringify(res))
          router.push({
            path: '/create',
            query: {
              action: 'create'
            }
          })
        }
      }
    } else {
      action({
        title: t('common.error'),
        message: editingId ? t('create.updateFailedTryAgain') : t('create.createFailedTryAgain'),
        type: 'fail',
        confirmText: t('common.ok')
      })
    }
    loading.close()
  } catch (error) {
    console.log('get 错误:', error)
    loading.close()
  }
}

// 取消创建
const cancle = async() => {
  const res = await action({
    title: t('create.tips'),
    message: t('create.cancelWillDiscard'),
    type: 'confuse',
    confirmText: t('common.yes')
  })
  if (!res) return
  router.push({ name: 'home', params: { lang: route.params.lang } })
}
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }

  .create-center {
    display: flex;
    height: 100vh;
    background-color: #20182e;

    .top-message {
      position: fixed;
      top: 0;
      right: 0;
      left: 200px;
      &:dir(rtl) {
        left: 0;
        right: 200px;
      }
      z-index: 10;
      width: 100%;
      height: px2rem(70);
      background-color: #20182e;
      display: flex;
      align-items: center;
      justify-content: flex-start;

      .back-arrow {
        margin-left: 20px;
      }

      img {
        width: 20px;
        height: 20px;
      }
    }

    .create-center-container {
      margin-left: 200px;
      &:dir(rtl) {
        margin-left: unset;
        margin-right: 200px;
      }
      width: 100%;
      padding: 0 20px;

      .back-btn {
        width: 20px;
        height: 20px;
        margin-top: 20px;
        margin-left: 20px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .create-center-box {
        width: 100%;
        margin-top: px2rem(70);
        padding-bottom: 50px;

        .create-title {
          display: flex;
          margin: 20px 0;

          .create-text {
            color: #fff;
            margin-right: 10px;
            font-size: 18px;
          }

          img {
            width: 20px;
            height: 20px;
          }
        }

        .create-input {
          width: 100%;
          height: 50px;
          background-color: #463e52;
          border-radius: 12px;
          margin: 20px 0;
          padding: 0 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;

          input {
            width: 85%;
            height: 100%;
            border: none;
            background: transparent;
            color: #fff;
          }

          .input-count {
            margin-right: 10px;
            color: #b3a6bf;
          }
        }

        .create-gender {
          display: flex;
          align-items: center;
          margin: 20px 0;

          .create-gender-item {
            height: 36px;
            border-radius: 18px;
            background-color: #463e52;
            padding: 5px 20px;
            display: flex;
            align-items: center;
            margin-right: 20px;

            .doat {
              width: 12px;
              height: 12px;
              border-radius: 50%;
              border: 1px solid #d9d9d9;
              margin-right: 5px;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .active {
              background-color: #fff;
            }
          }
        }

        .create-info {
          color: #b3a6bf;
          margin-top: 10px;

          span {
            color: #826efe;
          }
        }

        .create-tips {
          color: rgba(172, 172, 173, 0.7);
          margin-top: 20px;
          font-size: 14px;
        }

        .create-photo {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 24px;
          margin-top: 30px;

          .create-select-item {
            width: 200px;
            height: 200px;
            background-color: #463e52;
            border-radius: 20px;
            border: 1px dashed #826efe;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 26px;

            .cover-img {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;

              img {
                max-width: 100%;
                max-height: 100%;
                object-fit: cover;
                border-radius: 20px;
              }
            }

            .avatar-img {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;

              img {
                max-width: 100%;
                max-height: 100%;
                border-radius: 20px;
              }
            }

            .default-photo {
              display: flex;
              flex-direction: column;
              align-items: center;

              .upload-icon {
                img {
                  width: 50px;
                  height: 50px;
                }
              }

              .default-photo-text {
                color: #b3a6bf;
                margin-top: 20px;
                text-align: center;
              }
            }
          }

          .create-photo-bleow {
            width: 48%;
            margin-right: 0;
          }

          .generate-with-ai {
            flex-direction: column;
            gap: 10px;
            margin-right: 0;
            border-style: solid;
            border-color: rgba(183, 143, 255, 0.7);
            background:
              radial-gradient(circle at 25% 20%, rgba(244, 198, 128, 0.2), transparent 44%),
              linear-gradient(145deg, #4f337b, #291d48 72%);
            color: #ffffff;
            font: inherit;
            text-align: center;

            .generate-with-ai-icon {
              color: #f4c680;
              font-size: 42px;
              line-height: 1;
              text-shadow: 0 0 24px rgba(194, 147, 255, 0.65);
            }

            strong {
              font-size: 17px;
            }

            small {
              color: #cdbfe2;
              font-size: 13px;
            }
          }
        }

        .create-photo-mobel {
          justify-content: space-between;
        }

        .create-tags {
          width: 100%;
          height: auto;
          padding: 20px 40px;
          background-color: #463e52;
          border-radius: 20px;

          .create-tags-title {
            color: #b3a6bf;
            margin-bottom: 15px;
          }

          .create-tags-group {
            width: 100%;
            display: flex;
            flex-wrap: wrap;

            .tags-group-item {
              display: inline-block;
              padding: 3px 15px;
              border-radius: 18px;
              background-color: #665096;
              margin-right: 15px;
              margin-bottom: 10px;
              display: flex;
              align-items: center;

              img {
                max-width: 16px;
                max-height: 16px;
                margin-left: 5px;
              }
            }

            .tags-group-item:hover {
              background-color: #826efe;
            }
          }

          .create-add-tags {
            width: 100%;
            background-color: #362d42;
            border-radius: 10px;
            height: 50px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            margin-top: 20px;
            margin-bottom: 10px;
          }

          .create-tags-container {
            width: 100%;
            margin-top: 20px;

            .select-tags-title {
              color: #fff;
              margin-bottom: 20px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding: 0 5px;
              font-size: 16px;

              .right-icon {
                transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
              }

              .rotated {
                transform: rotate(90deg);
              }
            }

            .select-tags-item {
              width: 100%;
              height: 50px;
              display: flex;
              align-items: center;
              padding: 0 25px;
              background-color: #362d42;
              border-radius: 10px;
              margin-bottom: 10px;

              .select-doat {
                width: 18px;
                height: 18px;
                border-radius: 50%;
                border: 1px solid #d9d9d9;
                display: flex;
                align-items: center;
                justify-content: center;
              }

              .active {
                background-color: #fff;
              }

              .select-name {
                color: #fff;
                margin-left: 15px;
                font-size: 16px;
              }

              .select-right {
                margin-left: auto;
                display: flex;
                align-items: center;

                img {
                  max-width: 20px;
                  max-height: 20px;
                }

                span {
                  color: #fff;
                  margin-left: 10px;
                }
              }
            }

            .select-tags-item:hover {
              background-color: rgba(102, 79, 151, 0.4);
            }

            .active {
              background-color: #665096;
            }
          }
        }

        .create-visibility {
          width: 100%;
          height: auto;
          padding: 20px 40px;
          background-color: #463e52;
          border-radius: 20px;

          .create-visibility-item {
            display: flex;
            align-items: center;
            margin-bottom: 12px;

            .visibility-doat {
              width: 16px;
              height: 16px;
              border-radius: 50%;
              border: 1px solid #d9d9d9;
              margin-right: 15px;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .active {
              background-color: #9367fe;
              border: none;
            }
          }

          .create-visibility-info {
            background-color: #362d42;
            border-radius: 10px;
            padding: 20px;
            font-size: 14px;
            color: #b3a6bf;
            margin-top: 30px;
          }
        }

        .create-aiwrite {
          width: 100%;
          min-height: 150px;
          display: flex;
          flex-direction: column;

          padding:20px 10px;
          background-color: #463e52;
          border-radius: 20px;

          :deep(.el-textarea) {
            border: none !important;
            box-shadow: none !important;
          }

          :deep(.el-textarea__inner) {
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            background: transparent;
            font-size: 16px;
            color: #fff;
            resize: none;
          }

          textarea {
            width: 100%;
            min-height: 80px;
            border: none;
            border-radius: 10px;
            background: transparent;
            font-size: 16px;
            color: #fff;
            resize: none;
          }

          textarea::placeholder {
            color: #b3a6bf;
          }

          .ai-write-btn {
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            align-self: flex-end;
            margin-top: auto;
            z-index: 10;
            padding: 0 16px;
            background: linear-gradient(to right, #9d74fe, #814fff);
            border-radius: 18px;
            span {
              color: #fff;
              font-size: 14px;
              font-weight: 600;
              white-space: nowrap;
            }
          }
        }

        .info-textarea {
          position: relative;

          // .ai-writer {
          //   position: absolute;
          //   bottom: 20px;
          //   right: 20px;
          // }
        }
        .create-bottom-btn {
          margin-top: 20px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: space-between;

          .create-submit-btn {
            width: 40%;
            height: 100%;
            color: #fff;
            background: linear-gradient(to right, #9d74fe, #814fff);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 18px;
            border-radius: 28px;
          }

          .create-cancle-btn {
            width: 40%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 28px;
            background: #463e52;
            color: #fff;
            font-size: 18px;
            font-weight: bold;
          }
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-center {
      .create-center-container {
        margin-left: 0;
        &:dir(rtl) {
          margin-right: 0;
        }

            .create-center-box {
              .create-photo {
                justify-content: space-between;

                .create-select-item {
                  width: calc(50% - 12px);
                  flex-basis: calc(50% - 12px);
                  margin-right: 0;
                }
              }

              .create-gender {
            flex-wrap: wrap;
            gap: 10px;

            .create-gender-item {
              flex: 1;
              min-width: calc(50% - 5px);
              margin-right: 0;
              padding: 5px 12px;
              font-size: 14px;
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
