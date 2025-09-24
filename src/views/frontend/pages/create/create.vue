<template>
  <div class="create-page content">
    <side-menu></side-menu>
    <main v-show="!showClone">
      <header
        class="pointer"
        v-if="!isBelow"
        @click="router.push('/create-center')"
      >
        <div class="create-bg">
          <div class="create-btn pointer">
            <img src="@/assets/pic/add.png" alt="" />
          </div>
        </div>
      </header>
      <creation @clone="clickClone"></creation>
    </main>

    <CreateClone
      @clone="clickClone"
      @back="clickBack"
      :show-clone="showClone"
      :cur-clone="curClone"
      :oc-arr="ocArr"
    ></CreateClone>
  </div>
</template>

<script setup>
import creation from "./creation.vue";
import { useRouter } from "vue-router";
import CreateClone from "./create-clone.vue";
import { ref } from "vue";
import { useMediaQuery } from "@vueuse/core";

const isBelow = useMediaQuery("(max-width: 767px)");
const router = useRouter();
const showClone = ref(false);
const curClone = ref(null);
const ocArr = ref([]); // OC数据

const clickBack = () => {
  showClone.value = false;
};

const clickClone = (data, arr) => {
  showClone.value = true;
  curClone.value = data;
  // const newArr = arr.filter(item => item.uuid !== data.uuid);
  ocArr.value = arr;
};
</script>

<style lang="scss" scoped>
@media (max-width: 768px) {
  .create-page {
    padding-left: 0;
  }
}

@media (min-width: 768px) and (max-width: 991px) {
  .create-page {
    padding-left: 65px;
  }
}

@media (min-width: 991px) {
  .create-page {
    padding-left: 242px;
  }
}

.create-page {
  width: 100%;
  height: 100vh;
  background-color: #20182e;
  overflow: auto;

  main {
    width: 100%;
    padding: 0 8px 0 14px;

    header {
      width: 100%;
      // height: 386px;
      height: 40vh;
      margin-bottom: 24px;
      margin-top: 30px;
      border: 1px solid #5f576b;
      border-radius: 24px;
      position: relative;
      overflow: hidden;
      .create-bg {
        width: 101%;
        height: 101%;
        background-image: url("@/assets/pic/create-topimg.png");
        background-size: cover;
        background-repeat: no-repeat;
        background-position: 1% center;
      }
      .create-btn {
        width: 3rem;
        position: absolute;
        left: 50px;
        bottom: 50px;

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }
    }
  }
}
</style>
