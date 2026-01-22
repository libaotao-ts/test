<template>
  <div class="home-banner-container">
    <!-- 左侧信息 -->
    <div class="banner-left">
      <div class="banner-title">Meeting Future Friends Starts Here</div>
      <div class="banner-info">
        We Are By Your Side 24/7, No Matter When And Where You Need Us, We Can Always Give You A Timely Response
      </div>
      <div class="banner-bottom">
        <div class="banner-bottom-item">
          <div class="bottom-item-count">102.4<span>K</span></div>
          <div class="botton-item-icon">
            <div class="icon-img"><img src="@/assets/pic/people-icon.png" alt="" /></div>
            <div class="icon-text">Chats</div>
          </div>
        </div>
        <div class="banner-bottom-item">
          <div class="bottom-item-count">232.7<span>K</span></div>
          <div class="botton-item-icon">
            <div class="icon-img talk"><img src="@/assets/pic/conversations-icon.png" alt="" /></div>
            <div class="icon-text">Number of conversations</div>
          </div>
        </div>
      </div>
    </div>
    <!-- 右侧轮播图 -->
    <div class="banner-right">
      <swiper
        v-if="bannerArr.length"
        :key="swiperKey"
        :modules="modules"
        :effect="'coverflow'"
        :grabCursor="true"
        :centeredSlides="true"
        :slidesPerView="'auto'"
        :loop="true"
        :roundLengths="true"
        :autoplay="{
          delay: 2000,
          disableOnInteraction: false,
        }"
        :coverflowEffect="{
          rotate: 15,
          stretch: 0,
          depth: 200,
          modifier: 1,
          slideShadows: false,
        }"
        class="my-swiper"
        @slideChange="handleSlideChange"
      >
        <swiper-slide v-for="(character, index) in bannerArr" :key="character._id">
          <template v-slot="{ isActive }">
            <SwiperImg
              :character="character"
              :obj="{ index: index, isCurrent: isActive }"
              :hoverSlideIx="hoverSlideIx"
              @slide-hover-enter="handleSlideHoverEnter"
              @slide-hover-leave="handleSlideHoverLeave"
            />
          </template>
        </swiper-slide>
      </swiper>
    </div>
  </div>
</template>

<script setup>
  import { ref, onMounted, onActivated, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useMainStore } from '@/store/main'
  import { getExploreCharacter } from '@/utils/api'
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { useWindowSize } from '@vueuse/core'
  
  // Swiper导入
  import { Swiper, SwiperSlide } from 'swiper/vue'
  import { Autoplay, EffectCoverflow } from 'swiper/modules'
  import 'swiper/css'
  import 'swiper/css/effect-coverflow'

  import SwiperImg from './SwiperImg.vue'

  useSetFontSize()

  const mainStore = useMainStore()
  const { user } = storeToRefs(mainStore)
  const bannerArr = ref([])
  const hoverSlideIx = ref(-1)
  const modules = [Autoplay, EffectCoverflow]

  // 轮播图数据获取
  const tempFetchBannerImgData = async () => {
    try {
      const bannerRes = await getExploreCharacter({ userId: user.value?.user_id, page: 1 })
      const data = bannerRes?.data || []
      const selectedCharacter = new Map()
      data.forEach(cat => cat.character.forEach(c => selectedCharacter.set(c._id, c)))
      bannerArr.value = Array.from(selectedCharacter.values()).slice(0, 5)
    } catch (error) {
      console.error('获取轮播数据失败:', error)
    }
  }

  const swiperKey = ref(0)
  onMounted(tempFetchBannerImgData)
  onActivated(()=>{
      swiperKey.value += 1
      tempFetchBannerImgData()
    }
  )

  const handleSlideHoverEnter = (index) =>{ 
    hoverSlideIx.value = index 
  }
  const handleSlideHoverLeave = () => { 
    hoverSlideIx.value = -1 
  }
  const handleSlideChange = () => { 
    handleSlideHoverLeave() 
  }
</script>

<style lang="scss" scoped>
  .home-banner-container {
    border: 1px solid var(--tab_select_color, #5f576b);
    border-radius: 24px;
    background: linear-gradient(to right, #180a2a 30%, #865cbe, #180a2a);
    min-height: 300px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    gap: 20px;

    .banner-left {
      // flex: 1;
      width: 45%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 300px;
      margin: 20px 0;

      .banner-title {
        color: #fff;
        font-weight: 600;
        font-size: 30px;
      }

      .banner-info {
        color: #8883a6;
        font-size: 16px;
        margin-top: 10px;
      }

      .banner-bottom {
        display: flex;
        align-items: center;
        gap: 20px;
        margin-top: 20px;

        .banner-bottom-item {
          flex: 1;
          height: 80px;
          border-radius: 12px;
          background: linear-gradient(
            180deg,
            rgba(130, 110, 254, 0.2) 0%,
            rgba(37, 36, 38, 0.2) 100%
          );
          box-shadow: 0px -0.4px 0px 0px #c4baffb5;
          padding: 5px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          .bottom-item-count {
            color: #ffffff;
            font-size: 16px;
            text-align: center;

            span {
              color: #ffef63;
            }
          }

          .botton-item-icon {
            display: flex;
            align-items: center;
            justify-content: center;

            .icon-img {
              width: 20px;
              height: 20px;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-right: 5px;

              img {
                width: 100%;
                height: 100%;
              }
            }
            
            .icon-text {
              text-align: center;
              font-size: 14px;
              color: rgba(255, 255, 255, 0.5);
            }
          }
        }
      }
    }


    .banner-right {
      flex-grow: 1;
      width: 50%;
      height: 350px;
      display: flex;
      align-items: center;

      .my-swiper {
        width: 100%;
        padding: 20px 0;
      }

      .swiper-slide {
        width: 250px; 
        transition: opacity 0.3s;
        opacity: 0.4; // 非active状态透明度
        
        &.swiper-slide-active {
          opacity: 1;
        }
      }
    }
    :deep(.swiper-slide){
      will-change: transform;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      transform: translateZ(0); 
      backface-visibility: hidden;
    }
    :deep(.swiper-img-container) { 
      image-rendering: -webkit-optimize-contrast; //提高图片显示对比度和清晰度 
    }
  }
</style>