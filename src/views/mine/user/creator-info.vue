<template>
  <div class="creator-page" :class="{ 'creator-page--center': isSelfProfile }">
    <!-- 个人中心手机端：复用全局的侧边菜单抽屉，顶部栏的汉堡按钮可正常打开 -->
    <side-menu v-if="isBelow" class="sidebar-menu" v-model="isShowSide"></side-menu>

    <!-- 个人中心的顶部导航：直接复用全局的消息栏组件 -->
    <TopMessage v-if="isSelfProfile" @showSideMenu="isShowSide = true" />

    <div class="creator-shell" :class="{ 'creator-shell--center': isSelfProfile }">
      <!-- 个人中心左侧栏：资料卡 + 宝石卡（只有本人主页显示） -->
      <aside class="creator-side" v-if="isSelfProfile">
        <section class="side-card side-card-profile">
          <!-- 回退：固定回首页（产品要求，不按来源页 / 历史记录兜底） -->
          <button
            type="button"
            class="side-back pointer"
            :aria-label="t('creatorPage.back')"
            :title="t('creatorPage.back')"
            @click="goBackToHome"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 4.8 7.8 12 15 19.2" />
            </svg>
          </button>

          <!-- 点头像更换头像：和顶部消息栏是同一份用户资料 -->
          <div
            class="side-avatar pointer"
            role="button"
            tabindex="0"
            :aria-label="t('menu.changeAvatar')"
            :title="t('menu.changeAvatar')"
            @click="changeAvatar"
            @keydown.enter.prevent="changeAvatar"
            @keydown.space.prevent="changeAvatar"
          >
            <!-- 没有头像时和右上角（top-message.vue）用同一个默认头像，不再显示名字首字母占位 -->
            <img :src="creator.avatar || user?.avatar || userAvatar" alt="" />
          </div>

          <!-- 点名字改名字：Enter 保存、Esc 取消、失焦保存，和顶部消息栏一致 -->
          <input
            v-if="editingName"
            ref="nameInputRef"
            v-model="nameInput"
            class="side-name-input"
            type="text"
            maxlength="30"
            :placeholder="t('menu.namePlaceholder')"
            @keydown.enter.prevent="saveNameOnEnter"
            @keyup.esc="cancelEditName"
            @blur="saveName"
          />
          <h1
            v-else
            class="side-name pointer"
            :title="t('menu.editName')"
            @click="startEditName"
          >
            <!-- 铅笔小图标：提示这个名字可以点击修改 -->
            <svg class="side-name-edit-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
              <path d="M14.5 6.5l3 3" />
            </svg>
            <span class="side-name-text">{{ creator.name }}</span>
          </h1>

          <!-- 未订阅时展示升级入口，和顶部栏 / 侧边栏的「升級 Pro」保持一致 -->
          <button
            v-if="!isPro"
            type="button"
            class="side-pro pointer"
            @click="goStore"
          >
            <svg class="side-pro-crown" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M3 7.2l4.4 3.4L12 4l4.6 6.6L21 7.2l-1.7 11.3H4.7L3 7.2z" />
            </svg>
            {{ t('chat.getPro') }}
          </button>
          <!-- 已订阅：显示当前方案，和右上角（top-message.vue 头像下拉里的 .pro）
               同一套文案与配色，不再是一片空白 -->
          <div
            v-else
            class="side-pro-plan pointer"
            @click="goStore"
          >
            {{ planDisplayName }}
          </div>

          <div class="side-divider" aria-hidden="true"></div>

          <div class="side-stats">
            <!-- 只有自己的主页才可点击，点开已关注列表 -->
            <div
              class="side-stat stat-clickable pointer"
              role="button"
              tabindex="0"
              @click="openFollowDialogFromStat('following')"
              @keydown.enter.prevent="openFollowDialogFromStat('following')"
              @keydown.space.prevent="openFollowDialogFromStat('following')"
            >
              <span class="side-stat-value">{{ formatCount(stats.following) }}</span>
              <span class="side-stat-label">{{ t('creatorPage.followed') }}</span>
            </div>
            <div class="side-stat-divider" aria-hidden="true"></div>
            <!-- 只有自己的主页才可点击，点开粉丝列表 -->
            <div
              class="side-stat stat-clickable pointer"
              role="button"
              tabindex="0"
              @click="openFollowDialogFromStat('followers')"
              @keydown.enter.prevent="openFollowDialogFromStat('followers')"
              @keydown.space.prevent="openFollowDialogFromStat('followers')"
            >
              <span class="side-stat-value">{{ formatCount(stats.fans) }}</span>
              <span class="side-stat-label">{{ t('creatorPage.fans') }}</span>
            </div>
          </div>
        </section>

        <!-- 宝石卡：余额 + 购买 / 免费领取入口 -->
        <section class="side-card side-card-gems">
          <div class="gems-row">
            <!-- 钻石图标和顶部消息栏用同一张图 -->
            <img class="gems-icon" src="@/assets/pic/coinsIcn.png" alt="" />
            <span class="gems-label">{{ t('creatorPage.gems') }}</span>
            <span class="gems-value">{{ userGems }}</span>
          </div>
          <button type="button" class="gems-buy pointer" @click="goStore">
            <span>{{ t('creatorPage.purchase') }}</span>
            <svg class="gems-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 5.5 15.5 12 9 18.5" />
            </svg>
          </button>
          <button type="button" class="gems-free pointer" @click="setStore.showBenefits = true">
            <svg class="gems-gift" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M20 8h-1.5a3 3 0 0 0-2.6-4.5c-1.3 0-2.3.8-3.9 2.4-1.6-1.6-2.6-2.4-3.9-2.4A3 3 0 0 0 5.5 8H4a1 1 0 0 0-1 1v2.6h8V8h2v3.6h8V9a1 1 0 0 0-1-1zM11 19v-6.4H4V19a1 1 0 0 0 1 1h6zm2 1h6a1 1 0 0 0 1-1v-6.4h-7V20z" />
            </svg>
            <span>{{ t('creatorPage.claimFreeGems') }}</span>
            <svg class="gems-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 5.5 15.5 12 9 18.5" />
            </svg>
          </button>
        </section>
      </aside>

      <div class="creator-main">
      <!-- 顶部操作栏：返回（别人的主页才有） -->
      <header class="creator-header" v-if="!isSelfProfile">
        <button
          type="button"
          class="header-icon header-icon-back pointer"
          :aria-label="t('creatorPage.back')"
          @click="goBack"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 4.8 7.8 12 15 19.2" />
          </svg>
        </button>
      </header>

      <!-- 创作者资料 -->
      <section class="creator-profile" v-if="!isSelfProfile">
        <div class="creator-avatar">
          <img v-if="creator.avatar" :src="creator.avatar" alt="" />
          <span v-else class="creator-avatar-fallback" aria-hidden="true">{{ creatorInitial }}</span>
        </div>
        <h1 class="creator-name" :title="creator.name">{{ creator.name }}</h1>
      </section>

      <!-- 关注数据 + 关注按钮 -->
      <section class="creator-summary" v-if="!isSelfProfile">
        <div class="summary-stats">
          <!-- 只有自己的主页才可点击，点开已关注列表；别人的主页点击不弹框、也不发请求 -->
          <div
            class="stat"
            :class="{ 'stat-clickable pointer': isSelfProfile }"
            :role="isSelfProfile ? 'button' : null"
            :tabindex="isSelfProfile ? 0 : null"
            @click="openFollowDialogFromStat('following')"
            @keydown.enter.prevent="openFollowDialogFromStat('following')"
            @keydown.space.prevent="openFollowDialogFromStat('following')"
          >
            <span class="stat-value">{{ formatCount(stats.following) }}</span>
            <span class="stat-label">{{ t('creatorPage.followed') }}</span>
          </div>
          <!-- 只有自己的主页才可点击，点开粉丝列表；别人的主页点击不弹框、也不发请求 -->
          <div
            class="stat"
            :class="{ 'stat-clickable pointer': isSelfProfile }"
            :role="isSelfProfile ? 'button' : null"
            :tabindex="isSelfProfile ? 0 : null"
            @click="openFollowDialogFromStat('followers')"
            @keydown.enter.prevent="openFollowDialogFromStat('followers')"
            @keydown.space.prevent="openFollowDialogFromStat('followers')"
          >
            <span class="stat-value">{{ formatCount(stats.fans) }}</span>
            <span class="stat-label">{{ t('creatorPage.fans') }}</span>
          </div>
        </div>
        <button
          v-if="!isOfficial && !isSelfProfile"
          type="button"
          class="follow-btn"
          :class="{ 'is-following': isFollowing }"
          :disabled="followPending"
          @click="toggleFollow"
        >
          {{ isFollowing ? t('creatorPage.followed') : t('creatorPage.follow') }}
        </button>
      </section>

      <!-- 个人中心：我的人设（第一个是新增入口，和创作中心的「我的人设」一致） -->
      <section class="persona-block" v-if="isSelfProfile">
        <header class="persona-head">
          <h2 class="persona-title">{{ t('creatorPage.personaTitle') }}</h2>
          <button type="button" class="persona-view-all pointer" @click="goCreateCenter">
            <span>{{ t('creatorPage.viewAll') }}</span>
            <svg class="persona-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 5.5 15.5 12 9 18.5" />
            </svg>
          </button>
        </header>

        <!-- 除了滚轮 / 触控板，这里还支持按住鼠标左右拖动 -->
        <div
          ref="personaRowRef"
          class="persona-row"
          :class="{ 'is-dragging': personaDragging }"
          @pointerdown="onPersonaDragStart"
          @click.capture="onPersonaRowClickCapture"
        >
          <button
            type="button"
            class="persona-item persona-item-add pointer"
            @click="goCreatePersona"
          >
            <span class="persona-thumb persona-thumb-add" aria-hidden="true">+</span>
            <span class="persona-name">{{ t('create.add') }}</span>
          </button>
          <!-- 卡片本体是 div + role=button：里面要再放一个删除按钮，
               和同一个页面里角色卡片（div + 内部 button）的结构保持一致 -->
          <div
            role="button"
            tabindex="0"
            class="persona-item pointer"
            v-for="item in sortedPersonaList"
            :key="item.uuid || item.character_id || item.name"
            :title="item.name"
            @click="editPersona(item)"
            @keydown.enter.prevent="editPersona(item)"
            @keydown.space.prevent="editPersona(item)"
          >
            <span class="persona-thumb">
              <img
                v-if="personaCoverOf(item)"
                :src="personaCoverOf(item)"
                alt=""
                draggable="false"
                loading="lazy"
                decoding="async"
              />
              <span v-else class="persona-thumb-fallback" aria-hidden="true">{{ initialOf(item.name) }}</span>
            </span>
            <span class="persona-name">{{ item.name }}</span>
            <!-- 右上角删除：和创作中心「我的人设」一致 —— 默认人设不给删，直接不渲染按钮 -->
            <button
              v-if="!item.is_default"
              type="button"
              class="persona-remove pointer"
              :disabled="personaRemovingId === personaIdOf(item)"
              :aria-label="t('common.delete')"
              :title="t('common.delete')"
              @click.stop="removePersona(item)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M10 11v6M14 11v6" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <!-- 内容分页：角色 / 相册（仅本人）/ 收藏 / 已喜歡 -->
      <nav class="creator-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="tab-item"
          :class="{ active: activeTab === tab.key }"
          @click="switchTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </nav>

      <!-- 卡片区域：桌面端个人中心里这一块自己滚动，左侧资料卡固定 -->
      <div class="creator-content">
      <!-- 角色卡片列表 -->
      <section class="creator-grid" v-if="showSkeleton || characters.length">
        <template v-if="showSkeleton">
          <div class="char-card is-skeleton" v-for="index in 4" :key="`skeleton-${index}`"></div>
        </template>
        <!-- 相册：纯媒体网格。点图片进灯箱预览，点视频进全屏播放 -->
        <template v-else-if="activeTab === 'album'">
          <div
            class="album-cell pointer"
            :class="{ 'is-video-playing': hoverVideoCardId === card.clientId }"
            v-for="(card, index) in albumCards"
            :key="card.clientId || index"
            @click="openAlbumCard(card)"
            @mouseenter="playAlbumVideo(card, $event)"
            @mouseleave="stopAlbumVideo(card, $event)"
          >
            <template v-if="card.mediaType === MEDIA_TYPE.VIDEO">
              <video
                class="album-cover"
                v-if="card.resultUrl"
                :src="card.resultUrl"
                :poster="card.posterUrl || ''"
                preload="metadata"
                muted
                playsinline
                loop
                aria-hidden="true"
              ></video>
              <img
                class="album-cover"
                v-else-if="card.posterUrl"
                :src="card.posterUrl"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span class="album-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </template>
            <img
              class="album-cover"
              v-else-if="albumCoverOf(card)"
              :src="albumCoverOf(card)"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div v-if="card.paid === false" class="album-paid-overlay">
              <UnlockBadge class="album-paid-unlock-badge" />
              <span>{{ $t('chat.getPro') }}</span>
            </div>
            <!-- 本人主页才给删除入口：垃圾桶图标，点它只删除，不影响点卡片预览 -->
            <button
              v-if="isSelfProfile"
              type="button"
              class="card-action"
              :class="cardActionClass"
              :disabled="cardActionPending === cardKeyOf(card)"
              :aria-label="cardActionLabel"
              :title="cardActionLabel"
              @click.stop="onCardAction(card)"
            >
              <svg :viewBox="cardActionIconViewBox" aria-hidden="true" focusable="false">
                <path :d="cardActionIconPath" />
              </svg>
            </button>
          </div>
        </template>
        <template v-else>
          <div
            class="char-card pointer"
            v-for="(item, index) in characters"
            :key="item.uuid || item.character_id || index"
            @click="openCharacter(item)"
          >
            <img
              class="char-cover"
              v-if="coverOf(item)"
              :src="coverOf(item)"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div class="char-mask"></div>
            <!-- 本人主页才给操作入口：角色用垃圾桶删除，收藏 / 已喜歡用高亮的收藏 / 喜歡图标取消 -->
            <button
              v-if="isSelfProfile"
              type="button"
              class="card-action"
              :class="cardActionClass"
              :disabled="cardActionPending === cardKeyOf(item)"
              :aria-label="cardActionLabel"
              :title="cardActionLabel"
              @click.stop="onCardAction(item)"
            >
              <!-- 角色 = 垃圾桶删除，收藏 / 已喜歡 = 各自的收藏 / 喜歡图标 -->
              <svg :viewBox="cardActionIconViewBox" aria-hidden="true" focusable="false">
                <path :d="cardActionIconPath" />
              </svg>
            </button>
            <div class="char-info">
              <div class="char-title">{{ item.name }}</div>
              <div class="char-meta">
                <!-- 别人的主页保持原样：喜欢数 + 聊天数 + 浏览 -->
                <span class="meta-item" v-if="!isSelfProfile">
                  <svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path
                      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                    />
                  </svg>
                  {{ formatCount(likesOf(item)) }}
                </span>
                <!-- 个人中心卡片下面展示聊天数，不再展示喜欢数 -->
                <span class="meta-item">
                  <svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M20 2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4v3.2L13.2 18H20a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
                  </svg>
                  {{ formatCount(chatsOf(item)) }}
                </span>
                <svg class="meta-eye" v-if="!isSelfProfile" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 5.5c-4.9 0-8.5 4.3-8.5 6.5s3.6 6.5 8.5 6.5 8.5-4.3 8.5-6.5-3.6-6.5-8.5-6.5z" />
                  <circle cx="12" cy="12" r="2.6" />
                </svg>
              </div>
            </div>
          </div>
        </template>
      </section>

      <div class="creator-empty" v-else-if="!isLoading">
        <!-- 本人主页、且「角色」列表为空：和创作中心的空状态保持一致
             （同一张插画 + 同一句文案，文案里的「建立 / Create」就是去创建角色的入口，
             跳转口径同创作中心的 clickCreate）。 -->
        <template v-if="isSelfProfile && activeTab === 'roles'">
          <div class="creator-empty-img">
            <img src="@/assets/pic/creat-default.png" alt="" />
          </div>
          <div class="creator-empty-text">
            {{ t('create.wantCompanionPrefix') }}
            <span class="pointer" @click="goCreateCharacter">{{ t('create.create') }}</span>
            {{ t('create.firstCharacterSuffix') }}
          </div>
        </template>
        <span v-else>{{ t('creatorPage.empty') }}</span>
      </div>

      <!-- 包一层容器：用来覆盖 Sentinel 组件自带的状态底色 -->
      <div class="creator-sentinel-wrap">
        <Sentinel
          :hasMore="hasMore"
          :isLoading="isLoading"
          :setIsLoading="setIsLoading"
          :loadMore="loadMore"
        >
          <template #default="{ hasMore: sentinelHasMore }">
            <div class="creator-sentinel">
              <div class="sentinel-loading" v-if="isLoading"></div>
              <div class="sentinel-end" v-else-if="!sentinelHasMore && characters.length">
                {{ t('home.noMoreData') }}
              </div>
            </div>
          </template>
        </Sentinel>
      </div>
      </div>
      </div>
    </div>

    <!-- 已关注 / 粉丝列表弹框：两个列表共用一套结构，只在标题和右侧按钮状态上区分 -->
    <!-- 只在「自己主页」显示：点击列表里的用户跳转到别人主页时，isSelfProfile 会变为 false，
         弹框自动隐藏；回退回来后 isSelfProfile 恢复 true，弹框重新显示，不需要手动关再开。
         用 visibility 隐藏（而不是 v-if 条件销毁）避免回退时重建 DOM 触发 opacity 入场动画，
         导致先闪一下背后的个人主页。 -->
    <div
      class="follow-dialog"
      v-if="followDialog.visible"
      :class="{ 'follow-dialog--hidden': !isSelfProfile }"
      @wheel="onFollowDialogWheel"
    >
      <!-- 内容宽度与主页保持一致：max-width 640 + 左右 16 内边距 -->
      <div class="follow-dialog-panel">
        <header class="follow-dialog-header">
          <button
            type="button"
            class="header-icon header-icon-back pointer"
            :aria-label="t('creatorPage.back')"
            @click="closeFollowDialog"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 4.8 7.8 12 15 19.2" />
            </svg>
          </button>
          <h2 class="follow-dialog-title">{{ followDialogTitle }}</h2>
        </header>

        <div ref="followDialogBodyRef" class="follow-dialog-body" @scroll="onFollowListScroll">
          <!-- 点整行进该用户的创作者主页；右侧关注按钮用 .stop 单独处理，不影响跳转 -->
          <div
            class="follow-row"
            :class="{ 'follow-row-clickable pointer': item.userId }"
            :role="item.userId ? 'link' : null"
            :tabindex="item.userId ? 0 : null"
            v-for="item in followDialog.list"
            :key="item.userId"
            @click="openUserProfile(item)"
            @keydown.enter.prevent="openUserProfile(item)"
            @keydown.space.prevent="openUserProfile(item)"
          >
            <div class="follow-avatar">
              <img v-if="item.avatar" :src="item.avatar" alt="" loading="lazy" decoding="async" />
              <span v-else class="follow-avatar-fallback" aria-hidden="true">{{ initialOf(item.name) }}</span>
            </div>
            <div class="follow-info">
              <div class="follow-name" :title="item.name">{{ item.name }}</div>
              <div class="follow-meta">{{ t('creatorPage.fansCount', { count: formatCount(item.followers) }) }}</div>
            </div>
            <!-- 自己不会出现在关注 / 粉丝列表里，这里仍挡一层避免误关注自己 -->
            <button
              v-if="item.userId && item.userId !== followerId"
              type="button"
              class="follow-action-btn"
              :class="{ 'is-following': item.subscribed }"
              :disabled="item.pending"
              @click.stop="toggleItemFollow(item)"
            >
              {{ item.subscribed ? t('creatorPage.followed') : t('creatorPage.follow') }}
            </button>
          </div>

          <div class="follow-dialog-status">
            <div class="follow-dialog-loading" v-if="followDialog.loading"></div>
            <div class="follow-dialog-empty" v-else-if="followDialog.loaded && !followDialog.list.length">
              {{ t('creatorPage.empty') }}
            </div>
            <div class="follow-dialog-end" v-else-if="followDialog.loaded && !followDialog.hasMore">
              {{ t('home.noMoreData') }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 相册图片预览：灯箱支持缩放 / 左右切换 -->
    <vue-easy-lightbox
      :visible="albumLightboxVisible"
      :index="albumLightboxIndex"
      :imgs="albumLightboxImages"
      @hide="albumLightboxVisible = false"
      style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
    ></vue-easy-lightbox>

    <!-- 相册视频预览：复用生成结果的全屏播放器 -->
    <GenerationPreview
      :task="albumVideoTask"
      :open="Boolean(albumVideoTask)"
      @close="albumVideoTask = null"
    />

    <!-- 更换头像的裁剪弹窗（与顶部消息栏同一套流程） -->
    <ImgCorpper
      v-model:dialogVisibleCorpper="avatarDialogVisible"
      :imgUrl="avatarImgUrl"
      @confirm="avatarConfirm"
    />
  </div>
</template>

<script setup>
import Sentinel from '@/components/Sentinel.vue'
import TopMessage from '@/components/mine/top-message.vue'
import SideMenu from '@/views/frontend/layouts/side-menu.vue'
import ImgCorpper from '@/components/mine/img-corpper.vue'
import GenerationPreview from '@/views/frontend/pages/ai-creation/components/GenerationPreview.vue'
import userAvatar from '@/assets/pic/user_avatar.png'
import { enterCharacterChatPage } from '@/shared/char.ts'
import { clearInteractionIntent, ensureInteractionHydrated, markInteractionIntent, submitCharacterInteraction } from '@/shared/characterInteraction'
import {
  clearFollowIntent,
  clearFollowCountPending,
  FOLLOW_SETTLE_WINDOW_MS,
  markFollowCountPending,
  markFollowIntent,
  readFollowedCreatorMap,
  readFollowIntent,
  readFollowedAtMap,
  resolveFollowState
} from '@/shared/creatorFollowIntent'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import {
  deleteOcCharacter,
  follow,
  getAiCreationHistory,
  getCharacterCollection,
  getCreatorProfile,
  getFollowersList,
  getFollowingList,
  unfollow,
  updateUserInfo
} from '@/utils/api'
import { safeBackNavigate } from '@/utils/navigation-back'
import { getStorePath } from '@/utils/storeEntry'
import { resolveTieredPlanParts } from '@/utils/subscriptionPlans'
import UnlockBadge from '@/components/mine/unlock-badge.vue'
import { base64ToFile } from '@/utils/global'
import { clearPersonaFromAllConversations, refreshPersonaListCache, sortPersonaList } from '@/utils/chatPersona'
import { localizeInternalPath, resolveSupportedLanguage } from '@/i18n'
import {
  MEDIA_TYPE,
  mergeLocalAndRemoteHistoryCards,
  normalizeHistoryCard
} from '@/utils/aiCreation/aiCreationModels'
import {
  filterDeletedGeneratedMedia,
  markGeneratedMediaDeleted,
  readUserGeneratedMediaCards
} from '@/utils/aiCreation/generatedMediaSync'
import { useFileDialog, useMediaQuery } from '@vueuse/core'
import { ElLoading, ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const characterStore = useCharacterInfo()
const { chatArr } = storeToRefs(characterStore)
const mainStore = useMainStore()
const { user } = storeToRefs(mainStore)
const setStore = settingStore()
// 手机端（和全局其它页面同一个断点）：控制侧边菜单抽屉
const isBelow = useMediaQuery('(max-width: 767px)')
const isShowSide = ref(false)

// 从上个页面带过来的资料，先渲染出来避免白屏；接口返回后再覆盖。
const readQueryText = (value) => (typeof value === 'string' ? value : '')

// 路由参数 userId 是主页所属用户的 user_id（别人主页 = 创作者 user_id）。
// query 里的 characterId 是来源角色 id，仅供「创作者资料」接口使用。
const creatorId = computed(() => String(route.params.userId || ''))
const sourceCharacterId = computed(() => readQueryText(route.query.characterId))
// 关注接口的 followerId 要和 characterGroups 的 userId 一致：当前登录用户的 user_id
const followerId = computed(() => String(user.value?.user_id || ''))
// characterCollection 的 userId 也传当前登录用户 user_id（与 characterGroups 的约定一致）
const viewerId = followerId
// 进的是自己的主页：不需要关注按钮
const isSelfProfile = computed(() =>
  Boolean(followerId.value) && followerId.value === creatorId.value
)

const creator = ref({
  name: readQueryText(route.query.name),
  avatar: readQueryText(route.query.avatar)
})
const stats = ref({ following: 0, fans: 0 })
const isFollowing = ref(false)
const isOfficial = ref(false)
const followPending = ref(false)
// 关注状态版本号：用户每点一次关注 / 取关就 +1。
// 「用我的关注列表后台核对状态」是异步的，结果回来时如果版本已经变了，
// 说明用户在这段时间里又点过按钮了，那次核对基于的是旧快照，必须整份丢弃，
// 否则会把用户刚点出来的状态（比如刚取关）又覆盖回「已关注」。
let followActionVersion = 0

// 个人中心左侧资料卡：宝石余额与订阅状态都取当前登录用户
const isPro = computed(() => Boolean(user.value?.product))
const userGems = computed(() => Number(user.value?.gems) || 0)
// 去商店（购买宝石 / 订阅）：带上 returnTo，店铺页的返回按钮（以及支付流程走完后的返回）
// 都回到个人中心，而不是落到历史兜底逻辑挑出来的别的页面。
const goStore = () => {
  router.push({ path: getStorePath(), query: { returnTo: route.fullPath } })
}
// 已订阅时显示的方案名：口径和右上角（top-message.vue）完全一致 ——
// user.product 形如 com.aismart.webchat.monthly，取最后一段查多语言 key，
// 没有对应 key 的产品回退成产品名。
const PRODUCT_PLAN_I18N_KEYS = {
  sum3: 'newUserOffers.weeklyPro',
  trial_week: 'newUserOffers.weeklyPro',
  weekly: 'newUserOffers.weeklyPro',
  monthly: 'store.setmeal.monthly',
  semiannually: 'store.setmeal.semiannually',
  yearly: 'store.setmeal.yearly'
}
const productId = computed(() =>
  String(user.value?.product || '').trim().toLowerCase().split('.').pop() || ''
)
const productPlanKey = computed(() => PRODUCT_PLAN_I18N_KEYS[productId.value] || '')
const productPlanFallback = computed(() =>
  productId.value ? productId.value[0].toUpperCase() + productId.value.slice(1) : ''
)
// 新版两段式产品按档位 + 周期本地化；旧版仍用产品后缀映射。
const planDisplayName = computed(() => {
  const parts = resolveTieredPlanParts(user.value?.product)
  if (parts) {
    return `${t(`store.plan.tier.${parts.tier}`)} ${t(`store.plan.period.${parts.period}`)}`
  }
  return `${productPlanKey.value ? t(productPlanKey.value) : productPlanFallback.value} ${t('menu.plan')}`
})

// ---- 个人中心：我的人设 ----
// 和创作中心「我的人设」用同一个接口（characterCollection type 3），列表接口的
// userId 同样传当前登录用户 user_id。
const PERSONA_COLLECTION_TYPE = 3
const personaList = ref([])

const personaCoverOf = (item) =>
  item?.avatar || item?.cover || item?.webp_cover || item?.thumbnail_cover || ''

// 顺序必须和创作中心「我的人设」一致：默认人设排在最前，其余维持接口返回的顺序。
// 创作中心里「设为默认人设」会把那个人设顶到最前（见 creation.vue 的 sortedPersonaList），
// 这里用同一条规则，进去个人中心时重新拉一次列表，顺序就跟着一起变，两处不会对不上。
// 顺序必须和创作中心「我的人设」一致：默认人设排在最前，
// 其余按最近修改时间从新到旧（刚编辑保存的人设紧跟预设人设）。
const sortedPersonaList = computed(() => sortPersonaList(personaList.value))

const fetchPersonaList = async() => {
  const targetUserId = String(user.value?.user_id || creatorId.value || '')
  if (!targetUserId) return
  try {
    const res = await getCharacterCollection({
      userId: targetUserId,
      type: PERSONA_COLLECTION_TYPE,
      page: 1
    })
    personaList.value = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
  } catch (error) {
    console.error('[creator-info] 获取我的人设失败:', error)
    personaList.value = []
  }
}

// ---- 我的人设：按住鼠标左右拖动 ----
// 触屏 / 触控板的横向滚动是浏览器原生行为，这里只接管鼠标按下拖动。
// 注意不能用 setPointerCapture：鼠标一按下就捕获指针，会让后续的 click 被重定向到
// 这一行上，卡片自己的点击（新增 / 编辑）就再也收不到，表现成「点不动」。
// 这里改成拖动期间在 window 上临时监听 move / up：既能拖出这一行，也不影响正常点击。
const personaRowRef = ref(null)
const personaDragging = ref(false)
let personaDragState = null
// 拖动松手后浏览器还会补一次 click，用这个锁把那次误触拦掉（避免直接进了编辑页）
let personaDragClickLock = false

const onPersonaDragStart = (event) => {
  const el = personaRowRef.value
  if (!el || event.pointerType !== 'mouse' || event.button !== 0) return
  // 内容不足一屏、没有可滚动的部分时不进入拖动
  if (el.scrollWidth <= el.clientWidth) return
  if (personaDragState) return
  // 清掉上一次拖动可能残留的点击锁：任何一次 click 前面都必然有一次 pointerdown，
  // 在这里重置比用定时器更准，不会出现「拖完马上点一下却被吞掉」。
  personaDragClickLock = false
  personaDragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startScrollLeft: el.scrollLeft,
    moved: false
  }
  personaDragging.value = true
  window.addEventListener('pointermove', onPersonaDragMove)
  window.addEventListener('pointerup', onPersonaDragEnd)
  window.addEventListener('pointercancel', onPersonaDragEnd)
}

const onPersonaDragMove = (event) => {
  const el = personaRowRef.value
  const drag = personaDragState
  if (!el || !drag || event.pointerId !== drag.pointerId) return
  const deltaX = event.clientX - drag.startX
  // 轻微抖动不算拖动，避免点卡片时被误判
  if (!drag.moved && Math.abs(deltaX) < 4) return
  drag.moved = true
  el.scrollLeft = drag.startScrollLeft - deltaX
  event.preventDefault()
}

const onPersonaDragEnd = (event) => {
  const drag = personaDragState
  if (!drag) return
  if (event?.pointerId !== undefined && event.pointerId !== drag.pointerId) return
  personaDragState = null
  personaDragging.value = false
  removePersonaDragListeners()
  if (!drag.moved) return
  // 拖动松手后浏览器还会补一次 click，锁掉它；这次 click 或下一次 pointerdown 会解锁
  personaDragClickLock = true
}

const removePersonaDragListeners = () => {
  window.removeEventListener('pointermove', onPersonaDragMove)
  window.removeEventListener('pointerup', onPersonaDragEnd)
  window.removeEventListener('pointercancel', onPersonaDragEnd)
}

// 在捕获阶段吞掉拖动后的那次 click：卡片自己的点击处理不会执行
const onPersonaRowClickCapture = (event) => {
  if (!personaDragClickLock) return
  personaDragClickLock = false
  event.preventDefault()
  event.stopPropagation()
}

// 页面卸载时把临时监听摘掉，避免组件没了还响应拖动
onBeforeUnmount(() => {
  removePersonaDragListeners()
})

// 查看全部：创作中心列表页（我的人设就在这一页）
const goCreateCenter = () => {
  router.push('/create')
}

// 新增人设：和创作中心的「新增」走同一个入口
const goCreatePersona = () => {
  router.push({ path: '/create-center', query: { action: 'persona', returnTo: route.fullPath } })
}

// 去创建角色：和创作中心的「点击创建」（creation.vue 的 clickCreate）同一个入口。
// returnTo 是个人中心：创建页的返回 / 取消会回到这里，而不是被历史兜底逻辑带到别处。
const goCreateCharacter = () => {
  router.push({ path: '/create-center', query: { returnTo: route.fullPath } })
}

// 点人设卡片：和创作中心点卡片一样，带着数据进编辑页
const editPersona = (item) => {
  if (!item) return
  // 显式带上人设标记：编辑页靠 entity_type 区分人设 / 普通角色，
  // 列表项缺这个字段时会被当成 OC，连「设为预设人设」开关都不会显示。
  characterStore.curClone = { ...item, entity_type: 'profile' }
  router.push({ path: '/create-center', query: { action: 'edit', returnTo: route.fullPath } })
}

// ---- 我的人设：删除（行为和创作中心「我的人设」的删除完全一致）----
// 正在删除的人设 id：处理中禁用按钮，避免重复提交
const personaRemovingId = ref('')
const personaIdOf = (item) => String(item?.uuid || item?.character_id || '')

const removePersona = async(item) => {
  const personaId = personaIdOf(item)
  if (!personaId || personaRemovingId.value) return
  // 默认人设不可删除（和创作中心一致）
  if (item?.is_default) {
    action({
      title: t('common.warning'),
      message: t('persona.cannotDeleteDefault'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  try {
    const confirmed = await action({
      title: t('common.delete'),
      type: 'confuse',
      message: t('persona.deleteConfirm')
    })
    if (!confirmed) return

    const loading = ElLoading.service({
      lock: true,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })
    personaRemovingId.value = personaId
    try {
      const res = await deleteOcCharacter({
        userId: user.value?.user_id,
        characterId: personaId
      })
      // 后端可能返回 HTTP 200 但 success:false：必须显式抛错，
      // 否则会出现「后端没删掉、本地却清理了」的不一致
      if (!res?.success) {
        throw new Error(res?.message || `delete persona failed: ${personaId}`)
      }
      refreshPersonaListCache(user.value?.user_id)
      // 删掉后清理各会话记录的人设，让这些会话回落到默认人设（同创作中心）
      clearPersonaFromAllConversations(personaId)
      personaList.value = personaList.value.filter((p) => personaIdOf(p) !== personaId)
    } finally {
      loading.close()
      personaRemovingId.value = ''
    }
  } catch (error) {
    console.error('[creator-info] 删除人设失败:', error)
    // 用已存在且语义匹配的「删除失败」文案（create.deleteCharacterFailed 目前缺翻译）
    ElMessage.error(t('chat.deleteFailed'))
  }
}

// ---- 个人中心：点头像换头像 / 点名字改名字 ----
// 和顶部消息栏（top-message.vue）改的是同一份用户资料（mainStore.user），
// 两处入口互通：这里改完顶部栏立即同步，顶部栏改完这里也会同步（见下面的 watch）。
const avatarImgUrl = ref('')
const avatarDialogVisible = ref(false)
const { open: openAvatarPicker, onChange: onAvatarPicked } = useFileDialog({
  accept: 'image/*',
  multiple: false
})

const changeAvatar = () => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    return
  }
  openAvatarPicker()
}

onAvatarPicked((files) => {
  const file = files?.[0]
  if (!file) return
  if (file.type.indexOf('image/') === -1) {
    ElMessage.error(t('cropper.uploadImageTypeOnly'))
    return
  }
  if (file.size / 1024 / 1024 > 5) {
    ElMessage.error(t('create.imageSizeTooLarge'))
    return
  }
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    avatarImgUrl.value = String(reader.result || '')
    avatarDialogVisible.value = true
  }
})

// 裁剪确认：把裁剪后的图片直接传给 updateUserinfo（后端负责上传并保存头像）
const avatarConfirm = async(data) => {
  if (!data) {
    avatarDialogVisible.value = false
    return
  }
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  try {
    const file = base64ToFile(data, String(new Date().getTime()))
    const userFormData = new FormData()
    userFormData.append('userId', user.value.user_id)
    userFormData.append('username', user.value.name || '') // username 为必填，传当前昵称避免被改动
    userFormData.append('avatar', file)
    const res = await updateUserInfo(userFormData)
    const newAvatar = res?.avatar || res?.url
    if (!newAvatar) throw new Error('update avatar failed')
    mainStore.$state.user.avatar = newAvatar // 本地立即生效，顶部消息栏同步
    ElMessage.success(t('menu.avatarUpdated'))
  } catch (error) {
    console.error('[creator-info] 修改头像失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    loading.close()
    avatarDialogVisible.value = false
  }
}

// 修改昵称：内联编辑，复用 updateUserInfo 接口
const nameInput = ref('')
const editingName = ref(false)
const nameInputRef = ref(null)
let savingName = false // 防止 Enter + blur 双触发重复提交

const startEditName = () => {
  if (!user.value?.user_id) {
    setStore.showLogin = true
    return
  }
  nameInput.value = user.value?.name || creator.value.name || ''
  editingName.value = true
  nextTick(() => {
    nameInputRef.value?.focus()
    nameInputRef.value?.select()
  })
}

const saveName = async() => {
  if (!editingName.value || savingName) return
  const newName = nameInput.value.trim()
  editingName.value = false
  if (!newName) {
    ElMessage.error(t('menu.nameEmpty'))
    return
  }
  if (newName === (user.value?.name || '')) return
  savingName = true
  try {
    const formData = new FormData()
    formData.append('userId', user.value.user_id)
    formData.append('username', newName)
    // avatar 不传：后端会保留已有头像（传 URL 字符串会被后端忽略）
    await updateUserInfo(formData)
    mainStore.$state.user.name = newName // 本地立即生效，顶部消息栏同步
    ElMessage.success(t('menu.nameUpdated'))
  } catch (error) {
    console.error('[creator-info] 修改昵称失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    savingName = false
  }
}

const cancelEditName = () => {
  editingName.value = false
}

// 输入法组合期间（如中文选词）按 Enter 不触发保存
const saveNameOnEnter = (e) => {
  if (e.isComposing || e.keyCode === 229) return
  saveName()
}

// 顶部消息栏改完名字 / 头像后，个人中心这边跟着刷新
watch(
  () => [user.value?.name, user.value?.avatar],
  ([name, avatar]) => {
    if (!isSelfProfile.value) return
    if (!name && !avatar) return
    creator.value = {
      name: name || creator.value.name,
      avatar: avatar || creator.value.avatar
    }
  }
)

const activeTab = ref('roles')
const tabs = computed(() => {
  const list = [
    { key: 'roles', label: t('creatorPage.roles') },
    { key: 'favorites', label: t('creatorPage.favorites') },
    { key: 'liked', label: t('creatorPage.liked') }
  ]
  // 相册只在自己主页出现，且排在「角色」右边
  if (isSelfProfile.value) {
    list.splice(1, 0, { key: 'album', label: t('creatorPage.album') })
  }
  return list
})

// characterCollection 的 type：角色 0 / 收藏 1 / 已喜歡 2（自己主页、别人的主页一致）。
// 相册不走这个接口，单独用 userGeneratedImagesHistory。
const COLLECTION_TAB_TYPE = { roles: 0, favorites: 1, liked: 2 }
const createTabState = () => ({ list: [], hasMore: false, page: 0, loaded: false, loading: false })

// 每个 tab 各自维护列表 / 分页 / 是否已加载：来回切 tab 不会丢数据、也不会重复请求。
const tabState = reactive({
  roles: createTabState(),
  album: createTabState(),
  favorites: createTabState(),
  liked: createTabState()
})
const currentTab = computed(() => tabState[activeTab.value] || tabState.roles)
const characters = computed(() => currentTab.value.list)
const hasMore = computed(() => currentTab.value.hasMore)
const isLoading = computed(() => currentTab.value.loading)

const creatorInitial = computed(() => (creator.value.name || '?').trim().charAt(0).toUpperCase())
const showSkeleton = computed(() => isLoading.value && !characters.value.length)

const formatCount = (value) => {
  const count = Number(value)
  if (!Number.isFinite(count) || count <= 0) return '0'
  if (count < 1000) return String(Math.floor(count))
  if (count < 1000000) return `${Math.round((count / 1000) * 10) / 10}k`
  return `${Math.round((count / 1000000) * 10) / 10}m`
}

const readFirstNumber = (source, keys) => {
  for (const key of keys) {
    const value = Number(source?.[key])
    if (Number.isFinite(value) && value >= 0) return value
  }
  return 0
}

const coverOf = (item) =>
  item?.webp_cover || item?.thumbnail_cover || item?.cover || item?.avatar || ''

// 相册取图：历史接口可能直接给图片地址字符串，
// 也可能给 { image / cover / src / url } 这类图片对象，兜底再按角色封面取。
const albumImageOf = (item) => {
  if (typeof item === 'string') return item
  return (
    item?.image ||
    item?.img ||
    item?.cover ||
    item?.large ||
    item?.small ||
    item?.url ||
    item?.src ||
    item?.photo ||
    coverOf(item)
  )
}

// 相册卡片：把历史接口的记录归一成 { mediaType, resultUrl, posterUrl, ... }，
// 图片 / 视频走同一条链路，点击时再按类型分别进灯箱预览或全屏播放。
// 服务端历史之外还要并上本地记录（本地任务 + 各角色的本地媒体记录）：
// 刚在角色主页 / 聊天页 / AI 创作生成的内容往往还没落进历史接口，只读服务端会「生成完看不到」。
const scopeUserId = computed(() => String(viewerId.value || creatorId.value || ''))

// 相册删除与角色主页 / 聊天右侧栏共用同一份「已删除」标记：
// 任一入口删除后这三个位置都不再展示；普通聊天、Story 聊天和 Story 历史仍保留。
const hideAlbumTaskId = taskId => {
  markGeneratedMediaDeleted(taskId, scopeUserId.value)
}

const albumRemoteCards = computed(() =>
  tabState.album.list
    .map((item) => {
      const card = normalizeHistoryCard(item)
      if (card && (card.resultUrl || card.posterUrl)) return card
      // 兜底：识别不出媒体类型时按图片处理，尽量把地址渲染出来
      const url = albumImageOf(item)
      return {
        clientId: `album-${url || Math.random()}`,
        mediaType: MEDIA_TYPE.IMAGE,
        resultUrl: url || '',
        posterUrl: ''
      }
    })
    .filter((card) => Boolean(card.resultUrl || card.posterUrl))
)

const albumCards = computed(() => {
  return filterDeletedGeneratedMedia(
    mergeLocalAndRemoteHistoryCards(
      readUserGeneratedMediaCards(scopeUserId.value),
      albumRemoteCards.value
    ),
    scopeUserId.value
  )
})

// 图片格子取图：优先真实地址，视频兜底封面
const albumCoverOf = (card) => card?.resultUrl || card?.posterUrl || ''

// 相册预览状态：图片走灯箱（支持左右切换），视频走全屏播放器
const albumLightboxVisible = ref(false)
const albumLightboxImages = ref([])
const albumLightboxIndex = ref(0)
const albumVideoTask = ref(null)

const openAlbumCard = (card) => {
  if (!card?.resultUrl) return
  if (card.mediaType === MEDIA_TYPE.VIDEO) {
    // 打开全屏播放前先停下悬停预览，避免背景里继续播放 / 耗流量
    stopHoverPlayback()
    albumVideoTask.value = card
    return
  }
  // 只把有地址的图片拼进灯箱，并保证点开的那张对得上索引
  const images = albumCards.value.filter(
    (item) => item.mediaType === MEDIA_TYPE.IMAGE && item.resultUrl
  )
  const index = images.findIndex((item) => item.clientId === card.clientId)
  albumLightboxImages.value = images.map((item) => item.resultUrl)
  albumLightboxIndex.value = index < 0 ? 0 : index
  albumLightboxVisible.value = true
}

// ---- 相册视频：鼠标悬停自动播放（与角色主页「我的视频」同一套观感）----
// 静音 + 循环预览，移开暂停并回到封面帧；触屏设备（hover: hover 不成立）不自动播放，
// 保持原来「点一下看全屏」的交互。
const hoverVideoCardId = ref('')
const HOVER_COVER_TIME = 0.1
// 当前正在悬停播放的 <video>：切 tab / 卸载页面 / 卡片被删除时元素已经不在文档里，
// DOM 上不会再触发 mouseleave，用它兜底暂停，避免视频在后台继续播放。
let hoverVideoEl = null

const canHoverPlay = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(hover: hover)').matches
    : false

// 暂停并回到封面帧，避免卡片停在播放中的画面
const pauseAlbumVideo = (video) => {
  if (!video) return
  video.pause()
  // 元数据未就绪时 seek 不会生效，交给 poster / 首帧兜底
  if (video.readyState >= 1 /* HAVE_METADATA */) {
    try {
      video.currentTime = HOVER_COVER_TIME
    } catch {
      // 极少数浏览器在元数据边界仍会抛错，忽略即可
    }
  }
}

const stopHoverPlayback = () => {
  pauseAlbumVideo(hoverVideoEl)
  hoverVideoEl = null
  hoverVideoCardId.value = ''
}

const playAlbumVideo = (card, event) => {
  if (!card?.resultUrl || !canHoverPlay()) return
  const video = event?.currentTarget?.querySelector('video')
  if (!video) return

  hoverVideoCardId.value = card.clientId
  hoverVideoEl = video
  video.muted = true
  const played = video.play()
  if (played && typeof played.then === 'function') {
    played.then(() => {
      // play() 落定时用户已经移开（标志已不属于本卡片）：回到暂停态并归位封面帧
      if (hoverVideoCardId.value !== card.clientId) pauseAlbumVideo(video)
    }).catch(() => {
      // 被浏览器拒绝（解码失败 / 被 pause 打断等）时收起播放态，卡片回到封面
      if (hoverVideoCardId.value === card.clientId) {
        hoverVideoCardId.value = ''
        if (hoverVideoEl === video) hoverVideoEl = null
      }
    })
  }
}

const stopAlbumVideo = (card, event) => {
  const video = event?.currentTarget?.querySelector('video') || hoverVideoEl
  if (hoverVideoCardId.value === card?.clientId) hoverVideoCardId.value = ''
  if (hoverVideoEl === video) hoverVideoEl = null
  pauseAlbumVideo(video)
}

// 列表变化（删除卡片 / 重新加载）后，正在悬停播放的 <video> 已不在文档里就兜底停掉
watch(
  albumCards,
  () => {
    if (hoverVideoEl && !hoverVideoEl.isConnected) stopHoverPlayback()
  },
  { flush: 'post' }
)

onBeforeUnmount(() => {
  stopHoverPlayback()
  // 停止关注 / 取关后的列表轮询（见 confirmFollowStateFromFollowingList）
  followConfirmAborted = true
})

// ---- 本人主页卡片右上角的操作：角色删除 / 相册删除 / 取消收藏 / 取消喜欢 ----
// 删除与取消都复用已有的接口与交互封装，不新增后端行为。
const action = inject('actionDialog')
// 正在处理的卡片 key：处理中禁用按钮，避免重复提交
const cardActionPending = ref('')

const cardKeyOf = (item) =>
  String(item?.uuid || item?.character_id || item?.taskId || item?.task_id || item?.clientId || '')

// 收藏 / 已喜歡 tab 用的是设计提供的「取消」图标（形状里自带一道斜杠）：
// 取消收藏 = 划线的星，取消点赞 = 划线的爱心；角色 / 相册 tab 显示垃圾桶。
// 点一下就取消对应状态并从列表里移走。
const CARD_ACTION_ICON = {
  // 取消收藏：设计提供的实心图标（星 + 一道斜杠），坐标系是 1024×1024
  favorite: 'M793.463467 652.629333a22.3232 22.3232 0 0 1-21.7088-27.784533c3.413333-13.9264 10.717867-26.624 21.026133-36.6592l175.786667-171.349333a31.880533 31.880533 0 0 0 8.192-33.314134 31.880533 31.880533 0 0 0-26.2144-22.1184l-242.8928-35.293866a77.141333 77.141333 0 0 1-58.094934-42.1888L540.8768 63.761067a31.880533 31.880533 0 0 0-29.149867-18.090667 31.9488 31.9488 0 0 0-29.149866 18.090667l-91.9552 186.368a22.3232 22.3232 0 1 1-40.072534-19.797334L442.5728 44.032c13.038933-26.487467 39.594667-43.008 69.154133-43.008 29.559467 0 56.1152 16.520533 69.2224 43.008L689.493333 264.192c4.778667 9.557333 13.9264 16.247467 24.576 17.749333l242.8928 35.362134c29.2864 4.232533 53.111467 24.3712 62.2592 52.497066a76.458667 76.458667 0 0 1-19.524266 79.0528l-175.786667 171.349334a32.494933 32.494933 0 0 0-8.874667 15.496533 22.3232 22.3232 0 0 1-21.572266 16.930133z m31.9488 313.685334c23.893333-17.339733 35.703467-46.2848 30.72-75.434667l-16.725334-97.0752a22.3232 22.3232 0 1 0-43.963733 7.509333l16.657067 97.143467a31.880533 31.880533 0 0 1-12.970667 31.744 31.880533 31.880533 0 0 1-34.2016 2.525867l-217.2928-114.2784a77.141333 77.141333 0 0 0-71.816533 0l-217.2928 114.2784a31.880533 31.880533 0 0 1-34.2016-2.525867 31.880533 31.880533 0 0 1-12.970667-31.744l41.506133-241.937067a77.141333 77.141333 0 0 0-22.186666-68.266666L54.8864 416.836267a31.880533 31.880533 0 0 1-8.192-33.3824 31.880533 31.880533 0 0 1 26.2144-22.1184l242.961067-35.293867a22.3232 22.3232 0 1 0-6.417067-44.168533l-242.961067 35.293866a76.663467 76.663467 0 0 0-62.2592 52.497067 76.458667 76.458667 0 0 0 19.524267 79.0528l175.786667 171.349333a32.768 32.768 0 0 1 9.352533 28.808534l-41.506133 241.937066c-4.983467 29.149867 6.7584 58.026667 30.72 75.434667 23.893333 17.408 55.022933 19.6608 81.237333 5.870933l217.224533-114.210133a32.494933 32.494933 0 0 1 30.3104 0l217.2928 114.210133a77.141333 77.141333 0 0 0 81.237334-5.870933z m121.0368-40.96a22.3232 22.3232 0 0 0-0.2048-31.5392L179.6096 133.802667a22.3232 22.3232 0 0 0-31.470933 31.744L914.773333 925.559467a22.254933 22.254933 0 0 0 31.607467-0.136534z',
  // 取消点赞：设计提供的实心图标（心 + 一道斜杠），坐标系是 1169×1024
  like: 'M818.870475 8.238134A347.649236 347.649236 0 0 0 584.907482 97.209976 351.768302 351.768302 0 0 0 164.762671 62.609815l59.314562 46.957361a277.625101 277.625101 0 0 1 335.292035 60.962188l27.185841 31.304908 27.18584-31.304908A272.68222 272.68222 0 0 1 818.870475 78.262269a266.915527 266.915527 0 0 1 270.21078 261.972647 264.444087 264.444087 0 0 1-61.786002 164.76267L890.542237 634.336283l57.666934 45.309735 129.338697-120.27675a329.525342 329.525342 0 0 0 82.381336-215.015286A337.763475 337.763475 0 0 0 818.870475 8.238134zM588.202735 906.19469L142.51971 509.116653a264.444087 264.444087 0 0 1-62.609815-164.762671 254.558327 254.558327 0 0 1 28.833468-116.981496l-56.843122-49.428801a322.111022 322.111022 0 0 0-43.662107 164.762671 329.525342 329.525342 0 0 0 82.381335 215.015285l507.469027 457.216412 49.428801-51.076428 184.534191-172.176991L771.0893 741.432019l-182.886565 164.762671z m378.954144-164.762671L102.976669 58.490748C77.438455 38.719228 45.309735 34.600161 32.128721 49.428801s0 44.485921 23.066774 65.081255l865.004022 686.236525c25.538214 20.595334 57.666935 24.714401 70.847949 9.061947s2.47144-43.662108-23.066774-68.376509z',
  remove: 'M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M10 11v6M14 11v6'
}
// 每个操作的坐标系不同（删除是 24×24，设计给的取消收藏是 1024×1024、取消点赞是 1169×1024）
const CARD_ACTION_VIEW_BOX = {
  favorite: '0 0 1024 1024',
  like: '0 0 1169 1024',
  remove: '0 0 24 24'
}

// 当前 tab 对应的操作类型：角色 / 相册删除，收藏取消收藏，已喜歡取消喜歡
const cardActionKind = computed(() => {
  if (activeTab.value === 'favorites') return 'favorite'
  if (activeTab.value === 'liked') return 'like'
  return 'remove'
})

const cardActionClass = computed(() => `is-${cardActionKind.value}`)
const cardActionIconPath = computed(() => CARD_ACTION_ICON[cardActionKind.value] || CARD_ACTION_ICON.remove)
const cardActionIconViewBox = computed(() =>
  CARD_ACTION_VIEW_BOX[cardActionKind.value] || CARD_ACTION_VIEW_BOX.remove
)

// 图标按钮的无障碍 / 悬浮文案：删除 / 取消收藏 / 取消喜歡
const cardActionLabel = computed(() => {
  if (cardActionKind.value === 'favorite') return t('creatorPage.unfavorite')
  if (cardActionKind.value === 'like') return t('creatorPage.unlike')
  return t('common.delete')
})

// 二次确认复用全局 action 弹窗（与删除角色 / 删除媒体同一套），点关闭或蒙层视为取消
const confirmDestructive = async(message) => {
  if (!action) return true
  const confirmed = await action({
    title: t('common.delete'),
    message,
    type: 'warn',
    confirmText: t('common.delete')
  })
  return Boolean(confirmed)
}

// 角色：删除自己创建的角色（deleteOcCharacter）
const removeRoleCard = async(item) => {
  const characterId = String(item?.uuid || item?.character_id || '')
  if (!characterId) return
  if (!await confirmDestructive(t('create.deleteCharacterConfirm'))) return

  cardActionPending.value = characterId
  try {
    const res = await deleteOcCharacter({ userId: viewerId.value, characterId })
    // 后端可能返回 200 但 success:false，这种要按失败处理，不能先清本地数据
    if (!res?.success) throw new Error(res?.message || `delete character failed: ${characterId}`)

    tabState.roles.list = tabState.roles.list.filter(
      (entry) => String(entry?.uuid || entry?.character_id || '') !== characterId
    )
    // 同步移除聊天页左侧边栏里该角色的会话，与创作中心「我的创作」卡片的删除逻辑一致：
    // 只调删除接口的话，本地会话还在，左侧边栏会一直留着这个已删除角色的聊天记录。
    const targetChat = chatArr.value.find(
      (chat) => String(chat?.info?.uuid || '') === characterId
    )
    if (targetChat?.init?.conversation) {
      characterStore.removeChat(targetChat.init.conversation)
    }
    ElMessage.success(t('chat.deleteSuccess'))
  } catch (error) {
    console.error('[creator-info] 删除角色失败:', error)
    ElMessage.error(t('chat.deleteFailed'))
  } finally {
    cardActionPending.value = ''
  }
}

// 相册删除写入三个位置共用的「已删除」标记，不删除服务端媒体，
// 普通聊天 / Story 聊天 / Story 历史不读这份标记，仍然保留。
const removeAlbumCard = async(card) => {
  const taskId = String(card?.taskId || '').trim()
  if (!taskId) return
  if (!await confirmDestructive(t('chat.deleteMediaConfirm'))) return

  cardActionPending.value = taskId
  try {
    tabState.album.list = tabState.album.list.filter((item) => {
      const normalized = normalizeHistoryCard(item)
      return String(normalized?.taskId || '') !== taskId
    })
    hideAlbumTaskId(taskId)
    ElMessage.success(t('chat.deleteSuccess'))
  } catch (error) {
    console.error('[creator-info] 隐藏相册内容失败:', error)
    ElMessage.error(t('chat.deleteFailed'))
  } finally {
    cardActionPending.value = ''
  }
}

// 收藏 / 已喜歡：取消对应状态后把卡片移出列表（失败再放回原位）
const removeCollectionCard = async(item, tabKey) => {
  const characterId = String(item?.uuid || item?.character_id || '')
  if (!characterId) return
  const state = tabState[tabKey]
  if (!state) return

  const type = tabKey === 'favorites' ? 'favorite' : 'like'
  const index = state.list.indexOf(item)
  // 先乐观移除，失败再插回原来的位置
  state.list = state.list.filter((entry) => entry !== item)
  cardActionPending.value = characterId
  const interactionToken = markInteractionIntent(characterId, type, false)

  const { ok } = await submitCharacterInteraction({ type, active: false, characterId })
  cardActionPending.value = ''

  if (ok) return

  // 失败：清掉本地意图并还原列表
  clearInteractionIntent(characterId, type, interactionToken)
  const restored = [...state.list]
  restored.splice(index < 0 ? restored.length : index, 0, item)
  state.list = restored
}

const onCardAction = (item) => {
  if (!isSelfProfile.value || cardActionPending.value) return
  if (activeTab.value === 'roles') {
    void removeRoleCard(item)
    return
  }
  if (activeTab.value === 'album') {
    void removeAlbumCard(item)
    return
  }
  void removeCollectionCard(item, activeTab.value)
}

const likesOf = (item) => item?.stats?.likes ?? item?.like_count ?? 0
const chatsOf = (item) => item?.chat_count ?? item?.stats?.chats ?? item?.stats?.chat_count ?? 0

// 创作者资料：GET /v3/ai/profile?userId={来源角色 id}&targetId={创作者 user_id}
// 返回 { user_id, name, avatar, subscribed, subscription_type, following, followers, is_official }
const fetchCreatorProfile = async() => {
  if (!creatorId.value) return
  try {
    const params = { targetId: creatorId.value }
    if (sourceCharacterId.value) params.userId = sourceCharacterId.value

    const res = await getCreatorProfile(params)
    const info = res?.data && typeof res.data === 'object' ? res.data : res
    if (!info || typeof info !== 'object') return
    // 后端忽略 targetId 时会返回别人的资料，这里挡一层
    if (String(info.user_id || '') !== creatorId.value) return

    creator.value = {
      name: info.name || creator.value.name,
      avatar: info.avatar || creator.value.avatar
    }
    // 后端落库有延迟：用本地意图把刚关注 / 刚取消的状态补上，
    // 避免「关注后返回再进来又变回未关注」，服务端追上后本地缓存自动清理。
    const resolvedFollow = resolveFollowState({
      creatorId: creatorId.value,
      subscribed: info.subscribed === true,
      followers: readFirstNumber(info, ['followers', 'fans_count', 'follower_count', 'fans'])
    })
    stats.value = {
      following: readFirstNumber(info, ['following', 'following_count', 'follow_count']),
      fans: resolvedFollow.followers
    }
    isFollowing.value = resolvedFollow.subscribed
    isOfficial.value = Boolean(info.is_official)
  } catch (error) {
    console.error('[creator-info] 获取创作者资料失败:', error)
  }
}

// 创作者资料接口的 subscribed 不可靠：已经关注过的创作者再进来仍会返回未关注
// （个人中心的「已关注」列表是准的，说明关系确实已经建立）。资料说「未关注」时，
// 用我自己的关注列表复核一次：命中就按已关注展示，并记下「已确认」的意图，
// 避免按钮显示成未关注、用户再点一次造成重复关注（粉丝数被重复 +1）。
//
// 反过来也要以列表为准：列表翻到底都没有这个创作者，说明服务端确实没有这条关系，
// 这时要把按钮和本地残留的「已关注」意图一起纠正回来。否则只要本地意图里写着「已关注」，
// 资料接口又永远追不上来（只会返回未关注），按钮就会一直卡在已关注 ——
// 而个人中心的关注数、关注列表都是准的，看起来就自相矛盾。
//
// 列表是分页的，这里最多翻几页；没翻到底（列表比页数上限还长）就维持现状，
// 不阻塞首屏渲染，也不拿「没翻到」当结论。
const FOLLOW_STATE_VERIFY_MAX_PAGES = 3

const verifyFollowStateFromFollowingList = async() => {
  if (!followerId.value || !creatorId.value) return
  // 自己的主页没有关注按钮，不需要校验
  if (followerId.value === creatorId.value) return

  // 刚点过关注 / 取关：这次变更可能还没落库，列表快照不可信，
  // 用它核对只会把用户刚点出来的状态改反（刚取关又被拉回「已关注」）。
  // 本地意图的时间戳就是上次点击时间，等落库窗口过了再以列表为准。
  const intentAt = Number(readFollowIntent(creatorId.value)?.at) || 0
  if (Date.now() - intentAt <= FOLLOW_SETTLE_WINDOW_MS) return

  // 发起核对时的版本：核对结果是按当时那份列表快照算的，
  // 只要用户在中途点过按钮（版本变了），这次核对就不再可信。
  const actionVersion = followActionVersion

  for (let page = 1; page <= FOLLOW_STATE_VERIFY_MAX_PAGES; page += 1) {
    let res
    try {
      res = await getFollowingList({ userId: followerId.value, page })
    } catch (error) {
      // 校验失败不改变现有状态：服务端不可用时维持资料接口的结论
      console.warn('[creator-info] 校验关注状态失败:', error)
      return
    }
    // 校验期间用户已经关注 / 取消，或切到了别的创作者主页：以最新状态为准。
    // 用户点过按钮时不能只看 isFollowing：取关后它是 false，和「用户没动过」长得一样，
    // 于是旧快照里的「已关注」会被写回去，按钮就卡在已关注、而服务端其实已经取关。
    if (!creatorId.value || followActionVersion !== actionVersion) return

    const rawList = Array.isArray(res?.data)
      ? res.data
      : (Array.isArray(res) ? res : null)
    // 响应不是列表时不下结论，避免把异常响应当成「列表里没有这个人」
    if (!rawList) return

    const matched = rawList.some(item =>
      String(item?.userId ?? item?.user_id ?? item?.id ?? '') === creatorId.value
    )
    if (matched) {
      isFollowing.value = true
      markFollowIntent(creatorId.value, true, { confirmed: true })
      return
    }
    // 翻到底都没有命中：服务端确实没有这条关系，以列表为准把状态纠正回来。
    // （本地意图里的「已关注」如果是对的，上一轮核对就会命中并把它刷新成 confirmed，
    // 所以这里可以放心清掉它，避免按钮继续卡在已关注。）
    if (!(res?.has_more ?? res?.hasMore)) {
      clearFollowIntent(creatorId.value)
      isFollowing.value = false
      return
    }
  }
}

const fetchCharacters = async(tabKey, page) => {
  const state = tabState[tabKey]
  if (!creatorId.value || !state) return
  // 路由复用时切到别的创作者主页，上一个用户的请求可能后返回：
  // 记下发起时的 creatorId，返回后对不上就整份丢弃，避免把旧列表写进当前页面。
  const requestCreatorId = creatorId.value
  state.loading = true
  try {
    if (tabKey === 'album') {
      // 相册走「生成图片历史」接口：GET /v3/ai/userGeneratedImagesHistory?userId=&page=
      // 按页取（和角色 / 收藏 / 已喜歡 同一套）：首屏只取第 1 页，回来就上屏，
      // 后续分页交给 sentinel 触底加载（loadMore → fetchCharacters('album', page + 1)）。
      // 以前是从第 1 页串行循环取到 hasMore 为 false 才赋值，记录一多首屏就要等
      // 十几次串行往返、期间页面一片空白；改成按页取之后首屏只等一次请求。
      const res = await getAiCreationHistory({
        userId: viewerId.value || creatorId.value,
        page
      })
      if (creatorId.value !== requestCreatorId) return
      const pageList = Array.isArray(res)
        ? res
        : (res?.images || res?.list || res?.data || [])
      // 逐页追加，每页回来就渲染，滚动过程中不断补齐。
      // 本地独有卡片（刚生成、还没落进历史接口的那些）由 mergeLocalAndRemoteHistoryCards
      // 按「远端已加载集合」里的锚点插入：新卡片稳定在最前，较旧的本地卡片要等它所在的
      // 分页加载后才归位 —— 这是渐进加载固有的取舍，口径和 AI 创作历史页一致。
      state.list = page <= 1 ? pageList : state.list.concat(pageList)
      state.hasMore = Array.isArray(res)
        ? pageList.length > 0
        : Boolean(res?.hasMore ?? res?.has_more)
      state.page = page
    } else {
      // 角色 / 收藏 / 已喜歡 走 characterCollection，userId 必传：
      // userId = 当前登录用户 user_id（来自 /v3/ai/userinfo 的 user_id 字段）。
      // - 自己主页：userId + type + page
      // - 别人主页：userId + targetId + type + page
      const params = { userId: viewerId.value }
      if (!isSelfProfile.value) params.targetId = creatorId.value
      params.type = COLLECTION_TAB_TYPE[tabKey]
      params.page = page

      const res = await getCharacterCollection(params)
      if (creatorId.value !== requestCreatorId) return
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      state.list = page <= 1 ? list : state.list.concat(list)
      state.hasMore = Boolean(res?.has_more)
      state.page = page
    }
  } catch (error) {
    console.error('[creator-info] 获取创作者内容失败:', error)
    state.hasMore = false
  } finally {
    if (creatorId.value === requestCreatorId) {
      state.loaded = true
      state.loading = false
    }
  }
}

const loadMore = async() => {
  if (isLoading.value || !hasMore.value) return
  await fetchCharacters(activeTab.value, currentTab.value.page + 1)
}

const setIsLoading = (value) => {
  currentTab.value.loading = Boolean(value)
}

const loadTab = async(tabKey) => {
  const state = tabState[tabKey]
  if (!state || state.loaded) return
  await fetchCharacters(tabKey, 1)
}

const switchTab = (tabKey) => {
  if (activeTab.value === tabKey) return
  activeTab.value = tabKey
  void loadTab(tabKey)
}

// 相册只存在于本人主页：creator 路由同名会复用组件实例，
// 万一带着「相册」这个 tab 进到别人主页，退回「角色」避免渲染错内容。
watch(isSelfProfile, (self) => {
  if (!self && activeTab.value === 'album') {
    activeTab.value = 'roles'
    void loadTab('roles')
  }
})

// 个人中心：确认是本人主页后拉「我的人设」。登录后的用户资料是异步补上的，
// isSelfProfile 可能先 false 再 true，所以这里用 watch 而不是只在 onMounted 里拉。
watch(isSelfProfile, (self) => {
  if (self) void fetchPersonaList()
}, { immediate: true })

// 点击角色：进入与该角色的聊天界面（和首页卡片走同一套逻辑）。
// 用 push 进聊天，聊天页的返回按钮会 router.back()，正好回到创作者主页。
const openCharacter = (item) => {
  const characterId = item?.uuid || item?.character_id || ''
  if (!characterId) return
  // 这个页面的卡片（角色 / 收藏 / 已喜歡）都来自列表接口，只有 uuid / name / cover / bio
  // 这些摘要字段，缺 gender、photos 等聊天页渲染必需的字段。统一按「不完整角色」传给
  // enterCharacterChatPage，建会话前先补一次完整资料，避免进聊天页右侧整块空白。
  enterCharacterChatPage(
    { ...item, uuid: characterId, isMini: true },
    chatArr.value
  )
}

// 关注 / 取消关注：follow 传 { followerId: 当前登录用户 user_id, followeeId: 创作者 user_id }
// followerId 与 characterGroups 接口的 userId 保持同一个值。
// 先乐观更新，接口失败再回滚。
const submitFollow = async(nextFollowing) => {
  const request = nextFollowing ? follow : unfollow
  const res = await request({
    followerId: followerId.value,
    followeeId: creatorId.value
  })
  // 失败语义：后端用 { success: false, message } 表示业务失败；
  // 非 2xx 会由 http.js 的响应拦截器直接 reject（抛错）。
  // 若后端改用别的字段（如 code）表达失败，这里要同步改判断，否则会被当成成功。
  if (res && res.success === false) {
    throw new Error(res.message || 'follow request failed')
  }
}

// ---- 点击关注 / 取关后的服务端确认 ----
// 关注 / 取关接口只返回 { success }，且落库有延迟（连续点更明显）：请求返回不代表
// 服务端状态已经稳定，这时放开按钮再点一下，很容易让服务端的最终状态和用户看到的不一致。
// 所以点完之后按钮保持禁用，轮询 /v3/ai/following，等它的口径和这次操作对齐再解锁：
// 关注 → 列表里出现他；取关 → 翻到底确实不在他（presence === 'absent'）。
// 'unknown'（翻页上限内没到底 / 响应异常）两边都不算确认，继续轮询，交给 20s 超时兜底解锁。
const FOLLOW_CONFIRM_POLL_INTERVAL_MS = 1000
// 兜底超时：接口一直不追平时不能让按钮永久禁用
const FOLLOW_CONFIRM_TIMEOUT_MS = 20000
// 最多翻几页找人：列表按时间倒序，刚建立 / 解除的关系一般就在前几页
const FOLLOW_CONFIRM_MAX_PAGES = 3
// 离开当前创作者主页（路由切换 / 组件卸载）后停止轮询，不再改任何状态
let followConfirmAborted = false

// 扫我的关注列表前几页，找目标创作者：
// - presence：'matched' 在列表里；'absent' 翻到底都没有；'unknown' 翻页上限内没到底 / 响应异常，不下结论
// - item：命中时把列表里那一行一起带回来 —— 它的 followers 就是服务端算上这次关系之后的粉丝数，
//   正好拿来当主页粉丝数的权威值（个人中心的关注列表用的也是这一个数）
const readFollowingListPresence = async(requestCreatorId) => {
  for (let page = 1; page <= FOLLOW_CONFIRM_MAX_PAGES; page += 1) {
    const res = await getFollowingList({ userId: followerId.value, page })
    const rawList = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : null)
    if (!rawList) return { presence: 'unknown', item: null }
    const matched = rawList.find(item =>
      String(item?.userId ?? item?.user_id ?? item?.id ?? '') === requestCreatorId
    )
    if (matched) return { presence: 'matched', item: matched }
    if (!(res?.has_more ?? res?.hasMore)) return { presence: 'absent', item: null }
  }
  return { presence: 'unknown', item: null }
}

// 等关注列表和这次操作对齐，返回列表里命中的那一行（没命中 / 超时 / 中途离开返回 null）。
const confirmFollowStateFromFollowingList = async(expectFollowing, requestCreatorId) => {
  const deadline = Date.now() + FOLLOW_CONFIRM_TIMEOUT_MS
  for (;;) {
    if (followConfirmAborted || creatorId.value !== requestCreatorId) return null

    let presence = 'unknown'
    let matchedItem = null
    try {
      const result = await readFollowingListPresence(requestCreatorId)
      presence = result.presence
      matchedItem = result.item
    } catch (error) {
      // 接口失败不下结论，等下一次轮询；仍由下面的超时兜底解锁
      console.warn('[creator-info] 确认关注状态失败:', error)
    }
    if (followConfirmAborted || creatorId.value !== requestCreatorId) return null

    // 关注：列表里已经出现他；取关：翻到底确实不在了。只有这两种情况才说明服务端跟上了这次操作。
    // 取关方向不能用 `presence !== 'matched'`：'unknown' 是「翻页上限内没到底 / 响应异常」，
    // 也就是没有结论，当成已确认会立刻解锁按钮 —— 关系还在后面的页里（关注的人多）时，
    // 用户再点一下关注，服务端状态就被点成反的。这里和关注方向一样继续轮询，由超时兜底解锁。
    const settled = expectFollowing ? presence === 'matched' : presence === 'absent'
    if (settled) return matchedItem

    if (Date.now() >= deadline) return null
    await new Promise(resolve => setTimeout(resolve, FOLLOW_CONFIRM_POLL_INTERVAL_MS))
    if (followConfirmAborted || creatorId.value !== requestCreatorId) return null
  }
}

// 关注列表行里的粉丝数：列表接口没有统一 schema，顶层和 stats 里都取一次。
// 用「字段是否存在」判断而不是 `> 0`：粉丝数真的是 0 时也要能采用。
const listRowFansOf = (item) => {
  if (!item || typeof item !== 'object') return null
  const raw = item.followers ?? item.fans_count ?? item.follower_count ?? item.fans ??
    item.stats?.followers ?? item.stats?.fans_count ?? item.stats?.follower_count ?? item.stats?.fans
  const value = Number(raw)
  return Number.isFinite(value) && value >= 0 ? value : null
}

const toggleFollow = async() => {
  if (followPending.value) return
  // 未登录 / 缺少创作者 id 时拿不到完整参数，不做任何状态变更
  if (!followerId.value || !creatorId.value) {
    console.warn('[creator-info] 缺少 followerId / followeeId，跳过关注请求')
    return
  }

  const nextFollowing = !isFollowing.value
  const prevStats = { ...stats.value }

  // 用户又点了一次：让还在飞的「关注列表核对」作废
  followActionVersion += 1

  // 乐观更新
  isFollowing.value = nextFollowing
  stats.value = {
    ...stats.value,
    fans: Math.max(0, stats.value.fans + (nextFollowing ? 1 : -1))
  }
  // 记下这次意图：后端落库落后时，下次进主页仍按本地意图显示；
  // 同时带上他的展示信息，落到「已关注」列表的本地兜底里（列表接口慢时也能看到他）
  markFollowIntent(creatorId.value, nextFollowing, {
    profile: {
      name: creator.value.name,
      avatar: creator.value.avatar,
      // 列表行展示的是粉丝数，用页面上的值（已包含这次的乐观 ±1）
      followers: stats.value.fans
    }
  })

  followPending.value = true
  try {
    await submitFollow(nextFollowing)
    // 记下这次的「粉丝数预支」：服务端 followers 是滞后更新的，用户点完立马退出去再进来时
    // 它还是旧值。在服务端把这次关注 / 取关算进去之前，重新进这个主页继续用乐观值渲染
    // （见 resolveFollowState 的第 2 段）；等 followers 追上后自动清掉这条记录。
    markFollowCountPending(creatorId.value, nextFollowing ? 1 : -1, prevStats.fans)
    // 请求返回不算完：等 /v3/ai/following 的口径和这次点击对齐后再解锁按钮
    // （关注 → 列表里出现他，取关 → 翻到底确实不在他；说不清就继续等，超时兜底），
    // 避免连点把服务端状态点乱。
    //
    // 顺手把粉丝数收敛到「关注列表」的口径：上面那一下乐观 ±1 先持续显示，
    // 列表核对到之后就用它那一行的 followers 覆盖 —— 个人中心的关注列表渲染的也是这个数，
    // 两处从此同源，不会再出现「主页比列表多 1」。
    //
    // 但采用有个前提：列表那一行的 followers 必须「已经算上这次关注」。
    // 列表行的计数来自服务端聚合，可能比关系本身晚一点更新 —— 这时它给的是点击前的旧值，
    // 直接采用就会把刚 +1 的乐观值顶回去（表现成「点完关注立刻回退」）。
    // 所以只在 listFans > 点击前的值 时采用（说明服务端确实把你算进去了）；
    // 没命中 / 计数还没追上 / 超时，都保持乐观值不动，等下次重新拉资料自然收敛。
    // 取关方向拿不到权威值（列表里已经没有他了），乐观 -1 同样留着。
    const confirmedItem = await confirmFollowStateFromFollowingList(nextFollowing, creatorId.value)
    const listFans = listRowFansOf(confirmedItem)
    if (nextFollowing && listFans !== null && listFans > prevStats.fans) {
      stats.value = { ...stats.value, fans: listFans }
    }
  } catch (error) {
    // 失败回滚
    isFollowing.value = !nextFollowing
    stats.value = prevStats
    clearFollowIntent(creatorId.value)
    // 这次点击没生效，预支也要一起撤掉，否则下次进主页还会凭它多算一个
    clearFollowCountPending(creatorId.value)
    console.error('[creator-info] 关注操作失败:', error)
    // 失败只是「这次请求没成功」，不代表服务端还是点击前的状态（比如取消关注其实
    // 已经落库、只是响应没回来）。回滚后马上用关注列表核对一次，
    // 避免按钮停在一个跟服务端对不上的状态（个人中心数量 / 列表却是对的）。
    void verifyFollowStateFromFollowingList()
    // http.js 的响应拦截器只在「服务端有响应、非 silent、且没有 action 负载」时
    // 弹全局错误弹窗；只有它不弹的情况才需要本地补一次提示，避免同一次失败提示两次。
    const httpDialogShown = Boolean(error?.response) &&
      !error?.config?.__silent &&
      !error?.response?.data?.action
    if (!httpDialogShown) {
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  } finally {
    followPending.value = false
  }
}

// ---- 已关注 / 粉丝列表弹框 ----
// 两个列表走不同接口：已关注 /v3/ai/following、粉丝 /v3/ai/followers，
// 传参都是 { userId: 主页所属用户 user_id, page }，返回 { data, page, has_more }。
// 右侧按钮状态由每条数据的 subscribed 决定：已关注列表默认「已关注」，粉丝列表默认「关注」。
const followDialog = reactive({
  visible: false,
  type: 'following',
  list: [],
  page: 0,
  hasMore: false,
  loading: false,
  loaded: false
})

const followDialogTitle = computed(() =>
  followDialog.type === 'followers' ? t('creatorPage.fans') : t('creatorPage.followed')
)

const initialOf = (name) => (name || '?').trim().charAt(0).toUpperCase()

// 列表项里 followers 可能挂在顶层，也可能挂在 stats 里，这里统一取一次。
const followersOfUser = (item) => {
  const direct = readFirstNumber(item, ['followers', 'fans_count', 'follower_count', 'fans'])
  if (direct) return direct
  return readFirstNumber(item?.stats, ['followers', 'fans_count', 'follower_count', 'fans'])
}

// 关注列表要「后关注的排前面」。列表接口没有返回关注时间，所以优先用本地记下的
// 关注时间（关注成功时写入，见 creatorFollowIntent.readFollowedAtMap）；
// 万一后端以后带了关注时间字段，用它的值（跨设备也准）。两者都没有的老记录保持
// 接口返回的相对顺序，排在后面（Array.prototype.sort 稳定）。
const FOLLOWED_AT_FIELDS = [
  'followed_at',
  'followedAt',
  'follow_time',
  'followTime',
  'subscribed_at',
  'subscribedAt',
  'subscribe_time',
  'subscribeTime',
  'subscription_time',
  'subscriptionTime'
]

// 秒级 / 毫秒级时间戳、以及可解析的时间字符串都统一成毫秒
const parseFollowedAt = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value < 1e12 ? Math.round(value * 1000) : Math.round(value)
  }
  if (typeof value === 'string' && value.trim()) {
    const numeric = Number(value)
    if (Number.isFinite(numeric)) return numeric < 1e12 ? Math.round(numeric * 1000) : Math.round(numeric)
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

const followedAtFromServer = (item) => {
  for (const field of FOLLOWED_AT_FIELDS) {
    const at = parseFollowedAt(item?.[field])
    if (at) return at
  }
  return 0
}

const normalizeFollowUser = (item) => ({
  userId: String(item?.userId ?? item?.user_id ?? item?.id ?? ''),
  name: item?.name || item?.nickname || '',
  avatar: item?.avatar || item?.avatar_url || '',
  followers: followersOfUser(item),
  followedAt: followedAtFromServer(item),
  // 后端没给 subscribed 时按列表类型兜底：已关注列表默认已关注，粉丝列表默认未关注
  subscribed: typeof item?.subscribed === 'boolean'
    ? item.subscribed
    : followDialog.type === 'following',
  pending: false
})

// 只有「已关注」列表需要按关注时间倒序；粉丝列表保持接口顺序
const sortFollowingListNewestFirst = (list, type) => {
  if (type !== 'following' || list.length < 2) return list
  const localFollowedAt = readFollowedAtMap()
  const atOf = (item) => Number(item?.followedAt) || Number(localFollowedAt[item?.userId]) || 0
  return [...list].sort((left, right) => atOf(right) - atOf(left))
}

// ---- 「已关注」列表的本地兜底 ----
// 关注 / 取关接口落库有延迟（连续点关注再取消时更明显），个人中心的
// /v3/ai/following 可能还查不到刚关注的人，表现成「关注数量是对的、列表里却没有他」。
// 点关注时本地已经记下了这个人和他的展示信息（见 creatorFollowIntent.markFollowIntent），
// 这里在落库窗口内先把本地这条补进列表；服务端追上后同一 userId 由服务端那条顶替，
// 过了窗口还查不到就说明这次关注没落库，兜底行也不再显示。
const LOCAL_FOLLOW_FALLBACK_MAX = 20

const localFollowedRows = () => {
  const map = readFollowedCreatorMap()
  const now = Date.now()
  return Object.entries(map)
    .filter(([userId, record]) => (
      userId &&
      // 没有名字的记录渲染出来是空行，不如不显示（老数据只有时间戳）
      record?.name &&
      record.at &&
      now - record.at <= FOLLOW_SETTLE_WINDOW_MS
    ))
    .map(([userId, record]) => ({
      userId,
      name: record.name,
      avatar: record.avatar,
      followers: record.followers,
      followedAt: record.at,
      // 本地记的是「我关注了他」，所以这一行默认就是已关注
      subscribed: true,
      pending: false
    }))
    .sort((left, right) => right.followedAt - left.followedAt)
    .slice(0, LOCAL_FOLLOW_FALLBACK_MAX)
}

// 本地兜底只补「已关注」列表，且不覆盖服务端已经返回的同一个人
const withLocalFollowedRows = (list, type) => {
  if (type !== 'following') return list
  const existed = new Set(list.map((item) => item.userId))
  const fallback = localFollowedRows().filter((item) => !existed.has(item.userId))
  return fallback.concat(list)
}

// 翻页追加时按 userId 去重：本地兜底行和服务端分页里可能是同一个人
const dedupeFollowUsers = (list) => {
  const seen = new Set()
  return list.filter((item) => {
    if (!item.userId) return true
    if (seen.has(item.userId)) return false
    seen.add(item.userId)
    return true
  })
}

const fetchFollowList = async(type, page) => {
  const targetUserId = creatorId.value || followerId.value
  if (!targetUserId) return
  followDialog.loading = true
  try {
    const request = type === 'followers' ? getFollowersList : getFollowingList
    const res = await request({ userId: targetUserId, page })
    const rawList = Array.isArray(res?.data)
      ? res.data
      : (Array.isArray(res) ? res : [])
    const list = rawList.map(normalizeFollowUser)
    // 翻页是往后面追加，每次都按关注时间重排整份列表，保证「后关注的」一直在最上面
    followDialog.list = sortFollowingListNewestFirst(
      page <= 1
        ? withLocalFollowedRows(dedupeFollowUsers(list), type)
        : dedupeFollowUsers(followDialog.list.concat(list)),
      type
    )
    followDialog.hasMore = Boolean(res?.has_more ?? res?.hasMore)
    followDialog.page = page
  } catch (error) {
    console.error('[creator-info] 获取关注 / 粉丝列表失败:', error)
    followDialog.hasMore = false
  } finally {
    followDialog.loaded = true
    followDialog.loading = false
  }
}

// 只有自己的主页才允许点开关注 / 粉丝列表：别人的主页点击直接返回，
// 既不弹框也不请求接口。
const openFollowDialog = (type) => {
  if (!isSelfProfile.value) return
  if (followDialog.visible && followDialog.type === type) return
  followDialog.visible = true
  followDialog.type = type
  followDialog.list = []
  followDialog.page = 0
  followDialog.hasMore = false
  followDialog.loaded = false
  void fetchFollowList(type, 1)
}

// 统计数字的点击入口：非本人主页直接返回，不进入上面的流程
const openFollowDialogFromStat = (type) => {
  if (!isSelfProfile.value) return
  openFollowDialog(type)
}

const closeFollowDialog = () => {
  followDialog.visible = false
}

// 点关注 / 粉丝列表里的某一行：进这个用户的创作者主页。
// 参数口径和顶部栏「个人中心」入口（top-message.vue 的 goPersonalCenter）一致：
// 点关注 / 粉丝列表里的某一行：进这个用户的创作者主页。
// 参数口径和顶部栏「个人中心」入口（top-message.vue 的 goPersonalCenter）一致：
// userId 就是列表项里的 user_id（也是关注接口的 followeeId），
// name / avatar 顺带带过去，主页可以先把资料渲染出来，接口返回后再校正。
// returnTo 指向个人中心：创作者主页的返回按钮优先用它（见 safeBackNavigate），
// 否则会走「来源页」兜底逻辑，把人带回进入个人中心之前的那个页面。
// 这一跳是同一条路由换 userId，组件实例会被复用（不会重新挂载）。
// 弹框不再手动关闭：v-if 已绑定 isSelfProfile，路由切到别人主页时弹框自动隐藏；
// 用户点回退回到自己主页后，isSelfProfile 恢复 true，弹框重新显示。
const openUserProfile = (item) => {
  const userId = String(item?.userId || '')
  if (!userId) return
  router.push({
    name: 'creator',
    params: { userId },
    query: {
      name: item?.name || '',
      avatar: item?.avatar || '',
      returnTo: route.fullPath
    }
  })
}

// 触底加载下一页：接近底部就补一页，loading / hasMore 在外面挡重复请求。
const onFollowListScroll = (event) => {
  const el = event?.target
  if (!el || followDialog.loading || !followDialog.hasMore) return
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
    void fetchFollowList(followDialog.type, followDialog.page + 1)
  }
}

// 弹框是整屏浮层，但真正能滚的只有中间那一列列表：鼠标停在两侧留白 / 顶部返回栏上时，
// 滚轮事件不会落到列表上，列表就滚不动。这里把浮层上的滚轮量转交给列表容器，
// 保证「鼠标在盒子外也能滚」；落在列表内的滚轮保持浏览器默认行为，不重复处理。
const followDialogBodyRef = ref(null)

const onFollowDialogWheel = (event) => {
  const el = followDialogBodyRef.value
  if (!el) return
  // 已经滚在列表里（含列表内的按钮等子元素）时交给浏览器默认滚动
  if (event.target && el.contains(event.target)) return
  if (el.scrollHeight <= el.clientHeight) return
  // deltaMode 为 1 时 deltaY 的单位是「行」，换算成像素，避免滚得特别慢
  const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
  if (!delta) return
  event.preventDefault()
  // 改 scrollTop 会触发列表自身的 scroll 事件，触底加载下一页的逻辑照常生效
  el.scrollTop += delta
}

// 弹框里的关注 / 取消关注：复用主页同一套 follow / unfollow，
// followerId 仍是当前登录用户，followeeId 换成列表里的目标用户。
const toggleItemFollow = async(item) => {
  if (!item?.userId || item.pending) return
  if (!followerId.value || item.userId === followerId.value) return

  const nextSubscribed = !item.subscribed
  // 弹框里关注 / 取关的都是「我」和别人之间的关系，改的是我的关注数：
  // 已关注列表里取关 = 我的关注数 -1，粉丝列表里回关 = +1。
  // 这里同步更新资料卡的「已關注」，避免要重新进页面才看到变化。
  const prevStats = { ...stats.value }
  item.subscribed = nextSubscribed
  item.pending = true
  stats.value = {
    ...stats.value,
    following: Math.max(0, stats.value.following + (nextSubscribed ? 1 : -1))
  }
  // 和主页关注按钮一致：记下意图，避免后端落库落后导致状态看起来没保存；
  // 同时把这一行的展示信息记下来，供「已关注」列表本地兜底用
  markFollowIntent(item.userId, nextSubscribed, {
    profile: { name: item.name, avatar: item.avatar, followers: item.followers }
  })
  try {
    const request = nextSubscribed ? follow : unfollow
    const res = await request({
      followerId: followerId.value,
      followeeId: item.userId
    })
    if (res && res.success === false) {
      throw new Error(res.message || 'follow request failed')
    }
  } catch (error) {
    // 失败回滚：列表里的按钮状态和资料卡上的关注数一起还原
    item.subscribed = !nextSubscribed
    stats.value = prevStats
    clearFollowIntent(item.userId)
    console.error('[creator-info] 关注列表操作失败:', error)
    const httpDialogShown = Boolean(error?.response) &&
      !error?.config?.__silent &&
      !error?.response?.data?.action
    if (!httpDialogShown) {
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  } finally {
    item.pending = false
  }
}

// 个人中心左上角的回退：回到进入个人中心之前的那一页。
// 来源页由顶部栏入口（top-message.vue 的 goPersonalCenter）通过 returnTo 带过来：
// 从首页进来回首页，从创作中心进来回创作中心，从 AI 创作进来回 AI 创作。
// 没有来源信息时兜底回首页，和以前的表现一致。
// 语言前缀由路由守卫补齐（/home -> /{lang}/home）。
const goBackToHome = () => {
  const returnTo = typeof route.query.returnTo === 'string' ? route.query.returnTo : ''
  const currentLanguage = resolveSupportedLanguage(route.params.lang)
  const localizedReturnTo = currentLanguage
    ? localizeInternalPath(returnTo, currentLanguage)
    : returnTo
  const returnToPath = localizedReturnTo.split('?')[0].split('#')[0]
  if (returnTo.startsWith('/') && returnToPath !== route.path) {
    router.replace(localizedReturnTo)
    return
  }
  router.replace('/home')
}

const goBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'home',
    stickyKey: 'creator'
  })
}

onMounted(async() => {
  void ensureInteractionHydrated(useMainStore().user?.user_id)
  await Promise.all([fetchCreatorProfile(), loadTab('roles')])
  // 资料接口的关注状态不可靠，首屏渲染后再用「我的关注列表」核对一次
  void verifyFollowStateFromFollowingList()
})

// creator 路由同名会复用组件实例：从 /creator/A 导航到 /creator/B 时组件不会重新挂载，
// onMounted 不会再执行，若不处理就会一直显示上一个用户的资料与内容列表。
// 这里监听 creatorId，切人时丢掉各 tab 的缓存（list / page / loaded / loading），
// 再用和首屏同样的流程重新拉一次资料与「角色」tab。
watch(creatorId, async() => {
  // 路由复用时 creator 里的名字 / 头像仍是上一个人的，先按当前 query 还原，
  // 和首次进入这个页面时的行为保持一致，接口返回后再覆盖。
  creator.value = {
    name: readQueryText(route.query.name),
    avatar: readQueryText(route.query.avatar)
  }
  // 上一个用户的 tab 缓存全部作废，避免 loadTab 因 state.loaded === true 直接返回
  Object.values(tabState).forEach((state) => {
    state.list = []
    state.hasMore = false
    state.page = 0
    state.loaded = false
    state.loading = false
  })
  // 回到「角色」tab：切人后只有这个 tab 会被重新加载
  activeTab.value = 'roles'
  await Promise.all([fetchCreatorProfile(), loadTab('roles')])
  // 切到自己主页时，一并刷新「我的人设」
  if (isSelfProfile.value) void fetchPersonaList()
  // 和首屏一致：资料接口的关注状态不可靠，渲染后再用「我的关注列表」核对一次
  void verifyFollowStateFromFollowingList()
})
</script>

<style lang="scss" scoped>
.creator-page {
  width: 100%;
  min-height: 100vh;
  background:
    radial-gradient(circle at 50% -12%, rgba(130, 110, 254, 0.22), transparent 52%),
    linear-gradient(to bottom, #1b1430 0%, #10002a 68%, #10002a 100%);
  color: #fff;
  padding: 0 16px 36px;
  box-sizing: border-box;
}

.creator-shell {
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  margin-top: 3px;
}

.creator-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 6px 0;

  .header-icon {
    width: 36px;
    height: 36px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    transition: background-color 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    svg {
      width: 24px;
      height: 24px;
      display: block;
    }
  }

  .header-icon-back svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.creator-profile {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 4px;

  .creator-avatar {
    width: 68px;
    height: 68px;
    flex: none;
    border-radius: 50%;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .creator-avatar-fallback {
      font-size: 26px;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.8);
    }
  }

  .creator-name {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    line-height: 1.25;
    color: #fff;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-word;
  }
}

.creator-summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-top: 20px;
  padding: 0 18px 0 4px;

  .summary-stats {
    display: flex;
    align-items: flex-start;
    gap: 44px;
  }

  .stat {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .stat-value {
    font-size: 19px;
    font-weight: 700;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }

  .stat-label {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.55);
  }

  .follow-btn {
    min-width: 92px;
    height: 36px;
    padding: 0 20px;
    border: none;
    border-radius: 18px;
    background: #f4cf93;
    color: #35260f;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

    &:hover:not(:disabled) {
      background: #f8dbab;
    }

    &:active:not(:disabled) {
      transform: scale(0.96);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.7;
    }

    &.is-following {
      background: rgba(255, 255, 255, 0.14);
      color: rgba(255, 255, 255, 0.78);
    }
  }
}

.creator-tabs {
  display: flex;
  align-items: center;
  gap: 34px;
  margin-top: 26px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);

  .tab-item {
    position: relative;
    padding: 0 2px 12px;
    border: none;
    background: transparent;
    color: rgba(255, 255, 255, 0.55);
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: rgba(255, 255, 255, 0.8);
    }

    &.active {
      color: #fff;
      font-weight: 700;

      &::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: -1px;
        width: 26px;
        height: 3px;
        border-radius: 2px;
        background: #fff;
        transform: translateX(-50%);
      }
    }
  }
}

.creator-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}

// 卡片右上角操作按钮（只在本人主页出现）：
// 角色 / 相册是垃圾桶删除，收藏 / 已喜歡是和角色主页同款的高亮图标
.card-action {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 3;
  width: 28px;
  height: 28px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
    display: block;
    flex: none;
  }

  // 删除：线性垃圾桶图标
  &.is-remove svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  // 收藏 / 喜歡：默认就是「已高亮」状态，配色与角色主页的 active 一致。
  // 两个图标都是设计给的「取消」实心形状（自带一道斜杠），用填充渲染。
  &.is-favorite {
    background: rgba(244, 198, 128, 0.2);
    color: #f4c680;

    svg {
      fill: currentColor;
      stroke: none;
    }
  }

  &.is-like {
    background: rgba(255, 77, 109, 0.2);
    color: #ff4d6d;

    // 这个「取消点赞」图标是设计给的实心形状（心 + 斜杠），用填充渲染
    svg {
      fill: currentColor;
      stroke: none;
    }
  }

  &:not(:disabled):hover {
    transform: translateY(-1px);
  }

  &:not(:disabled):active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 2px solid #826efe;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

// 相册格子：纯媒体、正方形，不带文字信息；点图片预览，点视频播放
.album-cell {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  transform: translateZ(0);

  .album-cover {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    object-position: center;
  }

  .album-paid-overlay {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.2);
    backdrop-filter: blur(5px);
    pointer-events: none;

    span {
      padding: 2px 14px;
      border-radius: 100px;
      background: #000;
      color: #ffbd58;
      font-size: 14px;
    }
  }


  &.is-video-playing .album-play {
    opacity: 0;
  }

  // 视频角标：告诉用户这一格点开是播放而不是看图
  .album-play {
    position: absolute;
    right: 6px;
    bottom: 6px;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    pointer-events: none;
    transition: opacity 0.2s ease;

    svg {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }
  }
}

.char-card {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1.12;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  transform: translateZ(0);

  &.is-skeleton {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.05) 25%,
      rgba(255, 255, 255, 0.12) 50%,
      rgba(255, 255, 255, 0.05) 75%
    );
    background-size: 200% 100%;
    animation: char-skeleton 1.4s ease infinite;
  }

  .char-cover {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    object-position: center top;
    transition: transform 0.35s ease;
  }

  .char-mask {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(0, 0, 0, 0) 42%, rgba(0, 0, 0, 0.78) 100%);
    pointer-events: none;
  }

  .char-info {
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 9px;
  }

  .char-title {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.3;
    color: #fff;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    word-break: break-word;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
  }

  .char-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 7px;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.92);
    font-variant-numeric: tabular-nums;

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }

    .meta-icon {
      width: 14px;
      height: 14px;
      flex: none;
      fill: currentColor;
    }

    .meta-eye {
      width: 16px;
      height: 16px;
      margin-left: auto;
      flex: none;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.7;
    }
  }

  &:hover .char-cover {
    transform: scale(1.04);
  }
}

.creator-empty {
  padding: 64px 0;
  text-align: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.45);

  // 本人主页的「角色」列表为空时，用创作中心那套空状态
  // （creation.vue 的 .creation-default）：同一张插画 + 同一句文案，只是插画按原比例放大一点
  .creator-empty-img {
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    justify-content: center;

    img {
      width: 240px;
      height: auto;
    }
  }

  .creator-empty-text {
    text-align: center;
    color: #b3a6bf;
    font-size: 16px;

    span {
      color: #826efe;
    }
  }
}

// Sentinel 组件自带红 / 蓝的状态底色（调试样式），这里覆盖掉，
// 只保留下面我们自己画的转圈和「沒有更多資料」文案。
.creator-sentinel-wrap :deep(.sentinel) {
  background-color: transparent;
}

.creator-sentinel {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;

  .sentinel-loading {
    width: 22px;
    height: 22px;
    border: 2px solid rgba(255, 255, 255, 0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: char-spin 0.8s linear infinite;
  }

  .sentinel-end {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.35);
  }
}

/* 关注数据可点击：点「已关注 / 粉丝」打开对应列表弹框 */
.stat-clickable {
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.8;
  }

  &:active {
    opacity: 0.65;
  }
}

/* 已关注 / 粉丝列表弹框：整屏浮层，顶部返回 + 居中标题，下面滚动列表 */
.follow-dialog {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  background:
    radial-gradient(circle at 50% -12%, rgba(130, 110, 254, 0.22), transparent 52%),
    linear-gradient(to bottom, #1b1430 0%, #10002a 68%, #10002a 100%);
  color: #fff;
  animation: follow-dialog-in 0.18s ease;
}

/* 在别人主页时隐藏弹框（不销毁 DOM），避免回退时重建触发 opacity 入场动画闪出主页 */
.follow-dialog--hidden {
  visibility: hidden;
  pointer-events: none;
}

/* 内容列宽度对齐主页：max-width 640 + 左右 16 内边距 */
.follow-dialog-panel {
  width: 100%;
  max-width: 672px;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0 16px;
  box-sizing: border-box;
}

.follow-dialog-header {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  height: 56px;
  padding: 6px 0;

  .header-icon {
    width: 36px;
    height: 36px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: #fff;
    transition: background-color 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    svg {
      width: 24px;
      height: 24px;
      display: block;
    }
  }

  .header-icon-back svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}

.follow-dialog-title {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
}

.follow-dialog-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  // 列表滚动条美化：细 + 半透明，跟弹层的深紫底色融合，不再露出系统默认的粗灰条。
  // 只有不支持 ::-webkit-scrollbar 的浏览器（Firefox）才用标准属性：
  // Safari 18.2+ 一旦 scrollbar-width/color 生效就会跳过下面的 ::-webkit-scrollbar 样式，
  // 那样 Safari 上又会变成和 Chrome 不一样的滚动条。
  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.24) transparent;
  }

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.24);

    &:hover {
      background: rgba(255, 255, 255, 0.42);
    }
  }

  &::-webkit-scrollbar-corner {
    background: transparent;
  }
}

.follow-row {
  display: flex;
  align-items: center;
  gap: 12px;
  // 右侧留出与滚动条之间的距离：滚动条是 6px 的窄条，原来按钮直接贴在它旁边。
  // 只缩进右侧内容（按钮），border-bottom 仍然横跨整行，分割线长度不变。
  padding: 14px 12px 14px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.follow-avatar {
  width: 52px;
  height: 52px;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .follow-avatar-fallback {
    font-size: 20px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.8);
  }
}

.follow-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.follow-name {
  font-size: 17px;
  font-weight: 700;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.follow-meta {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.55);
}

.follow-action-btn {
  flex: none;
  min-width: 92px;
  height: 38px;
  padding: 0 20px;
  border: none;
  border-radius: 19px;
  background: #f4cf93;
  color: #35260f;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;

  &:hover:not(:disabled) {
    background: #f8dbab;
  }

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }

  /* 已关注：浅色胶囊，文案变「已关注」 */
  &.is-following {
    background: #ececf0;
    color: #2b2b33;
  }
}

.follow-dialog-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 0 28px;
}

.follow-dialog-loading {
  width: 22px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: char-spin 0.8s linear infinite;
}

.follow-dialog-empty,
.follow-dialog-end {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.35);
}

@keyframes follow-dialog-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes char-skeleton {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

@keyframes char-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 480px) {
  .creator-profile .creator-avatar {
    width: 60px;
    height: 60px;
  }

  .creator-profile .creator-name {
    font-size: 20px;
  }

  .creator-summary {
    padding-right: 6px;

    .summary-stats {
      gap: 32px;
    }
  }

  .creator-tabs {
    gap: 26px;
  }
}

/* ================= 个人中心（本人主页）布局 ================= */
/* 顶部导航复用全局 TopMessage：桌面固定 70px、手机端 100px，这里把内容让出来 */
.creator-page--center {
  padding: 70px 0 64px;
  /* 顶部导航（TopMessage）是 fixed 的实色块：桌面 70px、手机 100px + 安全区。
     页面背景原本是「顶部光晕 + 渐变」，和顶栏的 #141427 颜色对不上，
     两者交界处就会出现一条很明显硬边。这里让背景在顶栏高度内保持同色，
     再往下 48px 过渡回原来的渐变，接缝就没了（顶栏本身没改，其它页面不受影响）。 */
  --creator-topbar-height: 70px;
  background:
    linear-gradient(
      to bottom,
      #141427 0,
      #141427 var(--creator-topbar-height),
      rgba(20, 20, 39, 0) calc(var(--creator-topbar-height) + 48px)
    ),
    radial-gradient(circle at 50% -12%, rgba(130, 110, 254, 0.22), transparent 52%),
    linear-gradient(to bottom, #1b1430 0%, #10002a 68%, #10002a 100%);
}

/* 桌面端两栏：左侧资料 / 宝石卡，右侧人设 + 内容列表 */
.creator-shell--center {
  max-width: 1450px;
  padding: 0 40px;
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  gap: 26px;
}

.creator-side {
  width: 378px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.side-card {
  position: relative;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background: linear-gradient(180deg, rgba(40, 33, 55, 0.92) 0%, rgba(28, 22, 41, 0.92) 100%);
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.32);
}

/* ---- 资料卡 ---- */
.side-card-profile {
  padding: 26px 24px 0;
  text-align: center;
}

/* 齿轮：编辑头像，位置和设计稿一样在卡片右上角 */
.side-gear {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 38px;
  height: 38px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.82);
  transition: background-color 0.2s ease, color 0.2s ease;

  svg {
    width: 20px;
    height: 20px;
    display: block;
    fill: currentColor;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }
}

/* 头像：外圈紫粉渐变描边 */
.side-avatar {
  position: relative;
  width: 168px;
  height: 168px;
  margin: 4px auto 0;
  padding: 3px;
  box-sizing: border-box;
  border-radius: 50%;
  background: linear-gradient(135deg, #c08cff 0%, #ff8fd0 52%, #8a5cff 100%);
  box-shadow: 0 0 36px rgba(168, 110, 255, 0.45);

  img,
  .side-avatar-fallback {
    width: 100%;
    height: 100%;
    display: block;
    border-radius: 50%;
    overflow: hidden;
    object-fit: cover;
    background: #2a2338;
  }

  .side-avatar-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 56px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.85);
  }
}

.side-name {
  margin: 20px 0 0;
  /* 图标 + 名字排一行并整体居中，名字太长时仍然可以换行 */
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.25;
  color: #fff;
  word-break: break-word;

  .side-name-text {
    min-width: 0;
    word-break: break-word;
  }

  /* 铅笔图标：淡淡的描边，提示可以点击改名 */
  .side-name-edit-icon {
    width: 20px;
    height: 20px;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
    color: rgba(255, 255, 255, 0.5);
    transition: color 0.2s ease;
  }

  &:hover .side-name-edit-icon {
    color: rgba(255, 255, 255, 0.85);
  }
}

/* 点名字进入编辑态：输入框样式和名字保持一致，避免跳版 */
.side-name-input {
  width: 100%;
  margin: 20px 0 0;
  padding: 6px 10px;
  box-sizing: border-box;
  border: 1px solid rgba(166, 124, 255, 0.65);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  font-size: 22px;
  font-weight: 700;
  text-align: center;
  outline: none;
}

/* 回退按钮：资料卡左上角 */
.side-back {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 38px;
  height: 38px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.82);
  transition: background-color 0.2s ease, color 0.2s ease;

  svg {
    width: 20px;
    height: 20px;
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }
}

/* 未订阅时的升级入口：金色描边胶囊 */
.side-pro {
  margin: 16px auto 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border: 1px solid #e6bd72;
  border-radius: 22px;
  background: rgba(230, 189, 114, 0.08);
  color: #f0cd8b;
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(230, 189, 114, 0.16);
  }

  .side-pro-crown {
    width: 18px;
    height: 18px;
    fill: currentColor;
  }
}

/* 已订阅的方案显示：配色 / 圆角 / 白字和右上角头像下拉里的方案标签一致，
   尺寸按资料卡放大一档，和上面的「升級 Pro」胶囊保持同一种体量 */
.side-pro-plan {
  margin: 16px auto 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 26px;
  border-radius: 999px;
  background: linear-gradient(104.91deg, #5644e3 27.9%, #eac0fd 73.94%);
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.9;
  }
}

.side-divider {
  height: 1px;
  margin: 26px -24px 0;
  background: rgba(255, 255, 255, 0.08);
}

/* 关注 / 粉丝数据：左右各一半，中间竖分割线 */
.side-stats {
  display: flex;
  align-items: center;
  padding: 22px 0 26px;
}

.side-stat {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  .side-stat-value {
    font-size: 26px;
    font-weight: 700;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }

  .side-stat-label {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.55);
  }
}

.side-stat-divider {
  width: 1px;
  height: 44px;
  flex: none;
  background: rgba(255, 255, 255, 0.1);
}

/* ---- 宝石卡 ---- */
.side-card-gems {
  padding: 26px 24px 28px;
}

.gems-row {
  display: flex;
  align-items: center;
  gap: 12px;

  .gems-icon {
    width: 34px;
    height: 34px;
    flex: none;
    display: block;
    object-fit: contain;
  }

  .gems-label {
    font-size: 22px;
    font-weight: 700;
    color: #fff;
  }

  .gems-value {
    margin-left: auto;
    font-size: 30px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    background: linear-gradient(90deg, #f472b6 0%, #c084fc 100%);
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
  }
}

.gems-buy,
.gems-free {
  width: 100%;
  height: 50px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-radius: 25px;
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  transition: filter 0.2s ease, background-color 0.2s ease, transform 0.2s ease;

  &:active {
    transform: scale(0.985);
  }
}

.gems-buy {
  margin-top: 24px;
  border: none;
  background: linear-gradient(93deg, #8b5cf6 0%, #a855f7 100%);

  &:hover {
    filter: brightness(1.08);
  }
}

.gems-free {
  margin-top: 14px;
  border: 1px solid rgba(167, 125, 255, 0.55);
  background: rgba(255, 255, 255, 0.02);

  &:hover {
    background: rgba(167, 125, 255, 0.12);
  }
}

.gems-chevron {
  width: 20px;
  height: 20px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.gems-gift {
  width: 24px;
  height: 24px;
  flex: none;
  fill: currentColor;
  color: #c4a5ff;
}

/* ---- 右侧内容列 ---- */
.creator-shell--center .creator-main {
  flex: 1;
  min-width: 0;
  padding-top: 16px;
}

/* 我的人设：标题 + 查看全部 + 横向滚动的一排卡片 */
.persona-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.persona-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #fff;
}

.persona-view-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.6);
  font-size: 17px;
  white-space: nowrap;
  transition: color 0.2s ease;

  &:hover {
    color: #fff;
  }
}

.persona-chevron {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.persona-row {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-top: 22px;
  padding-bottom: 6px;
  overflow-x: auto;

  /* 滚动条和弹框列表一样压细，避免这一行出现粗灰条 */
  @supports not selector(::-webkit-scrollbar) {
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
  }

  &::-webkit-scrollbar {
    height: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.2);
  }

  /* 按住鼠标拖动中：整行显示抓手光标，并禁止选中文字 */
  &.is-dragging {
    cursor: grabbing;
    user-select: none;
    -webkit-user-select: none;

    .persona-item {
      cursor: grabbing;
    }
  }
}

.persona-item {
  position: relative;
  flex: none;
  width: 110px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
}

/* 人设卡片右上角的删除按钮：和创作中心「我的人设」那颗小圆按钮是一个用途，
   这里放在缩略图右上角，只有非默认人设会响应（默认人设点击会提示不可删除） */
.persona-remove {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 2;
  width: 24px;
  height: 24px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;

  svg {
    width: 14px;
    height: 14px;
    display: block;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:not(:disabled):hover {
    background: rgba(0, 0, 0, 0.78);
    transform: translateY(-1px);
  }

  &:not(:disabled):active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 2px solid #826efe;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.persona-thumb {
  width: 110px;
  height: 110px;
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  display: grid;
  place-items: center;

  img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
    object-position: center top;
    transition: transform 0.3s ease;
  }

  .persona-thumb-fallback {
    font-size: 34px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.75);
  }
}

.persona-item:hover .persona-thumb img {
  transform: scale(1.05);
}

/* 新增人设：虚线框 + 加号 */
.persona-thumb-add {
  border: 1.5px dashed rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.03);
  color: #fff;
  font-size: 42px;
  font-weight: 300;
  line-height: 1;
}

.persona-name {
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.72);
}

/* 分页 tabs：字号更大，选中态是粉→黄渐变下划线 */
.creator-shell--center .creator-tabs {
  gap: 44px;
  margin-top: 34px;

  .tab-item {
    padding: 0 2px 16px;
    font-size: 18px;
    color: rgba(255, 255, 255, 0.6);

    &:hover {
      color: rgba(255, 255, 255, 0.85);
    }

    &.active {
      color: #fff;
      font-weight: 700;

      &::after {
        width: 48px;
        height: 4px;
        background: linear-gradient(90deg, #f472b6 0%, #fbbf24 100%);
      }
    }
  }
}

/* 卡片网格：桌面 5 列，卡片更修长，信息只留名字 + 喜欢数 */
.creator-shell--center .creator-grid {
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 20px;
  margin-top: 24px;
}

.creator-shell--center .char-card {
  aspect-ratio: 228 / 390;
  border-radius: 18px;

  .char-info {
    left: 14px;
    right: 14px;
    bottom: 14px;
  }

  .char-title {
    font-size: 18px;
  }

  .char-meta {
    gap: 8px;
    margin-top: 8px;
    font-size: 16px;
    font-weight: 600;

    .meta-icon {
      width: 18px;
      height: 18px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  }
}

/* 角色 / 收藏 / 喜歡 卡片右上角操作按钮：个人中心里给大一点的圆形底。
   相册格子不在这里面，沿用下面原有的小尺寸，避免删除按钮在图片上过于抢眼 */
.creator-shell--center .char-card .card-action {
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.5);

  svg {
    width: 18px;
    height: 18px;
  }
}

@media (max-width: 1240px) {
  .creator-shell--center {
    padding: 0 24px;
    gap: 20px;
  }

  .creator-side {
    width: 330px;
  }

  .creator-shell--center .creator-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }
}

@media (max-width: 1024px) {
  /* 窄屏：资料卡和宝石卡横排在内容上方 */
  .creator-shell--center {
    flex-direction: column;
    gap: 24px;
    /* 换成纵向布局后必须让子项撑满：
       align-items: flex-start 是桌面左右两栏留下的，留着它主列会按内容宽度收缩 ——
       人设那一行是横向滚动容器，它的 min-content 就是「全部人设的总宽」，
       于是主列被撑得比屏幕还宽：卡片变成两张巨卡、右边被 body 的 overflow-x: hidden 裁掉，
       人设行也因为没有溢出而滑不动。 */
    align-items: stretch;
  }

  .creator-side {
    width: 100%;
    flex-direction: row;
    align-items: stretch;
  }

  .creator-side > .side-card {
    flex: 1;
    min-width: 0;
  }

  .creator-shell--center .creator-main {
    padding-top: 0;
  }
}

@media (max-width: 767px) {
  .creator-page--center {
    padding-top: 100px;
  }

  .creator-shell--center {
    padding: 0 16px;
  }

  .creator-side {
    flex-direction: column;
  }

  .creator-shell--center .creator-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .creator-shell--center .char-card {
    .char-title {
      font-size: 15px;
    }

    .char-meta {
      gap: 6px;
      font-size: 14px;

      .meta-icon {
        width: 15px;
        height: 15px;
      }
    }
  }

  .persona-title {
    font-size: 22px;
  }

  .persona-item,
  .persona-thumb {
    width: 92px;
  }

  .persona-remove {
    top: 4px;
    right: 4px;
    width: 22px;
    height: 22px;

    svg {
      width: 13px;
      height: 13px;
    }
  }

  .persona-thumb {
    height: 92px;
  }

  .persona-name {
    max-width: 92px;
  }

  .creator-shell--center .creator-tabs {
    gap: 28px;

    .tab-item {
      font-size: 18px;
    }
  }
}

@media (max-width: 480px) {
  .creator-shell--center .creator-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* 桌面端个人中心：左栏（资料卡 + 宝石卡）固定不动，
   右栏的卡片区域（相册 / 喜欢 / 收藏 / 角色）自己滚动 */
@media (min-width: 1025px) {
  .creator-page--center {
    /* 整页高度锁在一屏内，页面本身不再滚动 */
    height: 100vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding-bottom: 24px;
  }

  .creator-shell--center {
    flex: 1;
    min-height: 0;
    align-items: stretch;
  }

  /* 左栏：内容正常时不出现滚动条；屏幕偏矮、内容确实超高时才自己滚，避免被裁掉。
     内边距 + 负外边距是为了给卡片阴影留出空间，卡片位置和两栏间距保持不变。 */
  .creator-side {
    height: 100%;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 6px;
    margin: 0px;

    @supports not selector(::-webkit-scrollbar) {
      scrollbar-width: thin;
      scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
    }

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
    }
  }

  /* 右栏：人设行 + tab 固定，下面的卡片区域占满剩余高度 */
  .creator-shell--center .creator-main {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    padding-top: 16px;
  }

  .creator-shell--center .creator-content {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    /* 滚动条占位用负外边距抵消，卡片宽度不会因为出现滚动条而跳动 */
    padding-right: 10px;
    margin-right: -10px;

    @supports not selector(::-webkit-scrollbar) {
      scrollbar-width: thin;
      scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
    }

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.18);
    }

    &::-webkit-scrollbar-corner {
      background: transparent;
    }
  }

  /* 人设行和 tab 不参与伸缩，高度始终由内容决定，只有卡片区滚动 */
  .creator-shell--center .creator-main > .persona-block,
  .creator-shell--center .creator-main > .creator-tabs {
    flex: none;
  }
}

/* 手机端兼容：整体单列排布，左栏两张卡收紧尺寸，按钮和字号按小屏缩放 */
@media (max-width: 767px) {
  .creator-page--center {
    /* 顶部工具栏手机端 height: 100px，而它是 border-box（bootstrap 的
       *,::before,::after{box-sizing:border-box}），刘海安全区已经包含在这 100px 里了。
       这里再叠加 env(safe-area-inset-top) 就会多让出一个刘海高度的空白，所以只让 100px。
       页面背景的同色区域（--creator-topbar-height）同上，必须和顶栏实际高度一致。 */
    padding-top: 100px;
    --creator-topbar-height: 100px;
    /* 底部也给手势条留出空间 */
    padding-bottom: calc(32px + env(safe-area-inset-bottom));
  }

  .creator-shell--center {
    padding: 0 16px;
    gap: 18px;
  }

  /* 主列再兜一层：必须撑满屏幕，不能被内容（人设行）撑宽 */
  .creator-shell--center .creator-main {
    width: 100%;
    max-width: 100%;
    align-self: stretch;
  }

  .creator-side {
    flex-direction: column;
    gap: 18px;
  }

  /* ---- 资料卡 ---- */
  .side-card-profile {
    padding: 22px 18px 0;
  }

  .side-back {
    top: 16px;
    left: 16px;
    width: 36px;
    height: 36px;

    svg {
      width: 18px;
      height: 18px;
    }
  }

  .side-avatar {
    width: 140px;
    height: 140px;

    .side-avatar-fallback {
      font-size: 46px;
    }
  }

  .side-name {
    margin-top: 16px;
    font-size: 22px;
    gap: 6px;
  }

  .side-name .side-name-edit-icon {
    width: 18px;
    height: 18px;
  }

  .side-name-input {
    margin-top: 16px;
    font-size: 18px;
  }

  .side-pro {
    height: 42px;
    margin-top: 14px;
    padding: 0 20px;
    font-size: 16px;
  }

  .side-pro-plan {
    height: 42px;
    margin-top: 14px;
    padding: 0 22px;
    font-size: 15px;
  }

  .side-divider {
    margin: 22px -18px 0;
  }

  .side-stats {
    padding: 18px 0 22px;
  }

  .side-stat {
    .side-stat-value {
      font-size: 22px;
    }

    .side-stat-label {
      font-size: 13px;
    }
  }

  .side-stat-divider {
    height: 38px;
  }

  /* ---- 宝石卡 ---- */
  .side-card-gems {
    padding: 22px 18px 24px;
  }

  .gems-row {
    .gems-icon {
      width: 30px;
      height: 30px;
    }

    .gems-label {
      font-size: 20px;
    }

    .gems-value {
      font-size: 26px;
    }
  }

  .gems-buy {
    margin-top: 20px;
  }

  .gems-free {
    margin-top: 12px;
  }

  .gems-buy,
  .gems-free {
    height: 46px;
    font-size: 16px;
  }

  /* 人设横滑：这一行自己就是横向滚动容器，宽度必须由父级约束住
     （min-width: 0 + max-width: 100%），否则行会被内容撑宽，
     表现成「右边几张人设被裁掉、而且左右滑不动」。 */
  .creator-shell--center .persona-block,
  .creator-shell--center .persona-row {
    min-width: 0;
    max-width: 100%;
  }

  .persona-row {
    /* 触屏上保留惯性滚动，并显式声明这一行横向可滑（纵向仍然滚页面） */
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-x: contain;
    touch-action: pan-x pan-y;
  }

  /* 卡片区域（角色 / 相册 / 收藏 / 喜欢）：手机端与「AI 创作中心 → 历史记录」保持一致——
     两列、12px 间距、方图卡片，页面整体上下滚动，每张卡片都能完整展示。
     直接用两列网格、列宽 minmax(0, 1fr)，卡片宽度交给网格算：
     比 flex + width: calc(50% - 6px) + gap 稳（后者两张卡加间距刚好 100%，
     取整误差就会让第二张跑到容器右侧），也不再依赖 display: contents ——
     老 WebView 不支持它时会退化成别的列数，卡片大小就不可控了。 */
  .creator-shell--center .creator-content {
    min-width: 0;
    max-width: 100%;
    margin-top: 16px;
  }

  .creator-shell--center .creator-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 0;
    min-width: 0;
  }

  .creator-shell--center .char-card,
  .creator-shell--center .album-cell {
    width: auto;
    max-width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 14px;
  }

  /* 卡片文字、间距按小卡片收敛 */
  .creator-shell--center .char-card {
    .char-info {
      left: 8px;
      right: 8px;
      bottom: 8px;
    }

    .char-title {
      font-size: 14px;
    }

    .char-meta {
      gap: 5px;
      margin-top: 5px;
      font-size: 13px;

      .meta-icon {
        width: 13px;
        height: 13px;
      }
    }
  }

  .creator-shell--center .album-cell {
    border-radius: 14px;
  }

  /* 加载哨位和空状态各占一行，排在卡片下面 */
  .creator-shell--center .creator-sentinel-wrap,
  .creator-shell--center .creator-empty {
    width: 100%;
  }

  /* 小卡片上的操作按钮同步缩小，避免盖住画面 */
  .creator-shell--center .char-card .card-action,
  .creator-shell--center .album-cell .card-action {
    top: 6px;
    right: 6px;
    width: 26px;
    height: 26px;

    svg {
      width: 14px;
      height: 14px;
    }
  }
}

@media (max-width: 480px) {
  /* 小屏下 tab 间距和字号收紧，四个 tab 不会挤到换行 / 溢出 */
  .creator-shell--center .creator-tabs {
    gap: 18px;

    .tab-item {
      padding-bottom: 12px;
      font-size: 16px;

      &.active::after {
        width: 34px;
        height: 3px;
      }
    }
  }

  .persona-head {
    gap: 10px;
  }

  .persona-title {
    font-size: 20px;
  }

  .persona-view-all {
    font-size: 15px;
  }
}
</style>
