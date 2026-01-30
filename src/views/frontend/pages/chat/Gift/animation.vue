<template>
    <div ref="animeContainer" class="anime"></div>
</template>

<script setup lang="ts">
import{ref,onMounted,onBeforeUnmount} from 'vue';
import Lottie  from 'lottie-web';
import type { AnimationItem } from 'lottie-web';
import animeData from '@/assets/images/Gift/heart.json';

const props=defineProps({
    animationData:{
        type:Object,
        default:()=>animeData
    },
    loop:{
        type:Boolean,
        default:true   
    },
    autoplay:{
        type:Boolean,
        default:true
    }
})
const animeContainer=ref<HTMLElement|null>(null);
let animInstance:AnimationItem|null=null;
onMounted(()=>{
    if(animeContainer.value){
        animInstance=Lottie.loadAnimation({
            container:animeContainer.value,
            renderer:'svg',
            loop:props.loop,
            autoplay:props.autoplay,
            animationData:props.animationData
        })
    }
})
onBeforeUnmount(()=>{
    if(animInstance){
        animInstance.destroy();
    }
});

</script>

<style>
  .anime{
  width: 100%;
  height: 100%;
  background: transparent;
}
</style>
