<template>
  <div class="home-banner-container">
    <!-- 左侧信息部分 -->
    <div class="banner-left">
      <div class="banner-title">Meeting Future Friends Starts Here</div>
      <div class="banner-info">
        We Are By Your Side 24/7, No Matter When And Where You Need Us, We Can Always Give You A
        Timely Response
      </div>
      <div class="banner-bottom">
        <div class="banner-bottom-item">
          <div class="bottom-item-count">
            102.4
            <span>K</span>
          </div>
          <div class="botton-item-icon">
            <div class="icon-img"><img src="@/assets/pic/people-icon.png" alt="" /></div>
            <div class="icon-text">Chats</div>
          </div>
        </div>
        <div class="banner-bottom-item">
          <div class="bottom-item-count">
            232.7
            <span>K</span>
          </div>
          <div class="botton-item-icon">
            <div class="icon-img"><img src="@/assets/pic/conversations-icon.png" alt="" /></div>
            <div class="icon-text">Number of conversations</div>
          </div>
        </div>
      </div>
    </div>
    <!-- 右侧轮播图  jsPx2Rem(300)-->
    <div class="banner-right">
      <!--  jsPx2Rem(280) -->
      <Carousel-3d
        v-show="bannerArr.length"
        class="carousel-fixed"
        :key="bannerArr.length"
        @before-slide-change="handleSlideChange"
        :autoplay="true"
        :perspective="20"
        :display="5"
        :animationSpeed="800"
        :autoplayTimeout="4000"
        :width="250"
        :height="300"
        space="200"
        inverseScaling="80"
      >
        <Slide v-for="(character, index) in bannerArr" :key="character._id" :index="index">
          <template #default="obj">
            <SwiperImg
              :character="character"
              :obj="obj"
              :hoverSlideIx="hoverSlideIx"
              @slide-hover-enter="handleSlideHoverEnter"
              @slide-hover-leave="handleSlideHoverLeave"
            />
          </template>
        </Slide>
      </Carousel-3d>
    </div>
  </div>
</template>

<script setup>
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { useMainStore } from '@/store/main'
  import { getExploreCharacter } from '@/utils/api'
  import { useWindowSize } from '@vueuse/core' // 引入窗口监听
  import { storeToRefs } from 'pinia'
  import { onActivated, onMounted, ref, watch } from 'vue'
  import { Carousel3d, Slide } from 'vue3-carousel-3d'
  import SwiperImg from './SwiperImg.vue'

  useSetFontSize()

  const mainStore = useMainStore()
  const { user } = storeToRefs(mainStore)

  // 根据html元素的font-size计算出1rem对应的px值
  const rootFontSize = ref(16)

  const updateRootFontSize = () => {
    const fontSize = window.getComputedStyle(document.documentElement).fontSize
    rootFontSize.value = parseFloat(fontSize)
  }

  onMounted(() => {
    updateRootFontSize()
    setTimeout(()=>{
      window.dispatchEvent(new Event('resize'));
      console.log('resize action')
    },100)

  })

  const { width: windowWidth } = useWindowSize()
  watch(windowWidth, () => {
    updateRootFontSize()
  })

  const jsPx2Rem = (px) => {
    return (px / 16) * rootFontSize.value
  }

  // const carouselItems = [
  //   { img: 'home-banner1.png', name: 'Jake' },
  //   { img: 'home-banner2.png', name: 'Candy' },
  //   { img: 'home-banner3.png', name: 'Lily' },
  //   { img: 'home-banner4.png', name: 'Emma' },
  //   { img: 'home-banner5.png', name: 'Emma' }
  // ]

  const hoverSlideIx = ref(-1)
  const bannerArr = ref([])

  onMounted(() => {
    tempFetchBannerImgData()
  })

  onActivated(() => {
    tempFetchBannerImgData()
  })

  const handleSlideHoverEnter = (index) => {
    hoverSlideIx.value = index
  }

  const handleSlideHoverLeave = () => {
    hoverSlideIx.value = -1
  }

  const handleSlideChange = () => {
    handleSlideHoverLeave()
  }

  const tempCheckResFormat = (res) => {
    if (
      !res ||
      !Array.isArray(res.data) ||
      !res.data.length ||
      !Array.isArray(res.data[0].character) ||
      !res.data[0].character.length
    ) {
      return []
    }
    return res.data
  }

  const tempHandleBannerImgData = (res) => {
    const data = tempCheckResFormat(res)
    const selectedCharacter = new Map()
    // 合并每个分类中的所有角色, 并选择前5个不相同的角色
    data.forEach((category) => {
      category.character.forEach((character) => {
        selectedCharacter.set(character._id, character)
      })
    })
    return Array.from(selectedCharacter.values()).slice(0, 5)
  }

  // 因为没有获取热门图片的接口，所以暂时用这个接口代替
  const tempFetchBannerImgData = async () => {
    try {
      const bannerRes = await getExploreCharacter({
        userId: user.value?.user_id,
        page: 1
      })
      console.log('banner images get 响应:', bannerRes)
      const handledData = tempHandleBannerImgData(bannerRes)
      console.log('banner images handledData', handledData)
      if (handledData.length) bannerArr.value = handledData
    } catch (error) {
      console.error('home post 请求失败:', error)
    }
  }
</script>

<style lang="scss" scoped>
  .hidden-slide {
    opacity: 0;
    transition: opacity 0.5s ease;
  }

  .visible-slide {
    opacity: 1;
    transition: opacity 0.5s ease;
  }

  .home-banner-container {
    border: 1px solid var(--tab_select_color, #5f576b);
    border-radius: 24px;
    background: linear-gradient(to right, #180a2a 30%, #865cbe, #180a2a);
    min-height: 300px;
    overflow: hidden;
    padding: 0 20px;
    margin-top: 5px;
    display: flex;
    align-items: center;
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
      // flex: 1;
      // min-width:0;
      // width: 100%;
      --banner-img-width: 250px;
      flex-grow: 1;
      height: 100%;
      width: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      :deep(.carousel-3d-container .carousel-3d-slide) {
        background: transparent;
        border: none;

        .description-wrapper {
          bottom: calc(var(--title-bottom) + var(--title-height) + 10px);

          .description-name {
            font-size: 16px;
            line-height: 30px;
          }

          .description {
            font-size: 14px;
            line-height: 25px;
          }
        }

        .title {
          font-size: 16px;
          line-height: 17px;
          height: 34px;
        }
      }
    }

    .carousel-fixed {
      height: 300px !important;
      min-height: 300px !important; /* 强制保证 Carousel-3d 有高度 */
    }
  }
</style>
