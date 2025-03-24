<template>
  <div class="main-wrapper">
    <div class="content main_content">
      <side-menu></side-menu>

      <chat-sidebar></chat-sidebar>

      <chat-content></chat-content>
    </div>

    <chat-modal></chat-modal>
  </div>
</template>

<style lang="scss" scoped>
.main_content{
  display: flex;
  width: 100%;
}
</style>
