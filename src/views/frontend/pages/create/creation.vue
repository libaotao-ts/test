<template>
  <!-- 我的创作+复制自的部分 -->
  <div class="creation" v-loading="loading">
    <!-- my creation -->
    <div class="tit">{{ $t('create.myCreation') }}</div>
    <div
      class="creation-container"
      :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
      v-if="ocList.length"
      ref="userCreationRef"
    >
      <div @click="goChat(item)" class="item pointer" v-for="item in ocList" :key="item.uuid">
        <img class="pic" :src="item.avatar || item.cover" alt="" @error="handleImgError(item)" />
        <div class="mask"></div>
        <div class="item-info">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <div class="used-box">{{ checkStatus(item.review_status) }}</div>
        </div>
        <div class="card-btns">
          <div class="edit-box pointer" @click.stop="clickEdit(item)">
            <el-icon>
              <EditPen />
            </el-icon>
          </div>
          <div class="edit-box pointer" @click.stop="clickDelete(item)">
            <el-icon>
              <Delete />
            </el-icon>
          </div>
        </div>
      </div>
      <div class="loading-img" v-if="userLoading">
        <img src="@/assets/pic/loading.svg" alt="" />
      </div>
      <div ref="usertargetRef" class="bottom-loading"></div>
    </div>
    <div class="show_more" v-show="showMoreBtn" @click="expandList">{{ $t('create.showMore') }}</div>
    <div class="show_less" v-show="isExpanded" @click="collapseList">{{ $t('create.showLess') }}</div>
    <div class="creation-default" v-if="!ocList.length">
      <div class="default-img">
        <img src="@/assets/pic/creat-default.png" alt="" />
      </div>
      <div class="default-text">
        {{ $t('create.wantCompanionPrefix') }}
        <span class="pointer" @click="clickCreate">{{ $t('create.create') }}</span>
        {{ $t('create.firstCharacterSuffix') }}
      </div>
    </div>

    <!-- 我的人设 -->
    <div class="persona-head">
      <div class="tit">{{ $t('create.myPersona') }}</div>
      <div class="create-persona-btn pointer" @click="goCreatePersona">{{ $t('persona.goCreate') }}</div>
    </div>
    <div class="creation-container" :class="[isBelow ? 'minlist' : '']" v-if="personaList.length">
      <div @click="clickEdit(item)" class="item pointer" v-for="item in personaList" :key="item.uuid">
        <img class="pic" :src="item.avatar || item.cover" alt="" @error="handleImgError(item)" />
        <div class="mask"></div>
        <div class="item-info">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <!-- <div class="used-box">{{ checkStatus(item.review_status) }}</div> -->
        </div>
        <div class="card-btns">
          <div class="edit-box pointer" @click.stop="clickEdit(item)">
            <el-icon>
              <EditPen />
            </el-icon>
          </div>
          <div class="edit-box pointer" @click.stop="clickDelete(item)">
            <el-icon>
              <Delete />
            </el-icon>
          </div>
        </div>
      </div>
    </div>

    <!-- clone模版 -->
    <div class="tit">{{ $t('create.cloneFrom') }}</div>
    <div
      class="creation-container"
      :class="[isBelow ? 'minlist' : '', isLoading ? 'loading-active' : '']"
      v-if="ocArr.length"
    >
      <div @click="clickClone(item)" class="item pointer" v-for="item in ocArr" :key="item.uuid">
        <img class="pic" v-lazyload="item.avatar || item.cover" alt="" />
        <div class="mask"></div>
        <div class="item-info">
          <div class="title" :title="item.name">{{ item.name }}</div>
          <div class="used-box">{{ item.chat_count }} {{ $t('create.used') }}</div>
        </div>
      </div>
      <div class="loading-img" v-if="isLoadingMore">
        <img src="@/assets/pic/loading.svg" alt="" />
      </div>
      <div ref="targetRef" class="bottom-loading"></div>
    </div>
  </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { createOc, deleteOcCharacter, getCharacterCollection, queryCharacter, userChat, userCreateOc } from '@/utils/api'
import { useIntersectionObserver, useMediaQuery } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, defineEmits, inject, nextTick, onActivated, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
const store = useCharacterInfo()
const { chatArr } = storeToRefs(store)
const mainStore = useMainStore()
const route = useRoute()
const action = inject('actionDialog') // action弹窗
const { user } = storeToRefs(mainStore)
const router = useRouter()
const { t } = useI18n()
const isBelow = useMediaQuery('(max-width: 500px)')
const emit = defineEmits(['clone'])
const ocUserArr = ref([]) // 用户创建的OC数据
const ocArr = ref([]) // OC数据
const personaList = ref([]) // 我的人设（单独从 characterCollection 获取）
// 我的创作（仅 OC，过滤掉人设 entity_type === 'profile'）
const ocList = computed(() => ocUserArr.value.filter((item) => item.entity_type !== 'profile'))
const targetRef = ref(null)
const usertargetRef = ref(null)
const isLoading = ref(false)
const morePage = ref(1)
// 是否还有下一页
// （用户创建的OC数据）
const isUserMore = ref(false)
// （模版OC数据）
const isMore = ref(false)
// 用户加载
const userLoading = ref(false)
// 模版加载
const isLoadingMore = ref(false)
const loading = ref(true)
const userMorePage = ref(1)
const userCreationRef = ref(null)
const showMoreBtn = ref(false)
const isExpanded = ref(false)

const checkShowMore = () => {
  nextTick(() => {
    const el = userCreationRef.value
    if (!el) return
    // 只显示一行的高度
    const rowHeight = el.firstElementChild ? el.firstElementChild.offsetHeight : 0
    // 容器实际高度
    const containerHeight = el.offsetHeight
    // 如果内容高度大于一行，则显示按钮
    // showMoreBtn.value = containerHeight > rowHeight + 10 // 10为容差
    showMoreBtn.value = ocList.value.length > 7
    // console.log('input--> showMoreBtn.value',ocUserArr.value.length, showMoreBtn.value,isExpanded.value)
    // 如果未展开，限制高度
    if (!isExpanded.value && showMoreBtn.value) {
      el.style.maxHeight = rowHeight + 'px'
      el.style.overflow = 'hidden'
    } else {
      el.style.maxHeight = ''
      el.style.overflow = ''
      showMoreBtn.value = false
    }
  })
}
watch(ocUserArr, () => {
  isExpanded.value = false
  showMoreBtn.value = false
  nextTick(() => {
    checkShowMore()
  })
})
watch(route.fullPath, () => {
  isExpanded.value = false
  showMoreBtn.value = false
  nextTick(() => {
    checkShowMore()
  })
})

// 展开全部
const expandList = () => {
  isExpanded.value = true
  const el = userCreationRef.value
  if (el) {
    el.style.maxHeight = el.scrollHeight + 'px'
    el.style.overflow = ''
    setTimeout(() => {
      el.style.maxHeight = ''
    }, 400)
  }
  showMoreBtn.value = false
}
// 收起
const collapseList = () => {
  isExpanded.value = false
  const el = userCreationRef.value
  if (el) {
    const rowHeight = el.firstElementChild ? el.firstElementChild.offsetHeight : 0
    el.style.maxHeight = el.scrollHeight + 'px'
    el.style.overflow = 'hidden'
    requestAnimationFrame(() => {
      el.style.maxHeight = rowHeight + 'px'
    })
  }
  showMoreBtn.value = true
}

onMounted(async() => {
  await mainStore.$hydrate()
  if (user.value) {
    queryOCUser(1)
    queryOC(1)
    fetchPersonaList()
  } else {
    watch(user, async(newValue) => {
      if (newValue) {
        queryOCUser(1)
        queryOC(1)
        fetchPersonaList()
      }
    })
  }
  checkShowMore()

  useIntersectionObserver(
    targetRef,
    ([{ isIntersecting }]) => {
      if (isIntersecting) {
        loadMoreData()
      }
    },
    { threshold: 0.2 }
  )
})

onActivated(() => {
  fetchPersonaList()
  if (route.query.action === 'create') {
    ocUserArr.value.unshift(JSON.parse(localStorage.getItem('character')))
    localStorage.removeItem('character')
    router.replace({ path: route.path })
    // queryOCUser(userMorePage.value)
  } else if (route.query.action === 'edit') {
    if (user.value) {
      queryOCUser(1)
    }
    router.replace({ path: route.path })
  }
  checkShowMore()
})

// 获取OC数据
const queryOC = async(page = 1) => {
  try {
    const res = await createOc({
      userId: user.value?.user_id,
      page
    })

    const characters = res.role_templates?.characters || []

    if (characters.length > 0) {
      if (page === 1) {
        ocArr.value = characters
      } else {
        ocArr.value = ocArr.value.concat(characters)
      }

      isMore.value = res.role_templates.has_more
      morePage.value = res.role_templates.page
    } else {
      if (page === 1) {
        ocArr.value = []
      }
    }
  } catch (error) {
    console.error(error)
  } finally {
    isLoadingMore.value = false
    loading.value = false
  }
}

// 获取用户创建的OC数据
const queryOCUser = async(page = 1) => {
  try {
    userLoading.value = true
    const res = await userCreateOc({
      userId: user.value?.user_id,
      page
    })

    if (Array.isArray(res.characters) && res.characters.length > 0) {
      if (page === 1) {
        ocUserArr.value = res.characters
      } else {
        ocUserArr.value = ocUserArr.value.concat(res.characters)
      }

      isUserMore.value = res.has_more
      userMorePage.value = res.page
    } else {
      if (page === 1) {
        ocUserArr.value = []
      }
    }
  } catch (error) {
    console.error(error)
  } finally {
    userLoading.value = false
    loading.value = false
  }
}

// 获取我的人设列表
const fetchPersonaList = async() => {
  if (!user.value?.user_id) return
  try {
    const res = await getCharacterCollection({ userId: user.value.user_id, type: 3, page: 1 })
    personaList.value = res?.data || []
  } catch (error) {
    console.error('获取人设列表失败:', error)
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
      ocUserArr.value = ocUserArr.value.filter((item) => item.uuid != uuid)
      // queryOCUser()
    }

    console.log('get 响应:', res)
  } catch (error) {
  } finally {
    loading.close()
  }
}

// 加载更多数据的函数
const loadMoreData = async() => {
  if (isUserMore.value) {
    if (isLoading.value) return
    userLoading.value = true
    queryOCUser(userMorePage.value + 1)
  }

  if (isMore.value) {
    if (isLoading.value) return
    isLoadingMore.value = true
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

// 去创建人设
const goCreatePersona = () => {
  router.push({ path: '/create-center', query: { action: 'persona' } })
}

// 点击删除
const clickDelete = async(data) => {
  const result = await action({
    title: t('common.delete'),
    type: 'confuse',
    message: t('create.deleteCharacterConfirm')
  })
  if (result) {
    await deleteOC(data.uuid)
  }else {
    // ElMessage.error(t('create.deleteCharacterCancel'))
       console.log('delete canceled')
  }
}

// 点击编辑
const clickEdit = (data) => {
  store.curClone = data
  router.push({
    path: '/create-center',
    query: {
      action: 'edit'
    }
  })
}

// 记录已刷新过图片的角色，避免重复请求
const refreshImgIds = new Set()
// 用户创建角色的头像/封面是带签名的临时 URL，过期后 403，重新拉取刷新
const handleImgError = async(item) => {
  const characterId = item?.uuid
  if (!characterId || !user.value?.user_id || refreshImgIds.has(characterId)) return
  refreshImgIds.add(characterId)

  try {
    const res = await queryCharacter({
      userId: user.value.user_id,
      characterId: [characterId]
    })
    const info = Array.isArray(res) ? res[0] : null
    if (info?.uuid) {
      if (info.cover) item.cover = info.cover
      if (info.avatar) item.avatar = info.avatar
    }
  } catch (error) {
    console.error('refresh creation image url failed:', error)
  }
}

// 判断审核状态
const checkStatus = (status) => {
  if (status === 'pending') {
    return t('create.pending')
  } else if (status === 'approved') {
    return t('create.goChat')
  } else {
    return t('create.rejected')
  }
}

// 点击聊天
const goChat = (item) => {
  if (item.review_status === 'approved') {
    const loading = ElLoading.service({
      lock: true,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)'
    })
    // 查找聊天记录
    if (chatArr.value.some((chat) => chat.info.uuid === item.uuid)) {
      // 如果存在聊天记录，直接跳转
      const targetChat = chatArr.value.find((chat) => chat.info.uuid === item.uuid)
      const conversationId = targetChat?.init?.conversation
      loading.close()
      store.changeChat(conversationId)
      router.push('/chat')
    } else {
      createNewChatData(item, loading)
    }
  } else if (item.review_status === 'pending') {
    action({
      title: t('create.pending'),
      type: 'warn',
      message: t('create.reviewPendingWait')
    })
  } else {
    action({
      title: t('create.rejected'),
      type: 'fail',
      message: t('create.reviewRejectedCreateNew')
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
    store.changeChat(obj.init.conversation)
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
      background: linear-gradient(rgba(56, 34, 85, 0.55), rgba(56, 34, 85, 0.35));
    }
    padding-bottom: 40px;

    .tit {
      width: 100%;
      line-height: 36px;
      font-weight: 500;
      font-size: 18px;
      color: white;
      margin-top: 10px;
      margin-bottom: 10px;
    }

    .persona-head {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .tit {
        margin: 0;
      }

      .create-persona-btn {
        flex-shrink: 0;
        padding: 5px 14px;
        border-radius: 100px;
        background: rgba(130, 110, 254, 0.25);
        border: 1px solid rgba(130, 110, 254, 0.5);
        color: #c9b8ff;
        font-size: 13px;
        font-weight: 500;
      }
    }

    .creation-container {
      width: 100%;
      display: grid;
      gap: 15px;
      grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
      overflow: auto;
      align-items: stretch;
      position: relative;
      transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), overflow 0.4s;
      will-change: max-height;
      &::-webkit-scrollbar {
        display: none;
      }

      .item {
        width: 100%;
        height: 280px;
        border-radius: 16px;
        border: 1px solid var(--, #3b3148);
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
          background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302e3b);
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
            width: fit-content;
            max-width: calc(100% - 24px);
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
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .card-btns {
          position: absolute;
          top: 6px;
          right: 6px;
          z-index: 10;
          display: flex;
          gap: 6px;

          .edit-box {
            border-radius: 50%;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: rgba(0, 0, 0, 1);
            color: #fff;
          }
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

    .show_more,
    .show_less {
      z-index: 10;
      width: 100%;
      text-align: center;
      color: #826efe;
      font-size: 16px;
      cursor: pointer;
      position: relative;
      background: rgba(48, 46, 59, 0.95);
      border-radius: 0 0 16px 16px;
      margin-top: -10px;
      padding: 18px 0 12px 0;
      box-shadow: 0 -4px 24px -8px rgba(130, 110, 254, 0.12);

      // 展开箭头
      &::after {
        content: '▼';
        display: inline-block;
        margin-left: 8px;
        font-size: 14px;
        color: #b3a6bf;
        vertical-align: middle;
        transition: transform 0.2s;
      }

      &:hover {
        color: #fff;
        background: linear-gradient(90deg, #826efe 0%, #6a5acd 100%);
        box-shadow: 0 -6px 32px -8px rgba(130, 110, 254, 0.18);

        &::after {
          transform: scale(1.1);
          color: #fff;
        }
      }
    }

    .show_less {
      margin-top: 6px;
      &::after {
        content: '▲';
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
        margin-top: 10px;
        margin-bottom: 10px;
        width: 100%;
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          width: 200px;
          height: 100px;
        }
      }

      .default-text {
        text-align: center;
        color: #b3a6bf;
        font-size: 16px;

        span {
          color: #826efe;
        }
      }
    }
  }
</style>
