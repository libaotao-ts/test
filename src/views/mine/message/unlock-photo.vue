<script setup>
import { defineEmits, defineProps, onMounted, inject } from "vue";
import { ElLoading } from 'element-plus'
import { unlock, quarySku, getImageInfo, unlockAllPhoto, queryCharacter } from '@/utils/api'
import { useMainStore } from "@/store/main";
import { storeToRefs } from "pinia";
import { parseActionParams } from "@/utils/global";
import { useCharacterInfo } from '@/store/info';
import { useRouter } from 'vue-router'

const router = useRouter()
const emit = defineEmits(['changeUnlockFlag']);
const mainStore = useMainStore();
const store = useCharacterInfo()
const { user } = storeToRefs(mainStore);
const { character } = storeToRefs(store);
const action = inject('actionDialog') // action弹窗

const props = defineProps({
    isCharacter: {
        type: Boolean,
        default: false
    },
    gems: {
        type: Number,
        default: 50
    },
    sku: {
        type: String,
        default: ''
    },
    allSku: {
        type: Array,
        default: []
    },
    cover: {
        type: String,
        default: ''
    }
})


// show claim
function unlockFn() {
    emit('changeUnlockFlag', false);
}

const unlockPhoto = () => {
    unlockPoC()
}

// 解锁图片或角色
const unlockPoC = async () => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await quarySku({
            userId: user.value?.user_id,
            sku: props.sku,
        })
        if (!res.paid) {
            const obj = parseActionParams(res.action)
            console.log(res.action);
            console.log(obj, 111);

            if (obj.action === 'unlock') {
                const res = await unlock({
                    userId: user.value?.user_id,
                    sku: props.sku,
                })

                if (res.paid) {
                    const res = await getImageInfo({
                        sku: props.sku,
                    })
                    action({
                        title: 'Unlocked Successfully',
                        message: 'Congratulations, you have successfully unlocked this feature',
                        type: 'success',
                    })

                    store.unlockOnePhoto(res)
                    emit('changeUnlockFlag', false);
                    mainStore.queryUserHistory()
                }
            }

            if (obj.action === 'action' && obj.type === 'character') {
                const obj2 = parseActionParams(obj.next)

                if (obj2.action === 'unlock') {
                    const res = await unlock({
                        userId: user.value?.user_id,
                        sku: props.sku,
                    })

                    if (res.paid) {
                        emit('changeUnlockFlag', false, res);
                    }
                }

                if (obj2.action === 'gems') {
                    loading.close()
                    const result = await action({
                        title: obj2.title || '',
                        message: obj2.message ? obj2.message : `You don't have enough gems.Come to the store to buy it.`,
                        type: 'warn',
                        confirmText: 'Yes',
                    })
                    if (result) {
                        emit('changeUnlockFlag', false);
                        router.push('/store')
                    }
                }
            }

            if (obj.action === 'action' && obj.type === 'gems') {
                emit('changeUnlockFlag', false);
                loading.close()
                const result = await action({
                    title: obj.title,
                    message: obj.message ? obj.message : `You don't have enough gems.Come to the store to buy it.`,
                    type: 'warn',
                    confirmText: 'Yes',
                })

                if (result) {
                    router.push('/store')
                }
            }

            if (obj.action === 'alert') {
                loading.close()
                action({
                    title: obj.title,
                    message: obj.message ? obj.message : `You don't have enough gems.Come to the store to buy it.`,
                    type: 'warn',
                    confirmText: 'Yes',
                })
            }
        } else {
            const res = await getImageInfo({
                sku: props.sku,
            })
            store.unlockOnePhoto(res)
            emit('changeUnlockFlag', false);
            mainStore.updateUser()
        }
        loading.close()
    } catch (error) {
        loading.close()
    }
};

// 解锁全部图片
const unlockAll = async () => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await unlockAllPhoto({
            userId: user.value?.user_id,
            product: props.allSku,
        })

        if (!res.action) {
            const res = await queryCharacter({
                userId: user.value?.user_id,
                characterId: [character.value.uuid],
            })

            if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
                store.unlockAllPhoto(res[0].photos)
                mainStore.updateUser()
                emit('changeUnlockFlag', false);
                mainStore.queryUserHistory()
            } else {
                emit('changeUnlockFlag', false);
            }
        } else {
            const obj = parseActionParams(res.action)
            if (obj.action === 'action' && obj.type === 'gems') {
                emit('changeUnlockFlag', false);
                loading.close()
                const result = await action({
                    title: obj.title,
                    message: obj.message ? obj.message : `You don't have enough gems.Come to the store to buy it.`,
                    type: 'warn',
                    confirmText: 'Yes',
                })

                if (result) {
                    router.push('/store')
                }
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
</script>

<template>
    <div class="unlock-photo" @click="unlockFn">
        <div @click.stop class="unlock-inner">
            <!-- <div @click="unlockAll" class="button allPhoto pointer" v-if="isAll">Unlock All Photos</div>
            <div @click="unlockPhoto" class="button allPhoto pointer" v-else>
                Unlock Photos
            </div> -->
            <!-- <div @click="unlockFn" class="button cancel-btn pointer">Cancel</div> -->
            <div class="unlock-cover"><img :src="cover" alt=""></div>
            <div class="unlock-btn pointer" @click="unlockPhoto">
                <div class="gems-img"><img src="@/assets/pic/coins.png" alt=""></div>
                <div class="gems-count">{{ gems }}</div>
                <div class="unlock-text">{{ isCharacter ? 'Meet Characters' : 'Unlock photos' }}</div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.unlock-photo {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #0F0617E0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;
    transition: all 0.3s;

    .unlock-inner {
        padding-top: 13px;
        box-sizing: border-box;
        width: 558px;
        height: 666px;
        background: url('@/assets/pic/unlock-bgimg.png') no-repeat;
        background-size: 100% 100%;
        position: relative;

        .unlock-cover {
            position: absolute;
            width: 285px;
            height: 351px;
            top: 80px;
            left: 50%;
            transform: translate(-50%, 0) rotate(-3deg);

            img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
        }

        .unlock-btn {
            width: 325px;
            height: 70px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: absolute;
            bottom: 30px;
            left: 50%;
            transform: translate(-50%, 0);
            background: url('@/assets/pic/action-btn.png') no-repeat;
            background-size: 100% 100%;
            background-repeat: no-repeat;

            .gems-img {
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

            .gems-count {
                color: #fff;
                font-size: 24px;
                font-weight: 500;
                margin: 0 10px 0 5px;
            }

            .unlock-text {
                color: #fff;
                font-size: 20px;
                font-weight: 500;
            }
        }
    }

}
</style>