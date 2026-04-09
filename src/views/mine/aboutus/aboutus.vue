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
          <h2 id="about">About Us</h2>
          <p>
            By creating a unique and engaging AI companionship experience, our goal is to connect people with AI in a way that feels
            natural and fulfilling.
          </p>
          <p>
            Whether you are looking for a friendly chat, emotional support, or just someone to share
            your thoughts with, SoulTalk is here for you.
          </p>
          <p>
            We believe in the power of AI to enhance human connections and provide a platform where
            everyone can find companionship and understanding.
          </p>
          <p>Thank you for choosing SoulTalk. We look forward to being a part of your journey!</p>

          <h2 id="terms">Terms of Use</h2>
          <p>
            By using our AI companionship services, you agree to comply with our terms of use. These
            terms are designed to ensure a safe and respectful environment for all users.
          </p>
          <p>
            Users are expected to engage in conversations that are respectful and appropriate. Any
            form of harassment, hate speech, or illegal activity is strictly prohibited.
          </p>
          <p>
            We reserve the right to monitor conversations and take necessary actions, including
            account suspension or termination, to maintain a positive user experience.
          </p>
          <p>
            For more details on our terms of use, please visit our website or contact us at
            <a href="mailto:support@soultalk.cc">support@soultalk.cc</a>
            .
          </p>

          <h2 id="privacy">Privacy Policy</h2>
          <p>
            We are committed to ensuring that our AI companionship services comply with all
            applicable laws and regulations. We prioritize user safety, privacy, and ethical
            standards in all our operations.
          </p>
          <p>
            Our AI systems are designed to respect user privacy and confidentiality. We do not store
            personal conversations or data without explicit user consent.
          </p>
          <p>
            We continuously monitor and update our systems to ensure compliance with evolving legal
            standards and best practices in AI ethics.
          </p>
          <p>
            For any questions or concerns regarding our compliance practices, please contact us at
            <a href="mailto:support@soultalk.cc">support@soultalk.cc</a>
            .
          </p>

          <h2 id="safety">Safety</h2>
          <p>
            We are dedicated to providing a safe and secure environment for all our users. 
            Our AI companionship services are designed with safety in mind, 
            and we have implemented various measures to protect our users. However, we also rely on our users to help us maintain a safe community.
          </p>
          <p>
            For any safety concerns, please contact us immediately at
            <a href="mailto:report@soultalk.cc">report@soultalk.cc</a>
            .
          </p>

          <h2 id="refund">Refund Policy</h2>
          <p>
            We strive to provide a satisfactory experience for all our users. If you are not
            satisfied with our AI companionship services, you may request a refund within 7 days of
            purchase.
          </p>
          <p>
            Please kindly be reminded that we only refund the services and virtual currencies that
            you have not consumed in our website. All virtual currencies that have been consumed are
            non-refundable.
          </p>
          <p>
            Refunds are available for purchases made through our official website or authorized
            platforms. Refund requests must be made within 7 days of the purchase date.
          </p>
          <p>
            To be eligible for a refund, you must provide proof of purchase and a valid reason for
            the request. Refunds will only be issued if the request meets our refund criteria.
          </p>
          <p>
            Refunds will not be granted for purchases made through third-party platforms or for
            services that have been fully consumed.
          </p>
          <p>
            Refunds will be processed to the original payment method used at the time of purchase.
            Please allow 3-5 business days for the refund to reflect in your account.
          </p>
          <p>
            To initiate a refund, please contact our support team at
            <a href="mailto:support@soultalk.cc">support@soultalk.cc</a>
          </p>
          <p>
            We appreciate your understanding and support as we continue to improve our services.
          </p>

          <h2>Contacts</h2>
          <p>Address: 19 Hing Yip St, Kwun Tong, Hong Kong</p>
          <p>Email: support@soultalk.cc</p>

          <p id="copyright">© 2025 SoulTalk. All Rights Reserved</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
  import { useSetFontSize } from '@/hook/useSetFontSize'
  import { useMediaQuery } from '@vueuse/core'
  import { ref } from 'vue'
  const isShowSide = ref(false)

  useSetFontSize()

  const isBelow = useMediaQuery('(max-width: 767px)')
  import { onMounted } from 'vue'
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

  onMounted(() => {
    document.getElementById('copyright').innerText = `© ${new Date().getFullYear()} SoulTalk. All Rights Reserved`
  })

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
      padding-top: 75px;
      box-sizing: border-box;
      display: flex;
      justify-content: center;
      align-items: center;

      .aboutus-inner {
        max-width: 800px;
        text-align: left;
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
      }
    }
  }
</style>
<!-- This is a simple "About Us" page for a Vue.js application. It includes a title and some placeholder text. -->
