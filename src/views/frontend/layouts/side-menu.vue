<template>
    <!-- Left Sidebar Menu -->
    <div class="sidebar-menu">
        <div class="logo-col pointer"  @click="router.push('/home')">
            <img src="@/assets/pic/logo.png" alt="Logo"/>
            <span>AI Chat</span>
        </div>
        <div class="side-menu-item pointer" @click="router.push('/home')" :class="route.name === 'home' ? 'active' : ''">
            <div class="side-menu-item-img"><img src="@/assets/pic/explore.png" alt=""></div>
            <div class="side-menu-item-text">Explore</div>
        </div>
        <div class="side-menu-item pointer" @click="router.push('/chat')" :class="route.name === 'chat' ? 'active' : ''">
            <div class="side-menu-item-img"><img src="@/assets/pic/chaticon.png" alt=""></div>
            <div class="side-menu-item-text">Chats</div>
        </div>
        <div class="side-menu-item pointer gift">
            <div class="side-menu-item-img"><img src="@/assets/pic/gift.png" alt=""></div>
            <div class="side-menu-item-text">Benefits Center</div>
        </div>
        <div class="side-menu-message">
            <div class="star-img"><img src="@/assets/pic/star.png" alt=""></div>
            <div class="side-menu-message-title">Supercharge</div>
            <div class="side-menu-message-title">Your Experience</div>
            <div class="side-menu-message-free">Free Messages: <span>0</span><span>/50</span></div>
            <div class="side-menu-getpro pointer" @click="router.push('/store')">Get Pro+</div>
        </div>
    </div>
    <!-- /Left Sidebar Menu -->
</template>

<script setup>
import { router } from '@/router';
import { useRoute } from 'vue-router';

const route = useRoute()
</script>

<style lang="scss" scoped>
.sidebar-menu {
    height: 100%;

    .logo-col {
        // width: 100%;
        height: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 25px;

        img {
            max-width: 40px;
            max-width: 40px;
        }

        span {
            margin-left: 10px;
            font-size: 24px;
            font-weight: 500;
        }
    }

    .side-menu-item{
        width: 100%;
        height: 50px;
        margin-bottom: 10px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px;

        .side-menu-item-img{
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;

            img{
                max-width: 100%;
                max-height: 100%;
            }
        }

        .side-menu-item-text{
            flex: 1;
            height: 100%;
            display: flex;
            align-items: center;
            margin-left: 20px;
            color: #fff;
        }
    }

    .active{
        background-color: #5F576B;
    }

    .gift{
        border: 2px solid #826EFE;
    }

    .side-menu-message{
        width: calc(100% - 30px);
        height: 160px;
        position: absolute;
        bottom: 5%;
        background-image: url("@/assets/pic/side-message.png");
        background-size: 100% 100%;
        background-repeat: no-repeat;
        padding: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;

        .star-img{
            position: absolute;
            width: 20px;
            height: 20px;
            left: 20px;

            img{
                max-width: 100%;
                max-height: 100%;
            }
        }

        .side-menu-message-title{
            text-align: center;
            font-weight: bold;
            font-size: 18px;
            color: #fff;
        }

        .side-menu-message-free{
            text-align: center;
            font-size: 14px;
            margin: 15px 0;

            span:nth-child(1){
                color: #FFB800;
            }

            span:nth-child(2){
                color: #fff;
            }
        }

        .side-menu-getpro{
            width: 80%;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #141427;
            border-radius: 8px;
            color: #fff;
            font-size: 20px;
            font-weight: bold;
        }
    }
}
</style>