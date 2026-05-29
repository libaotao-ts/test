<template>
    <div class="item">
        <img class="pic" v-lazyload="displayCover" alt="" />
        <!-- <img class="pic" v-lazyload="item.cover" alt=""> -->
        <div class="mask"></div>
        <div class="lock-box" v-if="!isPaid(item)">
            <img src="@/assets/pic/lock-icon.png" alt="" />
        </div>
        <div class="item-info">
            <div class="title" :title="item.name">{{ item.name }}</div>
            <div class="tags">
            <template v-for="(i, index) in displayTags" :key="index">
                <div v-if="index < 2">
                <span>{{ i }}</span>
                </div>
            </template>
            </div>
            <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  item: {
    type: Object as () => {
            webp_cover?: string;
            cover?: string;
            name: string;
            personality: string[];
            bio?: string
        },
    required: true
  },
  skuList: {
    type: Array as () =>any,
    required: true
  }
})

const displayCover = computed(() => {
  return props.item.webp_cover || props.item.cover
})
const displayTags = computed(() => props.item.personality?.slice(0, 2) || [])

// 角色付费
const isPaid = (item: any) => {
//   if (props.skuList.length === 0) {
//     return false
//   } else {
//     const res = props.skuList.find((skuItem) => skuItem.sku === item.uuid)
//     return !res?.paid
//   }
    return true
}


</script>

<style scoped lang="scss">
.item{
    border-radius:16px;
    overflow: hidden;
    transform: translateZ(0);
    will-change: transform;
    background: #2a2a2a;
}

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
        // background-color: rgba(0, 0, 0, 0.18);
        // backdrop-filter: blur(8px);
        // -webkit-backdrop-filter: blur(8px);
        background-color: rgba(30, 30, 30, 0.8);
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
</style>
