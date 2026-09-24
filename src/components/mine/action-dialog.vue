<template>
  <transition name="fade">
    <div v-if="visible" class="dialog-mask" @click.self="handleClose">
      <div class="dialog-container">
        <div class="dialog-box">
          <div class="dialog-title">{{ title }}</div>
          <div class="dialog-content">{{ message }}</div>
          <div class="dialog-btn pointer" @click="handleConfirm">{{ confirmTextValue }}</div>
        </div>
        <div class="dialog-img"><img :src="dialogImg(type)" alt="" /></div>
        <div class="dialog-close pointer" @click="handleClose">
          <!-- 用 PNG 的透明度当形状遮罩、颜色交给 background-color，
               这样悬浮时才能换色（<img> 的像素颜色改不了） -->
          <span class="dialog-close-icon" aria-hidden="true"></span>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
// 使用静态导入避免动态路径问题
import actionConfuse from '@/assets/pic/action-confuse.png'
import actionFail from '@/assets/pic/action-fail.png'
import actionSuccess from '@/assets/pic/action-success.png'
import actionWarn from '@/assets/pic/action-warn.png'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  visible: Boolean,
  type: {
    type: String,
    default: 'fail' // confuse success fail warn
  },
  confirmText: {
    type: String,
    default: ''
  },
  onConfirm: {
    type: Function,
    default: () => {}
  },
  onCancel: {
    type: Function,
    default: () => {}
  }
})

const emit = defineEmits(['confirm', 'update:visible'])
const { t } = useI18n()
const confirmTextValue = computed(() => props.confirmText || t('common.ok'))

const handleClose = () => {
  props.onCancel?.()
  emit('update:visible', false)
}

// 确认按钮点击事件
const handleConfirm = () => {
  props.onConfirm?.() // 触发 resolve
}

const dialogImg = (data) => {
  const imageMap = {
    confuse: actionConfuse,
    success: actionSuccess,
    fail: actionFail,
    warn: actionWarn
  }
  return imageMap[data] || actionFail
}
</script>

<style scoped lang="scss">
  .dialog-mask {
    position: fixed;
    top: 0;
    left: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100vw;
    height: 100vh;
    z-index: 9999;

    .dialog-container {
      min-width: 320px;
      min-height: 200px;
      width: 21%;
      height: 35%;
      position: relative;
      margin-bottom: 5%;

      .dialog-box {
        position: absolute;
        bottom: 0;
        width: 100%;
        height: 85%;
        background-image: url('@/assets/pic/action-bg.png');
        background-size: 100% 100%;
        background-repeat: no-repeat;
        overflow: hidden;
        padding: 13% 20px 20px 20px;

        .dialog-title {
          color: #fff;
          text-align: center;
          font-weight: bold;
          font-size: 18px;
        }

        .dialog-content {
          margin-top: 10px;
          text-align: center;
          color: #bba9d8;
          padding: 0 20px;
        }

        .dialog-btn {
          position: absolute;
          bottom: 8%;
          left: 50%;
          transform: translate(-50%);
          width: 45%;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-image: url('@/assets/pic/action-btn.png');
          background-size: 100% 100%;
          background-repeat: no-repeat;
          overflow: hidden;
          color: #fff;
          font-weight: bold;
          transition: color 0.2s ease, transform 0.2s ease;

          // 悬浮：文字变高亮黄 + 上浮微放大。
          // 居中用的 translate(-50%) 必须一起写进 transform，不能只写 scale，
          // 否则按钮会从居中位置弹到右边去。
          @media (hover: hover) {
            &:hover {
              color: #ffef63;
              transform: translate(-50%) translateY(-2px) scale(1.03);
            }
          }

          // 按下：落回原位，给一点按压反馈
          &:active {
            transform: translate(-50%) scale(0.99);
          }

          // 扫过按钮的高光。用底图当遮罩是必须的：按钮是带圆角的长胶囊，
          // 不遮罩的话光带会从两端圆角外的透明区域透出来，变成一块方块白光。
          //
          // 位置用 background-position 控制（percentage 的位移量 = (容器宽 - 图宽) × p），
          // 图定为 400% 宽时光带正好落在图的 45%~55%，于是 p=100% 时整条光带在按钮左侧画面外、
          // p=0% 时在右侧画面外 —— 两头都能完全出画，不用越界的负百分比。
          &::after {
            content: '';
            position: absolute;
            inset: 0;
            background: linear-gradient(
              100deg,
              transparent 45%,
              rgba(255, 255, 255, 0.38) 50%,
              transparent 55%
            );
            background-size: 400% 100%;
            background-position: 100% 0;
            pointer-events: none;
            -webkit-mask: url('@/assets/pic/action-btn.png') center / 100% 100% no-repeat;
            mask: url('@/assets/pic/action-btn.png') center / 100% 100% no-repeat;
            // 过渡只写在 hover 里：离场不设过渡，光带才不会原路滑回来
            transition: none;
          }

          @media (hover: hover) {
            &:hover::after {
              background-position: 0% 0;
              transition: background-position 0.6s ease;
            }
          }
        }
      }

      .dialog-img {
        width: 30%;
        height: 30%;
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        justify-content: center;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .dialog-close {
        position: absolute;
        top: 0;
        right: 0;
        width: 30px;
        height: 30px;

        // 用 PNG 的透明度当形状遮罩、颜色交给 background-color，
        // 这样悬浮时才能直接换色（<img> 的像素颜色改不了）
        .dialog-close-icon {
          display: block;
          width: 100%;
          height: 100%;
          background-color: #ffffff;
          -webkit-mask: url('@/assets/pic/action-close.png') center / contain no-repeat;
          mask: url('@/assets/pic/action-close.png') center / contain no-repeat;
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        // 悬浮：图标变高亮黄 + 转四分之一圈放大（X 转 90° 终点形状不变，转的是过程）
        @media (hover: hover) {
          &:hover .dialog-close-icon {
            background-color: #ffef63;
            transform: rotate(90deg) scale(1.1);
          }
        }
      }
    }
  }

  /* 过渡动画 */
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.3s;
  }

  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>
