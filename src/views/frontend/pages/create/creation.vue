<template>
    <div class="creation" v-loading="loading">
        <div class="tit">My Creation</div>
        <div class="creation-container" :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
            v-if="ocArr.length">
            <div @click="goChat(item)" class="item pointer" v-for="item in ocUserArr" :key="item.uuid">
                <img class="pic" v-lazyload="item.cover" alt="">
                <div class="mask"></div>
                <div class="item-info">
                    <div class="title" :title="item.name">{{ item.name }}</div>
                    <div class="used-box">{{ checkStatus(item.review_status) }}</div>
                </div>
                <div class="edit-box" @click.stop="clickDelete(item)">
                    <el-icon>
                        <Delete />
                    </el-icon>
                </div>
            </div>
            <div class="loading-img" v-if="userMore"><img src="@/assets/pic/loading.svg" alt=""></div>
            <div ref="usertargetRef" class="bottom-loading"></div>
        </div>
        <div class="creation-default" v-if="!ocUserArr.length">
            <div class="default-img"><img src="@/assets/pic/creat-default.png" alt=""></div>
            <div class="default-text">Want your own AI companion? <span class="pointer"
                    @click="clickCreate">Create</span> your first character</div>
        </div>
        <div class="tit" style="margin-top: 40px;">Clone From</div>
        <div class="creation-container" :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
            v-if="ocArr.length">
            <div @click="clickClone(item)" class="item pointer" v-for="item in ocArr" :key="item.uuid">
                <img class="pic" v-lazyload="item.cover" alt="">
                <div class="mask"></div>
                <div class="item-info">
                    <div class="title" :title="item.name">{{ item.name }}</div>
                    <div class="used-box">{{ item.chat_count }} Used</div>
                </div>
            </div>
            <div class="loading-img" v-if="more"><img src="@/assets/pic/loading.svg" alt=""></div>
            <div ref="targetRef" class="bottom-loading"></div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { onMounted, ref, onActivated, onDeactivated, onUnmounted, watch, inject, defineEmits } from 'vue'
import { createOc, userCreateOc, deleteOcCharacter, userChat } from '@/utils/api'
import { parseActionParams } from '@/utils/global'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import { useIntersectionObserver } from '@vueuse/core'
import { useMainStore } from '@/store/main'
import { useCharacterInfo } from '@/store/info/index.ts'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'

const store = useCharacterInfo()
const mainStore = useMainStore()
const route = useRoute()
const action = inject('actionDialog') // action弹窗
const { user } = storeToRefs(mainStore)
const router = useRouter()
const isBelow = useMediaQuery('(max-width: 500px)')
const emit = defineEmits(['clone'])
const ocUserArr = ref([]) // 用户创建的OC数据
const ocArr = ref([]) // OC数据
const targetRef = ref(null)
const usertargetRef = ref(null)
const isLoading = ref(false)
const more = ref(false)
const morePage = ref(1)
const userMore = ref(false)
const userMorePage = ref(1)
const loading = ref(false)

onMounted(async() => {
  await mainStore.$hydrate()
  if (user.value) {
    queryOCUser(1)
    queryOC(1)
  } else {
    watch(user, async(newValue) => {
      if (newValue) {
        queryOCUser(1)
        queryOC(1)
      }
    })
  }

  useIntersectionObserver(targetRef, ([{ isIntersecting }]) => {
    if (isIntersecting) {
      loadMoreData()
    }
  }, { threshold: 0.2 })
})

onActivated(() => {
  if (route.query.action === 'create') {
    ocUserArr.value.unshift(JSON.parse(localStorage.getItem('character')))
    localStorage.removeItem('character')
    router.replace({ path: route.path })
    // queryOCUser(userMorePage.value)
  }
})

// 获取OC数据
const queryOC = async(page = 1) => {
  try {
    const res = await createOc({
      userId: user.value?.user_id,
      page: page
    })

    console.log('模版get 响应:', res)

    if (Array.isArray(res.role_templates.characters) && res.role_templates.characters.length > 0) {
      ocArr.value = ocArr.value.concat(res.role_templates.characters)
      more.value = res.role_templates.has_more
      morePage.value = res.role_templates.page
    }
  } catch (error) { }
}

// 获取用户创建的OC数据
const queryOCUser = async(page = 1) => {
  try {
    loading.value = true
    const res = await userCreateOc({
      userId: user.value?.user_id,
      page: page
    })

    console.log('用户创建的oc get 响应:', res)

    if (Array.isArray(res.characters) && res.characters.length > 0) {
      ocUserArr.value = ocUserArr.value.concat(res.characters)
      userMore.value = res.has_more
      userMorePage.value = res.page
    }
  } catch (error) { }
  finally {
    loading.value = false
  }
}

// 删除OC数据
const deleteOC = async(uuid) => {
  const loading = ElLoading.service({
    lock: true,
    text: 'deleting',
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  try {
    const res = await deleteOcCharacter({
      userId: user.value?.user_id,
      characterId: uuid
    })

    if (res.success) {
      ocUserArr.value = ocUserArr.value.filter(item => item.uuid != uuid)
      // queryOCUser()
    }

    console.log('get 响应:', res)

  } catch (error) { }
  finally {
    loading.close()
  }
}

// 加载更多数据的函数
const loadMoreData = async() => {
  if (userMore.value) {
    if (isLoading.value) return
    isLoading.value = true
    queryOCUser(userMorePage.value + 1)
  }

  if (more.value) {
    if (isLoading.value) return
    isLoading.value = true
    queryOC(morePage.value + 1)
  }
}

// 点击克隆
const clickClone = (data) => {
  emit('clone', data, ocArr.value)
}

// 点击创建
const clickCreate = () => {
  router.push('/create-center')
}

// 点击删除
const clickDelete = async (data) => {
  const result = await action({
    title: 'Delete',
    type: 'confuse',
    message: 'Are you sure you want to delete this character?'
  })
  if (result) {
    await deleteOC(data.uuid)
  }
}

// 判断审核状态
const checkStatus = (status) => {
  if (status === 'pending') {
    return 'Pending'
  } else if (status === 'approved') {
    return 'Go Chat'
  } else {
    return 'Rejected'
  }
}

// 点击聊天
const goChat = (item) => {
  if (item.review_status === 'approved') {
    const loading = ElLoading.service({
      lock: true,
      text: 'Loading',
      spinner: 'el-icon-loading',
      background: 'rgba(0, 0, 0, 0.7)'
    })
    createNewChatData(item, loading)
  } else if (item.review_status === 'pending') {
    action({
      title: 'Pedding',
      type: 'warn',
      message: 'This character is under review, please wait for the review to pass before chatting.'
    })
  } else {
    action({
      title: 'Rejected',
      type: 'fail',
      message: 'This character has been rejected, please create a new character.'
    })
  }
}

// 创建角色聊天
const createNewChatData = async(character, loading) => {
  try {
    const res = await userChat({
      userId: user.value?.user_id,
      character: character.uuid
    })
    console.log('init chat 响应:', res)
    const obj = {
      info: character,
      init: res,
      messages: [],
      ts: new Date()
    }
    store.addChat(obj)
    loading.close()
    store.changeChat(0)
    router.push('/chat')
  } catch (error) {
    loading.close()
    console.error('init chat 请求失败:', error)
  }
}
</script>

<style lang="scss" scoped>
.creation {
    :deep(.el-loading-mask) {
      background: linear-gradient(
        rgba(56, 34, 85, 0.55),
        rgba(56, 34, 85, 0.35)
      );
    }
    padding-bottom: 40px;
    .tit {
        width: 100%;
        line-height: 36px;
        font-weight: 500;
        font-size: 22px;
        color: white;
        margin: 24px 0;
    }

    .creation-container {
        width: 100%;
        display: grid;
        gap: 15px;
        grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
        overflow: auto;
        align-items: stretch;
        position: relative;

        .item {
            width: 100%;
            height: 280px;
            border-radius: 16px;
            border: 1px solid var(--, #3B3148);
            position: relative;
            overflow: hidden;

            .pic {
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: center;
            }

            .mask {
                width: 100%;
                height: 60%;
                border-radius: 16px;
                position: absolute;
                z-index: 9;
                bottom: 0;
                left: 0;
                background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302E3B);
            }

            .item-info {
                width: 100%;
                height: 125px;
                padding: 16px 0;
                position: absolute;
                z-index: 9;
                bottom: 0;
                left: 0;

                .title {
                    color: white;
                    font-size: 18px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    padding: 0 12px;
                    text-align: center;
                }

                .used-box {
                    width: 120px;
                    height: 30px;
                    border-radius: 15px;
                    padding: 5px 10px;
                    background-color: rgba(252, 251, 252, 0.25);
                    color: #fff;
                    font-size: 14px;
                    margin-left: 50%;
                    transform: translate(-50%, 0);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-top: 20px;
                }
            }

            .edit-box {
                position: absolute;
                top: 6px;
                right: 6px;
                border-radius: 50%;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: rgba(0, 0, 0, 1);

            }
        }

        .loading-img {
            position: absolute;
            bottom: 0;
            width: 40px;
            height: 60px;
            left: 50%;
            transform: translate(-50%, 0);
            display: flex;
            align-items: flex-end;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        .bottom-loading {
            position: absolute;
            bottom: 0;
            width: 100%;
            height: 60px;
            display: flex;
            align-items: center;
            justify-content: center;

        }

    }

    .loading-active {
        padding-bottom: 40px;
    }

    .minlist {
        grid-template-columns: 1fr 1fr;
    }

    .creation-default {
        width: 100%;

        .default-img {
            width: 200px;
            height: 100px;
            margin: 30px auto 30px auto;

            img {
                max-width: 100%;
                max-height: 100%;
            }
        }

        .default-text {
            text-align: center;
            color: #B3A6BF;
            font-size: 18px;

            span {
                color: #826EFE;
            }
        }
    }
}
</style>
