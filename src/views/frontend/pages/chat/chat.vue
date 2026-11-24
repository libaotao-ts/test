<template>
  <div class="main-wrapper">
    <div class="content">
      <side-menu class="sidebar-menu"></side-menu>

      <chat-sidebar class="chat-sidebar" v-if="showChatSidebar"></chat-sidebar>

      <chat-content class="chat-content"></chat-content>
    </div>
  </div>
</template>

<script setup>
import { computed, onActivated, onDeactivated } from 'vue'
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import { useCharacterInfo } from '@/store/info/index.ts'
import { queryCharacter } from '@/utils/api'
import { getSavedChatNickname } from '@/utils/persona'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { watch } from 'vue'

const setStore = settingStore()
const isMobel = useMediaQuery('(max-width: 767px)')
const mainStore = useMainStore()
const characterStore = useCharacterInfo()
const { user } = storeToRefs(mainStore)
const { character } = storeToRefs(characterStore)

// 进入聊天界面时检查是否已设置昵称：通过 characterGroups 返回的 user_role.name 判断
const checkNickname = async() => {
  // 剧场 → 聊天模式不是新开聊天，不触发新人设引导
  if (characterStore.chat?.isStorySession) return
  const userId = user.value?.user_id
  const characterId = character.value?.uuid
  if (!userId || !characterId) return
  try {
    const res = await queryCharacter({ userId, characterId: [characterId] })
    const info = Array.isArray(res) ? res[0] : null
    const nickname = info?.user_role?.name?.trim() || getSavedChatNickname(userId)
    // 昵称为空则弹创建人设/昵称弹窗
    if (!nickname) {
      setStore.personaDialogSource = 'first-open'
      setStore.personaDialogMode = 'choice'
      setStore.showPersonaCreate = true
    }
  } catch (error) {
    console.error('检查昵称失败:', error)
  }
}

watch(
  () => character.value?.uuid,
  (characterId) => {
    if (characterId && user.value?.user_id) checkNickname()
  },
  { immediate: true }
)

// 手机端会话列表以浮层形式展示在聊天页内，桌面端仍是常驻侧栏
const showChatSidebar = computed(() =>
  isMobel.value ? setStore.mobileChatGroupOpen : setStore.showChatGroup
)

// 进入聊天页时手机端收起会话列表浮层；右侧人设栏的开合状态跨路由原样保留 ——
// 离开时是打开的，回来就还是打开的；离开时是收起的，回来自然也还是收起。
// 只在聊天页重新激活时处理，聊天页内部切换角色不会触发路由切换。
const resetMobileChatPanels = () => {
  if (!isMobel.value) return
  setStore.mobileChatGroupOpen = false
}

onActivated(resetMobileChatPanels)

// 离开聊天页时只收起手机端会话列表浮层。
// 右侧人设栏刻意不动：去角色主页 / 创作页再返回时，用户希望看到和离开前一样的界面。
// 临时挂进 chatArr 的剧场会话不在这里清理：去剧场是聊天页的正常分支，用户会返回；
// 清理统一放在 App.vue 的路由监听里（离开「聊天 ↔ 剧场」链路后才移除）。
onDeactivated(() => {
  setStore.mobileChatGroupOpen = false
})

// 全局注册的组件直接使用，无需导入
</script>

<style lang="scss" scoped>
  .main-wrapper {
    height: 100dvh;
    .content {
      display: flex;
    }
  }

  @media (max-width: 767px) {
    .main-wrapper {
      position: fixed;
      inset: 0;
      overflow: hidden;
    }

    .content {
      width: 100%;
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }
  }

  // @media (min-width: 768px) {
  //   .chat-sidebar {
  //     margin-left: 200px;
  //   }
  // }

  @media (min-width:768px) {
    .main-wrapper{
      padding-left: 210px;
      &:dir(rtl) {
        padding-left: 0;
        padding-right: 210px;
      }
    }
  }
</style>
