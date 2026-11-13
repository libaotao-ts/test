<template>
  <div>
    <!-- 灵感按钮 -->
    <div class="inspiration-btn pointer" @click="handleClickIdea">
      <div class="inspiration-btn-icon">
        <img src="@/assets/pic/idea-icon.png" alt="" v-if="!inspirationLoading">
        <svg class="circular" viewBox="0 0 40 40" v-else>
          <circle class="path" cx="20" cy="20" r="10" fill="none"></circle>
        </svg>
      </div>
      <!-- <div class="inspiration-btn-text" :class="showIdea ? 'active' : ''">{{ $t('home.inspiration') }}</div> -->
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  showIdea: {
    type: Boolean,
    default: false
  },
  inspirationLoading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['clickIdea'])

const handleClickIdea = () => {
  emit('clickIdea')
}
</script>

<style lang="scss" scoped>
.inspiration-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 7px;
  height: 34px;
  border: 0;
  border-radius: 17px;
  margin-right: 15px;
  background-color: #141427;

  &:dir(rtl) {
    padding: 5px 2px 5px 10px;
    margin-right: 0;
    margin-left: 15px;
  }

  .inspiration-btn-icon {
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    img {
      max-width: 100%;
      max-height: 100%;
      clip-path: inset(8% round 50%);
    }

    .circular {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      position: absolute;
      top: 0;
      left: 0;

      animation: rotate 2s linear infinite;

      .path {
        stroke: #fff; // 圆环颜色
        stroke-width: 4; // 圆环宽度
        stroke-linecap: round; // 圆环端点形状
        animation: dash 2s ease-in-out infinite; // 旋转动画
      }
    }
  }

  .inspiration-btn-text {
    margin-left: 7px;
    color: #fff;
    font-size: 14px;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;

    &:dir(rtl) {
      margin-left: 0;
      margin-right: 7px;
    }
  }
}

.inspiration-btn:hover {
  background-color: #5F576B;
}

// svg加载动画
@keyframes rotate {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dasharray: 63;
    stroke-dashoffset: 63;
  }

  50% {
    stroke-dasharray: 63;
    stroke-dashoffset: 0;
  }

  100% {
    stroke-dasharray: 63;
    stroke-dashoffset: -63;
  }
}
</style>
