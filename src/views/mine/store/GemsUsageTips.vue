<template>
  <div class="gems-usage-tips">
    <div class="title">
      <span class="transColor">{{ props.title }}</span>
    </div>
    <div class="desc">
      <p v-for="item in props.gemUsageTips" :key="item.name">
        <img :src="require(`@/assets/images/${item.data.iconSrc}`)" alt="">
        {{ translateTradeRule(item.data.message) }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

/** Normalize spacing for reliable i18n key lookup */
const normalize = (str: string): string => {
  return str
    .replace(/\s+/g, ' ')
    .replace(/\s*=\s*/g, '=')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s*\(\s*/g, '(')
    .replace(/\s*\)/g, ')')
    .trim()
}

// Normalized English message → i18n key mapping
const TRADE_RULE_I18N_MAP: Record<string, string> = {
  '1 gem=1 message': 'store.tradeRule.gemToMessage',
  '50 gems for one character image': 'store.tradeRule.gemsForCharImage',
  '100 gems for one popular character': 'store.tradeRule.gemsForPopularChar'
}

/** Translate trade rule message using i18n, with fallback to original string */
const translateTradeRule = (message: string): string => {
  const key = TRADE_RULE_I18N_MAP[normalize(message)]
  return key ? t(key) : message
}

const props = defineProps<{
  title: string
  gemUsageTips: {
    name: string
    data: {
      iconSrc: string
      message: string
    }
  }[]
}>()
</script>

<style lang="scss" scoped>
.gems-usage-tips {
  padding-top: 20px;
  border-top: 1px solid #5F576B;

  .title {
    text-align: center;
    margin-bottom: 30px;

    .transColor {
      color: transparent;
      background: linear-gradient(65.61deg, #FFFFFF 9.57%, #B1C3FF 24.62%, #D7C7ED 53.86%, #D6FFFF 87.13%);
      background-clip: text;
      -webkit-background-clip: text;
      font-size: calc(16px + 1vw);
    }
  }

  .desc {
    display: flex;
    flex-direction: column;
    align-items: flex-start;

    p {
      height: 48px;
      font-size: calc(14px + 0.6vw);
      line-height: 48px;

      img {
        max-width: 30px;
        max-height: 30px;
        margin-right: 12px;
      }
    }
  }
}

@media (min-width: 1024px) {
  .gems-usage-tips {
    border-top: none;
    padding-top: 8px;
  }
}

@media (max-width: 767px) {
  .gems-usage-tips {
    padding-top: 20px;
    border:none;
    .title{
      .transColor{
        font-family: 'SF Pro Rounded', sans-serif;
        font-size: 36px;
        font-weight: 510;

      }
    }

    .desc {
      p {
        height: auto;
        font-family: 'SF Pro Rounded', sans-serif;
        font-size: 18px;
        font-weight: 400;
        line-height: 100%;
        color: white;
        img {
          margin-right: 5px;
        }
      }
    }
  }
}
</style>
