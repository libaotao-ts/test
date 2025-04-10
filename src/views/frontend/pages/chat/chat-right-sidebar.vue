<template>
    <!-- Right sidebar -->
    <div class="sidebar-body">
        <div class="mt-0 right_sidebar_logo">
            <figure class="avatar avatar-xl">
                <img :src="character.cover" alt="image" />
            </figure>
            <div class="chat-member-details">
                <div class="member-details">
                    <ul>
                        <li class="info-name">
                            <div class="left">{{ character.name }}</div>
                            <div class="pointer" @click="$router.push('/role')">Profile ></div>
                        </li>
                        <li class="intro text-ellipsis">
                            <span>Intro.</span> {{ character.bio }}
                        </li>
                        <li class="tags">
                            <div class="item" v-for="item, index in character.personality" :key="index">{{ item }}</div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
    <div class="right-sidebar-head share-media">
        <div class="about-media-tabs" style="border: none;">
            <nav>
                <div class="nav nav-tabs" id="nav-tab">
                    <a class="nav-item nav-link active" id="nav-home-tab" data-bs-toggle="tab"
                        href="#gallary-image">Gallary</a>
                    <a class="nav-item nav-link" id="nav-profile-tab2" data-bs-toggle="tab"
                        href="#role-play">Role-Play</a>
                    <a class="nav-item nav-link" id="nav-profile-tab3" data-bs-toggle="tab" href="#your-persona">Your
                        Persona</a>
                </div>
            </nav>
            <div class="tab-content pt-0" id="nav-tabContent">
                <div class="tab-pane fade show active" id="gallary-image">
                    <div class="gallary-image">
                        <div class="unlock pointer" @click="clickUnlockAll" v-if="isUnlockAllBtn"></div>
                        <div class="gallary-container">
                            <div @click="clickPhoto(i)" class="item pointer" v-for="i, index in character.photos"
                                :key="index">
                                <div class="mask" v-if="!i.large">
                                    <img src="@/assets/pic/unlockimg.png" alt="">
                                </div>
                                <img v-lazyload="i.large" alt="" v-if="i.large">
                                <img v-lazyload="i.blur" alt="" v-else>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="tab-pane fade" id="role-play">
                    <!-- <div class="unlock"></div> -->
                    <div class="item" v-for="i in 5"></div>
                </div>

                <div class="tab-pane fade" id="your-persona">
                    <!-- <div class="unlock"></div> -->
                    <div class="setName">
                        <input type="text" class="set-input" v-model.trim="setName" placeholder="Your Nickname">
                    </div>
                    <div class="gender">
                        <div class="tit">Your Gender</div>
                        <div class="radio">
                            <div>
                                <input type="radio" id="express" name="gender" value="Male">
                                <label for="express">Male</label>
                            </div>
                            <div>
                                <input type="radio" id="express" name="gender" value="Female">
                                <label for="express">Female</label>
                            </div>
                            <div>
                                <input type="radio" id="express" name="gender" value="Non-Binary">
                                <label for="express">Non-Binary</label>
                            </div>
                        </div>
                    </div>

                    <div class="persona">
                        <div class="tit">Your Persona</div>
                        <textarea class="set-input" placeholder="Information about you..."></textarea>
                    </div>

                    <div class="save pointer">Save</div>

                </div>
            </div>
        </div>
    </div>

    <!-- Right sidebar -->


    <!-- Image -->
    <vue-easy-lightbox :visible="visible" :index="index" :imgs="lightImg" @hide="visible = false" @on-prev="handlePrev"
        @on-next="handleNext"></vue-easy-lightbox>

    <!-- message-box -->
    <UnlockPhoto @changeUnlockFlag="changeUnlockFlag" v-show="unlockFlag" :is-all="isAll" :sku="curSku"
        :all-sku="allSku"></UnlockPhoto>
</template>

<script setup>
import { myClickHandler } from "@/views/frontend/pages/group/myFunctions.js";
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import { onMounted, ref, watch } from "vue";
import { useCharacterInfo } from '@/store/info';
import { storeToRefs } from "pinia";

const store = useCharacterInfo()
const { character } = storeToRefs(store)
const unlockFlag = ref(false)
const visible = ref(false)
const index = ref(0)
const setName = ref('')
const lightImg = ref(null)
const isAll = ref(false)
const curSku = ref('')
const isUnlockAllBtn = ref(false)
const allSku = ref([])

onMounted(() => {
    console.log(character.value);
    checkUnlock()
    if (!character.value.uuid) {
        handleClick()
    }
})

watch(() => character.value.photos, (newVal) => {
    if (newVal.length) {
        checkUnlock()
    }
}, { deep: true })

const clickPhoto = (data) => {
    if (data.large) {
        lightImg.value = data.large;
        visible.value = true;
    } else {
        isAll.value = false;
        curSku.value = data.sku;
        unlockFlag.value = true;
    }
}


// 解锁全部
const clickUnlockAll = () => {
    const skuList = character.value.photos.filter(item => item.large === null).map(item => item.sku);
    allSku.value = skuList;         
    isAll.value = true;
    unlockFlag.value = true;
}

// 判断是否还有需要解锁的图片
const checkUnlock = () => {
    const hasLargeNull = character.value.photos.some(photo => photo?.large === null);
    if (hasLargeNull) {
        isUnlockAllBtn.value = true
    } else {
        isUnlockAllBtn.value = false;
    }
}

const handleClick = myClickHandler
const handlePrev = (oldIndex, newIndex) => { }
const handleNext = (oldIndex, newIndex) => { }

const changeUnlockFlag = (flag) => {
    unlockFlag.value = flag;
}
</script>

<style lang="scss" scoped>
.sidebar-body {
    padding: 0;

    .mt-0.right_sidebar_logo {
        .avatar {
            width: 100%;
            padding-top: 100%;
            position: relative;
            margin: 0;

            >div {
                position: absolute;
                top: 0;
                left: 0;
                z-index: 9;
                width: 100%;
            }

            img {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 0;
            }
        }

        .chat-member-details {
            padding: 0 10px;

            .member-details {
                ul {
                    .info-name {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;

                        .left {
                            flex: 1;
                            font-size: 22px;
                            font-weight: bold;
                            margin-right: 20px;
                        }

                        div {
                            font-size: 16px;
                        }
                    }

                    .intro {
                        -webkit-line-clamp: 4;
                        line-height: 24px;
                        color: #88898F;
                        padding-right: 10px;
                        margin-top: 10px;

                        span {
                            font-weight: 700;
                            color: #88898F;
                        }

                    }

                    .tags {
                        display: flex;
                        flex-wrap: wrap;
                        margin-top: 10px;

                        .item {
                            background: #2B2B2B;
                            line-height: 25px;
                            padding: 5px 18px;
                            border-radius: 6px;
                            margin: 0 12px 12px 0;
                            font-size: 14px;
                        }
                    }
                }
            }
        }
    }
}

.right-sidebar-head {
    // padding: 0 10px !important;

    nav {
        padding: 0 16px;

        .nav {
            width: 100% !important;
        }
    }

    .tab-content {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;

        .unlock {
            width: 322px;
            height: 70px;
            border-radius: 12px;
            background: url('@/assets/pic/unlock.png') no-repeat;
            background-size: cover;
            margin: 20px 0;
        }

        #gallary-image {
            .gallary-image {

                .gallary-container {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    grid-auto-rows: 200px;
                    gap: 16px;
                    margin-top: 20px;

                    .item {
                        width: 150px;
                        height: 200px;
                        width: 150px;
                        border-radius: 16px;
                        position: relative;
                        overflow: hidden;
                        margin-bottom: 16px;

                        >img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                        }

                        .mask {
                            width: 100%;
                            height: 100%;
                            position: absolute;
                            top: 0;
                            left: 0;
                            background: rgba(0, 0, 0, 0.2);
                            backdrop-filter: blur(8px);
                            z-index: 9;

                            img {
                                width: 77px;
                                height: 46px;
                                position: absolute;
                                top: 50%;
                                left: 50%;
                                transform: translate(-50%, -50%);
                            }
                        }

                    }
                }
            }
        }

        #role-play {
            .item {
                width: 323px;
                height: 189.45px;
                background: url('@/assets/pic/role-play.png') no-repeat;
                background-size: cover;
                margin-bottom: 12px;
            }
        }

        #your-persona {
            padding-bottom: 20px;

            .setName {
                width: 292px;
                height: 40px;
                border-radius: 20px;
                padding: 0 16px;
                background: var(--tab_select_color, #5F576B);
                color: #8E888F;
                margin-top: 30px;

                input {
                    color: white;
                    width: 100%;
                    height: 100%;
                    line-height: 40px;
                }

            }

            .gender {
                margin-bottom: 20px;

                .tit {
                    line-height: 20px;
                    color: white;
                    font-weight: 700;
                    font-size: 16px;
                    margin: 10px 0;
                }

                .radio {
                    display: flex;
                    align-items: center;

                    >div {
                        margin-right: 16px;
                        color: #5F576B;

                        input {
                            width: 16px;
                            height: 16px;
                            appearance: none;
                            border-radius: 50%;
                            border: 1.5px solid #ffffff;
                            margin-right: 6px;
                            position: relative;
                            top: 3px;

                            &:checked {
                                border: none;
                                background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                            }
                        }
                    }
                }
            }

            .persona {

                .tit {
                    line-height: 20px;
                    color: white;
                    font-weight: 700;
                    font-size: 16px;
                    margin-bottom: 10px;
                }

                textarea {
                    width: 292px;
                    height: 105px;
                    border-radius: 8px;
                    background: #5F576B;
                    padding: 10px;
                    overflow: auto;
                    margin-bottom: 12px;
                }
            }

            .save {
                width: 290px;
                height: 39px;
                line-height: 39px;
                border-radius: 8px;
                background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                font-weight: 700;
                font-size: 18px;
                text-align: center;
            }
        }
    }
}
</style>
