<script setup>
import { useRouter } from 'vue-router';
import { defineEmits } from 'vue';

const router = useRouter();
const emit = defineEmits(['callParentLogin']);

function callParent() {
  emit('callParentLogin', true);
}
</script>

<template>
    <div class="top-message">
        <div>
            <div class="getPro pointer" @click="router.push('/store')">Get Pro</div>
            <div class="coins pointer" @click="router.push('/store')"><img src="@/assets/pic/coinsIcn.png" alt="">204
            </div>
            <div class="line"></div>
            <div class="info pointer">
                <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
                    <img src="@/assets/pic/infoIcn.png" alt="">
                </a>

                <div class="dot"></div>

                <div class="infoList dropdown-menu dropdown-menu-end">
                    <div class="tit">Notifications <div class="line"></div>
                    </div>
                    <div class="content">
                        <p class="empty">You have no notifications right now.</p>
                        <div class="msg scrollbar">
                            <div class="item" v-for="i in 10">
                                <div class="tit">Daily checkin reward</div>
                                <div class="date">01/10/2024 10:00:00</div>
                                <div class="coins">
                                    <img src="@/assets/pic/coinsIcn.png" alt=""> +10
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="profile avatar avatar-online">
                <a href="javascript:;" class="chat-profile-icon" data-bs-toggle="dropdown">
                    <img src="@/assets/img/avatar/avatar-2.jpg" alt="" />
                </a>
                <div class="dropdown-menu dropdown-menu-end">
                    <router-link to="settings" class="dropdown-item"><span><i
                                class="bx bx-cog"></i></span>Settings</router-link>
                    <div @click="callParent" class="dropdown-item"><span><i
                                class="bx bx-log-out"></i></span>Logout
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>


<style lang="scss" scoped>
.top-message {
    width: 100%;
    padding-right: 30px;
    height: 48px;

    >div {
        display: flex;
        align-items: center;
        justify-content: flex-end;

        >div {
            margin-left: 24px;
        }

        >.getPro {
            width: 113px;
            height: 46px;
            padding: 0 10px;
            border-radius: 8px;
            border: 1px solid #5F576B;
            color: white;
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            font-size: 22px;
            font-weight: 700;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        >.coins {
            height: 44px;
            padding: 0 10px;
            font-size: 20px;
            color: white;
            border-radius: 8px;
            border: 1px solid #FFFFFF;
            display: flex;
            justify-content: center;
            align-items: center;

            img {
                width: 24px;
                height: 24px;
                margin-right: 8px;
            }
        }

        >.line {
            background: #4B4356;
            width: 1px;
            height: 37px;
        }

        >.info {
            width: 48px;
            height: 48px;
            position: relative;

            >a {
                width: 100%;
                height: 100%;
                display: block;
                display: flex;
                justify-content: center;
                align-items: center;

                >img {
                    width: 19px;
                    height: 24px;
                }
            }

            >.dot {
                position: absolute;
                width: 6px;
                height: 6px;
                top: 8px;
                right: 8px;
                border-radius: 50%;
                background: #FF5935;
            }


            >.infoList {
                width: 400px;
                height: 400px;
                color: white;
                overflow: hidden;

                >.tit {
                    padding: 30px 0 5px 28px;
                    line-height: 24px;
                    font-weight: 500;
                    font-size: 20px;
                    position: relative;
                    border-bottom: 1px solid var(--tab_select_color, #5F576B);

                    .line {
                        position: absolute;
                        width: 65px;
                        height: 3px;
                        bottom: 0;
                        left: 30px;
                        background-color: #fff;

                    }
                }

                .content {
                    position: relative;
                    width: 100%;
                    height: calc(100% - 60px);

                    >p {
                        text-align: center;
                        font-size: 14px;
                        color: #C4C4C4;
                        top: 120px;
                        position: absolute;
                        width: 100%;
                        opacity: 0;
                    }

                    .msg {
                        width: 100%;
                        height: 100%;
                        padding: 30px 0;
                        overflow: auto;

                        .item {
                            width: 90%;
                            height: 46px;
                            margin: 0 auto 24px;
                            position: relative;
                            border-bottom: 1px solid #5F576B;
                            padding: 0 10px;

                            >.tit {
                                font-size: 16px;
                                line-height: 22px;
                            }

                            .date {
                                color: #878787;
                                height: 20px;
                                font-size: 14px;
                            }

                            >.coins {
                                display: flex;
                                justify-content: center;
                                align-items: center;
                                position: absolute;
                                top: 11px;
                                right: 28px;

                                img {
                                    width: 24px;
                                    height: 24px;
                                    margin-right: 4px;
                                }
                            }

                            &:hover {
                                background-color: #343637;
                                ;
                            }
                        }
                    }
                }
            }
        }

        .profile {
            width: 48px;
            height: 48px;

            >a {
                img {
                    border-radius: 50%;
                }
            }
        }
    }
}
</style>
