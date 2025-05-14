<template>
    <div class="role-info-page" v-if="roleCharacter">
        <div class="role-bg">
            <img :src="roleCharacter.cover" alt="">
        </div>
        <div class="role-info-bg">
            <perfect-scrollbar class="scroll-area">
                <div class="content main_content">
                    <!-- <side-menu></side-menu> -->
                    <main>
                        <div class="banxin">
                            <div @click="$router.go(-1)" class="back pointer"
                                v-if="route.params.roleId === character.uuid">Back</div>
                            <div @click="$router.push('/')" class="back pointer" v-else>Home</div>
                            <div class="role-profile">
                                <img :src="roleCharacter.avatar" alt="" v-if="roleCharacter.avatar">
                                <img :src="roleCharacter.cover" alt="" v-else>
                                <p>{{ roleCharacter.name || roleCharacter.theme }}</p>
                            </div>
                            <div class="chat-btn pointer" @click="clickChat"
                            v-if="route.params.roleId !== character.uuid">Chat</div>
                            <div class="clone-btn pointer" @click="clickClone" v-else>Clone</div>

                            <div class="info-desc">
                                <div class="title">Info.</div>
                                <p>{{ roleCharacter.bio }}</p>
                                <div class="title">Prologue</div>
                                <p>{{ roleCharacter.greeting }}</p>
                            </div>

                            <div class="ai-charactors">
                                <div class="title"> AI Charactors For You~</div>
                                <div class="nav">
                                    <nav>
                                        <div class="nav nav-tabs" id="nav-tab">
                                            <a class="nav-item nav-link active" id="nav-home-tab" data-bs-toggle="tab"
                                                href="#gallary-image">Gallary</a>
                                            <a class="nav-item nav-link" id="nav-profile-tab2" data-bs-toggle="tab"
                                                href="#role-play" v-if="roleCharacter.role_play">Role-Play</a>
                                            <a class="nav-item nav-link" id="nav-profile-tab3" data-bs-toggle="tab"
                                                href="#your-persona">Your Persona</a>

                                        </div>
                                    </nav>
                                    <div class="tab-content pt-0" id="nav-tabContent">
                                        <div class="tab-pane fade show active" id="gallary-image">
                                            <div class="unlock pointer" v-if="isUnlockAllBtn">
                                                <img src="@/assets/pic/unlock-large.png" alt="" @click="clickUnlockAll">
                                            </div>
                                            <div class="gallary-image">
                                                <div @click="clickPhoto(i, true, index)" class="item pointer"
                                                    v-for="i, index in roleCharacter.photos" :key="index">
                                                    <div class="mask" v-if="!i.large">
                                                        <img src="@/assets/pic/unlockimg.png" alt="">
                                                    </div>
                                                    <img v-lazyload="i.large" alt="" v-if="i.large">
                                                    <img v-lazyload="i.blur" alt="" v-else>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="tab-pane fade" id="role-play">
                                            <div class="role-play">
                                                <div class="role-play-item" v-for="i in roleCharacter.role_play">
                                                    <div class="role-play-item-box">
                                                        <div class="item-box-left">
                                                            <div class="left-img-box"><img v-lazyload="i.cover" alt="">
                                                            </div>
                                                        </div>
                                                        <div class="item-box-right">
                                                            <div class="role-play-item-name"> {{ i.name || i.theme }}
                                                                <img :src="genderImg(i.gender)" alt="">
                                                            </div>
                                                            <div class="role-play-item-tags">
                                                                <div class="item" v-for="item, index in i.personality"
                                                                    :key="index">{{ item }}</div>
                                                            </div>
                                                            <div class="role-play-item-intro">
                                                                {{ i.bio }}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div class="role-play-item-btn pointer" @click="toChatFn(i)">
                                                        Start Chat</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="tab-pane fade" id="your-persona">
                                            <div class="persona-tips">The information below is only for chatting with
                                                this roleCharacter and improve
                                                their converstations with you</div>
                                            <div class="setName">
                                                <input type="text" class="set-input" v-model.trim="name"
                                                    placeholder="Your Nickname">
                                            </div>
                                            <div class="gender">
                                                <div class="tit">Your Gender</div>
                                                <div class="gender-group">
                                                    <div class="gender-item pointer" @click="gender = 'male'">
                                                        <div class="gender-doat"
                                                            :class="gender === 'male' ? 'active' : ''"></div>
                                                        <div class="gender-name">male</div>
                                                        <img src="@/assets/pic/male.png" alt="">
                                                    </div>
                                                    <div class="gender-item pointer" @click="gender = 'female'">
                                                        <div class="gender-doat"
                                                            :class="gender === 'female' ? 'active' : ''"></div>
                                                        <div class="gender-name">female</div>
                                                        <img src="@/assets/pic/female.png" alt="">
                                                    </div>
                                                    <div class="gender-item pointer" @click="gender = 'non-binary'">
                                                        <div class="gender-doat"
                                                            :class="gender === 'non-binary' ? 'active' : ''"></div>
                                                        <div class="gender-name">non-binary</div>
                                                        <img src="@/assets/pic/non-binary.png" alt="">
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="persona">
                                                <div class="tit">Your Persona</div>
                                                <textarea class="set-input" placeholder="Information about you..."
                                                    v-model="persona"></textarea>
                                            </div>
                                            <div class="save pointer" @click="clickSave">Save</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </main>
                </div>
            </perfect-scrollbar>
        </div>
        <!-- </perfect-scrollbar> -->
    </div>

    <!-- Image -->
    <vue-easy-lightbox :visible="visible" :index="photoIndex" :imgs="lightImg" @hide="visible = false"
        @on-prev="handlePrev" @on-next="handleNext"></vue-easy-lightbox>

    <UnlockPhoto @changeUnlockFlag="changeUnlockFlag" v-show="unlockFlag" :sku="curSku" :all-sku="allSku"
        :cover="curCover" :gems="curGems"></UnlockPhoto>
</template>

<script setup>
import { PerfectScrollbar } from "vue3-perfect-scrollbar";
import "vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css";
import { myClickHandler } from "@/views/frontend/pages/group/myFunctions.js";
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import { onMounted, ref } from "vue";
import { useCharacterInfo } from '@/store/info';
import { settingStore } from "@/store/notPresist";
import { useMainStore } from "@/store/main";
import { storeToRefs } from "pinia";
import { ElLoading } from 'element-plus'
import { userChat, quarySku, updateCharacter, unlockAllPhoto, queryCharacter } from '@/utils/api'
import { useRouter } from 'vue-router'
import { useRoute } from "vue-router";
import { parseActionParams } from "@/utils/global";

const router = useRouter()
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore();
const setStore = settingStore();
const { character, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)

const roleCharacter = ref(null);
const unlockFlag = ref(false);
const visible = ref(false);
const lightImg = ref(null)
const curSku = ref('')
const curCover = ref('')
const curGems = ref(50)
const allSku = ref([])
const photoIndex = ref(0)
const isUnlockAllBtn = ref(false)

// 角色信息
const name = ref('')
const gender = ref('')
const persona = ref('')

const handleClick = myClickHandler
const handlePrev = (oldIndex, newIndex) => { }
const handleNext = (oldIndex, newIndex) => { }

onMounted(async () => {
    if (character.value.uuid !== route.params.roleId) {
        const res = await queryCharacter({
            userId: user.value?.user_id,
            characterId: [route.params.roleId],
        })

        if (Array.isArray(res) && res.length > 0) {
            roleCharacter.value = res[0]
            checkUnlock()
            name.value = roleCharacter.value.user_role?.name || ''
            gender.value = genderToLowerCase(roleCharacter.value.user_role?.gender)
            persona.value = roleCharacter.value.user_role?.persona || ''
        } else {
            router.push('/')
        }
    } else {
        roleCharacter.value = character.value
        setTimeout(() => {
            checkUnlock()
            name.value = character.value.user_role?.name || ''
            gender.value = genderToLowerCase(character.value.user_role?.gender)
            persona.value = character.value.user_role?.persona || ''
        }, 100)
    }
})

const clickPhoto = (data, isAll = false, index = 0) => {
    if (data.large) {
        if (isAll) {
            lightImg.value = roleCharacter.value.photos.map(item => item.large)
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

const changeUnlockFlag = (flag) => {
    unlockFlag.value = flag;
}

// 解锁全部图片
const clickUnlockAll = async () => {
    const skuList = roleCharacter.value.photos.filter(item => item.large === null).map(item => item.sku);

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
                characterId: [roleCharacter.value.uuid],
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

        loading.close()
    } catch (error) {
        loading.close()
        console.error('unlock 请求失败:', error);
    }
}

// 判断是否还有需要解锁的图片
const checkUnlock = () => {
    const hasLargeNull = roleCharacter.value.photos.some(photo => photo?.large === null);
    if (hasLargeNull) {
        isUnlockAllBtn.value = true
    } else {
        isUnlockAllBtn.value = false;
    }
}

// 小写gender
const genderToLowerCase = (data) => {
    if (data) {
        return data.toLowerCase()
    } else {
        return ''
    }
}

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
            character: roleCharacter.value.uuid,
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
        console.log(error);
    }
}

// 性别icon
const genderImg = (data) => {
    const str = data.toLowerCase()
    return require(`@/assets/pic/${str}.png`)
}

const toChatFn = (data) => {
    if (chatArr.value.length) {
        const index = chatArr.value.findIndex(item => item.info.uuid === data.uuid);
        if (index > -1) {
            store.setCharacter(data);
            store.changeChat(chatArr.value[index])
            router.push('/chat')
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
            loading.close()
            unlockFlag.value = true
        }
    } catch (error) {
        loading.close()
        console.error('isPayCharacter 请求失败:', error);
    }
}

const clickChat = () => {
    toChatFn(roleCharacter.value)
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
        router.push('/chat')
    } catch (error) {
        loading.close()
        console.error('init chat 请求失败:', error);
    }
};

// 点击克隆
const clickClone = () => {
    store.setCloneData(roleCharacter.value);
    router.push({
        path: '/create-center',
        query: {
            action: 'clone'
        }
    })
}
</script>

<style lang="scss" scoped>
.role-info-page {
    width: 100%;
    height: 100vh;

    .role-bg {
        width: 100%;
        position: fixed;
        top: 0;
        left: 0;
        background: linear-gradient(to bottom, transparent, rgba(31, 1, 79, 0.26) 20.04%, #10002A 66.96%);

        img {
            width: 100%;
            height: auto;
        }
    }

    .role-info-bg {
        width: 100%;
        height: 100vh;
        background: linear-gradient(to bottom, transparent, rgba(31, 1, 79, 0.26) 20.04%, #10002A 66.96%);
        position: relative;
        z-index: 9;
        overflow: auto;

        .content {
            width: 100%;
            height: 100%;
            padding: 30px 14px 0;

            main {
                width: 100%;
                height: 100%;

                .banxin {
                    max-width: 888px;
                    margin: 0 auto;
                    position: relative;

                    >.back {
                        width: 95px;
                        height: 55px;
                        border-radius: 8px;
                        background: #0000007A;
                        color: #fff;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        position: absolute;
                        top: 0;
                        left: 0;
                    }

                    >.role-profile {
                        width: 200px;
                        border-radius: 50%;
                        margin: 0 auto;
                        display: flex;
                        flex-direction: column;
                        align-items: center;

                        img {
                            width: 108px;
                            height: 108px;
                            border-radius: 50%;
                            object-fit: cover;
                        }

                        p {
                            font-size: 20px;
                            font-weight: 700;
                            color: #fff;
                            margin: 0;
                            text-align: center;
                        }
                    }

                    .chat-btn {
                        position: absolute;
                        right: 20px;
                        width: 80px;
                        height: 36px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 18px;
                        font-size: 18px;
                        background: #826EFE;
                        color: white;
                    }

                    .clone-btn {
                        position: absolute;
                        right: 20px;
                        width: 80px;
                        height: 36px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border: 1px solid #fff;
                        border-radius: 18px;
                        font-size: 18px;
                    }

                    .clone-btn:hover {
                        background-color: rgba(0, 0, 0, .2);
                    }

                    >.info-desc {
                        width: 100%;
                        padding: 40px 0;
                        color: white;
                        border-bottom: 1px solid #5F576B;
                        line-height: 24px;

                        .title {
                            width: 60px;
                            font-size: 24px;
                            font-weight: 800;
                            font-style: italic;
                            border-bottom: .1rem solid white;
                        }

                        p {
                            line-height: 24px;
                            font-size: 16px;
                            color: #FFFFFFBF;
                            margin: 12px 0;
                            word-wrap: break-word;
                        }

                        .prologue {
                            font-size: 20px;
                            color: white;
                        }
                    }

                    >.ai-charactors {
                        .title {
                            font-size: 1.3rem;
                            text-align: center;
                            font-weight: 700;
                            font-style: italic;
                            color: white;
                            margin: 1rem 0;
                        }

                        .nav {
                            display: block;

                            .nav-tabs {
                                margin: 0 auto;
                                padding: 0 16px;
                                width: 400px;
                                height: 36px;
                                padding: 0;
                                display: flex;

                                >a {
                                    height: 100%;
                                    padding: 0 10px;
                                    line-height: 36px;
                                    border-radius: 4px;
                                    background: #FFFFFF45;
                                    font-size: 20px;
                                    color: white;
                                    margin-right: 15px;
                                    border: none;
                                }

                                .active {
                                    background: #826EFE;
                                    color: white;
                                }
                            }
                        }

                        .tab-content {
                            display: flex;
                            flex-wrap: wrap;
                            justify-content: center;

                            #gallary-image {
                                width: 100%;

                                .unlock {
                                    width: calc(100% - 40px);
                                    height: 70px;
                                    margin: 20px auto 0 auto;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;

                                    img {
                                        max-width: 100%;
                                        max-height: 100%;
                                    }
                                }

                                .gallary-image {
                                    display: grid;
                                    grid-template-columns: repeat(auto-fill, minmax(192px, 1fr));
                                    // gap: 10px;
                                    padding: 20px 0 40px 0;

                                    .item {
                                        width: 192px;
                                        height: 256px;
                                        border-radius: 16px;
                                        position: relative;
                                        overflow: hidden;
                                        margin-bottom: 20px;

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
                                                max-width: 90px;
                                                max-height: 66px;
                                                position: absolute;
                                                top: 50%;
                                                left: 50%;
                                                transform: translate(-50%, -50%);
                                            }
                                        }

                                    }
                                }
                            }

                            #role-play {
                                .role-play {
                                    display: grid;
                                    grid-template-columns: repeat(2, 1fr);
                                    grid-auto-rows: 256px;
                                    padding: 20px 0 50px 0;
                                    gap: 50px;

                                    .role-play-item {
                                        width: 100%;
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
                                                    -webkit-line-clamp: 3;
                                                    overflow: hidden;
                                                    text-overflow: ellipsis;
                                                    // line-height: 1.5;
                                                    font-size: 14px;
                                                }
                                            }
                                        }

                                        .role-play-item-btn {
                                            position: absolute;
                                            left: 50%;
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
                                }
                            }

                            #your-persona {
                                padding-top: 20px;
                                padding-bottom: 80px;

                                .persona-tips {
                                    width: 100%;
                                    color: #ccc;
                                    font-size: 12px;
                                    margin: 15px 0;
                                }

                                .setName {
                                    width: 100%;
                                    height: 40px;
                                    border-radius: 20px;
                                    padding: 0 16px;
                                    background: var(--tab_select_color, #5F576B);
                                    color: #8E888F;
                                    margin-top: 10px;
                                    margin-bottom: 10px;

                                    input {
                                        color: white;
                                        width: 100%;
                                        height: 100%;
                                        line-height: 40px;
                                    }

                                }

                                .gender {
                                    margin-bottom: 20px;
                                    width: 100%;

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
                                        width: 100%;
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
                                    width: 60%;
                                    height: 39px;
                                    line-height: 39px;
                                    border-radius: 8px;
                                    background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
                                    font-weight: 700;
                                    font-size: 18px;
                                    text-align: center;
                                    margin-top: 30px;
                                    margin-left: auto;
                                    margin-right: auto;
                                }
                            }
                        }
                    }


                }
            }
        }
    }


}

.home-hidden {
    height: 100vh;
    overflow: hidden;
}

.login {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, .5);
    z-index: 999;
    transform: all 0.5s;
}
</style>