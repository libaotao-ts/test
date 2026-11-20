<template>
  <div class="search-bar-container" :class="{ active: showSearchInfo }">

    <div class="search-bar">
      <div class="search-icon"><img src="@/assets/pic/search-bar-icon.png" alt="" /></div>
      <div class="search-input">
        <input
          type="text"
          class="form-control"
          :placeholder="$t('search.searchFavoriteAi')"
          v-model="keywords"
          @input="inputSearch"
          @focus="clickInput"
          @blur="blurInput"
          @keydown="handleKeyup"
        />
      </div>
      <div class="search-icon pointer" v-if="keywords" @click="clearWords">
        <img src="@/assets/pic/search-bar-close.png" alt="" />
      </div>
    </div>

    <div class="search-info" v-if="showSearchInfo">
      <div
        class="info-item pointer"
        v-for="(i, index) in searchInfoArr"
        :key="index"
        @click="clickSearchInfo(i)"
      >
        <img src="@/assets/pic/search-icon.png" alt="" />
        <div class="info-item-text">
          <span
            v-for="(seg, segIndex) in highlightedSuggestions[index]"
            :key="segIndex"
            :class="{ hl: seg.hit }"
          >{{ seg.text }}</span>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { getSearchSuggest, searchCharacter } from '@/utils/api'
import { useDebounceFn } from '@vueuse/core'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, defineEmits, defineProps, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const store = useCharacterInfo()
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const { t } = useI18n()
const keywords = ref('') // 搜索关键词
const searchInfoArr = ref([]) // 搜索建议数据
const showSearchInfo = ref(false) // 是否显示搜索建议

const splitByKeyword = (text, keyword) => {
  const raw = String(text ?? '')
  const kw = String(keyword ?? '').trim()
  if (!kw || !raw) return [{ text: raw, hit: false }]

  const source = raw.toLowerCase()
  const target = kw.toLowerCase()
  const segments = []
  let from = 0

  for (;;) {
    const at = source.indexOf(target, from)
    if (at === -1) break
    if (at > from) segments.push({ text: raw.slice(from, at), hit: false })
    segments.push({ text: raw.slice(at, at + target.length), hit: true })
    from = at + target.length
  }

  // 一次都没命中：整段原样返回，渲染退化成纯文本
  if (!segments.length) return [{ text: raw, hit: false }]
  if (from < raw.length) segments.push({ text: raw.slice(from), hit: false })
  return segments
}

// 按 searchInfoArr 的变化算一次即可，避免写在模板方法里对整列表反复重算
const highlightedSuggestions = computed(() =>
  searchInfoArr.value.map((item) => splitByKeyword(item, keywords.value))
)

const emit = defineEmits(['searchEnter', 'clearInput'])
const props = defineProps({
  searchText: {
    type: String,
    default: ''
  }
})

watch(
  () => props.searchText,
  (newVal) => {
    if (newVal) {
      clickSearchInfo(newVal)
    }
  }
)

// 清空搜索关键词
// showSearchInfo 也要一并关掉：否则关键词和列表都空了，下拉框容器还挂着
// （v-if="showSearchInfo"），搜索栏也一直停在 active 高亮态。
const clearWords = () => {
  keywords.value = ''
  searchInfoArr.value = []
  showSearchInfo.value = false
  emit('clearInput')
}

// 激活输入框
const clickInput = () => {
  if (keywords.value) {
    showSearchInfo.value = true
  }
}

// 失去焦点
const blurInput = () => {
  setTimeout(() => {
    if (!keywords.value) {
      searchInfoArr.value = []
      emit('clearInput')
    }
    // showSearchInfo.value = false
  }, 100)
}

// 输入框回车搜索
const handleKeyup = async(e) => {
  if (e.keyCode === 13 && !e.isComposing && keywords.value.trim()) {
    await searchCharacterFn()
    store.addSearchHistory(keywords.value)
    showSearchInfo.value = false
  }
}

// 监听搜索关键词变化
// 输入法组字期间（拼音还没上屏）input 会带着旧的关键词连续触发，
// 这里直接跳过；等 compositionend 补发的那次 input 再发请求。
const inputSearch = (e) => {
  if (e?.isComposing && keywords.value) return
  if (keywords.value) {
    showSearchInfo.value = true
    searchInfo()
  } else {
    searchInfoArr.value = []
    emit('clearInput')
    showSearchInfo.value = false
  }
}

// 搜索建议
// 关键词每变一次就会发一次请求，而网络返回顺序并不保证和发出顺序一致。
// 不做归属校验时，先发后到的旧响应会把新结果覆盖掉，表现为：
// 「新关键词后端已经返回空（列表本该清空），下拉列表却把上一次关键词的建议又渲染回来」。
// 这里用「自增序号 + 关键词」双重校验，只允许最新一次请求的结果落地。
let suggestSeq = 0 // 已发出的建议请求序号
let suggestAbort = null // 最新一次建议请求的取消句柄

const searchInfo = useDebounceFn(async() => {
  const keyword = keywords.value
  const seq = ++suggestSeq

  // 取消上一次仍在途的建议请求：少发一次无用请求，也杜绝旧响应后到。
  if (suggestAbort) {
    suggestAbort.abort()
  }
  const controller = new AbortController()
  suggestAbort = controller

  try {
    const res = await getSearchSuggest(
      { keywords: keyword },
      {
        signal: controller.signal,
        // 建议接口关掉超时重试：重试会拿旧关键词再发一次，
        // 把「旧响应晚到」的窗口从毫秒级拉长到秒级。
        maxRetry: 0
      }
    )
    // 不是最新一次请求、或关键词又变了，直接丢弃，不写入下拉列表
    if (seq !== suggestSeq || keywords.value !== keyword) return
    if (Array.isArray(res) && res.length > 0) {
      searchInfoArr.value = res
    } else {
      searchInfoArr.value = []
    }
  } catch (error) {
    // 关键词变化时被主动取消的请求不算失败，静默忽略
    if (error?.code === 'ERR_CANCELED') return
    if (seq !== suggestSeq || keywords.value !== keyword) return
    console.error('getSearchSuggest 请求失败:', error)
  } finally {
    if (suggestAbort === controller) {
      suggestAbort = null
    }
  }
}, 100)

// 搜索角色
const searchCharacterFn = async(page = 1) => {
  const loading = ElLoading.service({
    lock: false,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const res = await searchCharacter({
      userId: user.value?.user_id,
      keyword: keywords.value,
      page: page
    })
    res.keyword = keywords.value
    emit('searchEnter', res)
    loading.close()
  } catch (error) {
    console.error('searchCharacter 请求失败:', error)
    loading.close()
  }
}

// 点击搜索建议
const clickSearchInfo = async(item) => {
  if (item) {
    keywords.value = item
    showSearchInfo.value = false
    await searchCharacterFn()
    store.addSearchHistory(keywords.value)
  }
}
</script>

<style lang="scss" scoped>
  .search-bar-container {
    width: 100%;
    height: 100%;
    border-radius: 13px;
    padding: 15px 15px 5px 15px;

    .search-bar {
      height: 44px;
      border-radius: 22px;
      background-color: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(25px);
      -webkit-backdrop-filter: blur(25px);
      display: flex;
      align-items: center;
      padding: 0 15px;
      margin: 0 15px;

      .search-icon {
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .search-input {
        flex: 1;
        height: 100%;

        input {
          width: 100%;
          height: 100%;
          border: none;
          outline: none;
          background: transparent;
          color: #ffef63;
          caret-color: #ffef63;

          &::placeholder {
            color: rgba(255, 255, 255, 0.52);
          }
        }
      }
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

    .search-info {
      width: 100%;
      max-height: 340px;
      overflow-y: auto;
      padding: 15px 0 0 0;

      .info-item {
        display: flex;
        align-items: center;

        img {
          max-width: 36px;
          max-height: 36px;
          margin-right: 5px;
        }

        .info-item-text {
          .hl {
            color: #ffef63;
          }
        }
      }

      .info-item:hover {
        background-color: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(25px);
        -webkit-backdrop-filter: blur(25px);
        border-radius: 22px;
      }
    }
  }

  .active {
    background-color: #3b3148;
  }
</style>
