/* Subscribe页面数据 */
export const PREMIUM_SETMEAL = {
  name: 'Premium',
  list: [
    {
      name: 'YearSetmeal',
      data: {
        title: 'Yearly',
        price: '$39.99',
        pricePerDay: '$0.11/Day',
        duration: 'Per Year',
        unit: '/yr',
        isHot: true,
        lastMessage: 'Forever yours, forever free.'
      },
      interact_data: {
        setmealId: 'com.aismart.chat.yearly'
      }
    },
    {
      name: 'MonthSetmeal',
      data: {
        title: 'Monthly',
        price: '$9.99',
        pricePerDay: '$0.33/Day',
        duration: 'Per Month',
        unit: '/mo',
        isActive: true,
        lastMessage: 'Unlock my heart. no goodbyes.'
      },
      interact_data: {
        setmealId: 'com.aismart.chat.monthly'
      }
    }
    // {
    //   name: 'WeekSetmeal',
    //   data: {
    //     price: '$7.99',
    //     pricePerDay: '$1.14/Day',
    //     duration: 'Per Week',
    //     unit: '/wk',
    //     activeBgColor: 'linear-gradient(180deg, #171520 0%, #594B52 99.44%)',
    //     activeBorderColor: 'linear-gradient(180deg, #AEBFFC 0%, #FECAA4 100%)',
    //     lastMessage: 'Weekly bliss, unlimited access.',
    //   },
    //   interact_data: {
    //     setmealId: 'com.aismart.chat.weekly',
    //   }
    // }
  ]
}

export const GEM_SETMEAL = {
  name: 'Gem',
  list: [
    {
      name: 'Smallest',
      data: {
        price: '$0.99',
        gemCount: '200',
        gemImgSrc: "subscribe/multi_gems1.webp"
      },
      interact_data: {
        setmealId: 'com.aismart.chat.gems1'
      }
    },
    {
      name: 'X-Small',
      data: {
        price: '$2.99',
        gemCount: '600',
        gemImgSrc: "subscribe/multi_gems2.webp"
      },
      interact_data: {
        setmealId: 'com.aismart.chat.gems2'
      }
    },
    {
      name: 'Small',
      data: {
        price: '$4.99',
        gemCount: '1000',
        gemImgSrc: "subscribe/multi_gems3.webp"
      },
      interact_data: {
        setmealId: 'com.aismart.chat.gems3'
      }
    },
    {
      name: 'Medium',
      data: {
        price: '$9.99',
        gemCount: '2000',
        isHot: true,
        showBonus: true,
        bonus: '+1000',
        gemImgSrc: "subscribe/multi_gems4.webp"
      },
      interact_data: {
        setmealId: 'com.aismart.chat.gems4'
      }
    },
    {
      name: 'Large',
      data: {
        price: '$14.99',
        gemCount: '3000',
        showBonus: true,
        bonus: '+2000',
        gemImgSrc: "subscribe/multi_gems5.webp"
      },
      interact_data: {
        setmealId: 'com.aismart.chat.gems5'
      }
    },
    {
      name: 'X-Large',
      data: {
        price: '$24.99',
        gemCount: '5000',
        showBonus: true,
        bonus: '+5000',
        gemImgSrc: "subscribe/multi_gems6.webp"
      },
      interact_data: {
        setmealId: 'com.aismart.chat.gems6'
      }
    }
  ]
}

export const PREMIUM_POWER_MONTH = {
  name: 'Power',
  relativeTo: 'Premium',
  fieldTo: 'MonthSetmeal',
  list: [
    {
      name: 'Power1',
      data: {
        content: "Unlimited UItra-Speed Messages",
        isActive: true
      }
    },
    {
      name: 'Power2',
      data: {
        content: "Pro Model with 16k Memory"
      }
    },
    {
      name: 'Power3',
      data: {
        content: "10 Gems/Day"
      }
    },
    {
      name: 'Power4',
      data: {
        content: "Unlimited Use of Inspiration Replies"
      }
    },
    {
      name: 'Power5',
      data: {
        content: "Unlock Advanced Characters"
      }
    },
    {
      name: 'Power6',
      data: {
        content: "Long-Term Memory"
      }
    }
  ]
}

export const PREMIUM_POWER_YEAR = {
  name: 'Power',
  relativeTo: 'Premium',
  fieldTo: 'YearSetmeal',
  list: [
    {
      name: 'Power1',
      data: {
        content: "Unlimited UItra-Speed Messages",
        isActive: true
      }
    },
    {
      name: 'Power2',
      data: {
        content: "Pro Model with 16k Memory"
      }
    },
    {
      name: 'Power3',
      data: {
        content: "20 Gems/Day"
      }
    },
    {
      name: 'Power4',
      data: {
        content: "Unlimited Use of Inspiration Replies"
      }
    },
    {
      name: 'Power5',
      data: {
        content: "Unlock Advanced Characters"
      }
    },
    {
      name: 'Power6',
      data: {
        content: "Long-Term Memory"
      }
    }
  ]
}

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

export const GEM_TRADE_RULE = {
  name: 'Trade Rule',
  list: [
    {
      name: 'Rule1',
      data: {
        iconSrc: "subscribe/gem2.png",
        message: '1 gem = 1 message'
      }
    },
    {
      name: 'Rule2',
      data: {
        iconSrc: "subscribe/gem2.png",
        message: '50 gems for one character image'
      }
    },
    {
      name: 'Rule3',
      data: {
        iconSrc: "subscribe/gem2.png",
        message: '100 gems for one popular character'
      }
    }
  ]
}

/* SubscribePopup页面数据 */
