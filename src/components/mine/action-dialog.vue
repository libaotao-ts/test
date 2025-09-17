<template>
    <transition name="fade">
        <div v-if="visible" class="dialog-mask" @click.self="handleClose">
            <div class="dialog-container">
                <div class="dialog-box">
                    <div class="dialog-title">{{ title }}</div>
                    <div class="dialog-content">{{ message }}</div>
                    <div class="dialog-btn pointer" @click="handleConfirm">{{ confirmText }}</div>
                </div>
                <div class="dialog-img"><img :src="dialogImg(type)" alt=""></div>
                <div class="dialog-close pointer" @click="handleClose"><img src="@/assets/pic/action-close.png" alt="">
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
// 使用静态导入避免动态路径问题
import actionConfuse from '@/assets/pic/action-confuse.png'
import actionSuccess from '@/assets/pic/action-success.png'
import actionFail from '@/assets/pic/action-fail.png'
import actionWarn from '@/assets/pic/action-warn.png'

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
    default: 'OK'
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
        min-width: 370px;
        min-height: 260px;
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
                color: #BBA9D8;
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

            img {
                max-width: 100%;
                max-height: 100%;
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
