<template>
  <!-- @touchstart="handleMouseEnter" 
    @touchend="handleMouseLeave" -->
  <div
    class="banner-character pointer"
    @click="clickBannerImg(chatArr)"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="img">
      <SimpleCover :isShow="isShowCover" @coverClick="doNothing" />
      <img :src="character.photos[0].large" alt="" />
    </div>
    <div class="description-wrapper" v-show="isShowCover">
      <p class="description-name">{{ character.name }}</p>
      <p class="description">{{ character.bio }}</p>
    </div>
    <div class="title" :class="{ 'is-show-cover': isShowCover }">
      <p>
        {{ bannerTitle }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import SimpleCover from '@/components/SimpleCover.vue'
  import type { Character } from '@/definition/character'
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { enterCharacterChatPage } from '@/shared/char.ts'
  import { useCharacterInfo } from '@/store/info/index.ts'
  import { storeToRefs } from 'pinia'
  import { computed } from 'vue'

  useSetFontSize()

  const emit = defineEmits(['slide-hover-enter', 'slide-hover-leave'])

  const characterStore = useCharacterInfo()
  const { chatArr } = storeToRefs(characterStore)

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

  const isCurrentShowImg = (obj) => obj.isCurrent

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

  const clickBannerImg = (chatArr) => {
    // console.log("swiper3d obj", props.character)
    if (isCurrentShowImg(props.obj)) {
      enterCharacterChatPage(props.character as unknown as Character, chatArr)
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

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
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
      padding: 0 5%;

      height: var(--title-height);
      line-height: var(--title-height);
      background-color: rgba(255, 255, 255, 0.4);
      // background: rgba(255, 255, 255, 0.1); 
      // backdrop-filter: blur(5px);

      position: absolute;
      z-index: 101;
      left: 0;
      bottom: var(--title-bottom);

      display: flex;
      justify-content: center;
      align-items: center;
      p{
        margin: 0;
        padding: 5%;

        color: #000;
        font-weight: 500;
        font-style: italic;
        font-size: 18px;
        line-height:100%;
    
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .is-show-cover {
      background: linear-gradient(to right, rgba(255, 255, 255, 0.8), rgba(0, 0, 0, 0.8));
      p{
        color: #ffef63;
        font-family: Notable;
        font-weight: 400;
        font-size: 18px;
      }
    }
  }
</style>
