/* Subscribe页面数据 */
import { reactive } from "vue";
// 订阅套餐
export const PREMIUM_SETMEAL = {
  name: "Premium",
  list: [
    {
      name: "YearSetmeal",
      data: {
        title: "Yearly",
        price: "$39.99",
        priceDetail: "$0.77/Week",
        duration: "Per Year",
        unit: "/yr",
        isHot: true,
        isActive: true
      },
      interact_data: {
        setmealId: "com.aismart.webchat.yearly"
      }
    },
    {
      name: "SemiannualSetmeal",
      data: {
        title: "Semiannually",
        price: "$29.99",
        priceDetail: "$1.15/Week",
        duration: "Per 6 Month",
        unit: "/6 mo",
        isHot: false,
        isActive: false
      },
      interact_data: {
        setmealId: "com.aismart.webchat.semiannually"
      }
    },
    {
      name: "MonthSetmeal",
      data: {
        title: "Monthly",
        price: "$9.99",
        priceDetail: "$2.31/Week",
        duration: "Per Month",
        unit: "/mo",
        isActive: false,
        isHot: false
      },
      interact_data: {
        setmealId: "com.aismart.webchat.monthly"
      }
    }
  ]
}
//宝石套餐
export const GEM_SETMEAL = {
  name: "Gem",
  list: [
    {
      name: "Smallest",
      data: {
        price: "$2.99",
        gemCount: "100",
        bonus: "100",
        isHot: false,
        showBonus: true,
        gemImgSrc: "subscribe/multi_gems1.webp"
      },
      interact_data: {
        setmealId: "com.aismart.webchat.item1"
      }
    },
    {
      name: "X-Small",
      data: {
        price: "$4.99",
        gemCount: "600",
        bonus: "0",
        isHot: false,
        showBonus: false,
        gemImgSrc: "subscribe/multi_gems2.webp"
      },
      interact_data: {
        setmealId: "com.aismart.webchat.item2"
      }
    },
    {
      name: "Small",
      data: {
        price: "$9.99",
        gemCount: "1500",
        bonus: "1000",
        isHot: true,
        showBonus: true,
        gemImgSrc: "subscribe/multi_gems3.webp"
      },
      interact_data: {
        setmealId: "com.aismart.webchat.item3"
      }
    },
    {
      name: "Medium",
      data: {
        price: "$14.99",
        gemCount: "4000",
        gemBonus: "0",
        isHot: false,
        showBonus: false,
        bonus: "+1000",
        gemImgSrc: "subscribe/multi_gems4.webp"
      },
      interact_data: {
        setmealId: "com.aismart.webchat.item4"
      }
    },
    {
      name: "Large",
      data: {
        price: "$24.99",
        gemCount: "8000",
        bonus: "+5000",
        isHot: false,
        showBonus: true,
        gemImgSrc: "subscribe/multi_gems5.webp"
      },
      interact_data: {
        setmealId: "com.aismart.webchat.item5"
      }
    },
    {
      name: "X-Large",
      data: {
        price: "$29.99",
        gemCount: "15000",
        isHot: false,
        showBonus: true,
        bonus: "+8000",
        gemImgSrc: "subscribe/multi_gems6.webp"
      },
      interact_data: {
        setmealId: "com.aismart.webchat.item6"
      }
    }
  ]
}
// 月套餐权益
export const PREMIUM_POWER_MONTH = {
  name: "Power",
  relativeTo: "Premium",
  fieldTo: "MonthSetmeal",
  list: [
    {
      name: "Power1",
      data: {
        content: "Unlimited Ultra- Speed Messages"
      }
    },
    {
      name: "Power2",
      data: {
        content: "10 Gems / Day"
      }
    },
    {
      name: "Power3",
      data: {
        content: "Ad - Free"
      }
    },
    {
      name: "Power4",
      data: {
        content: "Pro Model with 16k Memory"
      }
    },
    {
      name: "Power5",
      data: {
        content: "Unlimited Use of Inspiration Replies"
      }
    },
    {
      name: "Power6",
      data: {
        content: "Long - Term Memory"
      }
    }
  ]
}
// 半年套餐权益
export const PREMIUM_POWER_SEMIANNUAL = {
  name: "Power",
  relativeTo: "Premium",
  fieldTo: "SemiannualSetmeal",
  list: [
    {
      name: "Power1",
      data: {
        content: "Unlimited Ultra- Speed Messages"
      }
    },
    {
      name: "Power2",
      data: {
        content: "5 Character Images"
      }
    },
    {
      name: "Power3",
      data: {
        content: "20 Gems / Day"
      }
    },
    {
      name: "Power4",
      data: {
        content: "Ad - Free"
      }
    },
    {
      name: "Power5",
      data: {
        content: "Pro Model with 16k Memory"
      }
    },
    {
      name: "Power6",
      data: {
        content: "Unlimited Use of Inspiration Replies"
      }
    },
    {
      name: "Power7",
      data: {
        content: "Long - Term Memory"
      }
    }
  ]
}
// 年套餐权益
export const PREMIUM_POWER_YEAR = {
  name: "Power",
  relativeTo: "Premium",
  fieldTo: "YearSetmeal",
  list: [
    {
      name: "Power1",
      data: {
        content: "Unlimited UItra- Speed Messages"
      }
    },
    {
      name: "Power2",
      data: {
        content: "Unlimited Character Images(100,000 +)"
      }
    },
    {
      name: "Power3",
      data: {
        content: "100000 + Gems(300)"
      }
    },
    {
      name: "Power4",
      data: {
        content: "Unlimited Use of Inspiration Replies"
      }
    },
    {
      name: "Power5",
      data: {
        content: "Unlock Advanced Characters"
      }
    },
    {
      name: "Power6",
      data: {
        content: "Long - Term Memory"
      }
    }
  ]
}
// 宝石交易规则
export const GEM_TRADE_RULE = {
  name: "Trade Rule",
  list: [
    {
      name: "Rule1",
      data: {
        iconSrc: "subscribe/gem2.png",
        message: "1 gem = 1 message"
      }
    },
    {
      name: "Rule2",
      data: {
        iconSrc: "subscribe/gem2.png",
        message: "50 gems for one character image"
      }
    },
    {
      name: "Rule3",
      data: {
        iconSrc: "subscribe/gem2.png",
        message: "100 gems for one popular character"
      }
    }
  ]
}

// 支付方式开关：legacy(旧流程 buy + onlypay) / crypto(cryptoPay)
export const PAYMENT_SWITCH = {
  name: 'PaymentSwitch',
  method: 'legacy'
}

// 订阅页下载App弹窗开关：enabled 控制进入订阅页是否自动弹出
export const STORE_DOWNLOAD_POPUP = {
  name: 'StoreDownloadPopup',
  enabled: false
}

export const config = reactive({
  PREMIUM_SETMEAL,
  GEM_SETMEAL,
  PREMIUM_POWER_MONTH,
  PREMIUM_POWER_SEMIANNUAL,
  PREMIUM_POWER_YEAR,
  GEM_TRADE_RULE,
  PAYMENT_SWITCH,
  STORE_DOWNLOAD_POPUP,
})
// export const PREMIUM_POWER_WEEK = {
//   name: 'Power',
//   relativeTo: 'Premium',
//   fieldTo: 'WeekSetmeal',
//   list: [
//     {
//       name: 'Power1',
//       data: {
//         content: "Unlimited UItra-Speed Messages",
//       },
//     },
//     {
//       name: 'Power2',
//       data: {
//         content: "Pro Model with 16k Memory",
//       },
//     },
//   ]
// }
/* SubscribePopup页面数据 */
