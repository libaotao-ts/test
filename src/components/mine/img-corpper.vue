<template>
    <div class="avatar-container" @click="editImage()">
        <!-- 800px -->
        <el-dialog
        :model-value="dialogVisibleCorpper"
        width="80%"
        append-to-body
        @opened="openDialog"
        :before-close="beforeClose">
            <!-- 图片区域 -->
            <el-row>
              <!-- 裁剪区域 -->
                <el-col :span="isMobile? 24:12" style="height: 300px">
                    <vue-cropper ref="cropper" :img="imgUrl" :info="true" :autoCrop="options.autoCrop"
                        :autoCropWidth="options.autoCropWidth" :autoCropHeight="options.autoCropHeight"
                        :fixedBox="options.fixedBox" :outputType="options.outputType" @realTime="realTime"
                        v-if="showCropper" />
                </el-col>
                <!-- 预览区域 -->
                <el-col  v-if="!isMobile" :span="12" style="height: 300px">
                    <div class="preview-box">
                        <img v-if="previews.url" :src="previews.url" :style="previews.img" />
                        <span v-else></span>
                    </div>
                </el-col>
            </el-row>

            <!-- 图片操作按钮 -->
            <el-row style="margin-top: 12px">
                <el-col :span="12">
                    <el-row>
                        <el-col :span="isMobile? 6:4">
                            <el-button class="action-btn" :icon="Plus" @click="changeScale(1)"></el-button>
                        </el-col>
                        <el-col :span="isMobile? 6:4">
                            <el-button class="action-btn" :icon="Minus" @click="changeScale(-1)"></el-button>
                        </el-col>
                        <el-col :span="isMobile? 6:4">
                            <el-button class="action-btn"  :icon="RefreshLeft" @click="rotateLeft()"></el-button>
                        </el-col>
                        <el-col :span="isMobile? 6:4">
                            <el-button class="action-btn" :icon="RefreshRight" @click="rotateRight()"></el-button>
                        </el-col>
                    </el-row>
                </el-col>
                <!-- 提交按钮 -->
                <el-col :span="4" :offset="8" :style="{ marginLeft: isMobile ? '10%' : '20%' }">
                  <el-button type="primary" @click="determine()">{{ t('common.confirm') }}</el-button>
                </el-col>
            </el-row>

        </el-dialog>
    </div>
</template>

<script setup>
import { Plus, Minus, RefreshLeft, RefreshRight } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import 'vue-cropper/dist/index.css'
import { VueCropper } from 'vue-cropper'
import { getCurrentInstance, ref, reactive, watch, defineProps } from 'vue'
import { breakpointsTailwind, useBreakpoints } from '@vueuse/core'
import { useI18n } from 'vue-i18n'


const breakpoints = useBreakpoints(breakpointsTailwind)
// 判断是否为小屏 (768px)
const isMobile = breakpoints.smaller('md')
const { t } = useI18n()


const { proxy } = getCurrentInstance()
const props = defineProps({
  dialogVisibleCorpper: {
    type: Boolean,
    default: false
  },
  imgUrl: {
    type: String,
    default: ''
  }
})
const showCropper = ref(false)

// cropper配置  更多配置可参考 https://www.npmjs.com/package/vue-cropper
const options = reactive({
  autoCropWidth: 200, // 默认生成截图框宽度 默认容器的 80%
  autoCropHeight: 200, // 默认生成截图框高度 默认容器的 80%
  outputType: 'png', // 裁剪生成图片的格式 jpeg, png, webp
  autoCrop: true, // 是否默认生成截图框
  fixedBox: false // 固定截图框大小
})
const previews = ref({
  url: ''
})

// 换了新图才清空旧预览，等 cropper 重新加载后由 realTime 回填；
// 重复选同一张图时 imgUrl 不变，保留已有预览，避免左侧裁剪区重建造成的闪动
watch(
  () => props.imgUrl,
  () => {
    previews.value.url = ''
  }
)

// 打开裁剪弹窗
const openDialog = () => {
  showCropper.value = true
}
// 修改图片大小 正数为变大 负数变小
const changeScale = (num) => {
  num = num || 1
  proxy.$refs.cropper.changeScale(num)
}
// 向左边旋转90度
const rotateLeft = () => {
  proxy.$refs.cropper.rotateLeft()
}
// 向右边旋转90度
const rotateRight = () => {
  proxy.$refs.cropper.rotateRight()
}
// 上传图片处理
const beforeUpload = (rawFile) => {
  if (rawFile.type.indexOf('image/') == -1) {
    ElMessage.error(t('cropper.uploadImageTypeOnly'))
    return false
  }
  if (rawFile.size / 1024 / 1024 > 2) {
    ElMessage.error(t('cropper.fileSizeLimit2mb'))
    return false
  }
  const reader = new FileReader()
  reader.readAsDataURL(rawFile)
  reader.onload = () => {
    // 图片在这里
    options.img = reader.result
  }
}
// 实时预览事件
const realTime = (data) => {
  previews.value = data
}
const emit = defineEmits(['update:dialogVisibleCorpper', 'confirm'])

// 关闭弹窗
const beforeClose = () => {
  options.img = null
  previews.value.url = ''
  showCropper.value = false
  emit('update:dialogVisibleCorpper', false)
}
// 提交图片
const determine = () => {
  if (!proxy.$refs.cropper) return

  // base64
  proxy.$refs.cropper.getCropData(data => {
    emit('confirm', data)
  })


  // blob
  // proxy.$refs.cropper.getCropBlob(data => {
  //     // do something
  //     console.log(data)
  // })
}
</script>

<style lang='scss' scoped>
.avatar-container {
    .img-box {
        border-radius: 50%;
        border: 1px solid #ccc;
        width: 10vw;
        height: 10vw;
    }
}

.preview-box {
    position: absolute;
    top: 50%;
    transform: translate(50%, -50%);
    width: 200px;
    height: 200px;
    border-radius: 50%;
    border: 1px solid #ccc;
    overflow: hidden;
}

.action-btn {
    width: 30px;
    height: 30px;
    margin-right: 8px;
}

</style>
