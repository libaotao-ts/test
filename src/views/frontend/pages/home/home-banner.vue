<template>
    <div class="home-banner-container">
        <div class="banner-left">
            <div class="banner-title">Meeting Future Friends Starts Here</div>
            <div class="banner-info">We Are By Your Side 24/7, No Matter When And Where You Need Us, We Can Always Give
                You A Timely Response</div>
            <div class="banner-bottom">
                <div class="banner-bottom-item">
                    <div class="bottom-item-count">102.4<span>K</span></div>
                    <div class="botton-item-icon">
                        <div class="icon-img"><img src="@/assets/pic/people-icon.png" alt=""></div>
                        <div class="icon-text">Chats</div>
                    </div>
                </div>
                <div class="banner-bottom-item">
                    <div class="bottom-item-count">232.7<span>K</span></div>
                    <div class="botton-item-icon">
                        <div class="icon-img"><img src="@/assets/pic/conversations-icon.png" alt=""></div>
                        <div class="icon-text">Number of conversations</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="banner-right">
            <Carousel-3d :autoplay="true" :perspective="5" :display="5" :animationSpeed="800" :autoplayTimeout="4000"
                width="250" height="300" space="200" inverseScaling="80">
                <Slide v-for="(item, index) in carouselItems" :key="item.name" :index="index">
                    <div class="banner-item pointer">
                        <div class="banner-item-img"><img :src="swiperimg(item.img)" alt=""></div>
                        <div class="banner-item-name">{{ item.name }}</div>
                    </div>
                </Slide>
            </Carousel-3d>
        </div>
    </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { Carousel3d, Slide } from 'vue3-carousel-3d'
// import { getHomeData } from '@/utils/api'

const carouselItems = [
  { img: 'home-banner1.png', name: 'Jake' },
  { img: 'home-banner2.png', name: 'Candy' },
  { img: 'home-banner3.png', name: 'Lily' },
  { img: 'home-banner4.png', name: 'Emma' },
  { img: 'home-banner5.png', name: 'Emma' }
]
// const bannerArr = ref([])


onMounted(() => {
  // fetchBannerData()
})

// const fetchBannerData = async () => {
//     try {
//         const res = await getHomeData();
//         console.log('banner 响应:', res);
//         if (Array.isArray(res.Weekly) && res.Weekly.length) {
//             queryCharacter(res.Weekly).then((res) => {
//                 if (Array.isArray(res) && res.length) {
//                     bannerArr.value = res;
//                 }
//             }).catch((error) => {
//                 console.error('banner post 请求失败:', error);
//             });
//         }
//     } catch (error) {
//         console.error('home post 请求失败:', error);
//     }
// };

const swiperimg = (img) => {
  return require(`@/assets/pic/${img}`)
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
    width: 100%;
    height: 384px;
    border: 1px solid var(--tab_select_color, #5F576B);
    border-radius: 24px;
    box-sizing: border-box;
    background: linear-gradient(to right, #180A2A 30%, #865CBE, #180A2A);
    overflow: hidden;
    padding: 40px 50px;
    margin-top: 60px;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .banner-left {
        min-width: 390px;
        height: 100%;
        flex-shrink: 1;

        .banner-title {
            color: #fff;
            font-weight: 600;
            font-size: 36px;
        }

        .banner-info {
            color: #8883A6;
            font-size: 16px;
            margin-top: 20px;
        }

        .banner-bottom {
            display: flex;
            align-items: center;
            margin-top: 35px;

            .banner-bottom-item {
                border-radius: 12px;
                background: linear-gradient(180deg, rgba(130, 110, 254, 0.2) 0%, rgba(37, 36, 38, 0.2) 100%);
                box-shadow: 0px -0.4px 0px 0px #C4BAFFB5;
                padding: 5px 20px;
                margin-right: 20px;

                .bottom-item-count {
                    color: #FFFFFF;
                    font-size: 22px;
                    text-align: center;

                    span {
                        color: #FFEF63;
                    }
                }

                .botton-item-icon {
                    display: flex;
                    align-items: center;

                    .icon-img {
                        width: 20px;
                        height: 20px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin-right: 5px;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }

                    .icon-text {
                        font-size: 14px;
                        color: rgba(255, 255, 255, 0.5);
                    }
                }
            }
        }
    }

    .banner-right {
        --banner-img-width: 250px;
        min-width: var(--banner-img-width, 250px);
        width: 100%;
        flex-grow: 1;
        display: flex;
        align-items: center;
        justify-content: center;

        .carousel-3d-slide {
            background: transparent;
            border: none;

            .banner-item {
                width: 100%;
                height: 100%;
                position: relative;

                .banner-item-img {
                    width: 100%;
                    height: 100%;

                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }

                .banner-item-name {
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
        }
    }
}
</style>
