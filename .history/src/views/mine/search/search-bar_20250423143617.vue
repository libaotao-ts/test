<template>
    <div class="search-bar-container" :class="{ active: showSearchInfo }">
        <div class="search-bar">
            <div class="search-icon"><img src="@/assets/pic/search-bar-icon.png" alt=""></div>
            <div class="search-input">
                <input type="text" class="form-control" placeholder="Search Your Favorite AI" v-model="keywords"
                    @input="inputSearch" @focus="clickInput" @blur="blurInput" @keydown="handleKeyup">
            </div>
            <div class="search-icon pointer" v-if="keywords" @click="clearWords"><img
                    src="@/assets/pic/search-bar-close.png" alt=""></div>
        </div>
        <div class="search-info" v-if="showSearchInfo">
            <div class="info-item pointer" v-for="i in searchInfoArr" @click="clickSearchInfo(i)">
                <img src="@/assets/pic/search-icon.png" alt="">
                <div class="info-item-text" :v-html="i">{{ i }}</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, defineProps, watch, defineEmits } from 'vue';
import { getSearchSuggest, searchCharacter } from '@/utils/api'
import { useDebounceFn } from '@vueuse/core';
import { useMainStore } from '@/store/main';
import { storeToRefs } from 'pinia';
import { ElLoading } from 'element-plus'
import { useCharacterInfo } from '@/store/info';

const store = useCharacterInfo();
const mainStore = useMainStore();
const { user } = storeToRefs(mainStore);
const keywords = ref(''); // 搜索关键词
const searchInfoArr = ref([]); // 搜索建议数据
const showSearchInfo = ref(false); // 是否显示搜索建议

const emit = defineEmits(['searchEnter', 'clearInput']);
const props = defineProps({
    searchText: {
        type: String,
        default: ''
    }
})

watch(() => props.searchText, (newVal) => {
    if (newVal) {
        clickSearchInfo(newVal)
    }
})


// 清空搜索关键词
const clearWords = () => {
    keywords.value = '';
    searchInfoArr.value = []
    emit('clearInput')
};

// 激活输入框
const clickInput = () => {
    if (keywords.value) {
        showSearchInfo.value = true;
    }
};

// 失去焦点
const blurInput = () => {
    setTimeout(() => {
        if (!keywords.value) {
            searchInfoArr.value = []
            emit('clearInput')
        }
        showSearchInfo.value = false;
    }, 100);
};

// 输入框回车搜索
const handleKeyup = async (e) => {
    if (e.keyCode === 13 && !e.isComposing && keywords.value.trim()) {
        await searchCharacterFn()
        store.addSearchHistory(keywords.value)
        showSearchInfo.value = false;
    }
}

// 监听搜索关键词变化
const inputSearch = () => {
    if (keywords.value) {
        showSearchInfo.value = true;
        searchInfo()
    } else {
        searchInfoArr.value = []
        emit('clearInput')
        showSearchInfo.value = false;
    }
}

// 搜索建议
const searchInfo = useDebounceFn(async () => {
    try {
        const res = await getSearchSuggest({
            keywords: keywords.value,
        })
        console.log('getSearchSuggest 响应:', res);
        if (Array.isArray(res) && res.length > 0) {
            searchInfoArr.value = res;
        } else {
            searchInfoArr.value = [];
        }
    } catch (error) {
        console.error('getSearchSuggest 请求失败:', error);
    }
}, 100);

// 搜索角色
const searchCharacterFn = async (page = 1) => {
    const loading = ElLoading.service({
        lock: false,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
        customClass: 'el-custom-loading'
    })

    try {
        const res = await searchCharacter({
            userId: user.value?.user_id,
            keyword: keywords.value,
            page: page,
        })
        res.keyword = keywords.value
        emit('searchEnter', res);
        loading.close()
    } catch (error) {
        console.error('searchCharacter 请求失败:', error);
        loading.close()
    }
}

// 点击搜索建议
const clickSearchInfo = async (item) => {
    if (item) {
        keywords.value = item;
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
        width: 100%;
        height: 44px;
        border-radius: 22px;
        background-color: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(25px);
        -webkit-backdrop-filter: blur(25px);
        display: flex;
        align-items: center;
        padding: 0 15px;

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
                background: transparent;
                border: none;
                width: 100%;
                height: 100%;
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

            .info-item-text {}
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
    background-color: #3B3148;
}
</style>