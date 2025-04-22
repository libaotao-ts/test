<script setup>
import { ref, onMounted } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/bundle';
import { getHomeData, getCategoryCharacter } from '@/utils/api'

const modules = [Autoplay, Pagination];
const carouselItems = [
    { img: 'home-banner1.png', name: 'Jake' },
    { img: 'home-banner2.png', name: 'Candy' },
    { img: 'home-banner3.png', name: 'Lily' },
    { img: 'home-banner4.png', name: 'Emma' },
    { img: 'home-banner5.png', name: 'Emma' },
    { img: 'home-banner1.png', name: 'Jake' },
    { img: 'home-banner2.png', name: 'Candy' },
    { img: 'home-banner3.png', name: 'Lily' },
    { img: 'home-banner4.png', name: 'Emma' },
    { img: 'home-banner5.png', name: 'Emma' },
];
const bannerArr = ref([])

onMounted(() => {
    // fetchBannerData()
})

// 幻灯片切换时的处理函数
const onSlideChange = (swiper) => {
    const slides = swiper.slides;
    const activeIndex = swiper.activeIndex;
    const totalSlides = slides.length;
    slides.forEach((slide, index) => {
    });
};

const fetchBannerData = async () => {
    try {
        const res = await getHomeData();
        console.log('banner 响应:', res);
        if (Array.isArray(res.Weekly) && res.Weekly.length) {
            queryCharacter(res.Weekly).then((res) => {
                if (Array.isArray(res) && res.length) {
                    bannerArr.value = res;
                }
            }).catch((error) => {
                console.error('banner post 请求失败:', error);
            });
        }
    } catch (error) {
        console.error('home post 请求失败:', error);
    }
};


const swiperimg = (img) => {
    return require(`@/assets/pic/${img}`)
}
</script>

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
            <swiper class="mySwiper" :modules="modules" :loop="true" :slides-per-view="5" :autoplay="{
                disableOnInteraction: false,
                delay: 4000
            }" :centered-slides="true" :pagination="{
                    el: '.pagination',
                    clickable: true
                }" @slideChange="onSlideChange">
                <swiper-slide v-for="(item, index) in carouselItems" :key="index">
                    <div class="swiper-item">
                        <img :src="swiperimg(item.img)" alt="">
                    </div>
                </swiper-slide>
            </swiper>
        </div>
        <!-- <div class="content"> -->
        <!-- <div class="left">
                <div>
                    <p class="tit">Meeting future friends starts here</p>
                    <p class="desc">We are by your side 24/7, no matter when and where you need us, we can always give
                        you a timely response</p>
                    <div>
                        <div class="banner-btn">
                            <p>102.4<span>K</span></p>
                            <div>
                                Chats
                            </div>
                        </div>
                        <div class="banner-btn">
                            <p>232.7<span>K</span></p>
                            <div>Number Of Conversations</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="right" v-if="true">
                <swiper class="mySwiper" :modules="modules" :loop="true" :slides-per-view="5" :autoplay="{
                    disableOnInteraction: false,
                    delay: 4000
                }" :centered-slides="true" :pagination="{
                    el: '.pagination',
                    clickable: true
                }" @slideChange="onSlideChange">
                    <swiper-slide v-for="(item, index) in carouselItems" :key="index">
                        <div class="swiper-item">
                            <img :src="swiperimg(item.img)" alt="">
                        </div>
                    </swiper-slide>
                </swiper>
            </div> -->
        <!-- </div> -->
    </div>
</template>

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
    width: 1600px;
    height: 384px;
    border: 1px solid var(--tab_select_color, #5F576B);
    border-radius: 24px;
    box-sizing: border-box;
    background-image: url('@/assets/pic/home-banner-bg.png');
    background-size: 100% 100%;
    background-repeat: no-repeat;
    overflow: hidden;
    padding: 40px 50px;
    margin-top: 60px;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    justify-content: center;

    .banner-left {
        width: 600px;
        height: 100%;

        .banner-title {
            width: 500px;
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
        width: 900px;
        height: 100%;
    }

    // >.content {
    //     display: flex;
    //     justify-content: space-between;
    //     overflow: hidden;

    //     >.left {
    //         // width: 40%;
    //         height: 384px;
    //         display: flex;
    //         align-items: center;
    //         justify-content: center;

    //         >div {
    //             width: 563px;
    //             height: 304px;

    //             >.tit {
    //                 font-family: SF Pro;
    //                 font-size: 42px;
    //                 font-weight: 700;
    //                 line-height: 50.12px;
    //                 text-align: left;
    //                 margin-bottom: 0;
    //             }

    //             >.desc {
    //                 font-family: SF Pro Rounded;
    //                 font-size: 18px;
    //                 font-weight: 400;
    //                 line-height: 21.48px;
    //                 text-align: left;

    //             }

    //             >div {
    //                 display: flex;
    //                 margin-top: 3rem;

    //                 .banner-btn {
    //                     background: linear-gradient(180deg, rgba(130, 110, 254, 0.2) 0%, rgba(37, 36, 38, 0.2) 100%);
    //                     box-shadow: 0px -0.4px 0px 0px #C4BAFFB5;
    //                     font-family: SF Pro Rounded;
    //                     font-weight: 500;
    //                     text-align: left;
    //                     display: flex;
    //                     flex-direction: column;
    //                     justify-content: center;
    //                     align-items: center;

    //                     >p {
    //                         font-family: SF Pro Rounded;
    //                         font-size: 26px;
    //                         font-weight: 500;
    //                         line-height: 25px;
    //                         text-align: center;

    //                         span {
    //                             color: #FFEF63;

    //                         }

    //                     }

    //                     >div {
    //                         height: 25px;
    //                         line-height: 25px;
    //                         color: #FFFFFF80;
    //                         font-family: SF Pro Rounded;
    //                         font-size: 14px;
    //                         font-weight: 400;
    //                         line-height: 25px;
    //                     }
    //                 }

    //                 .banner-btn:first-child {
    //                     width: 123px;
    //                     height: 82px;
    //                     padding: 12px 20px 12px 20px;
    //                     gap: 8px;
    //                     border-radius: 12px;
    //                     opacity: 0px;
    //                     margin-right: 20px;
    //                 }

    //                 .banner-btn:last-child {
    //                     width: 225px;
    //                     height: 82px;
    //                     padding: 12px 20px 12px 20px;
    //                     gap: 8px;
    //                     border-radius: 12px;
    //                     opacity: 0px;
    //                     box-sizing: border-box;
    //                 }
    //             }
    //         }

    //     }

    //     >.right {
    //         flex: 1;
    //         height: 382px;
    //         display: flex;
    //         align-items: center;
    //         justify-content: center;

    //         .mySwiper {
    //             width: 834px;
    //             height: 100%;

    //             .swiper-item {
    //                 width: 100%;
    //                 height: 100%;
    //                 display: flex;
    //                 align-items: center;
    //                 justify-content: center;

    //                 img {
    //                     max-width: 100%;
    //                     max-height: 100%;
    //                 }
    //             }
    //         }

    //         ::v-deep .swiper-slide-active {
    //             position: relative;
    //             overflow: visible;
    //             z-index: 11;

    //             img {
    //                 transform: scale(1.2);
    //                 -webkit-transform: scale(1.2);
    //                 transform-origin: center !important;
    //                 -webkit-transform-origin: center !important;
    //                 position: absolute;
    //                 left: 0;
    //             }

    //             z-index: 111;

    //             &::after {
    //                 display: none;
    //             }
    //         }
    //     }
    // }
}
</style>