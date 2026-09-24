<template>
  <div class="main-wrapper">
    <div class="content">
      <side-menu class="sidebar-menu"></side-menu>

      <chat-sidebar class="chat-sidebar" v-if="!isMobel && setStore.showChatGroup"></chat-sidebar>

      <chat-content class="chat-content"></chat-content>
    </div>
  </div>
</template>

<script setup>
import { settingStore } from '@/store/notPresist'
import { useMainStore } from '@/store/main'
import { useCharacterInfo } from '@/store/info/index.ts'
import { queryCharacter } from '@/utils/api'
import { useMediaQuery } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { onActivated, watch } from 'vue'

const setStore = settingStore()
const isMobel = useMediaQuery('(max-width: 767px)')
const mainStore = useMainStore()
const characterStore = useCharacterInfo()
const { user } = storeToRefs(mainStore)
const { character } = storeToRefs(characterStore)

// 进入聊天界面时检查是否已设置昵称：通过 characterGroups 返回的 user_role.name 判断
const checkNickname = async() => {
  const userId = user.value?.user_id
  const characterId = character.value?.uuid
  if (!userId || !characterId) return
  try {
    const res = await queryCharacter({ userId, characterId: [characterId] })
    const info = Array.isArray(res) ? res[0] : null
    const nickname = info?.user_role?.name
    // 昵称为空则弹创建人设/昵称弹窗
    if (!nickname) {
      setStore.personaDialogSource = 'first-open'
      setStore.personaDialogMode = 'persona'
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

onActivated(() => {
  checkNickname()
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
