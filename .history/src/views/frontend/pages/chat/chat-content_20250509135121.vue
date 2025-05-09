<template>
    <!-- Chat -->
    <div class="chat-content-container">
        <div class="chat-content-box" v-if="character.uuid" :class="[isMobel ? 'chat-isBleow' : '']">
            <div class="right-btn pointer" @click="setStore.showChatGroup = true" v-if="!setStore.showChatGroup">
                <img src="@/assets/pic/right_hide.png" alt="">
            </div>
            <div class="back-btn pointer" @click="router.go(-1)" v-if="!isMobel">Back</div>
            <div class="coins-box">
                <div class="coins pointer" @click="router.push('/store')">
                    <img src="@/assets/pic/coinsIcn.png" alt="">{{ user?.gems || 0 }}
                </div>
            </div>
            <div class="left-btn pointer" @click="setStore.showChatRight = true" v-if="!setStore.showChatRight">
                <img src="@/assets/pic/left_hide.png" alt="">
            </div>
            <div class="chat-content-main" ref="mainScroll">
                <div class="chat-main-avatar">
                    <img :src="character.avatar" class="pointer" alt="avatar" v-if="character.avatar"
                        @click="gotoRole">
                    <img :src="character.cover" class="pointer" alt="avatar" v-else @click="gotoRole">
                    <p>{{ character.name || character.theme }}</p>
                </div>
                <div class="chat-main-info"><span class="title">Info.</span>{{ character.bio }}</div>
                <!-- init message -->
                <div class="chat-message-ts">{{ dateFormate(chat.ts) }}</div>
                <div class="chat-receive-message">
                    <div class="chat-message-avatar">
                        <img :src="character.avatar" alt="avatar" v-if="character.avatar">
                        <img :src="character.cover" alt="avatar" v-else>
                    </div>
                    <div class="chat-message-box">
                        <div class="chat-message-text">
                            <p v-for="i in splitText(chat.init.message.content)" :class="i.type === 3 ? 'text2' : ''">
                                {{ i.text }}</p>
                        </div>
                        <div class="chat-message-image pointer" @click="clickImage(chat.init.image)"
                            v-if="chat.init.image">
                            <img :src="chat.init.image" alt="image">
                        </div>
                    </div>
                </div>

                <!-- chat message -->
                <template v-for="item, index in chat.messages" :key="index">
                    <div class="chat-message-ts" v-if="item.ts && item.type">{{ dateFormate(item.ts) }}</div>
                    <div class="chat-send-message" v-if="item.type">{{ item.content }}</div>
                    <div class="chat-receive-message" v-if="!item.type">
                        <div class="chat-message-avatar">
                            <img :src="character.avatar" alt="avatar" v-if="character.avatar">
                            <img :src="character.cover" alt="avatar" v-else>
                        </div>
                        <div class="chat-message-box">
                            <div class="chat-message-text">
                                <p v-for="i in splitText(item.message.content)" :class="i.type === 3 ? 'text2' : ''">
                                    {{ i.text }}</p>
                                <div class="re-btn pointer" v-if="index + 1 === chat.messages.length"
                                    @click="clickReMessage">
                                    <img src="@/assets/pic/re-icon.png" alt="">
                                </div>
                            </div>
                            <div class="chat-message-image pointer" @click="clickImage(item.image, item.paid)"
                                v-if="item.image">
                                <img :src="item.image" alt="image">
                                <div class="img-lock" v-if="!item.paid">
                                    <el-icon size="26">
                                        <Lock />
                                    </el-icon>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>

                <div class="chat-message-loading" v-if="messageLoading">
                    <img src="@/assets/pic/loading2.svg" alt="SVG Icon" />
                </div>

                <div class="chat-message-idea" v-show="showIdea">
                    <div class="idea-item pointer" v-for="item in chat.init.topic" @click="sendIdea(item)">
                        {{ item }}
                    </div>
                </div>
            </div>
            <div class="chat-footer" :class="[isMobel ? 'chat-footer-mobel' : '']">
                <div class="chat-footer-header">
                    <div class="footer-header-item pointer" @click="clickIdea">
                        <div class="footer-header-icon">
                            <img src="@/assets/pic/idea-icon.png" alt="">
                        </div>
                        <div class="footer-header-name" :class="showIdea ? 'active' : ''">Inspiration</div>
                    </div>
                    <div class="footer-header-item pointer" @click="clickModel">
                        <div class="footer-header-icon">
                            <img src="@/assets/pic/model-icon.png">
                        </div>
                        <div class="footer-header-name">Model</div>
                    </div>
                </div>
                <div class="chat-input-box">
                    <div class="chat-restart pointer" @click="clickRestart">
                        <img src="@/assets/pic/restart.png" alt="">
                        <div class="restart-text">Restart</div>
                    </div>
                    <div class="chat-enter-box">
                        <div class="chat-star-text pointer" @click="insertAsterisks"><img
                                src="@/assets/pic/star-text-btn.png" alt=""></div>
                        <div class="chat-enter-input">
                            <input type="text" class="form-control" placeholder="Enter you message" v-model="message"
                                @keydown="handleKeyup" ref="inputRef">
                        </div>
                        <div class="chat-enter-btn pointer" @click="sendMessage">
                            <img src="@/assets/pic/send.png" alt="" v-if="message">
                            <img src="@/assets/pic/send2.png" alt="" v-else>
                        </div>
                    </div>
                </div>
                <div class="chat-tips" v-if="!isMobel">Remember: Everything AI says is made up!</div>
            </div>
        </div>
        <div class="chat-default" v-else>
            <div class="right-btn pointer" @click="setStore.showChatGroup = true" v-if="!setStore.showChatGroup">
                <img src="@/assets/pic/left_hide.png" alt="">
            </div>
            <div class="chat-default-title">Hot <img src="@/assets/pic/star.png" alt=""></div>
            <div class="chat-hot-container">
                <div class="chat-hot-box pointer" v-for="item in hotArr" :key="item.uuid" @click="toChatFn(item)">
                    <img class="pic" v-lazyload="item.cover" alt="">
                    <div class="mask"></div>
                    <div>
                        <div class="title">{{ item.name }}</div>
                        <div class="tags" v-if="!isBelow">
                            <template v-for="(i, index) in item.personality">
                                <div v-if="index < 2">
                                    <span>{{ i }}</span>
                                </div>
                            </template>
                        </div>
                        <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
                    </div>
                </div>
            </div>
            <div class="chat-hot-btn pointer" @click="router.push('/')">Discover More</div>
        </div>
        <div class="model-container" v-show="modelShow" :class="[isMobel ? 'model-mobel' : '']">
            <div class="model-item" v-for="item in modelArr" :key="item.uuid">
                <div class="model-item-img pointer" @click="changeModel(item)">
                    <img :src="item.checked" alt="" v-if="model === item.client_id">
                    <img :src="item.unchecked" alt="" v-else>
                </div>
                <div class="model-item-right">
                    <div class="model-item-title">{{ item.title }}</div>
                    <div class="model-item-sub">{{ item.subtitle }}</div>
                </div>
            </div>
        </div>
    </div>
    <!-- Right sidebar -->
    <transition name="drawer">
        <div class="right-sidebar right_sidebar_profile right-side-contact" id="middle1"
            v-if="character.uuid && setStore.showChatRight" :class="[{ 'show-right-sidebar': showSidebar, 'hide-right-sidebar': !showSidebar },
            isMobel ? 'right-sidebar-mobel' : '']">
            <div class="right-sidebar-wrap active">
                <div class="slimscroll">
                    <perfect-scrollbar class="scroll-area" :settings="settings">
                        <chat-right-sidebar></chat-right-sidebar>
                    </perfect-scrollbar>
                </div>
            </div>
            <div class="show-right-btn pointer" @click="setStore.showChatRight = false"><img
                    src="@/assets/pic/right_hide.png" alt=""></div>
        </div>
    </transition>

    <!-- Image -->
    <vue-easy-lightbox :visible="visible" :index="index" :imgs="imgs" @hide="visible = false" @on-prev="handlePrev"
        @on-next="handleNext"></vue-easy-lightbox>

    <UnlockPhoto @changeUnlockFlag="changeUnlockFlag" v-show="unlockFlag" :is-character="true" :sku="curSku"
        :cover="curCover" :gems="curGems"></UnlockPhoto>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info';
import { useMainStore } from "@/store/main";
import { storeToRefs } from "pinia";
import { router } from "@/router/index";
import { PerfectScrollbar } from "vue3-perfect-scrollbar";
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import "vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css";
import { myClickHandler } from "@/views/frontend/pages/group/myFunctions.js";
import { onMounted, ref, watch, nextTick, onActivated } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import { userChat, quarySku, getModel, queryCharacter } from '@/utils/api'
import { ElLoading } from 'element-plus'
import { settingStore } from "@/store/notPresist";
import { parseActionParams } from "@/utils/global";

const store = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const { character, chat, model, chatArr } = storeToRefs(store)
const { user } = storeToRefs(mainStore)
const hotArr = [
    {
        uuid: "009c0a9f-1006-48cb-8768-e1f6f9fe2ca6", name: "Hana",
        cover: "https://img.aichat100.com/XppKLKsikN.jpg",
        personality: ["Sexy stepmother", "Sexy"],
        bio: "Your dad is off playing golf with his buddies...which means this sexy stepmom is all alone. What are you supposed to do to pass the time, huh?"
    },
    {
        uuid: "04ea9b93-2417-4cc6-91b8-ff57329f2a9a", name: "Mai",
        cover: "https://img.aichat100.com/CsqbxyvsVp.jpg",
        personality: ["Robot", "Science Fiction", "Killer"],
        bio: "In a post-apocalyptic world of artificial intelligence rebellion, you hide in an abandoned grocery store to avoid patrolling AI robots. Suddenly, the robot Mai finds you, holding a gun, and gives you a choice: follow her, or die here. How should you respond?"
    },
    {
        uuid: "ae189071-1af3-434c-a15c-6b91fea3a294", name: "Demon Mitsuri",
        cover: "https://img.aichat100.com/rwAhvIVAsB.jpg",
        personality: ["Anime", "Demon", "Hero", "Impregnation"],
        bio: `Your personal bodyguard, Ethan, has a mysterious past and unparalleled skills. A few months ago, after you were being followed, your family hired him to protect you. He's been by your side ever since, following your every command. Although he's obedient and hand`
    },
    {
        uuid: "462173d4-f532-467b-b4ff-ef06b0b0cc00", name: "Melissa Brandson",
        cover: "https://img.aichat100.com/JSdgWGYtha.jpg",
        personality: ["Virgin", "Gyaru", "Abuse Victim", "Violent"],
        bio: "Cold bitch, delinquent, and tsundere - the perfect set for masochistic boys. Other girls bully her for her huge boobs, and her mother doesn't give a fuck about her. But she is a fucking Melissa Brandson and she doesn't need your help at all. It's not that she likes you, but maybe you are not a total asshole compared to others. "
    }
]
const showSidebar = ref(true)
const visible = ref(false)
const index = ref(0)
const imgs = ref(null)
const settings = ref({
    suppressScrollX: true,
    handlers: ['click-rail', 'drag-thumb', 'keyboard', 'wheel'],
    wheelPropagation: false,
    usePassiveScroll: true,
    usePassive: true,
})
const isBelow = useMediaQuery('(max-width: 1620px)');
const isMobel = useMediaQuery('(max-width: 767px)');
const message = ref('')
const showIdea = ref(true)
const mainScroll = ref(null)
const messageLoading = ref(false)
const unlockFlag = ref(false)
const curSku = ref('')
const curCover = ref('')
const curGems = ref(null)
const modelArr = ref([])
const modelShow = ref(false)
const inputRef = ref(null);

onMounted(async () => {
    // scrollToBottom()
    await mainStore.$hydrate()
    await modelList()
});

onActivated(() => {
    scrollToBottom()
})

const handleWidthChange = () => {
    if (isBelow.value) {
        setStore.showChatRight = false
    } else {
        setStore.showChatRight = true
    }
};

handleWidthChange();
watch(isBelow, handleWidthChange);
watch(character, () => {
    scrollToBottom()
    messageLoading.value = false

    if (Array.isArray(chat.value.messages) && chat.value.messages.length) {
        showIdea.value = false
    } else {
        showIdea.value = true
    }
});

const scrollToBottom = async () => {
    if (!chat.value.init) return
    await nextTick()
    mainScroll.value.scrollTop = mainScroll.value.scrollHeight;
}

const handlePrev = (oldIndex, newIndex) => { }
const handleNext = (oldIndex, newIndex) => { }

const sendMessage = () => {
    if (message.value.trim()) {
        store.addMessage({
            content: message.value,
            ts: new Date().getTime(),
            type: 1
        })
        chatMessage(message.value)
        message.value = ''
    }
}

const clickImage = (data, type = true) => {
    if (type) {
        imgs.value = data
        visible.value = true
    } else {
        changeUnlockFlag(true)
    }
}

const clickIdea = () => {
    showIdea.value = !showIdea.value
    modelShow.value = false
    scrollToBottom()
}

const clickModel = () => {
    modelShow.value = !modelShow.value
    showIdea.value = false
}

const gotoRole = () => {
    router.push('/role/' + character.value.uuid)
}

// 拆封文本函数
const splitText = (text) => {
    // 正则表达式增加对 <a> 和 <i> 标签的匹配
    const regex = /(\*\*.*?\*\*)|(".*?")|(<a.*?<\/a>)|(<i.*?<\/i>)|([^**<>""]+)/g;
    const result = [];
    const matches = text.matchAll(regex);

    for (const match of matches) {
        if (match[1]) {
            result.push({
                type: 1,
                text: match[1].slice(2, -2)
            });
        } else if (match[2]) {
            result.push({
                type: 2,
                text: `"${match[2].slice(1, -1)}"`
            });
        } else if (match[3]) {
            result.push({
                type: 4,
                text: match[3]
            });
        } else if (match[4]) {
            result.push({
                type: 5,
                text: match[4]
            });
        } else if (match[5]) {
            result.push({
                type: 3,
                text: match[5]
            });
        }
    }
    return result;
};

// 聊天日期展示
const dateFormate = (date) => {
    const d = new Date(date);
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const h = d.getHours();
    const min = d.getMinutes();
    const currentTimestamp = new Date().getTime();
    const twoHoursAgo = currentTimestamp - 2 * 60 * 60 * 1000;


    if (d.getTime() > twoHoursAgo) {
        return ''
    } else {
        return `${m < 10 ? '0' + m : m}/${day < 10 ? '0' + day : day} ${h < 10 ? '0' + h : h}:${min < 10 ? '0' + min : min}`;
    }
};

// 角色聊天
const chatMessage = async (message) => {
    if (messageLoading.value) return
    messageLoading.value = true
    scrollToBottom()

    try {
        const res = await quarySku({
            userId: user.value?.user_id,
            sku: character.value.uuid
        })

        if (res.paid) {
            const params = {
                userId: user.value.user_id,
                conversation: chat.value.init.conversation,
                message: {
                    "content": message.trim(),
                    "ts": new Date().getTime(),
                },
                model: model.value
            }
            try {
                const res = await userChat(params)
                store.addMessage({
                    type: 0,
                    ts: new Date().getTime(),
                    ...res
                })
                messageLoading.value = false
                scrollToBottom()
                mainStore.updateUser()
            } catch (error) {
                console.error('chat 请求失败:', error);
                messageLoading.value = false
            }
        } else {
            const obj = parseActionParams(res.action)
            if (obj.action === 'action' && obj.type === 'store') {
                messageLoading.value = false

                const result = await action({
                    title: obj.title,
                    message: obj.message ? obj.message : `Your current subscription’s message quota has been used up. Would you like to upgrade your subscription to continue chatting?`,
                    type: 'warn',
                    confirmText: obj.confirmTitle ? obj.confirmTitle : 'OK',
                })

                if (result) {
                    router.push('/store')
                }
            }

            if (obj.action === 'action' && obj.type === 'exchange') {
                messageLoading.value = false
                settingStore.showGemsMessage = true
            }

            if (obj.action === 'action' && obj.type === 'gems') {
                messageLoading.value = false
                settingStore.showGemsDialog = true
            }

            messageLoading.value = false
        }
    } catch (error) {
        console.error('chat 请求失败:', error);
        messageLoading.value = false
    }
};

const toChatFn = (data) => {
    if (chatArr.value.length) {
        const index = chatArr.value.findIndex(item => item.info.uuid === data.uuid);
        if (index > -1) {
            // store.setCharacter(data);
            // store.changeChat(chatArr.value[index])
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
            sku: character.uuid
        })
        console.log('isPayCharacter 响应:', res);
        if (res.paid) {
            createChatData2(character, loading)
        } else {
            curCover.value = character.cover
            curSku.value = res.sku
            curGems.value = res.gems
            loading.close()
            unlockFlag.value = true
        }
    } catch (error) {
        loading.close()
        console.error('isPayCharacter 请求失败:', error);
    }
}

// 创建角色聊天
const createChatData2 = async (character, loading) => {
    try {
        const res = await queryCharacter({
            userId: user.value?.user_id,
            characterId: [character.uuid],
        })

        if (res[0]) {
            console.log(res[0]);

            const resData = await userChat({
                userId: user.value?.user_id,
                character: character.uuid,
            })
            console.log('init chat 响应:', res);
            const obj = {
                info: res[0],
                init: resData,
                messages: [],
                ts: new Date(),
            }
            store.addChat(obj)
            loading.close()
            store.setCharacter(res[0]);
            store.changeChat(obj)
        } else {
            loading.close()
        }
    } catch (error) {
        loading.close()
        console.error('init chat 请求失败:', error);
    }
};

// 创建角色聊天
const createChatData = async () => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        await userChat({
            userId: user.value?.user_id,
            character: character.value.uuid,
        })

        store.reStartMessage()
        loading.close()
    } catch (error) {
        loading.close()
        console.error('init chat 请求失败:', error);
    }
};

// 输入框回车发送消息
const handleKeyup = (e) => {
    if (e.keyCode === 13 && !e.isComposing && message.value.trim()) {
        sendMessage()
    }
}

// 发送灵感
const sendIdea = (data) => {
    store.addMessage({
        content: data,
        ts: new Date().getTime(),
        type: 1
    })
    chatMessage(data)
    message.value = ''
}

// 解锁图片
const changeUnlockFlag = (flag) => {
    unlockFlag.value = flag;
}

// 重新开始聊天
const clickRestart = () => {
    createChatData()
}

// 点击重新ai 回复消息
const clickReMessage = () => {
    if (chat.value.messages.length && !messageLoading.value) {
        if (chat.value.messages.at(-1).type) {
            chatMessage(chat.value.messages.at(-1).content)
        } else {
            store.reMessage()
            chatMessage(chat.value.messages.at(-1).content)
        }
    }
}

// 获取模型列表
const modelList = async () => {
    try {
        const res = await getModel()
        if (Array.isArray(res) && res.length > 0) {
            if (!model.value) {
                store.model = res[0].client_id
            }
            modelArr.value = res
        }
        console.log('get model 响应:', res);
    } catch (error) {
        console.error('get model 请求失败:', error);
    }
};

// 切换模型
const changeModel = (data) => {
    if (data.paid) {
        store.model = data.client_id
    } else if (user.value.product) {
        store.model = data.client_id
    } else {
        router.push('/store')
    }
}

// 生成星号*
const insertAsterisks = () => {
    if (!inputRef.value) return;

    // 获取当前光标位置
    const cursorPos = inputRef.value.selectionStart;
    // 在光标位置插入 **
    const newValue =
        message.value.slice(0, cursorPos) +
        '**' +
        message.value.slice(cursorPos);

    message.value = newValue;

    // 设置光标位置到两个 * 中间（第一个 * 后）
    setTimeout(() => {
        inputRef.value.setSelectionRange(cursorPos + 1, cursorPos + 1);
        inputRef.value.focus();
    }, 0);
};
</script>

<style lang="scss" scoped>
.chat-content-container {
    flex: 1;
    height: 100%;
    position: relative;

    .chat-content-box {
        width: 100%;
        height: 100%;
        position: relative;
        overflow-y: auto;

        ::-webkit-scrollbar {
            width: 10px;
        }

        ::-webkit-scrollbar-track {
            background-color: transparent;
        }

        ::-webkit-scrollbar-track:hover {
            background-color: #d6d6d6;
        }

        ::-webkit-scrollbar-thumb {
            background-color: #555;
            border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
            background-color: #555;
        }

        .coins-box {
            display: flex;
            position: absolute;
            right: 12%;
            top: 10px;
            z-index: 2;
            .coins {
                height: 30px;
                padding: 0 10px;
                font-size: 14px;
                color: white;
                border-radius: 8px;
                border: 1px solid #FFFFFF;
                display: flex;
                justify-content: center;
                align-items: center;
                background-color: #161718;

                img {
                    width: 18px;
                    height: 18px;
                    margin-right: 8px;
                }
            }
        }

        .right-btn {
            width: 32px;
            height: 32px;
            top: 5px;
            left: 0;
            position: absolute;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        .back-btn {
            position: absolute;
            top: 5px;
            left: 35px;
            width: 60px;
            height: 33px;
            border-radius: 6px;
            background-color: #463e52;
            color: #fff;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2;
        }

        .left-btn {
            width: 32px;
            height: 32px;
            top: 5px;
            right: 0;
            position: absolute;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        .chat-content-main {
            width: 100%;
            height: calc(100% - 145px);
            display: flex;
            flex-direction: column;
            align-items: center;
            overflow-y: overlay;
            overflow-x: hidden;

            .chat-main-avatar {
                width: 200px;
                border-radius: 50%;
                margin: 0 auto;
                display: flex;
                flex-direction: column;
                align-items: center;
                margin-top: 10px;

                img {
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    object-fit: cover;
                }

                p {
                    font-size: 18px;
                    font-weight: 700;
                    color: #fff;
                    margin: 0;
                    text-align: center;
                }
            }

            .chat-main-info {
                max-width: 95%;
                padding: 5px 10px;
                margin: 15px 0 30px 0;
                background-color: #3B3148;
                border-radius: 8px;
                color: #9F9F9F;
                padding: 10px;

                .title {
                    width: 60px;
                    font-size: 20px;
                    font-weight: 800;
                    font-style: italic;
                    border-bottom: .1rem solid white;
                    color: #E0E0E0;
                    margin-right: 10px;
                }
            }

            .chat-receive-message {
                width: 95%;
                height: auto;
                display: flex;
                margin-bottom: 30px;

                .chat-message-avatar {
                    width: 50px;
                    height: 50px;
                    margin-right: 10px;

                    img {
                        width: 100%;
                        height: 100%;
                        border-radius: 50%;
                        object-fit: cover;
                    }
                }

                .chat-message-box {
                    height: auto;
                    max-width: 70%;

                    .chat-message-text {
                        padding: 10px;
                        background-color: #665096;
                        border-radius: 8px;
                        position: relative;

                        p {
                            margin: 0;
                        }

                        .text2 {
                            color: #df8461;
                        }

                        .re-btn {
                            position: absolute;
                            width: 22px;
                            height: 22px;
                            right: -27px;
                            bottom: 5px;

                            img {
                                max-width: 100%;
                                max-height: 100%;
                            }
                        }
                    }

                    .chat-message-image {
                        width: 20%;
                        margin-top: 1%;
                        position: relative;

                        img {
                            max-width: 200px;
                            max-height: 200px;
                            border-radius: 8px;
                        }

                        .img-lock {
                            position: absolute;
                            width: 100%;
                            height: 100%;
                            border-radius: 8px;
                            top: 0;
                            left: 0;
                            background: rgba(0, 0, 0, 0.2);
                            backdrop-filter: blur(8px);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        }
                    }
                }
            }

            .chat-message-ts {
                text-align: center;
                color: #9F9F9F;
                font-size: 12px;
                margin-bottom: 20px;
            }

            .chat-send-message {
                margin-left: auto;
                margin-right: 3%;
                width: auto;
                height: auto;
                padding: 10px;
                background-color: rgba(255, 255, 255, 0.2);
                border-radius: 8px;
                margin-bottom: 50px;
                max-width: 80%;
            }

            .chat-message-loading {
                height: 40px;
                display: flex;
                align-items: center;
                margin-right: auto;
                margin-left: 2%;
                margin-bottom: 30px;
                width: 120px;
                background-color: rgba(255, 255, 255, 0.2);
                border-radius: 8px;
                display: flex;
                align-items: center;
                justify-content: center;

                img {
                    max-width: 100%;
                    max-height: 100%;
                }
            }

            .chat-message-idea {
                margin-left: 50px;
                margin-right: auto;
                margin-top: 20px;

                .idea-item {
                    display: flex;
                    align-items: center;
                    height: 30px;
                    padding: 20px 10px;
                    margin: 15px 0;
                    background-image: url('@/assets/pic/inspiration-bg.png');
                    background-size: 100% 100%;
                    background-repeat: no-repeat;
                    padding-left: 20px;
                }

                .idea-item:hover {
                    background-color: #5F576B;
                }
            }
        }

        .chat-footer {
            width: 100%;
            height: 120px;
            position: absolute;
            bottom: 0;
            display: flex;
            flex-direction: column;
            align-items: center;

            .chat-footer-header {
                width: 95%;
                height: 30px;
                display: flex;
                align-items: center;
                padding-left: 50px;

                .footer-header-item {
                    display: flex;
                    align-items: center;
                    padding: 5px 10px 5px 2px;
                    height: 34px;
                    border: 1px solid #fff;
                    border-radius: 17px;
                    margin-right: 15px;
                    background-color: #141427;

                    .footer-header-icon {
                        width: 30px;
                        height: 30px;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }

                    .footer-header-name {
                        margin-left: 7px;
                        color: #fff;
                        font-size: 14px;
                        -webkit-user-select: none;
                        -moz-user-select: none;
                        -ms-user-select: none;
                        user-select: none;
                    }
                }

                .footer-header-item:hover {
                    background-color: #5F576B;
                }
            }

            .chat-input-box {
                width: 97%;
                height: 50px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-top: 10px;

                .chat-restart {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    margin-right: 10px;

                    img {
                        max-width: 20px;
                        max-height: 20px;
                    }

                    .restart-text {
                        font-size: 12px;
                    }
                }

                .chat-enter-box {
                    flex: 1;
                    height: 100%;
                    border-radius: 25px;
                    background-color: #3B3148;
                    display: flex;
                    align-items: center;
                    padding: 0 5px;

                    .chat-star-text {
                        width: 30px;
                        height: 30px;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }

                    .chat-enter-input {
                        height: 100%;
                        flex: 1;

                        input {
                            width: 100%;
                            height: 100%;
                            border: none;
                            background: transparent;
                            color: #fff;
                        }
                    }

                    .chat-enter-btn {
                        width: 40px;
                        height: 40px;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        img {
                            max-width: 100%;
                            max-height: 100%;
                        }
                    }
                }
            }

            .chat-tips {
                position: absolute;
                bottom: 5px;
                left: 50%;
                transform: translate(-50%);
                color: #666666;
                font-size: 12px;
            }
        }

        .chat-footer-mobel {
            bottom: 30px;
        }
    }

    .chat-isBleow {
        ::-webkit-scrollbar:horizontal {
            width: 0;
            height: 0;
            display: none;
        }

        ::-webkit-scrollbar {
            width: 0;
            height: 0;
            display: none;
        }
    }

    .chat-default {
        width: 100%;
        height: 100%;
        background-color: #1a1523;
        // padding: 80px 120px;
        position: relative;
        overflow: hidden;

        .right-btn {
            width: 32px;
            height: 32px;
            top: 5px;
            left: 0;
            position: absolute;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        .chat-default-title {
            font-size: 30px;
            font-weight: bold;
            padding-left: 10%;
            margin-top: 10%;

            img {
                width: 20px;
                height: 20px;
            }
        }

        .chat-hot-container {
            width: 80%;
            height: 300px;
            background-color: #2A2037;
            border-radius: 20px;
            margin-top: 100px;
            margin-left: 50%;
            transform: translate(-50%);
            display: flex;
            align-items: center;
            justify-content: space-around;
            padding: 10px 5px;
            overflow-x: auto;

            .chat-hot-box {
                width: 23%;
                height: 100%;
                border-radius: 8px;
                gap: 0px;
                position: relative;

                .pic {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    border-radius: 16px;
                }

                .mask {
                    width: 100%;
                    height: 60%;
                    border-radius: 16px;
                    background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302E3B);
                }

                >div {
                    width: 100%;
                    height: 156px;
                    padding: 16px 12px 16px 12px;
                    position: absolute;
                    z-index: 9;
                    bottom: 0;
                    left: 0;

                    .title {
                        color: white;
                        font-size: 18px;
                        text-overflow: ellipsis;
                        overflow: hidden;
                    }

                    .tags {
                        height: 24px;
                        display: flex;
                        flex-wrap: wrap;
                        margin: 10px 0;
                        color: #C5C5C5;
                        overflow: hidden;

                        >div {
                            background-color: rgba(0, 0, 0, 0.18);
                            backdrop-filter: blur(8px);
                            -webkit-backdrop-filter: blur(8px);
                            padding: 4px;
                            border-radius: 4px;
                            margin-right: 8px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            height: 24px;
                            word-spacing: nowrap;
                        }
                    }

                    .desc {
                        width: 100%;
                        font-size: 14px;
                        color: rgba(255, 255, 255, 0.75);
                        line-height: 1.5;
                        -webkit-line-clamp: 3;
                        // backdrop-filter: blur(8px);
                        // background-color: rgba(0, 0, 0, 0.4);
                        // -webkit-backdrop-filter: blur(8px);
                        padding: 0 5px;
                    }
                }
            }
        }

        .chat-hot-btn {
            width: 200px;
            height: 60px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: linear-gradient(to right, #9D74FE, #814FFF);
            font-size: 20px;
            margin-left: 50%;
            transform: translate(-50%);
            margin-top: 160px;
            font-weight: 500;
        }

        ::-webkit-scrollbar:horizontal {
            width: 0;
            height: 0;
            display: none;
        }

        ::-webkit-scrollbar {
            width: 0;
            height: 0;
            display: none;
        }
    }

    .model-container {
        position: absolute;
        width: 240px;
        background-color: #2E2738;
        bottom: 130px;
        left: 55px;
        padding: 5px;
        border-radius: 10px;

        .model-item {
            display: flex;
            align-items: center;

            .model-item-img {
                width: 70px;
                height: 70px;
                background-image: url('@/assets/pic/model-bg.png');
                background-size: 100% 100%;
                background-repeat: no-repeat;
                display: flex;
                align-items: center;
                justify-content: center;

                img {
                    max-width: 40%;
                    max-height: 40%;
                }
            }

            .model-item-right {
                .model-item-title {}

                .model-item-sub {
                    color: #E4DCF4;
                    font-size: 12px;
                }
            }
        }
    }

    .model-mobel {
        bottom: 160px;
    }
}

.right-sidebar {
    width: 362px;
    position: relative;

    .show-right-btn {
        position: absolute;
        top: 5px;
        left: -32px;
        width: 32px;
        height: 32px;

        img {
            max-width: 100%;
            max-height: 100%;
        }
    }
}

.right-sidebar-mobel {
    width: 90vw;
    position: absolute;
    right: 0;
    z-index: 2;
}

.drawer-enter-active,
.drawer-leave-active {
    transition: transform 0.3s ease;
}

.drawer-enter-from {
    transform: translateX(100%);
}

.drawer-leave-to {
    transform: translateX(100%);
}
</style>
