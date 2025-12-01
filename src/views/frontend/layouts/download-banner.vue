<template>
  <div class="banner">
    <!-- 头像图标，可为空 -->
    <div class="icon-wrapper">
      <img src="@/assets/images/app-icon.webp" class="icon" alt="app icon" />
    </div>

    <!-- 分割线（没有图片时不显示） -->
    <div class="divider"></div>

    <!-- Download 按钮 -->
    <button class="download-btn" @click="onDownload">Download App</button>

    <!-- 关闭按钮 -->
    <div class="close-btn" @click="onClose">×</div>
  </div>
</template>

<script setup lang="ts">
  const emit = defineEmits(['download', 'close'])

  function onDownload() {
    emit('download')
  }

  function onClose() {
    emit('close')
  }
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return ($px / 16) * 1rem;
  }

  :global(html) {
    font-size: clamp(10px, 0.6rem + 0.5vw, 24px);
  }

  .banner {
    display: flex;
    align-items: center;

    width: 100%;
    max-width: 680px;
    padding: px2rem(20) px2rem(32) px2rem(20) px2rem(20);

    background: rgba(0, 0, 0, 0.35);
    backdrop-filter: blur(20px);
  }

  /* 左侧图标 */
  .icon-wrapper {
    width: 56px;
    height: 56px;
    flex-shrink: 0;
  }

  .icon {
    width: 100%;
    height: 100%;
    border-radius: 16px;
    object-fit: cover;
  }

  /* 分割线 */
  .divider {
    width: 1px;
    height: 40px;
    background: rgba(255, 255, 255, 0.25);
    margin: 0 14px;
  }

  /* 下载按钮 */
  .download-btn {
    flex: 1;
    padding: 12px 0;
    border: none;
    border-radius: 999px;
    font-size: 18px;
    font-weight: 600;
    color: white;
    cursor: pointer;
    background: linear-gradient(90deg, #c18bff, #8b5cf6);
  }

  /* 关闭按钮 */
  .close-btn {
    margin-left: 14px;
    font-size: 28px;
    color: rgba(255, 255, 255, 0.8);
    cursor: pointer;
    user-select: none;
    line-height: 1;
  }
</style>
