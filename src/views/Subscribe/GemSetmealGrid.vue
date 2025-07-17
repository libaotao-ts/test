<template>
  <div class="gem-setmeal-grid">
    <GemSetmealItem v-for="item in gemSetmealList" :key="item.data.price" :price="item.data.price" :gemCount="item.data.gemCount"
      :bonus="item.data.bonus" :showBonus="item.data.showBonus" :isHot="item.data.isHot" :gemImgSrc="item.data.gemImgSrc"
      :interactData="item.interact_data" />
  </div>
</template>

<script setup>
import GemSetmealItem from './GemSetmealItem.vue'

const props = defineProps({
  gemSetmealList: {
    type: Array,
    default: () => []
  }
})
</script>

<style lang="scss" scoped>
.gem-setmeal-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 10px 30px;
}
</style>
