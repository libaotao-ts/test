<template>
    <div class="page-page">
        <div id="checkout"></div>
    </div>
</template>

<script setup>
import { loadStripe } from '@stripe/stripe-js'
import { onMounted, ref, onUnmounted, onBeforeUnmount } from 'vue'

const stripe = ref(null)
const checkout = ref(null)

onMounted(() => {
    initialize();
})

onBeforeUnmount(() => {


})

const initialize = async () => {
    stripe.value = await loadStripe('pk_test_51RIhGrHdOHWozLJCR7nIk0z5vJCQQMTS0g1lF8XsoOY1zZXxz45FkJF5ZiGeLdzw0fIcXuEyTHAMFt2ypCDAvl7c00eHmNh9UA', {
        locale: 'en'
    })

    const fetchClientSecret = async () => {
        const responses = await fetch("http://192.168.0.34:5050/create-checkout-session", {
            method: "POST",
        });
        const { clientSecret } = await responses.json();
        return clientSecret;
    }

    // 销毁旧实例
    if (checkout.value) {
        console.log(111);
        if (typeof checkout.value.unmount === "function") {
            checkout.value.unmount();  // 若 SDK 支持卸载方法
        } else {
            // 手动清理 DOM 元素
            const container = document.getElementById("checkout");
            if (container) container.innerHTML = "";
        }
        checkout.value = null;
    }

    checkout.value = await stripe.value.initEmbeddedCheckout({
        fetchClientSecret,
    })
    checkout.value.mount('#checkout');
}
</script>

<style lang="scss" scoped>
.page-page {
    width: 100vw;
    height: 100vh;
    background-color: #fff;
}
</style>