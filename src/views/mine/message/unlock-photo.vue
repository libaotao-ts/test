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
    isAll: {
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

            console.log(obj);

            if (obj.action === 'unlock') {
                const res = await unlock({
                    userId: user.value?.user_id,
                    sku: props.sku,
                })

                if (res.paid) {
                    const res = await getImageInfo({
                        sku: props.sku,
                    })
                    console.log(res);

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
            <div class="unlock">
                <img src="@/assets/pic/char-unlock.png" alt="">
            </div>
            <div class="unlock-box-content">
                <h2>Unlock Photo</h2>
                <p>After spending gems to unlock it, you can view all photos.</p>
            </div>
            <div @click="unlockAll" class="button allPhoto pointer" v-if="isAll">Unlock All Photos</div>
            <div @click="unlockPhoto" class="button allPhoto pointer" v-else>
                <!-- <div class="gems-box">
                    <img src="@/assets/pic/coins.png" alt="">
                    <span>{{ gems }}</span>
                </div> -->
                Unlock Photos
            </div>
            <div @click="unlockFn" class="button cancel-btn pointer">Cancel</div>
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

    >.unlock-inner {
        padding-top: 13px;
        box-sizing: border-box;
        width: 645px;
        height: 556px;
        border-radius: 44px;
        background: url('@/assets/pic/unlock-character-bg.png') no-repeat;
        background-size: cover;

        >.unlock {
            width: 128px;
            height: 128px;
            border-radius: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin: 0 auto;
            background-color: #fff;

            img {
                width: 83px;
                height: 83px;
            }
        }

        >.unlock-box-content {
            color: #202020;

            h2 {
                font-size: 30px;
                text-align: center;
                margin: 24px auto 14px;
                color: #202020;
            }

            p {
                color: #202020;
                width: 482px;
                line-height: 21px;
                font-size: 18px;
                text-align: center;
                margin: 0 auto 50px;

            }
        }

        >.button {
            width: 425px;
            height: 70px;
            line-height: 70px;
            border-radius: 8px;
            margin: 0 auto 14px;
            font-size: 26px;
            text-align: center;
            color: #ADABB4;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;

            .gems-box {
                display: flex;
                align-items: center;
                justify-content: center;
                position: absolute;
                left: 20px;

                img {
                    max-width: 40px;
                    max-height: 40px;
                    margin-right: 5px;
                }

                span {
                    color: #fff;
                    font-weight: bold;
                }
            }
        }

        .allPhoto {
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            color: #fff;
        }

        >.thisPhoto {
            box-sizing: border-box;
            border: 2px solid #814FFF;
            color: #814FFF;
        }

        >.unlock-btn {
            background: linear-gradient(93.06deg, #9D74FE 0.21%, #814FFF 98.89%);
            color: #fff;
        }
    }

}
</style>