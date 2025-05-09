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
                            <div class="left">{{ character.name || character.theme }}
                                <img :src="genderImg(character.gender)" alt="">
                            </div>
                            <div class="pointer" @click="gotoRole">Profile ></div>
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
                    <a class="nav-item nav-link active" id="nav-home-tab" data-bs-toggle="tab" href="#gallary-image"
                        ref="rightNav1">Gallary</a>
                    <a class="nav-item nav-link" id="nav-profile-tab2" data-bs-toggle="tab" href="#role-play"
                        v-if="character.role_play">Role-Play</a>
                    <a class="nav-item nav-link" id="nav-profile-tab3" data-bs-toggle="tab" href="#your-persona">Your
                        Persona</a>
                </div>
            </nav>
            <div class="tab-content pt-0" id="nav-tabContent">
                <div class="tab-pane fade show active" id="gallary-image">
                    <div class="gallary-image">
                        <div class="unlock pointer" @click="clickUnlockAll" v-if="isUnlockAllBtn"></div>
                        <div class="gallary-container">
                            <div @click="clickPhoto(i, true, index)" class="item pointer"
                                v-for="i, index in character.photos" :key="index">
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
                    <div class="role-play-item" v-for="i in character.role_play">
                        <div class="role-play-item-box">
                            <div class="item-box-left">
                                <div class="left-img-box"><img v-lazyload="i.cover" alt=""></div>
                            </div>
                            <div class="item-box-right">
                                <div class="role-play-item-name"> {{ i.name || i.theme }}
                                    <img :src="genderImg(i.gender)" alt="">
                                </div>
                                <div class="role-play-item-tags">
                                    <div class="item" v-for="item, index in i.personality" :key="index">{{ item }}</div>
                                </div>
                                <div class="role-play-item-intro">
                                    {{ i.bio }}
                                </div>
                            </div>
                        </div>
                        <div class="role-play-item-btn pointer" @click="toChatFn(i)">Start Chat</div>
                    </div>
                </div>

                <div class="tab-pane fade" id="your-persona">
                    <div class="persona-tips">The information below is only for chatting with this character and improve
                        their converstations with you</div>
                    <div class="setName">
                        <input type="text" class="set-input" v-model.trim="name" placeholder="Your Nickname">
                    </div>
                    <div class="gender">
                        <div class="tit">Your Gender</div>
                        <div class="gender-group">
                            <div class="gender-item pointer" @click="gender = 'male'">
                                <div class="gender-doat" :class="gender === 'male' ? 'active' : ''"></div>
                                <div class="gender-name">male</div>
                                <img src="@/assets/pic/male.png" alt="">
                            </div>
                            <div class="gender-item pointer" @click="gender = 'female'">
                                <div class="gender-doat" :class="gender === 'female' ? 'active' : ''"></div>
                                <div class="gender-name">female</div>
                                <img src="@/assets/pic/female.png" alt="">
                            </div>
                            <div class="gender-item pointer" @click="gender = 'non-binary'">
                                <div class="gender-doat" :class="gender === 'non-binary' ? 'active' : ''"></div>
                                <div class="gender-name">non-binary</div>
                                <img src="@/assets/pic/non-binary.png" alt="">
                            </div>
                        </div>
                    </div>
                    <div class="persona">
                        <div class="tit">Your Persona</div>
                        <textarea class="set-input" placeholder="Information about you..." v-model="persona"></textarea>
                    </div>
                    <div class="save pointer" @click="clickSave">Save</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Right sidebar -->


    <!-- Image -->
    <vue-easy-lightbox :visible="visible" :index="photoIndex" :imgs="lightImg" @hide="visible = false"
        @on-prev="handlePrev" @on-next="handleNext"></vue-easy-lightbox>

    <!-- message-box -->
    <UnlockPhoto @changeUnlockFlag="changeUnlockFlag" v-show="unlockFlag" :sku="curSku" :all-sku="allSku"
        :cover="curCover" :gems="curGems"></UnlockPhoto>
</template>

<script setup>
import { myClickHandler } from "@/views/frontend/pages/group/myFunctions.js";
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import { onMounted, ref, watch } from "vue";
import { useCharacterInfo } from '@/store/info';
import { useMainStore } from '@/store/main';
import { storeToRefs } from "pinia";
import { ElLoading } from 'element-plus'
import { userChat, quarySku, updateCharacter, unlockAllPhoto, queryCharacter } from '@/utils/api'
import { parseActionParams } from "@/utils/global";
import { settingStore } from "@/store/notPresist";
import * as bootstrap from "bootstrap";
import { useRouter } from "vue-router";

const router = useRouter()
const store = useCharacterInfo()
const mainStore = useMainStore();
const setStore = settingStore()
const { character, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)
const unlockFlag = ref(false)
const visible = ref(false)
const photoIndex = ref(0)
const setName = ref('')
const lightImg = ref(null)
const isAll = ref(false)
const curSku = ref('')
const isUnlockAllBtn = ref(false)
const allSku = ref([])
const rightNav1 = ref()
const curCover = ref('')
const curGems = ref(50)

// 角色信息
const name = ref('')
const gender = ref('')
const persona = ref('')

onMounted(() => {
    console.log(character.value);
    if (character.value.user_role) {
        name.value = character.value.user_role?.name || ''
        gender.value = genderToLowerCase(character.value.user_role?.gender || '')
        persona.value = character.value.user_role?.persona || ''
    }
    checkUnlock()
    if (!character.value.uuid) {
        handleClick()
    }

    // 获取第一个选项卡的 DOM 元素
    const firstTabEl = document.querySelector('#nav-tab a:first-child');
    if (firstTabEl) {
        const firstTab = new bootstrap.Tab(firstTabEl);
        firstTab.show();
    }
})

watch(() => character.value.photos, (newVal) => {
    if (newVal.length) {
        checkUnlock()
        if (character.value.user_role) {
            name.value = character.value.user_role?.name || ''
            gender.value = genderToLowerCase(character.value.user_role?.gender || '')
            persona.value = character.value.user_role?.persona || ''
        }

        // 获取第一个选项卡的 DOM 元素
        const firstTabEl = document.querySelector('#nav-tab a:first-child');
        if (firstTabEl) {
            const firstTab = new bootstrap.Tab(firstTabEl);
            firstTab.show();
        }
    }
}, { deep: true })

const clickPhoto = (data, isAll = false, index = 0) => {
    if (data.large) {
        if (isAll) {
            lightImg.value = character.value.photos.map(item => item.large)
            photoIndex.value = index
        } else {
            lightImg.value = data.large;
        }
        visible.value = true;
    } else {
        curSku.value = data.sku;
        unlockFlag.value = true;
        curCover.value = data.blur;
    }
}

const gotoRole = () => {
    router.push('/role/' + character.value.uuid)
}

// 性别icon
const genderImg = (data) => {
    const str = data.toLowerCase()
    return require(`@/assets/pic/${str}.png`)
}

// 小写gender
const genderToLowerCase = (data) => {
    if (data) {
        return data.toLowerCase()
    } else {
        return ''
    }
}

// 解锁全部图片
const clickUnlockAll = async () => {
    const skuList = character.value.photos.filter(item => item.large === null).map(item => item.sku);

    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await unlockAllPhoto({
            userId: user.value?.user_id,
            product: skuList,
        })

        if (!res.action) {
            const res = await queryCharacter({
                userId: user.value?.user_id,
                characterId: [character.value.uuid],
            })

            if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
                store.unlockAllPhoto(res[0].photos)
                mainStore.updateUser()
                mainStore.queryUserHistory()
            }
        } else {
            const obj = parseActionParams(res.action)
            if (obj.action === 'action' && obj.type === 'gems') {
                loading.close()
                setStore.showGemsDialog = true
            }
        }

        console.log(res);

        // console.log(res);

        // if (res.paid) {
        //     const res = await getImageInfo({
        //         sku: props.sku,
        //     })
        //     console.log(res);

        //     ElMessage({
        //         message: 'Unlocked Successfully',
        //         type: 'success',
        //     })
        //     store.unlockAllPhoto(res)
        //     emit('changeUnlockFlag', false);
        //     mainStore.queryUserHistory()
        // }
        loading.close()
    } catch (error) {
        loading.close()
        console.error('unlock 请求失败:', error);
    }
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

const toChatFn = (data) => {
    if (chatArr.value.length) {
        const index = chatArr.value.findIndex(item => item.info.uuid === data.uuid);
        if (index > -1) {
            store.setCharacter(data);
            store.changeChat(chatArr.value[index])
        } else {
            isPayCharacter(data)
        }
    } else {
        isPayCharacter(data)
    }
}

// 判断是否为付费角色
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
        console.log('isPayCharacter 响应:', res);
        if (res.paid) {
            createChatData(character, loading)
        } else {
            const obj = parseActionParams(res.action)
            const matches = obj.title.match(/\d+/g); // 匹配所有连续数字
            const number = matches ? Number(matches[0]) : null; // 转换为数字类型
            curCover.value = character.cover
            curSku.value = res.sku
            curGems.value = number || 100
            loading.close()
            unlockFlag.value = true
        }
    } catch (error) {
        loading.close()
        console.error('isPayCharacter 请求失败:', error);
    }
}

// 创建角色聊天
const createChatData = async (character, loading) => {
    try {
        const res = await userChat({
            userId: user.value?.user_id,
            character: character.uuid,
        })
        console.log('init chat 响应:', res);
        const obj = {
            info: character,
            init: res,
            messages: [],
            ts: new Date(),
        }
        store.addChat(obj)
        loading.close()
        store.setCharacter(character);
        store.changeChat(obj)
    } catch (error) {
        loading.close()
        console.error('init chat 请求失败:', error);
    }
};

// 保存角色信息
const clickSave = async () => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await updateCharacter({
            character: character.value.uuid,
            userId: user.value?.user_id,
            info: {
                name: name.value,
                gender: gender.value,
                persona: persona.value,
            }
        })
        store.updateCharacterInfo(res)
        console.log(res);
        loading.close()
    } catch (error) {
        loading.close()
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

                            img {
                                max-width: 22px;
                                max-height: 22px;
                                margin-left: 5px;
                            }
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

            .nav-item {
                margin-right: 10px;
                padding: 5px 10px;
            }

            .active {
                border-radius: 10px;
            }

            .nav-item:hover {
                border-radius: 10px;
            }
        }
    }

    .tab-content {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        padding-bottom: 15px;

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
                    padding-bottom: 50px;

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
            padding-top: 5px;
        }

        .role-play-item {
            width: 322px;
            height: 200px;
            margin: 15px 0;
            position: relative;

            .role-play-item-box {
                width: 100%;
                height: 180px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                background-color: #323344;
                border-radius: 16px;

                .item-box-left {
                    width: 120px;
                    height: 100%;
                    background-color: #4c3f8c;
                    border-radius: 16px;

                    .left-img-box {
                        width: 100%;
                        height: 100%;
                        border: 2px solid #fff;
                        border-radius: 16px;
                        transform: rotate(-10deg);

                        img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                            border-radius: 16px;
                        }
                    }
                }

                .item-box-right {
                    flex: 1;
                    height: 100%;
                    border-radius: 0 10px 10px 0;
                    padding: 5px 15px 30px 20px;

                    .role-play-item-name {
                        color: #fff;
                        font-size: 20px;
                        font-weight: 500;

                        img {
                            max-width: 20px;
                            max-height: 20px;
                            margin-left: 5px;
                        }
                    }

                    .role-play-item-tags {
                        display: flex;
                        flex-wrap: wrap;
                        margin-top: 5px;

                        .item {
                            display: inline-block;
                            background-color: #6357B5;
                            border-radius: 8px;
                            margin: 0 5px 5px 0;
                            font-size: 12px;
                            padding: 5px;
                        }
                    }

                    .role-play-item-intro {
                        display: -webkit-box;
                        -webkit-box-orient: vertical;
                        -webkit-line-clamp: 2;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        // line-height: 1.5;
                        font-size: 14px;
                    }
                }
            }

            .role-play-item-btn {
                position: absolute;
                right: 40px;
                bottom: 0;
                width: 120px;
                height: 40px;
                background: linear-gradient(to right, #9D74FE, #814FFF);
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #fff;
                font-size: 18px;
                font-weight: 500;
            }
        }

        #your-persona {
            padding-bottom: 60px;

            .persona-tips {
                width: 292px;
                color: #666666;
                font-size: 12px;
                margin: 15px 0;
            }

            .setName {
                width: 292px;
                height: 40px;
                border-radius: 20px;
                padding: 0 16px;
                background: var(--tab_select_color, #5F576B);
                color: #8E888F;
                margin-top: 10px;

                input {
                    color: white;
                    width: 100%;
                    height: 100%;
                    line-height: 40px;
                }

            }

            .gender {
                margin-bottom: 20px;
                width: 292px;

                .tit {
                    line-height: 20px;
                    color: white;
                    font-weight: 700;
                    font-size: 16px;
                    margin: 10px 0;
                }

                .gender-group {
                    width: 100%;
                    display: flex;
                    flex-wrap: wrap;

                    .gender-item {
                        display: flex;
                        align-items: center;
                        margin-bottom: 10px;
                        margin-right: 20px;

                        .gender-doat {
                            width: 16px;
                            height: 16px;
                            border: 1px solid #fff;
                            border-radius: 50%;
                        }

                        .active {
                            background-color: #fff;
                        }

                        .gender-name {
                            color: #fff;
                            margin: 0 10px;
                            font-weight: 500;
                        }

                        img {
                            max-width: 20px;
                            max-height: 20px;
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
                    color: #fff;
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
