<template>
  <div class="create-page content">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu" v-model="isShowSide"></side-menu>

    <main>
      <div v-if="isBelow" class="side-menu-icon" @click="isShowSide = true">
        <img src="@/assets/pic/side-menu.png" alt="" />
      </div>

      <div class="aboutus">
        <div class="aboutus-inner">
          <h2 id="about">{{ t('aboutus.aboutTitle') }}</h2>
          <p>
            {{ t('aboutus.aboutP1') }}
          </p>
          <p>
            {{ t('aboutus.aboutP2') }}
          </p>
          <p>
            {{ t('aboutus.aboutP3') }}
          </p>
          <p>{{ t('aboutus.aboutP4') }}</p>

          <h2 id="terms">{{ t('aboutus.termsTitle') }}</h2>
          <p>
            {{ t('aboutus.termsP1') }}
          </p>
          <p>
            {{ t('aboutus.termsP2') }}
          </p>
          <p>
            {{ t('aboutus.termsP3') }}
          </p>
          <p>
            {{ t('aboutus.termsP4Prefix') }}
            <a href="mailto:support@soultalk.cc">support@soultalk.cc</a>
            .
          </p>

          <h2 id="privacy">{{ t('aboutus.privacyTitle') }}</h2>
          <p>
            {{ t('aboutus.privacyP1') }}
          </p>
          <p>
            {{ t('aboutus.privacyP2') }}
          </p>
          <p>
            {{ t('aboutus.privacyP3') }}
          </p>
          <p>
            {{ t('aboutus.privacyP4Prefix') }}
            <a href="mailto:support@soultalk.cc">support@soultalk.cc</a>
            .
          </p>

          <h2 id="safety">{{ t('aboutus.safetyTitle') }}</h2>
          <p>
            {{ t('aboutus.safetyP1') }}
          </p>
          <p>
            {{ t('aboutus.safetyP2Prefix') }}
            <a href="mailto:report@soultalk.cc">report@soultalk.cc</a>
            .
          </p>

          <h2 id="refund">{{ t('aboutus.refundTitle') }}</h2>
          <p>
            {{ t('aboutus.refundP1') }}
          </p>
          <p>
            {{ t('aboutus.refundP2') }}
          </p>
          <p>
            {{ t('aboutus.refundP3') }}
          </p>
          <p>
            {{ t('aboutus.refundP4') }}
          </p>
          <p>
            {{ t('aboutus.refundP5') }}
          </p>
          <p>
            {{ t('aboutus.refundP6') }}
          </p>
          <p>
            {{ t('aboutus.refundP7Prefix') }}
            <a href="mailto:support@soultalk.cc">support@soultalk.cc</a>
          </p>
          <p>
            {{ t('aboutus.refundP8') }}
          </p>

          <h2>{{ t('aboutus.contactsTitle') }}</h2>
          <p>{{ t('aboutus.addressLabel') }} 19 Hing Yip St, Kwun Tong, Hong Kong</p>
          <p>{{ t('aboutus.emailLabel') }} support@soultalk.cc</p>

          <p id="copyright">© {{ currentYear }} SoulTalk. {{ copyrightSuffix }}</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useMediaQuery } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
const isShowSide = ref(false)
const { t } = useI18n()
const currentYear = new Date().getFullYear()

const copyrightSuffix = computed(() => {
  const raw = t('aboutus.copyright', { year: currentYear }) || ''
  return raw.replace(/^©\s*(?:\d{4}|\{year\})\s*SoulTalk\.\s*/i, '').trim()
})

useSetFontSize()

const isBelow = useMediaQuery('(max-width: 767px)')
// import { useRoute } from 'vue-router'

// onMounted(() => {
//   const route = useRoute()
//   console.log('Current route:', route.path)

//   const lastPart = route.path.split('/').pop()
//   // Scroll to the section with the ID matching the last part of the route path
//   const section = document.getElementById(lastPart)
//   if (section) {
//     console.log(`Scrolling to section with ID: ${lastPart}`)
//     section.scrollIntoView({ behavior: 'smooth' })
//   } else {
//     console.warn(`Section with ID '${lastPart}' not found.`)
//   }
// })

</script>

<style lang="scss" scoped>
  .create-page {
    display: flex;
    background-color: #20182e;

    .sidebar-mask {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background-color: rgba(0, 0, 0, 0.5); /* 半透明黑色背景 */
      z-index: 98; /* 比侧边栏(99)低，比内容高 */
      animation: fadeIn 0.3s ease;
    }

    main {
      width: 100%;
      padding: 0 20px 0 20px;
      position: relative;

      .side-menu-icon {
        height: 70px;
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        background-color: #20182e;
        display: flex;
        align-items: center;

        img {
          margin-left: 20px;
          width: 24px;
          height: 24px;
        }

        &:dir(rtl) img {
          margin-left: 0;
          margin-right: 20px;
        }
      }

      header {
        width: 100%;
        height: 386px;
        margin-bottom: 24px;
        margin-top: 30px;
        background-image: url('@/assets/pic/create-topimg.png');
        background-size: cover;
        background-repeat: no-repeat;
        position: relative;

        .create-btn {
          width: 60px;
          height: 60px;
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

    .aboutus {
      margin-left: 200px;
      &:dir(rtl) {
        margin-left: unset;
        margin-right: 200px;
      }
      padding-top: 75px;
      box-sizing: border-box;
      display: flex;
      justify-content: center;
      align-items: center;

      .aboutus-inner {
        max-width: 800px;
        text-align: start;
        background: white;
        padding: 40px;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);

        h2 {
          margin-bottom: 20px;
          font-size: 24px;
          color: #333;
        }

        p {
          margin-bottom: 15px;
          font-size: 16px;
          color: #666;
        }

        a {
          color: #000000;
          text-decoration: none;
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-page {
      .aboutus {
        margin-left: 0;
        &:dir(rtl) {
          margin-right: 0;
        }
      }
    }
  }
</style>
<!-- This is a simple "About Us" page for a Vue.js application. It includes a title and some placeholder text. -->
