<template>
    <div class="top" >
      <img src="@/assets/images/Gift/top.png" alt="">
      <el-icon class="close-btn" @click="handlePopupClose"><Close /></el-icon>
    </div>

    <!-- 头部 -->
   <div class="gift-head">
        <!-- 图片/动效 -->
        <div class="animation-box">
            <animation />
        </div>
        <img class="header-img" src="@/assets/images/Gift/header-1.png" alt="">
        <!-- 角色信息 -->
        <div class="role-info">
          <img class="role-avatar" :alt="t('chat.avatarAlt')" :src="avatar" />
            <div class="role-text">
                <p>
                {{ t('gift.boostIntimacy') }}
                <br>{{ t('gift.unlockPrivatePhotos') }}
                </p>
            </div>
        </div>
   </div>

   <div class="foot-back">
   <!-- 内容 -->
   <div class="content">
        <div v-if="Loading" class="loading-state">
            <SimpleLoading style="position: relative;width:100%"/>
        </div>
        <div v-else-if="Failed" class="failed-state">
          <p>{{ t('gift.failedLoadGifts') }}</p>
        </div>
        <div v-else class="gift-list" >
            <div
              class="gift-item"
              :class="{ 'selected': selectedGiftId === gift.id }"
              v-for="gift in gifts"
              :key="gift.id"
              @click="selectGift(gift)"
            >
              <img class="rarity" v-if="gift.tag==='Rare'" src="@/assets/images/Gift/rarity.png" alt="">
              <div class="gift-img-box">
                <img :src="gift.image" :alt="t('chat.imageAlt')">
              </div>
              <span class="gift-name">{{ gift.name }}</span>
              <span class="gift-price">
                <span class="price-icon">💎</span>
                <span class="price-value">{{ gift.price }}</span>
              </span>
              <span class="gift-subtitle">{{ gift.subtitle }}</span>
            </div>
        </div>
   </div>
   <!-- 底部 -->
   <div class="footer">
      <!-- 钱包 -->
        <div class="wallet-bar">
            <!-- 左侧钻石区 -->
            <div class="wallet-info">
                <span class="diamond-count">💎{{ userDiamond }}</span>
            </div>
            <!-- 右侧发送区 -->
            <div class="send-box">
                <div class="count" >
                    <el-input-number
                        class="count-input"
                        v-model="sendCount"
                        :min="1"
                        :max="99"
                      :placeholder="t('gift.countPlaceholder')"
                        disabled-scientific
                        :value-on-clear="1"
                        @change="validateInput"
                    />
                </div>
                <button class="send-btn" @click.stop="sendGift" >
                    {{ t('chat.sendGift') }}
                </button>
            </div>
        </div>
   </div>

   </div>
    <SimpleCover :isShow="isCoverShow" style="background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(5px); ">
      <SimpleLoading v-if="isSendGiftLoading" />
      <GiftSendEffect
        v-else-if="isSendGiftSuccess"
        :giftImg= "giftselected?.image|| ''"
        @animationend.stop="handleGiftAnimationEnd"
      />
    </SimpleCover>

</template>

<script lang="ts" setup>
import { ref, onMounted, onActivated, onUnmounted } from 'vue'
import animation from './animation.vue'
import { getCharacterGiftsList, getUserInfo, hasEnoughGemsToSendGift } from "@/utils/api.js"
import SimpleLoading from "@/components/SimpleLoading.vue"
import SimpleCover from "@/components/SimpleCover.vue"
import GiftSendEffect from "./GiftSendEffect.vue"
import { useMainStore } from '@/store/main/index.js'
import { openGemsInsufficientPurchase } from '@/utils/gemsInsufficientPurchase'
import { useI18n } from 'vue-i18n'

// 初始化
const props = defineProps({
  avatar: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    required: true
  }
})
const { t } = useI18n()
const emit = defineEmits(['close', 'hasSentGift'])
onMounted(() => {
  fetchData()
})

const mainStore = useMainStore()


//输入框
const sendCount = ref<number>(1)
const validateInput = (value: number | undefined) => {
  //console.log('Input changed:', value);
}

// 礼物接口
interface Gift {
  id: number;
  name: string;
  image:string;
  price: number;
  tag: string;
  subtitle:string;
}

//获取数据
const userId = mainStore.user.user_id

const Loading = ref<boolean>(false)
const Failed = ref<boolean>(false)
const userDiamond = ref<number>(0)
const gifts = ref<Gift[]>([])
const fetchData = async() => {
  Loading.value = true
  const gender = props.gender
  try {
    //获取钻石
    const userDiamondResponse = await getUserInfo(userId)
    userDiamond.value = userDiamondResponse.gems
    //获取礼物列表
    const Giftresponse = await getCharacterGiftsList(gender)
    gifts.value = Giftresponse
  } catch (error) {
    console.log("fail")
    Failed.value = true
  } finally {
    Loading.value = false
  }
}

//礼物选中
const selectedGiftId = ref<number | null>(null)
let giftselected = gifts.value.find(g => g.id === selectedGiftId.value)
const selectGift = (gift: Gift) => {
  if (selectedGiftId.value === gift.id) {
    sendGift()
  } else {
    selectedGiftId.value = gift.id
    giftselected = gifts.value.find(g => g.id === selectedGiftId.value)
  }
}

// 界面状态
const hidden = ref<boolean>(true)
// 发送礼物
const isCoverShow = ref<boolean>(false)
const isSendGiftLoading = ref<boolean>(false)
const isSendGiftSuccess = ref<boolean>(false)

const sendGift = async() => {
  //更新状态
  const gift = gifts.value.find(g => g.id === selectedGiftId.value)
  isCoverShow.value = true
  isSendGiftLoading.value = true
  //校验
  if (!gift || sendCount.value < 1) {
    console.log("no selected")
    isCoverShow.value = false
    isSendGiftLoading.value = false
    return
  }
  //请求头
  const payload = {
    userId: userId,
    giftId: selectedGiftId.value,
    count: sendCount.value
  }
  //发送请求
  try {
    const response = await hasEnoughGemsToSendGift(
      payload.userId,
      payload.giftId,
      payload.count
    )
    const UserRes = await getUserInfo(userId)
    //更新状态
    userDiamond.value = UserRes.gems
    // 成功后交给 GiftSendEffect 的动画收尾：动画播完由 handleGiftAnimationEnd 关闭遮罩，
    // 这里只负责把遮罩从「加载中」切成「播放成功动画」。
    isSendGiftSuccess.value = true
    console.log(response)
    // emit('hasSentGift',{id: gift?.id, image: gift.image, name: gift.name, count: sendCount.value})
    //礼物发送日志
    if (true) {
      console.log("日志发送")
    }
  } catch (err) {
    console.log("发送失败")
    // 处理失败弹窗
    // if ((error as any)?.status === 403) {
    //   isCoverShow.value = false;
    //   router.push('/store')
    // }
    // isCoverShow.value=false;
    // err 可能是网络层错误（断网 / 超时 / CORS），这类错误没有 err.response，
    // 必须用可选链兜住：否则 catch 里再抛 TypeError，下面的收尾逻辑会被整体跳过。
    const action = err?.response?.data?.action
    if (action) {
      openGemsInsufficientPurchase()
    }
    // 失败必须收起遮罩，而不只是复位 loading：SimpleCover 是 z-index 99 的全屏 fixed 层，
    // 本组件没有绑定 @coverClick，遮罩留着会继续挡住整个页面的点击。
    isCoverShow.value = false
  } finally {
    // 无论成功、失败还是抛异常，加载态都必须复位，
    // 否则全屏 Loading 会一直转下去，用户只能刷新页面。
    isSendGiftLoading.value = false
  }
  //日志记录
  if (true) {console.log('点击事件')}
}

//发送成功动画
let giftAnimCloseTimeout: number | null = null
const handleGiftAnimationEnd = (e: Event) => {
  const gift = gifts.value.find(g => g.id === selectedGiftId.value)
  if (giftAnimCloseTimeout) {
    clearTimeout(giftAnimCloseTimeout)
    giftAnimCloseTimeout = null
  }
  // 确保动画结束后0.5秒再关闭遮罩
  giftAnimCloseTimeout = window.setTimeout(() => {
    emit('hasSentGift', { id: gift?.id, image: gift.image, name: gift.name, count: sendCount.value })
    isCoverShow.value = false
    isSendGiftSuccess.value = false
    handlePopupClose()
  }, 500)
}

//组件close
const handlePopupClose = () => {
  selectedGiftId.value =  null
  emit("close")
}
</script>

<style lang="scss" scoped>
.top{
    height: 10px;
    position: relative;
    background-color: transparent;
    img{
        position: absolute;
        width: 165px;
        height: 85px;
        right: 15px;
        top: -50px;
        z-index: 10;
    }
    .close-btn{
        position: absolute;
        z-index: 99;
        right: 15px;
        top: -30px;
        font-size: 25px;
        font-weight: 900;
        color: white;
        cursor: pointer;
    }
}

.gift-head{
    position: relative;
    width: 100%;
    padding: 10px 10px;
    display: flex;
    justify-content: left;
    align-items: center;
    // border: 1px solid white;

    .animation-box{
        position: absolute;
        background: transparent;
        width: 70px;
        height: 70px;
        top: -20px;
        left: 50px;
        z-index: 99;
    }
    .header-img{
        position: absolute;
        height: 32px;
        width: 132px;
        top: -10px;
        left: 155px;
        z-index: 99;
    }
    .role-info{
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        // border: 1px solid white;
        margin-left: 60px;
        border-radius: 10px;

        .role-avatar{
            width: 57px;
            height: 57px;
            border: white solid 2px;
            border-radius: 50%;
        }
        .role-text{
            width: 281px;
            height: 62px;
            border: #17161C solid 3px;
            display: flex;
            justify-content: center;
            align-items: center;
            background-color: #2B2A2E;
            border: 1px solid #FFFFFF30;
            border-radius: 0px 9px 9px 9px;
            p{
                display: block;
                font-family: Futura;
                font-weight: 500;
                font-style: italic;
                font-size: 16px;
                line-height: 21px;
                color: #FFFFFFF2;
                margin-bottom: 0;
            }
        }
    }


}

.content{
    .loading-state {
        display: flex;
        justify-content: center;
        height: 300px;
    }

    .failed-state{
        display: flex;
        justify-content: center;
        align-items: center;
        height: 300px;
        p{
            font-size: 16px;
            color: white;
        }
    }
    .gift-list{
        // display: flex;
        // flex-wrap: wrap;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
        padding: 10px 10px;
        gap: 5px;
        // margin-left: 50px;
        max-height: 300px;
        overflow-y: auto;

        .gift-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            // width: 110px;
            // height: 120px;

            position: relative;
            margin-bottom: 10px;
            border-radius: 12px;
            transition: all 0.2s ease;
            cursor: pointer;
            // border: 1px solid white;
            .rarity{
                width: 40px;
                height: 40px;
                position: absolute;
                top: -7px;
                left: -7px;
                z-index: 99;
            }
            .gift-img-box {
                width: 105px;
                height: 110px;
                // position: absolute;
                // top: 0;
                font-size: 40px;
                margin-bottom: 2px;
                background-image: url('@/assets/images/Gift/gift-back.png');
                background-position: center;
                background-size: 100% 100%;
                img{
                    width: 100%;
                    height: 100%;
                }
            }
            .gift-name {
                position: absolute;
                font-size: 12px;
                font-weight: 500;
                // margin-top: 50px;
                bottom: 32px;
                color: #FFFFFF;
                text-align: center;
            }
            .gift-subtitle{
                display: none;
            }
            .gift-price {
                // position: absolute;

                // top: 110px;
                margin-top: 4px;
                font-size: 12px;
                font-weight: 400;
                color: #FFFFFF;
            }
        }
        // 礼物选中
        .gift-item.selected {
            .gift-img-box{
                border: #7E6EB7 solid 1px;
                border-radius: 15px;
                background: linear-gradient(to bottom,#030303,#4C4381);
                box-shadow: 0 0 10px #A391FF;
            }
            .gift-subtitle{
                // position: absolute;
                text-align: center;
                margin-top: 4px;
                display: block;
                font-size: 10px;
                font-weight: 500;
                color: #FFFFFF;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                width: 100%;
            }
            .gift-name{
                display: none;
                bottom: 10px;
            }
            .gift-price{
                position: absolute;
                right: 15px;
                top: 75px;
                display: flex;
                flex-direction: column;
                align-items: center;
                .price-value{
                    font-size: 8px;
                    font-weight: 700;
                }
            }
        }
    }
}

.footer{
    width: 100%;
    padding: 5px 10px;
    .wallet-bar {
        display: flex;
        position: relative;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        padding: 0 16px;
        margin-left: 40px;
        margin-right: 60px;
        .wallet-info {
            display: flex;
            align-items: center;
            font-size: 14px;

            .diamond-count {
            font-weight: bold;
            margin-left: 5px;
            color: white;
            // border:1px solid white;
            padding-right: 4px;
            background: linear-gradient(to left,#8978b1,transparent);
            border-radius: 10px;
            font-size: 16px;
            }
        }
        .send-box{
            display: flex;
            height: 27px;
            justify-content: center;
            align-items: center;
            border-radius: 100px;
            overflow: hidden;
            border: 1px solid #A391FF;
            .count{
                flex: 1;
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 15px;
                height: 100%;
                background: transparent;
                color: white;
                cursor: pointer;

                .count-input{
                    width: 120px;
                }
                .count-input :deep(.el-input__wrapper){
                    background-color: transparent !important;
                    border: none !important;
                    box-shadow: none !important;
                }
                .count-input :deep(.el-input__inner) {
                    background-color: transparent !important;
                    border: none !important;
                    color: white;
                }
                .count-input :deep(.el-input-number__decrease),
                .count-input :deep(.el-input-number__increase) {
                    background-color: transparent !important;
                    border: none;
                    color: white;
                }
            }
            .send-btn{
                width: 45%;
                height: 120%;
                margin-right: -3px;
                font-size: 14px;
                font-family: Arial, Helvetica, sans-serif;
                font-weight: 400;

                align-items: center;
                color: white;
                background: #5d3e9e;
                border-radius: 0;
                text-transform: none;
            }
            .send-btn:disabled{
                background: #594a7d;
                color: #919199;
            }
        }
    }
}

.foot-back{
    background: linear-gradient(to top, #18171d 40%, transparent);
}
@media (max-width: 768px) {
    .gift-head{
        display: block;
        .animation-box{
            left: 10px;
        }
        .header-img{
            left: 105px;
        }
        .role-info{
            margin-left: 10px;
            margin-bottom: 10px;
        }
    }
    .content{
        .gift-list{
            margin-left: 0;
            justify-content: center;
            align-items: center;
            margin-left: 0px;
        }
    }
    .footer{
        .wallet-bar {
            margin-left: 0;
            margin-right: 0;
        }
    }
}
</style>
