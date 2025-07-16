<template>
  <div class="banner-character pointer" @click="clickBannerImg">
    <div class="img"><img :src="character.cover" alt=""></div>
    <div class="name">{{ character.name }}</div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useCharacterInfo } from '@/store/info'
import { storeToRefs } from 'pinia'
import { ElLoading } from 'element-plus'
import { quarySku, userChat } from '@/utils/api'
import { useMainStore } from '@/store/main'
// import { parseActionParams } from '@/utils/utils'

const mainStore = useMainStore()
const characterStore = useCharacterInfo()
const router = useRouter()
const { chatArr } = storeToRefs(characterStore)
const { user } = storeToRefs(mainStore)

const props = defineProps({
  character: {
    type: Object,
    required: true
  },
  obj: {
    type: Object,
    required: true
  }
})

const chat2Character = (character) => {
  toChatFn(character)
}

const isCurrentShowImg = obj => obj.isCurrent

const clickBannerImg = () => {
  console.log("obj", props.character)
  if (isCurrentShowImg(props.obj)) {
    chat2Character(props.character)
  }
}

const preConversationIsSameCharacter = (preChatCharacter, curChatCharacter) => {
  return preChatCharacter.uuid === curChatCharacter.uuid
}

const createChatData = async (character, loading) => {
  try {
    const res = await userChat({
      userId: user.value?.user_id,
      character: character.uuid
    })
    console.log('init chat 响应:', res)
    const obj = {
      info: character,
      init: res,
      messages: [],
      ts: new Date()
    }
    characterStore.addChat(obj)
    characterStore.setCharacter(character)
    characterStore.changeChat(obj, 0)
    router.push('/chat')
  } catch (error) {
    console.error('init chat 请求失败:', error)
  } finally {
    loading?.close()
  }
}

const isPayCharacter = async (character) => {
  const loading = ElLoading.service({
    lock: false,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const res = await quarySku({
      userId: user.value?.user_id,
      sku: character.sku
    })
    console.log('isPayCharacter 响应:', res)
    if (res.paid) {
      createChatData(character, loading)
    } else {
      // const obj = parseActionParams(res.action)
      // const matches = obj.title.match(/\d+/g) // 匹配所有连续数字
      // const number = matches ? Number(matches[0]) : null // 转换为数字类型
    }
  } catch (error) {
    console.error('isPayCharacter 请求失败:', error)
  } finally {
    loading.close()
  }
}

// Copy from chat-content.vue
const toChatFn = (data) => {
  if (chatArr.value.length) {
    const preChatCharacterIx = characterStore.curConversationIx
    if (Number.isInteger(preChatCharacterIx) && preChatCharacterIx > -1 && preChatCharacterIx < chatArr.value.length) {
      const preChatCharacter = chatArr.value[preChatCharacterIx].info
      if (preConversationIsSameCharacter(preChatCharacter, data)) {
        router.push('/chat')
      } else {
        // 上一次聊天的角色和当前角色不一致，查找可能的聊天记录
        const index = chatArr.value.findIndex(item => item.info.uuid === data.uuid)
        if (index > -1) {
          characterStore.setCharacter(data)
          characterStore.changeChat(chatArr.value[index], index)
          router.push('/chat')
        } else {
          isPayCharacter(data)
        }
      }
    } else {
      isPayCharacter(data)
    }
  } else {
    isPayCharacter(data)
  }
}
</script>

<style lang="scss" scoped>
.banner-character {
  width: 250px;
  height: 300px;
  position: relative;

  .img {
    width: 100%;
    height: 100%;

    img {
      max-width: 100%;
      max-height: 100%;
    }
  }

  .name {
    position: absolute;
    left: 11px;
    bottom: 30px;
    width: 80%;
    background-color: rgba(255, 255, 255, 0.8);
    transform: rotate(1deg);
    padding: 0 15px;
    color: #000;
    font-weight: 500;
    font-size: 18px;
    text-align: center;
  }
}
</style>
