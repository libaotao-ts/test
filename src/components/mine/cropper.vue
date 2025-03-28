<template>
    <div class="image-cropper">
        <!-- 裁剪容器 -->
        <div class="cropper-container" v-show="isMounted">
            <img ref="imageElement" :src="processedImgSrc">
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons" v-if="showControls">
            <button @click="rotate(-90)">↺ 左转</button>
            <button @click="rotate(90)">↻ 右转</button>
            <button @click="reset">重置</button>
            @click="getResult"
            <button @click="handleConfirm">确认裁剪</button>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'

const props = defineProps({
    // 图片源（支持 URL/Blob/File）
    imgSrc: {
        type: [String, Blob, File],
        required: true
    },
    // 裁剪配置
    options: {
        type: Object,
        default: () => ({
            aspectRatio: 1,
            viewMode: 1,
            autoCropArea: 0.8
        })
    },
    // 是否显示操作控件
    showControls: {
        type: Boolean,
        default: true
    }
})

const emit = defineEmits(['crop-end', 'crop-error'])

const imageElement = ref(null)
const cropper = ref(null)
const isMounted = ref(false)
const processedImgSrc = ref('')

// 处理不同来源的图片
const processImageSource = async (source) => {
    if (source instanceof Blob || source instanceof File) {
        return URL.createObjectURL(source)
    }
    return source
}

// 初始化裁剪器
const initCropper = async () => {
    destroyCropper()

    try {
        processedImgSrc.value = await processImageSource(props.imgSrc)

        await nextTick()

        cropper.value = new Cropper(imageElement.value, {
            ...props.options,
            ready() {
                isMounted.value = true
            }
        })
    } catch (error) {
        emit('crop-error', error)
    }
}

// 获取裁剪结果
const getResult = (type = 'blob', options = {}) => {
    if (!cropper.value) return null

    const canvas = cropper.value.getCroppedCanvas({
        imageSmoothingQuality: 'high',
        ...options
    })

    return new Promise((resolve) => {
        if (type === 'blob') {
            canvas.toBlob(resolve)
        } else if (type === 'dataURL') {
            resolve(canvas.toDataURL())
        }
    })
}

// 操作方法
const rotate = (degrees) => {
    cropper.value?.rotate(degrees)
}

const reset = () => {
    cropper.value?.reset()
}

const handleConfirm = async () => {
    try {
        const result = await getResult()
        emit('crop-end', result)
    } catch (error) {
        emit('crop-error', error)
    }
}

// 清理资源
const destroyCropper = () => {
    if (cropper.value) {
        cropper.value.destroy()
        cropper.value = null
    }
    if (processedImgSrc.value.startsWith('blob:')) {
        URL.revokeObjectURL(processedImgSrc.value)
    }
}

// 监听图片源变化
watch(() => props.imgSrc, initCropper)

// 生命周期
onMounted(initCropper)
onBeforeUnmount(() => {
    destroyCropper()
    isMounted.value = false
})
</script>

<style scoped>
.image-cropper {
    position: relative;
    max-width: 100%;
}

.cropper-container {
    width: 100%;
    min-height: 300px;
    background: #f0f0f0;
}

.cropper-container img {
    display: block;
    max-width: 100%;
}

.action-buttons {
    margin-top: 15px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

button {
    padding: 8px 15px;
    border: 1px solid #ddd;
    border-radius: 4px;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
}

button:hover {
    background: #f8f8f8;
    transform: translateY(-1px);
}

button:active {
    transform: translateY(0);
}
</style>