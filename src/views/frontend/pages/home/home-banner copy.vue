<script setup>
import { Swiper, SwiperSlide } from 'swiper/vue';
import { ref, onMounted } from 'vue';
import 'swiper/swiper-bundle.css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css';
import { EffectCoverflow, Pagination } from 'swiper/modules';
defineExpose({ Swiper, SwiperSlide });

// swiper
const mySwiper = ref(null);

// const modules = [EffectCoverflow];
const modules = [EffectCoverflow, Pagination];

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


const autoPlay = {
    delay: 2500,
};
const checkSlide = (swiper) => {
    const totalSlides = swiper.slides.length;
    const currentIndex = swiper.realIndex;

    // 当当前索引为倒数第二个时触发
    if (currentIndex === totalSlides - 2) {
        loadAdditionalContent();
    }
};

const loadAdditionalContent = () => {
    // 加载新的数据或DOM元素
    items.value.push({ id: new Date().getTime(), image: 'newUrl.jpg' });
};


</script>

<template>
    <div class="home-banner">
        <div class="content">
            <div class="left">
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

            <div class="right">
                <!-- <swiper class="mySwiper" ref="mySwiper" effect="coverflow" :loop="true" :slidesPerGroupAuto="true"
                    :grabCursor="true"  :centeredSlides="true" :slidesPerView="'auto'" :coverflowEffect="{
                    rotate: 0,
                    scale: 0.9,
                    stretch: 100,
                    depth: 50,
                    modifier: 1,
                    slideShadows: false
                }" :pagination="false" :slideToClickedSlide= "true" :modules="modules">
                    <swiper-slide v-for="item, index in carouselItems" :key="index">
                        <div class="item">
                            <p class="name">{{ item.name }}</p>
                            <img :src="require(`@/assets/pic/${item.img}`)" />
                        </div>
                    </swiper-slide>
                </swiper> -->

                <Swiper ref="mySwiper" :effect="'coverflow'" :grabCursor="true" :centeredSlides="true"
                    :slidesPerView="'auto'" :coverflowEffect="{
                    rotate: 50,
                    stretch: 0,
                    depth: 100,
                    modifier: 1,
                    slideShadows: true,
                }" :pagination="true" :modules="modules" class="mySwiper">
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-1.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-2.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-3.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-4.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-5.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-6.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-7.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-8.jpg" /></SwiperSlide>
                    <SwiperSlide><img src="https://swiperjs.com/demos/images/nature-9.jpg" /></SwiperSlide>
                </Swiper>
            </div>

        </div>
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

.home-banner {
    width: 1625px;
    height: 384px;
    background: linear-gradient(88.66deg, #180A2A 1.35%, #865CBE 99.24%);
    border: 1px solid var(--tab_select_color, #5F576B);
    border-radius: 24px;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;

    >* {
        margin: 0 !important;
        padding: 0 !important;
        box-sizing: border-box;
    }

    p {
        margin: 0 !important;
    }

    >.content {
        display: flex;
        justify-content: space-between;

        >.left {
            width: 563px;
            height: 384px;
            display: flex;
            align-items: center;
            justify-content: center;

            >div {
                width: 563px;
                height: 304px;

                >.tit {
                    font-family: SF Pro;
                    font-size: 42px;
                    font-weight: 700;
                    line-height: 50.12px;
                    text-align: left;
                    margin-bottom: 0;
                }

                >.desc {
                    font-family: SF Pro Rounded;
                    font-size: 18px;
                    font-weight: 400;
                    line-height: 21.48px;
                    text-align: left;

                }

                >div {
                    display: flex;
                    margin-top: 3rem;

                    .banner-btn {
                        background: linear-gradient(180deg, rgba(130, 110, 254, 0.2) 0%, rgba(37, 36, 38, 0.2) 100%);
                        box-shadow: 0px -0.4px 0px 0px #C4BAFFB5;
                        font-family: SF Pro Rounded;
                        font-weight: 500;
                        text-align: left;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;

                        >p {
                            font-family: SF Pro Rounded;
                            font-size: 26px;
                            font-weight: 500;
                            line-height: 25px;
                            text-align: center;

                            span {
                                color: #FFEF63;

                            }

                        }

                        >div {
                            height: 25px;
                            line-height: 25px;
                            color: #FFFFFF80;
                            font-family: SF Pro Rounded;
                            font-size: 14px;
                            font-weight: 400;
                            line-height: 25px;
                        }
                    }

                    .banner-btn:first-child {
                        width: 123px;
                        height: 82px;
                        padding: 12px 20px 12px 20px;
                        gap: 8px;
                        border-radius: 12px;
                        opacity: 0px;
                        margin-right: 20px;
                    }

                    .banner-btn:last-child {
                        width: 225px;
                        height: 82px;
                        padding: 12px 20px 12px 20px;
                        gap: 8px;
                        border-radius: 12px;
                        opacity: 0px;
                        box-sizing: border-box;
                    }
                }
            }

        }

        >.right {
            width: 834px;
            height: 382px;
            overflow: hidden;
            display: flex;
            align-items: center;

            .mySwiper {
                width: 670px;
            }

            .swiper-slide {
                width: 226px !important;
                height: 323px;

                .item {
                    width: 226px;
                    height: 323px;
                    // background-color: #5F576B;
                    position: relative;
                    clip-path: polygon(16% 0, 100% 0, 84% 100%, 2% 100%);
                    overflow: hidden;

                    p {
                        font-weight: 700;
                        font-size: 14px;
                        padding-left: 1rem;
                        width: 100%;
                        position: absolute;
                        left: 0;
                        bottom: 14px;
                        z-index: 9;
                        color: black;
                        height: 32px;
                        line-height: 32px;
                        background: linear-gradient(90deg, rgba(255, 255, 255, 0.2) -0.93%, rgba(255, 255, 255, 0.8) 100%);

                    }

                    img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                        position: absolute;
                        top: 0;
                        left: 0;
                    }
                }


            }

            .swiper-slide:nth-of-type(3) {
                transform: scale(1.1);
            }
        }
    }
}
</style>