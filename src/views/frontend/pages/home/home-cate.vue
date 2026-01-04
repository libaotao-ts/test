<template>
  <div class="home-cate">
    <div class="tit" v-if="!isBelow">Category</div>
    <!-- 选择分类导航 -->
    <div class="nav-container" :class="[isBelow ? 'nav-isBelow' : '']">
      <div class="nav-scroll" ref="navScroll">
        <template v-if="categoryArray.length">
          <div
            class="pointer"
            @click="clickNav(item.name)"
            :class="[activeCategory === item.name ? 'act' : '', 'item']"
            v-for="(item, index) in categoryArray"
            :key="index"
          >
            {{ item.name }}
          </div>
        </template>
        <template v-else>
          <div class="nav-skeletton" v-for="item in 15" :key="item"></div>
        </template>
      </div>
      <div
        class="nav-left-btn pointer"
        v-if="canScrollLeft && settingStore.appDev === 'app1'"
        @click="clickNavScrool(1)"
        :class="[isBelow ? 'nav-left-btn-isBleow' : '']"
      >
        <el-icon color="#fff">
          <ArrowLeft />
        </el-icon>
      </div>
      <div
        class="nav-left-btn pointer right-btn"
        v-if="canScrollRight && settingStore.appDev === 'app1'"
        @click="clickNavScrool(0)"
        :class="[isBelow ? 'nav-left-btn-isBleow right-btn-isBleow' : '']"
      >
        <el-icon color="#fff">
          <ArrowRight />
        </el-icon>
      </div>
    </div>
    
    <!-- 内容区域 -->
    <div class="tab"
      @touchstart="TouchStart($event)"
      @touchend="TouchEnd($event)"
    >

      <!-- 真实列表 -->
      <div
        class="list"
        :class="[isMin ? 'minlist' : '', isBelow ? 'list-isbelow' : '']"
        v-if="currentCharaterArrary.length"
      >
        <div
          @click="enterCharacterChatPage(item, chatArr as any)"
          class="item pointer"
          v-for="item in currentCharaterArrary"
          :key="item.uuid"
        >
          <img class="pic" v-lazyload="item.webp_cover" alt="" v-if="item.webp_cover" />
          <img class="pic" v-lazyload="item.cover" alt="" v-else />
          <!-- <img class="pic" v-lazyload="item.cover" alt=""> -->
          <div class="mask"></div>
          <div class="lock-box" v-if="isPaid(item)">
            <img src="@/assets/pic/lock-icon.png" alt="" />
          </div>
          <div class="item-info">
            <div class="title" :title="item.name">{{ item.name }}</div>
            <div class="tags">
              <template v-for="(i, index) in item.personality" :key="index">
                <div v-if="index < 2">
                  <span>{{ i }}</span>
                </div>
              </template>
            </div>
            <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
          </div>
        </div>
      </div>

      <!-- 骨架屏列表 -->
      <div class="list" v-else :class="[isMin ? 'minlist' : '', isBelow ? 'list-isbelow' : '']">
        <el-skeleton
          style="
            width: 100%;
            height: 290px;
            background-color: #3b3b3b;
            border-radius: 16px;
            border: 1px solid var(--, #3b3148);
          "
          v-for="item in 14"
          :key="item"
          animated
        >
          <template #template>
            <el-skeleton-item
              variant="image"
              style="
                width: calc(100% - 14px);
                margin-left: 7px;
                height: 210px;
                margin-top: 10px;
                border-radius: 16px;
              "
            />
            <div style="padding: 14px">
              <el-skeleton-item variant="p" style="width: 50%" />
              <div style="display: flex; align-items: center; justify-items: space-between">
                <el-skeleton-item variant="text" style="margin-right: 16px" />
                <el-skeleton-item variant="text" style="width: 30%" />
              </div>
            </div>
          </template>
        </el-skeleton>
      </div>

      <Sentinel
        :hasMore="isCategoryHasMore"
        :isLoading="isCategoryLoading"
        :setIsLoading="setIsLoading"
        :loadMore="loadMoreData"
      >
        <template #default="{ hasMore }">
          <div class="sentinel-content">
            <div v-if="hasMore === undefined">{{ hasMore }}</div>
            <!-- 空白占位符 -->
            <img src="@/assets/pic/loading.svg" alt="" v-else-if="hasMore" />
            <div class="loaded-msg" v-else>No more data</div>
          </div>
        </template>
      </Sentinel>
    </div>
  </div>
  <UnlockPhoto @changeUnlockFlag="changeUnlockFlag"></UnlockPhoto>
</template>

<script setup lang="ts">
  import Sentinel from '@/components/Sentinel.vue'
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { createNewChatData, enterCharacterChatPage } from '@/shared/char.ts'
  import { useCharacterInfo } from '@/store/info/index.ts'
  import { useMainStore } from '@/store/main'
  import { settingStore as useSettingStore } from '@/store/notPresist'
  import { getCategoryCharacter, getHomeData, getSku, queryCharacter } from '@/utils/api'
  import { prefetchImage } from '@/utils/prefetch.ts'
  import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
  import { useMediaQuery } from '@vueuse/core'
  import { ElLoading } from 'element-plus'
import { ta } from 'element-plus/es/locale'
  import { storeToRefs } from 'pinia'
  import {
    computed,
    onActivated,
    onBeforeMount,
    onBeforeUnmount,
    onMounted,
    onUnmounted,
    ref,
    watch
  } from 'vue'
  import { useRouter } from 'vue-router'

  useSetFontSize()

  const characterStore = useCharacterInfo()
  const mainStore = useMainStore()
  const { chatArr } = storeToRefs(characterStore)
  const { user, skuList } = storeToRefs(mainStore)
  const settingStore = useSettingStore()

  // const webpArr = [
  //     'https://img.aichat100.com/hmIqFkwilh.jpg',
  //     'https://img.aichat100.com/BXfmHIKycx.jpg',
  //     'https://img.aichat100.com/nKqqGSReaK.jpg',
  //     'https://img.aichat100.com/NskAQVmhHO.jpg',
  //     'https://img.aichat100.com/Blaises.webp',
  // ]

  const router = useRouter()
  const homeCategory = ref('')
  const activeCategory = ref('')
  const categoryArray = ref([])
  const currentCharaterArraryIx = ref(0)
  const characterCache = ref({})
  const isHomeLoading = ref(false)
  const navScroll = ref(null)
  const canScrollLeft = ref(false)
  const canScrollRight = ref(false)
  const isBelow = useMediaQuery('(max-width: 767px)')
  const isMin = useMediaQuery('(max-width: 688px)')

  const isLoadingArray = ref<{ name: string; isLoading: boolean }[]>([])
  const isCategoryHasMore = computed(() => {
    return characterCache.value[activeCategory.value]?.hasMore
  })
  const isCategoryLoading = computed(() => {
    return isLoadingArray.value.find((item) => item.name === activeCategory.value)?.isLoading
  })

  const currentCharaterArrary = computed(() => {
    if (currentCharaterArraryIx.value > -1 && categoryArray.value[currentCharaterArraryIx.value]) {
      const categoryName = categoryArray.value[currentCharaterArraryIx.value].name
      return characterCache.value[categoryName]?.arr || []
    } else {
      return []
    }
  })

  onBeforeMount(async () => {
    const dynamicImage = await import('@/assets/pic/unlock-bgimg.png')
    // console.log('onBeforeMount prefetchImage: unlock-bgimg.png', dynamicImage)
    prefetchImage(dynamicImage.default || dynamicImage)
  })

  onMounted(async () => {
    if (user.value) {
      await fetchHomeData(1)
    } else {
      watch(user, async (newValue) => {
        if (newValue) {
          await fetchHomeData(1)
        }
      })
    }
    await getSkus()
    handleScroll()
    window.addEventListener('resize', handleScroll)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleScroll)
  })

  onUnmounted(() => {
    // const container = navScroll.value;
    // container.removeEventListener('scroll', handleScroll);
  })

  onActivated(() => {
    // handleScroll()
  })

  // 获取sku列表数据
  const getSkus = async () => {
    try {
      const res = await getSku({
        userId: user.value.user_id,
        ts: new Date().getTime()
      })
      if (Array.isArray(res) && res.length > 0) {
        mainStore.skuList = res
      }
      // console.log('getSku 响应:', res)
    } catch (error) {
      console.error('getSku error :', error)
    }
  }

  // 关闭弹窗
  const changeUnlockFlag = async (flag: boolean, data: any) => {
    settingStore.unlockPhotoDialogModel.showFlag = flag

    if (data && data.paid) {
      const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
      })

      const res = await queryCharacter({
        userId: user.value?.user_id,
        characterId: [data.sku]
      })

      if (Array.isArray(res[0].photos) && res[0].photos.length > 0) {
        mainStore.updateUser()
        mainStore.queryUserHistory()
        getSkus()
        createNewChatData(res[0], loading)
      }
    }
  }

  // 获取首页popular数据
  const fetchHomeData = async (targetPage: number) => {
    try {
      if (isHomeLoading.value) {
        return
      }
      isHomeLoading.value = true

      if (homeCategory.value) {
        currentCharaterArraryIx.value = categoryArray.value.findIndex(
          (item) => item.name === homeCategory.value
        )
      }

      const res = await getHomeData({
        page: targetPage,
        userId: user.value?.user_id
      })

      // console.log('getHomeData 响应:', res)

      // 首次加载首页时，分类数据还未知，因此需要默认选中第一个。后续不应该再在该方法中改变activeCategory。
      if (!activeCategory.value) {
        homeCategory.value = res.name
        activeCategory.value = res.name
      }

      // 加载所有分类
      if (!categoryArray.value.length && Array.isArray(res.category) && res.category.length) {
        categoryArray.value = res.category
        res.category.forEach((item) => {
          isLoadingArray.value.push({
            name: item.name,
            isLoading: false
          })
        })

        const container = navScroll.value
        container.addEventListener('scroll', handleScroll)
        handleScroll()
      }

      // 加载当前展示的分类
      if (Array.isArray(res.characters) && res.characters.length) {
        // 如果当前分类有缓存，则将数据添加到缓存中（追加缓存）
        if (res.name in characterCache.value) {
          const currentCharaterCache = characterCache.value[res.name]
          if (targetPage <= currentCharaterCache.page) {
            return
          }
          currentCharaterCache.arr = currentCharaterCache.arr.concat(res.characters)
          currentCharaterCache.hasMore = res.has_more
          currentCharaterCache.page = res.page
        } else {
          // 如果当前分类没有缓存，则创建缓存（新建缓存）
          characterCache.value[res.name] = {
            arr: res.characters,
            hasMore: res.has_more,
            page: res.page
          }
          currentCharaterArraryIx.value = categoryArray.value.findIndex(
            (item) => item.name === res.name
          )
        }
      }
    } catch (error) {
      console.error('get 请求失败:', error)
    } finally {
      isHomeLoading.value = false
    }
  }

  // 获取分类数据
  const fetchCategoryData = async (targetCategory: string, targetPage: number) => {
    const targetCategoryFlag = isLoadingArray.value.find((item) => item.name === targetCategory)
    let hasSendRequest = false

    try {
      if (!targetCategoryFlag || targetCategoryFlag?.isLoading) {
        // console.log('repeat fetchCategoryData', targetCategoryFlag, targetCategory, targetPage)
        return
      }
      targetCategoryFlag.isLoading = true
      hasSendRequest = true

      currentCharaterArraryIx.value = categoryArray.value.findIndex(
        (item) => item.name === targetCategory
      )

      const res = await getCategoryCharacter({
        page: targetPage,
        userId: user.value?.user_id,
        type: targetCategory
      })
      // console.log('fetchCategoryData响应:', targetCategory, targetPage, res)

      if (Array.isArray(res.characters) && res.characters.length) {
        if (targetCategory in characterCache.value) {
          const currentCharaterCache = characterCache.value[targetCategory]
          // 请求重复检测，如果请求重复，则不进行缓存
          if (targetPage <= currentCharaterCache.page) {
            return
          }
          currentCharaterCache.arr = currentCharaterCache.arr.concat(res.characters)
          currentCharaterCache.hasMore = res.has_more
          currentCharaterCache.page = res.page
        } else {
          characterCache.value[targetCategory] = {
            arr: res.characters,
            hasMore: res.has_more,
            page: res.page
          }
        }
      }
    } catch (error) {
      console.error('get 请求失败:', error)
    } finally {
      if (hasSendRequest) {
        targetCategoryFlag.isLoading = false
      }
    }
  }

  // 加载更多数据的函数
  const loadMoreData = async () => {
    const targetCategoryArray = characterCache.value[activeCategory.value]
    if (!targetCategoryArray || !targetCategoryArray.hasMore) {
      return
    }

    if (activeCategory.value === homeCategory.value) {
      fetchHomeData(targetCategoryArray.page + 1)
    } else {
      fetchCategoryData(activeCategory.value, targetCategoryArray.page + 1)
    }
  }

  // 角色付费
  const isPaid = (item: any) => {
    if (skuList.value.length === 0) {
      return false
    } else {
      const res = skuList.value.find((skuItem) => skuItem.sku === item.uuid)
      return !res?.paid
    }
  }

  //切换分类
  const clickNav = async (targetCategory: string) => {
    activeCategory.value = targetCategory
    const targetCategoryArray = characterCache.value[targetCategory]
    // 有缓存使用缓存，否则加载分类数据
    if (targetCategoryArray) {
      currentCharaterArraryIx.value = categoryArray.value.findIndex(
        (item) => item.name === targetCategory
      )
    } else {
      currentCharaterArraryIx.value = -1
      await fetchCategoryData(targetCategory, 1)
    }
  }

  //滚动条处理
  const handleScroll = () => {
    if (navScroll.value) {
      const container = navScroll.value
      const { scrollLeft, scrollWidth, clientWidth } = container
      const hasHorizontalScroll = scrollWidth > clientWidth // 存在滚动条

      canScrollLeft.value = scrollLeft > 0 // 左侧可滚动
      canScrollRight.value = hasHorizontalScroll && scrollLeft < scrollWidth - clientWidth - 1
    }
  }

  //分类栏滚动控制
  const clickNavScrool = (type) => {
    const container = navScroll.value
    const startScrollLeft = container.scrollLeft
    let targetScrollLeft = 0
    if (type) {
      targetScrollLeft = Math.max(0, startScrollLeft - 350)
    } else {
      targetScrollLeft = Math.min(
        container.scrollWidth - container.clientWidth,
        startScrollLeft + 350
      )
    }

    const duration = 300
    const startTime = performance.now()

    const animateScroll = (currentTime) => {
      const elapsedTime = currentTime - startTime
      if (elapsedTime < duration) {
        const progress = elapsedTime / duration
        container.scrollLeft = startScrollLeft - (startScrollLeft - targetScrollLeft) * progress
        window.requestAnimationFrame(animateScroll)
      } else {
        container.scrollLeft = targetScrollLeft
      }
    }

    window.requestAnimationFrame(animateScroll)
  }

  const setIsLoading = (isLoading: boolean) => {
    const targetCategory = isLoadingArray.value.find((item) => item.name === activeCategory.value)
    if (targetCategory) {
      targetCategory.isLoading = isLoading
    }
  }

  //滑动切换分类
  const startX=ref(0)
  const startY=ref(0)
  const TouchStart=(e:TouchEvent)=>{
    startX.value=e.touches[0].clientX;
    startY.value=e.touches[0].clientY;
  }
  const TouchEnd=(e:TouchEvent)=>{
    const endX=e.changedTouches[0].clientX;
    const endY=e.changedTouches[0].clientY;
    //滑动距离
    const deltaX=endX -startX.value;
    const deltaY=endY -startY.value;

    //滑动距离大于70且水平距离大于垂直距离
    if(Math.abs(deltaX)>Math.abs(deltaY) && Math.abs(deltaX)>70){
      const currentIndex=currentCharaterArraryIx.value; //当前分类索引
      if(deltaX < 0)
      { //右滑
        if(currentIndex<categoryArray.value.length -1){
          clickNav( categoryArray.value[currentIndex +1].name);
          TouchnavScroll(currentIndex +1);
        }
      }
      else{ //左滑
        if(currentIndex>0){
          clickNav( categoryArray.value[currentIndex -1].name);
          TouchnavScroll(currentIndex -1);
        }
      }
    }
  }
  //分类栏滚动
  const TouchnavScroll=(index:number)=>{
    const container=navScroll.value;
    if(!container) return;

    const items=container.getElementsByClassName('item');
    const target=items[index] as HTMLElement;
    if(target){
      container.scrollTo({
        left:target.offsetLeft - container.clientWidth / 2 + target.clientWidth / 2,
        behavior:'smooth'
      })
    }
  }

</script>

<style lang="scss" scoped>
  .home-cate {
    position: relative;
    padding-top: 15px;

    .tit {
      line-height: 36px;
      font-weight: 500;
      font-size: 28px;
      color: white;
    }

    .nav-container {
      position: absolute;
      left: 0;
      right: 0;
      height: 80px;
      color: white;
      display: flex;
      align-items: center;
      font-size: 20px;
      overflow: hidden;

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

      div {
        display: flex;
        width: 100%;
        align-items: center;
        overflow-x: auto;

        .item {
          padding: 0 20px;
          border-radius: 10px;
          background-color: #3b3148;
          margin: 0 10px 0 0;
          height: 46px;
          flex-shrink: 0;
          width: auto;
        }

        .nav-skeletton {
          flex: 0 0 120px;
          height: 46px;
          margin: 0 15px 0 0;
          background-color: #343434;
          border-radius: 10px;
          position: relative;
          overflow: hidden;
        }

        .nav-skeletton::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100px;
          height: 100%;
          background: linear-gradient(
            to right,
            transparent 0%,
            rgba(255, 255, 255, 0.2) 50%,
            transparent 100%
          );
          animation: shine 2s infinite linear;
        }

        @keyframes shine {
          0% {
            left: -100%;
            opacity: 0;
          }

          50% {
            opacity: 1;
          }

          100% {
            left: 100%;
            opacity: 0;
          }
        }

        .act {
          background: var(--tab_select_color, #5f576b);
        }
      }

      .nav-left-btn {
        position: absolute;
        width: 60px;
        height: 80px;
        background: linear-gradient(to right, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
        top: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .right-btn {
        background: linear-gradient(to left, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
        left: auto;
        right: -5px;
      }

      .nav-left-btn-isBleow {
        top: 0;
        left: -10px;
      }

      .right-btn-isBleow {
        left: auto;
      }

      .nav-isBelow {
        width: 100%;
        background-color: #141427;
        padding: env(safe-area-inset-top) 0 0;
        padding: 8px;
      }
    }

    .tab {
      margin-top: 80px;
      overflow: hidden;

      > .list {
        width: 100%;
        display: grid;
        gap: calc(0.5rem + 1vw);
        grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
        overflow-y: auto;
        align-items: stretch;
        // flex-wrap: wrap;
        // justify-content: space-around;
        position: relative;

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
            background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302e3b);
            position: absolute;
            z-index: 9;
            bottom: 0;
            left: 0;
          }

          .lock-box {
            position: absolute;
            width: 40px;
            height: 30px;
            background-color: #ff4bf8;
            top: 0;
            left: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 16px 0 16px 0;

            img {
              max-width: 50%;
              max-height: 50%;
            }
          }

          .item-info {
            width: 100%;
            padding: 16px 0;
            position: absolute;
            z-index: 9;
            bottom: 0;
            left: 0;
            transition: height 0.3s ease-in-out;

            .title {
              color: white;
              font-size: 18px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              padding: 0 12px;
            }

            .tags {
              height: 24px;
              display: flex;
              flex-wrap: wrap;
              // margin: 10px 0;
              overflow: hidden;
              padding: 0 12px;

              > div {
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
                overflow: hidden;
                font-size: 16px;
                color: #c5c5c5;
                white-space: nowrap;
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
              padding: 5px;
              padding: 0 12px;
              margin-top: 10px;
            }
          }
        }
      }

      :deep(.sentinel) {
        height: 40px;
        background: transparent;

        .sentinel-content {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 40px;
            height: 40px;
          }
        }
      }

      .list-isbelow {
        padding-bottom: 60px;
        padding-top: 10px;
      }

      .minlist {
        grid-template-columns: 1fr 1fr;
      }

      .loading-active {
        padding-bottom: 40px;
      }
    }
  }
</style>
