<template>
  <div class="unlock-photo" @click="unlockFn" v-show="unlockPhotoDialogModel.showFlag">
    <div @click.stop class="unlock-inner">
      <div class="unlock-cover">
        <img :src="unlockPhotoDialogModel.coverImg" alt="" />
        <div class="lock-img pointer" @click="unlockPhoto">
          <img src="@/assets/pic/unlockimg.png" alt="" />
        </div>
      </div>
      <div class="unlock-btn pointer" @click="unlockPhoto">
        <div class="gems-img"><img src="@/assets/pic/coins.png" alt="" /></div>
        <div class="gems-count">{{ unlockPhotoDialogModel.needPayGems }}</div>
        <div class="unlock-text">
          {{
            unlockPhotoDialogModel.unlockTargetType === 'character'
              ? 'Meet Characters'
              : 'Unlock photos'
          }}
        </div>
      </div>
      <SimpleCloseBtn class="close-btn" @click="unlockFn" />
    </div>
  </div>
</template>

<script setup>
  import SimpleCloseBtn from '@/components/SimpleCloseBtn.vue'
  import { useCharacterInfo as useChatStore } from '@/store/info/index.ts'
  import { useMainStore } from '@/store/main'
  import { settingStore as useSettingStore } from '@/store/notPresist'
  import { getImageInfo, quarySku, unlock } from '@/utils/api'
  import { parseActionParams } from '@/utils/global'
  import { ElLoading } from 'element-plus'
  import { storeToRefs } from 'pinia'
  import { defineEmits, inject } from 'vue'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const emit = defineEmits(['changeUnlockFlag'])
  const mainStore = useMainStore()
  const chatStore = useChatStore()
  const settingStore = useSettingStore()
  const { user } = storeToRefs(mainStore)
  // const { character } = storeToRefs(chatStore)
  const { unlockPhotoDialogModel } = storeToRefs(settingStore)
  const action = inject('actionDialog') // action弹窗

  // show claim
  function unlockFn() {
    emit('changeUnlockFlag', false)
    settingStore.unlockPhotoDialogModel.showFlag = false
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
        sku: unlockPhotoDialogModel.value.targetSku
      })
      if (!res.paid) {
        const obj = parseActionParams(res.action)
        console.log(res.action)

        if (obj.action === 'unlock') {
          const res = await unlock({
            userId: user.value?.user_id,
            sku: unlockPhotoDialogModel.value.targetSku
          })

          if (res.paid) {
            const res = await getImageInfo({
              sku: unlockPhotoDialogModel.value.targetSku
            })

            // action({
            //   title: 'Unlocked Successfully',
            //   message: 'Congratulations, you have successfully unlocked this feature',
            //   type: 'success'
            // })

            chatStore.unlockOnePhoto(res)
            chatStore.unlockChatPhoto(res)
            emit('changeUnlockFlag', false)
            mainStore.queryUserHistory()
            settingStore.unlockPhotoDialogModel.showFlag = false
          }
        }

        if (obj.action === 'action' && obj.type === 'character') {
          const obj2 = parseActionParams(obj.next)

          if (obj2.action === 'unlock') {
            const res = await unlock({
              userId: user.value?.user_id,
              sku: unlockPhotoDialogModel.value.targetSku
            })

            if (res.paid) {
              emit('changeUnlockFlag', false, res)
            }
          }

          if (obj2.action === 'gems') {
            settingStore.showGemsDialog = true
          }

          if (obj2.action === 'store') {
            router.push('/store')
          }
        }

        if (obj.action === 'action' && obj.type === 'gems') {
          settingStore.showGemsDialog = true
        }

        if (obj.action === 'alert') {
          action({
            title: obj.title,
            message: obj.message
              ? obj.message
              : "You don't have enough gems.Come to the store to buy it.",
            type: 'warn',
            confirmText: 'Yes'
          })
        }
      } else {
        const res = await getImageInfo({
          sku: unlockPhotoDialogModel.value.targetSku
        })
        chatStore.unlockOnePhoto(res)
        chatStore.unlockChatPhoto(res)
        emit('changeUnlockFlag', false)
      }
    } catch (error) {
      console.error('unlock 请求失败:', error)
    } finally {
      mainStore.updateUser()
      loading.close()
    }
  }

  // 解锁全部图片
  // const unlockAll = async () => {
  //   const loading = ElLoading.service({
  //     lock: false,
  //     text: 'Loading',
  //     background: 'rgba(0, 0, 0, 0.7)',
  //     customClass: 'el-custom-loading'
  //   })

  //   try {
  //     const res = await unlockAllPhoto({
  //       userId: user.value?.user_id,
  //       product: unlockPhotoDialogModel.value.allSku
  //     })

  //     if (!res.action) {
  //       const res = await queryCharacter({
  //         userId: user.value?.user_id,
  //         characterId: [character.value.uuid]
  //       })

  //       if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
  //         chatStore.unlockAllPhoto(res[0].photos)
  //         mainStore.updateUser()
  //         emit('changeUnlockFlag', false)
  //         mainStore.queryUserHistory()
  //       } else {
  //         emit('changeUnlockFlag', false)
  //       }
  //     } else {
  //       const obj = parseActionParams(res.action)
  //       if (obj.action === 'action' && obj.type === 'gems') {
  //         emit('changeUnlockFlag', false)
  //         const result = await action({
  //           title: obj.title,
  //           message: obj.message ? obj.message : 'You don\'t have enough gems.Come to the store to buy it.',
  //           type: 'warn',
  //           confirmText: 'Yes'
  //         })

  //         if (result) {
  //           router.push('/store')
  //         }
  //       }
  //     }

  //     console.log(res)

  //     // console.log(res);

  //     // if (res.paid) {
  //     //     const res = await getImageInfo({
  //     //         sku: props.sku,
  //     //     })
  //     //     console.log(res);

  //     //     ElMessage({
  //     //         message: 'Unlocked Successfully',
  //     //         type: 'success',
  //     //     })
  //     //     store.unlockAllPhoto(res)
  //     //     emit('changeUnlockFlag', false);
  //     //     mainStore.queryUserHistory()
  //     // }
  //   } catch (error) {
  //     console.error('unlock 请求失败:', error)
  //   } finally {
  //     loading.close()
  //   }
  // }
</script>

<style lang="scss" scoped>
  .unlock-photo {
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: #0f0617e0;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;
    transition: all 0.3s;

    .unlock-inner {
      box-sizing: border-box;
      width: 450px;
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

        .lock-img {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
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

      .close-btn {
        position: absolute;
        top: 0;
        right: 0;
        transform: translate(30%, -30%);
      }
    }
  }
</style>
