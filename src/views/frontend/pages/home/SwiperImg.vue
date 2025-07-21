<template>
  <div class="banner-character pointer" @click="clickBannerImg" @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave">
    <div class="img">
      <SimpleCover :isShow="isShowCover" @coverClick="doNothing" />
      <img :src="character.photos[0].large" alt="">
    </div>
    <div class="description-wrapper" v-show="isShowCover">
      <p class="description-name">{{ character.name }}</p>
      <p class="description">{{ character.bio }}</p>
    </div>
    <div class="title" :class="{ 'is-show-cover': isShowCover }">{{ bannerTitle }}</div>
  </div>
</template>

<script setup lang="ts">
import SimpleCover from '@/components/SimpleCover.vue'
import { useRouter } from 'vue-router'
import { useCharacterInfo } from '@/store/info'
import { storeToRefs } from 'pinia'
import { ElLoading } from 'element-plus'
import { quarySku, userChat } from '@/utils/api'
import { useMainStore } from '@/store/main'
import { computed } from 'vue'
// import { parseActionParams } from '@/utils/utils'

const emit = defineEmits(['slide-hover-enter', 'slide-hover-leave'])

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
  },
  hoverSlideIx: {
    type: Number,
    required: true
  }
})

const bannerTitle = computed(() => {
  return props.hoverSlideIx === props.obj.index ? 'CHAT NOW' : props.character.name
})

const isShowCover = computed(() => {
  return props.hoverSlideIx === props.obj.index && isCurrentShowImg(props.obj)
})

const chat2Character = (character) => {
  toChatFn(character)
}

const isCurrentShowImg = obj => obj.isCurrent

const doNothing = () => {
  console.log('doNothing')
}

const handleMouseEnter = () => {
  if (isCurrentShowImg(props.obj)) {
    emit('slide-hover-enter', props.obj.index)
  }
}

const handleMouseLeave = () => {
  if (isCurrentShowImg(props.obj)) {
    emit('slide-hover-leave', props.obj.index)
  }
}

const clickBannerImg = () => {
  // console.log("swiper3d obj", props.character)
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
  clip-path: polygon(10% 0, 100% 0, 90% 100%, 0 100%);

  .img {
    width: 100%;
    height: 100%;
  }

  --title-height: 35px;
  --title-bottom: 25px;

  .description-wrapper {
    width: 100%;
    position: absolute;
    z-index: 101;
    left: 0;
    bottom: calc(var(--title-bottom) + var(--title-height) + 10px);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    --description-width: 80%;

    .description-name {
      width: var(--description-width);
      margin-bottom: 0px;

      font-family: SF Pro;
      font-weight: 700;
      font-size: 16px;
      line-height: 30px;
      color: #fff;
    }

    .description {
      width: var(--description-width);
      height: 75px;
      margin-bottom: 0px;
      overflow: hidden;

      line-height: 25px;
      color: #ddd;
      font-family: SF Pro;
      font-weight: 400;
      font-size: 14px;
      letter-spacing: 0%;

      position: relative;

      // 多行文本的省略号实现方式之一
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      display: -webkit-box;

      // 多行文本的省略号实现方式之二
      // &::after {
      //   content: '...';
      //   position: absolute;
      //   right: 0;
      //   bottom: 0;
      //   padding-left: 0 10px;
      // }
    }
  }

  .title {
    width: 100%;
    height: var(--title-height);
    line-height: var(--title-height);
    padding-right: 20px;
    background-color: rgba(255, 255, 255, 0.8);

    position: absolute;
    z-index: 101;
    left: 0;
    bottom: var(--title-bottom);

    color: #000;
    font-weight: 500;
    font-size: 18px;
    text-align: center;
  }

  .is-show-cover {
    background: linear-gradient(to right, rgba(255, 255, 255, 0.8), rgba(0, 0, 0, 0.8));

    color: #FFEF63;
    font-family: Notable;
    font-weight: 400;
    font-size: 18px;
  }
}
</style>
