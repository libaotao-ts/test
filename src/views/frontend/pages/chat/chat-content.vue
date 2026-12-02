<template>
  <!-- 聊天内容主容器 -->
  <div class="chat-content-container" v-bind="attrs">
    <!-- 聊天内容框 - 当选中角色时显示 -->
    <div class="chat-content-box" v-if="character.uuid" :class="[isMobel ? 'chat-isBleow' : '']">
      <!-- 会话列表按钮：桌面端在侧栏隐藏时显示（贴在左上角）；
           手机端改到顶部栏内和菜单按钮一起右对齐，见 .chat-main-avatar -->
      <div
        class="right-btn pointer"
        @click="openChatGroup"
        v-if="showChatGroupBtn && !isMobel"
      >
        <img src="@/assets/pic/right_hide.png" alt="" />
      </div>

      <!-- 小屏返回：右侧栏展开时隐藏，避免和聊天上方按钮重叠 -->
      <div v-if="isMobel && !setStore.showChatRight" class="back-btn">
        <img src="@/assets/pic/back-arrow.png" alt="" @click="goBack" />
      </div>

      <!-- 金币显示框 -->
      <!-- <div class="coins-box">
        <div class="coins pointer" @click="router.push('/store')">
          <img src="@/assets/pic/coinsIcn.png" alt="" />
          {{ user?.gems || 0 }}
        </div>
      </div> -->

      <!-- 聊天主要内容区域 -->
      <div
        class="chat-content-main"
        :class="{ 'is-restoring-scroll': isChatScrollRestoring }"
        ref="mainScroll"
      >
        <!-- 角色头像和名称 -->
        <!-- 会话列表按钮（左上角）显示时整体右移，避免按钮压住头像 -->
        <div
          class="chat-main-avatar"
          :class="{
            'has-chat-group-btn': showChatGroupBtn,
            'has-right-sidebar-btn': setStore.showChatRight
          }"
        >
          <!-- 只有头像和名字本身可点，点击整行空白处不跳转角色主页。 -->
          <div
            class="chat-main-avatar-link pointer"
            role="link"
            tabindex="0"
            :aria-label="character.name || character.theme"
            @click="gotoRole"
            @keydown.enter="gotoRole"
          >
            <img
              :src="character.avatar || character.cover"
              :alt="$t('chat.avatarAlt')"
              @error="handleAvatarError"
            />
            <p>{{ character.name || character.theme }}</p>
          </div>

          <!-- 手机：会话列表按钮和菜单按钮成组靠右，顺序为「会话列表 → 菜单」 -->
          <button
            v-if="isMobel && showChatGroupBtn"
            class="chat-group-menu-button"
            type="button"
            :aria-label="$t('chat.chats')"
            @click.stop="openChatGroup"
          >
            <img
              class="chat-group-menu-icon"
              src="@/assets/pic/right_hide.png"
              alt=""
            />
          </button>

          <button
            v-if="!setStore.showChatRight"
            class="chat-sidebar-menu-button"
            type="button"
            :aria-label="$t('menu.menu')"
            @click.stop="openChatRightSidebar"
          >
            <span class="chat-sidebar-menu-icon" aria-hidden="true"></span>
          </button>

          <!-- 更换语言功能已注释 -->
          <!-- <div class="header-actions">
            <el-button
              class="lang-pill"
              round
              size="small"
              @click="showLanguageModal = true"
            >
              <svg viewBox="0 0 24 24" width="10" height="10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="feather-icon"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
              <span>{{ $t('chat.changeLanguage') }}</span>
            </el-button>
          </div> -->
        </div>

        <!-- 角色信息描述 -->
        <div class="chat-main-info">
          <span class="title">
            <span
              v-if="isCharacterInfoLoading"
              class="character-info-loading"
              role="status"
              :aria-label="$t('common.loading')"
            ></span>
            <template v-else>{{ characterInfoLabel }}</template>
          </span>
          {{ character.bio }}
        </div>

        <div class="chat-message-ts">{{ dateFormate(chat.ts) }}</div>

        <!-- 初始接收消息 -->
        <div class="chat-receive-message chat-message-row">
          <div class="chat-message-avatar">
            <img :src="character.avatar || character.cover" :alt="$t('chat.avatarAlt')" @error="handleAvatarError" />
          </div>
          <div
            class="chat-message-column"
            :class="{
              'has-media-blocks': getMessageBlocks(
                chat.init.message,
                chat.init.image,
                chat.init.greeting_blocks
              ).some(block => block.type === 'image')
            }"
          >
            <div class="chat-message-box">
              <template v-for="(block, blockIndex) in getMessageBlocks(chat.init.message, chat.init.image, chat.init.greeting_blocks)" :key="`init-${block.type}-${blockIndex}`">
                <div v-if="block.type === 'text'" class="chat-message-text">
                  <p
                    v-for="(i, textIndex) in splitText(block.text)"
                    :key="`${textIndex}-${i.text}`"
                    :class="{ 'text2': i.type === 3, 'text-bold': i.type === 1, 'text-emphasis': i.type === 6 }"
                  >
                    {{ i.text }}
                  </p>
                </div>
                <div v-else-if="block.type === 'image'" class="chat-message-image pointer" @click="clickImage(block.url)">
                  <img :src="block.url" :alt="$t('chat.imageAlt')" @error="handleMediaError" />
                </div>
              </template>
            </div>

          </div>
        </div>

        <!-- 聊天消息列表 -->
        <template v-for="(item, index) in chat.messages" :key="index">
          <!-- 消息时间戳 -->
          <div class="chat-message-ts" v-if="item.ts && item.type && dateFormate(item.ts)">
            {{ dateFormate(item.ts) }}
          </div>
          <!-- 系统提示（切换人设等） -->
          <div class="chat-system-notice" v-if="item.notice">{{ item.content }}</div>
          <!-- 发送的消息 -->
          <div class="user_msg chat-message-row" v-if="item.type&&!item.giftImg">
            <div class="chat-message-avatar user-message-avatar">
              <img
                :src="userMessageAvatar"
                :alt="$t('chat.avatarAlt')"
                @error="handleUserAvatarError"
              />
            </div>
            <div class="chat-send-message pointer" v-html="formatText(item.content)" @click="openMsgAction(index, $event, 'user')"></div>
            <!--
              紧贴文字右侧的红色感叹号：发送失败（消息没发出去）或回复中断（刷新页面 / 关掉页面 /
              切换网络导致 AI 回复丢失）都会显示，点一下即可重试 —— 两种情况的处理不同，
              见 retrySend：前者重发这条消息，后者只补 AI 回复。
            -->
            <el-icon
              class="msg_err pointer"
              v-if="item.err"
              :title="$t('chat.retry')"
              @click="retrySend(item, index)"
            ><WarningFilled /></el-icon>
          </div>
          <div class="user_gift" v-if="item.type&&item.giftImg">
              <p>{{ $t('chat.sendGift') }} {{ item.giftName }} x {{ item.giftCount }}</p>
              <img :src="item.giftImg" />
          </div>
          <!-- 接收的消息 -->
          <div class="chat-receive-message chat-message-row" v-if="!item.type && !item.notice && hasRenderableChatAssistantMessage(item)">
            <div class="chat-message-avatar">
              <img :src="character.avatar || character.cover" :alt="$t('chat.avatarAlt')" @error="handleAvatarError" />
            </div>
            <div
              class="chat-message-column"
              :class="getMessageLayoutClasses(item)"
            >
              <div class="chat-message-box">
              <template v-for="(block, blockIndex) in getMessageBlocks(item.message, item.image, item.greeting_blocks)" :key="`${index}-${block.type}-${blockIndex}`">
                <div
                  v-if="block.type === 'text'"
                  class="chat-message-text pointer"
                  :class="{ 'is-masked-text': item.masked }"
                  @click="openMsgAction(index, $event, 'ai')"
                >
                  <p
                    v-for="(i, textIndex) in splitText(block.text)"
                    :key="`${textIndex}-${i.text}`"
                    :class="{ 'text2': i.type === 3, 'text-bold': i.type === 1, 'text-emphasis': i.type === 6 }"
                  >
                    {{ i.text }}
                  </p>
                  <!-- 消息模糊mask遮罩层 -->
                  <div v-if="item.masked" class="masked pointer" @click.stop="router.push(getStorePath())">
                    <div class="get_pro">
                      {{ $t('chat.getPro') }}
                    </div>
                  </div>
                </div>
                <div v-else-if="block.type === 'image'" class="chat-message-image pointer" :class="{ 'is-paid-locked': isMessageImageLocked(item) }" @click="clickImage(block.url, !isMessageImageLocked(item), item)">
                  <img :src="block.url" :alt="$t('chat.imageAlt')" @error="handleMediaError" />
                  <!-- 未付费图片：使用官方图片相同的白色锁图标，不显示额外的升级文字。 -->
                  <div class="image-pro-overlay" v-if="isMessageImageLocked(item)" @click.stop="clickImage(block.url, false, item)">
                    <el-icon class="image-pro-lock" aria-hidden="true">
                      <Lock />
                    </el-icon>
                  </div>
                </div>
              </template>
              <!-- ai任务部分 -->
              <div class="ai_task" v-if="item?.taskImg || (item?.taskVideo && !hasMessageMediaImage(item))" :id="item.taskId">
                <div v-if="item?.taskImg" style="position: relative;height: 100%;">
                  <img :src="item.taskImg" @click="clickImage(item.taskImg, true, item)" @error="handleMediaError" alt="">
                  <div v-if="!item?.showMove && item.progress == 100" class="make_it_move pointer" @click="movePhoto(item)">
                    <img src="@/assets/pic/move_img.png" alt="">
                    <span>{{ $t('chat.makeItMove') }}</span>
                  </div>
                </div>
                <video
                  v-if="item?.taskVideo && !hasMessageMediaImage(item)"
                  :src="item.taskVideo"
                  preload="metadata"
                  controls
                ></video>

                <!-- 进度遮罩 -->
                <div class="progress-mask" v-if="item.progress !== undefined && item.progress < 100 && !item.error">
                  <div class="progress-text">{{ item.progress }}%</div>
                  <div class="progress-bar-bg">
                    <div class="progress-bar-fill" :style="{ width: item.progress + '%' }"></div>
                  </div>
                </div>

                <!-- 失败/重试状态 -->
                <div class="error-mask" v-if="item.error">
                  <div class="error-text">{{ $t('chat.generationFailed') }}</div>
                  <div class="retry-btn pointer" @click="retryTask(item)">
                    <img src="@/assets/pic/restart.png" :alt="$t('chat.retryAlt')">
                    <span>{{ $t('chat.retry') }}</span>
                  </div>
                </div>
              </div>
              <div class="spicy_pro pointer" v-if="item.masked" @click="router.push(getStorePath())">
                <div class="lft">
                  <img class="lft_f_img" src="@/assets/pic/star_left.png" alt="">
                  <img class="lft_r_img" src="@/assets/pic/star_right.png" alt="">
                  <span>{{ $t('chat.spicyMessageTip') }}</span>
                </div>
                <div class="rgt">
                  <span>{{ $t('chat.getPro') }}</span>
                  <el-icon><ArrowRightBold /></el-icon>
                </div>
              </div>
              </div>
              <!-- 消息点赞 / 重新生成 / 继续生成按钮 -->
              <div
                class="re-btns"
                v-if="index + 1 === chat.messages.length && !item.masked && !messageLoading && !item.hideActions && getMessageBlocks(item.message, item.image, item.greeting_blocks).some(block => block.type === 'text') && !item.taskImg && !item.taskVideo"
              >
                <div class="re-btns-left" v-if="lastAiMessage">
                  <div
                    ref="likeBtnRef"
                    class="re-like pointer"
                    :class="{ active: likeState === 'like' }"
                    @click="toggleLike"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" :fill="likeState === 'like' ? '#ff4d4f' : 'none'" :stroke="likeState === 'like' ? '#ff4d4f' : '#ffffff'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </div>
                  <div
                    ref="dislikeBtnRef"
                    class="re-like re-dislike pointer"
                    :class="{ active: likeState === 'dislike' }"
                    @click="toggleDislike"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" :fill="likeState === 'dislike' ? '#ff4d4f' : 'none'" :stroke="likeState === 'dislike' ? '#ff4d4f' : '#ffffff'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      <path d="M12 6l-2 4l4 3l-2 4v3" :fill="none" :stroke="likeState === 'dislike' ? '#3b3148' : '#ffffff'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </div>
                  <div
                    class="re-like re-generate-image pointer"
                    :title="$t('chat.generateImage')"
                    @click="clickGenerateImage"
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                  </div>
                </div>
                <div class="re-btns-right">
                  <div class="re-btn pointer" @click="clickGenerateMessage">
                    <img src="@/assets/pic/re-icon.png" alt="" />
                  </div>
                  <div class="re-btn continue-btn pointer" @click="clickContinueMessage">
                    <el-icon><CaretRight /></el-icon>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- 消息操作弹窗：用户消息（复制 / 撤回）、角色消息（仅复制） -->
        <Teleport to="body">
          <div
            v-if="msgAction"
            ref="msgActionRef"
            class="msg-action-popup"
            :style="{
              left: msgAction.x + 'px',
              top: msgAction.y + 'px',
              transform: msgAction.showBelow
                ? 'translate(-50%, 8px)'
                : 'translate(-50%, calc(-100% - 8px))'
            }"
          >
            <div class="msg-action-item pointer" @click="openEditMessage">{{ $t('persona.edit') }}</div>
            <div class="msg-action-item pointer" @click="copyMessage">{{ $t('chat.copy') }}</div>
            <div
              v-if="msgAction.role !== 'ai'"
              class="msg-action-item msg-action-recall pointer"
              @click="recallMessage"
            >
              {{ $t('chat.recall') }}
            </div>
          </div>
        </Teleport>

        <!-- 消息编辑弹窗 -->
        <Teleport to="body">
          <div v-if="editMessageDialog.visible" class="message-edit-overlay">
            <div class="message-edit-dialog" role="dialog" aria-modal="true" @click.stop>
              <textarea
                v-model="editMessageDialog.content"
                class="message-edit-textarea"
                :disabled="editMessageDialog.saving"
                autofocus
              ></textarea>
              <div class="message-edit-actions">
                <button type="button" class="message-edit-cancel" :disabled="editMessageDialog.saving" @click="closeEditMessage">
                  {{ $t('common.cancel') }}
                </button>
                <button type="button" class="message-edit-save" :disabled="editMessageDialog.saving" @click="saveEditedMessage">
                  {{ $t('common.save') }}
                </button>
              </div>
            </div>
          </div>
        </Teleport>

        <div class="chat-receive-message chat-message-row streaming-ai-message" v-if="hasStreamingReply">
          <div class="chat-message-avatar">
            <img :src="character.avatar || character.cover" :alt="$t('chat.avatarAlt')" @error="handleAvatarError" />
          </div>
          <div class="chat-message-column">
            <div class="chat-message-box">
              <div
                class="chat-message-text"
                :class="{ 'is-masked-text': streamingMasked }"
                @click.stop="streamingMasked && router.push(getStorePath())"
              >
                <p
                  v-for="(i, textIndex) in splitStreamingText(streamingReply)"
                  :key="`stream-${textIndex}`"
                  :class="{ 'text2': i.type === 3, 'text-bold': i.type === 1, 'text-emphasis': i.type === 6 }"
                >
                  {{ i.text }}
                </p>
                <div v-if="streamingMasked" class="masked pointer">
                  <div class="get_pro">{{ $t('chat.getPro') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-receive-message chat-message-row chat-pending-message" v-if="messageLoading && !hasStreamingReply">
          <div class="chat-message-avatar">
            <img :src="character.avatar || character.cover" :alt="$t('chat.avatarAlt')" @error="handleAvatarError" />
          </div>
          <div class="chat-message-column">
            <div class="chat-message-box chat-message-loading">
              <img src="@/assets/pic/loading2.svg" :alt="$t('chat.loadingIconAlt')" />
            </div>
          </div>
        </div>


        <button
          class="show-right-btn pointer"
          type="button"
          v-if="setStore.showChatRight"
          :aria-label="$t('menu.menu')"
          @click="setStore.showChatRight = false"
        >
          <span class="chat-sidebar-menu-icon is-highlight" aria-hidden="true"></span>
        </button>
      </div>

      <!-- 底部区域 -->
      <div class="chat-footer-wrapper">

        <!-- 话题灵感建议 -->
        <div class="chat-message-idea" v-show="showIdea" ref="inspireRef">
          <div class="idea-header">
            <div class="idea-title">
              <span class="idea-title-icon footer-image-icon--inspiration" aria-hidden="true"></span>
              <span>{{ $t('chat.inspirationTitle') }}</span>
              <span
                ref="ideaHintRef"
                class="idea-hint"
                :class="{ 'is-scrolling': ideaHintScrolling }"
                @mouseenter="startIdeaHintScroll"
                @mouseleave="stopIdeaHintScroll"
              >
                <span class="idea-hint-text">{{ $t('chat.inspirationHint') }}</span>
              </span>
            </div>
            <button
              type="button"
              class="idea-refresh pointer"
              :class="{ 'is-loading': inspirationLoading }"
              :disabled="inspirationLoading || messageLoading"
              :aria-label="$t('chat.refreshInspiration')"
              :aria-busy="inspirationLoading"
              :title="$t('chat.refreshInspiration')"
              @click="refreshInspiration"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 11a8 8 0 1 0-2.35 5.65" />
                <path d="M20 4v7h-7" />
              </svg>
            </button>
          </div>
          <div
            v-if="inspirationLoading && !currentInspiration.length"
            class="idea-loading"
            role="status"
            :aria-label="$t('common.loading')"
          >
            <span class="idea-loading-spinner" aria-hidden="true"></span>
          </div>
          <div
            v-else
            class="idea-list"
          >
            <div
              class="idea-item"
              v-for="(item, index) in currentInspiration.slice(0, 3)"
              :key="`${item}-${index}`"
            >
              <button
                type="button"
                class="idea-action idea-edit pointer"
                :aria-label="$t('chat.fillInspiration')"
                :title="$t('chat.fillInspiration')"
                @click.stop="fillIdea(item)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </button>
              <span class="idea-copy">
                <span
                  v-for="(segment, segmentIndex) in parseInspirationSegments(item)"
                  :key="segmentIndex"
                  :class="segment.italic ? 'idea-italic' : 'idea-dialogue'"
                >{{ segment.text }}</span>
              </span>
              <button
                type="button"
                class="idea-action idea-send pointer"
                :aria-label="$t('chat.sendInspiration')"
                :title="$t('chat.sendInspiration')"
                :disabled="messageLoading"
                @click.stop="sendIdea(item)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21.5 3.5 10 15" />
                  <path d="m21.5 3.5-5.2 17-6.3-5.5L3.5 13Z" />
                  <path d="m10 15 1.2 5.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- 模型选择面板 -->
        <ModelPanel
          :visible="modelShow"
          :models="modelArr"
          :selected-model="currentModelId"
          :current-conversation-tokens="displayedConversationTokens"
          :memory-min="currentModelMemoryMin"
          :memory-max="currentModelMemoryMax"
          :background="character.cover || character.avatar"
          :global-enabled="Boolean(allCharactersModelId) && currentAppliesGlobal"
          :frozen-conversation="isCurrentConversationGlobalDisabled"
          :memory-value="currentMemoryLimit"
          :all-characters-memory-limit="allCharactersMemoryLimit"
          :all-characters-model-id="allCharactersModelId || ''"
          :legacy-models="showLegacyModels"
          :model-anchor="modelButtonRef"
          :base-selected-model="baseModelId"
          :base-memory-value="baseMemoryLimit"
          :saving="modelSaving"
          :loading="modelLoading"
          @close="modelShow = false"
          @save="handleModelPanelSave"
        />

        <!-- ai功能弹窗 -->
        <div class="ai_pop" v-show="aiGenerate" ref="aiPopRef">
          <img class="ai_close" src="@/assets/pic/ai-close.png" alt="" @click="aiGenerate = false">
          <!--
            这里用 v-show，没展开也会参与渲染，所以性别必须走 characterGender（带兜底），
            不能直接写 character.gender.toLowerCase()：会话里的角色资料可能是列表摘要数据
            （个人主页的收藏 / 已喜歡列表只返回 uuid / name / cover / bio），读 undefined
            会抛 TypeError，把整块聊天内容一起渲染不出来（右侧空白、左侧会话列表还在）。
          -->
          <h3>{{ isFemaleCharacter ? $t('chat.whatShouldSheDo') : $t('chat.whatShouldHeDo') }}</h3>
          <p>{{ isFemaleCharacter ? $t('chat.tapMomentShe') : $t('chat.tapMomentHe') }}</p>
          <ul class="ai_photo" ref="scrollContainer"
            @wheel="handleWheel" @mousedown="startDrag"
            @mousemove="onDrag"
            @mouseup="stopDrag"
            @mouseleave="stopDrag"
            v-if="aiListReady"
          >
            <template v-if="aiType == 'photo'">
              <li class="ai_item" v-for="(data, index) in dataList" :key="index" :data-photo-index="index" @click="aiCreate(data, true)">
                <div class="ai-image-wrap">
                  <div
                    class="ai-image-skeleton"
                    :class="{ 'is-hidden': getPhotoImageState(index).loaded }"
                    aria-hidden="true"
                  ></div>
                  <img
                    v-if="getPhotoImageState(index).requested"
                    class="custom_img"
                    :class="{ 'is-loaded': getPhotoImageState(index).loaded }"
                    :src="data.cover"
                    alt=""
                    @load="handlePhotoImageLoad(index)"
                    @error="handlePhotoImageError(index)"
                  >
                  <div class="coins_price">
                    <img src="@/assets/pic/coinsIcn.png" alt="" v-if="data.gems">
                    <span class="coins_span">{{ data.gems ? data.gems : $t('chat.free') }}</span>
                  </div>
                </div>
                <span class="item_span">
                   <span class="text">{{ data.title }}</span>
                </span>
              </li>
            </template>
            <template v-else>
              <li class="ai_item ai-video-template-item" v-for="(data, index) in dataList" :key="index" :data-video-index="index" @click="aiCreate(data, false)">
                <div class="ai-image-wrap ai-video-wrap">
                  <div
                    class="ai-image-skeleton"
                    :class="{ 'is-hidden': getVideoImageState(index).posterLoaded || getVideoImageState(index).videoLoaded }"
                    aria-hidden="true"
                  ></div>
                  <img
                    v-if="getVideoImageState(index).posterRequested"
                    class="custom_img video-poster"
                    :class="{ 'is-loaded': getVideoImageState(index).posterLoaded && !getVideoImageState(index).videoLoaded }"
                    :src="data.static_cover"
                    alt=""
                    @load="handleVideoPosterLoad(index)"
                    @error="handleVideoPosterError(index)"
                  >
                  <video
                    v-if="getVideoImageState(index).videoRequested"
                    class="custom_img action-video"
                    :class="{ 'is-loaded': getVideoImageState(index).videoLoaded }"
                    :src="data.cover"
                    preload="metadata"
                    :poster="data.static_cover"
                    :playsinline="true"
                    :muted="true"
                    :loop="true"
                    :autoplay="true"
                    @canplay="handleVideoCanPlay(index)"
                    @error="handleVideoError(index)"
                  ></video>
                  <div class="coins_price">
                    <img src="@/assets/pic/coinsIcn.png" alt="" v-if="data.gems">
                    <span class="coins_span">{{ data.gems ? data.gems : $t('chat.free') }}</span>
                  </div>
                </div>
                <span class="item_span">
                  <span class="text">{{ data.title }}</span>
                </span>
              </li>
            </template>
            <img class="ai_loading" :src="defaultImg" v-show="loadingMore">
          </ul>
          <ul v-else class="ai_photo" v-loading="aiLoadings"
            element-loading-background="#1B1C21"></ul>
        </div>

        <!-- 礼物弹窗 -->
        <div class="giftPop" v-if="GiftShow" ref="giftRef">
          <Gift
            :avatar="character.avatar || character.cover"
            :gender="characterGender"
            @close="GiftClose()"
            @has-sent-gift="hasSentGift"
          />
        </div>

        <download-banner
          v-if="showDownloadBanner"
          class="chat-download-banner"
          @download="handleDownloadBanner"
          @close="closeDownloadBanner"
        />

        <!-- 消息评价面板 -->
        <div class="reviewPop" v-if="showReview" ref="reviewRef">
          <MessageReview
            :userId="user?.user_id"
            :conversationId="chat.init?.conversation"
            :messageId="reviewMessageId"
            @close="handleReviewClose"
            @submitted="commitLikeState"
          />
        </div>

        <!-- 不满意 / 打分评价面板 -->
        <div class="reviewPop" v-if="showDislike" ref="dislikeReviewRef">
          <MessageReview
            mode="rate"
            :userId="user?.user_id"
            :conversationId="chat.init?.conversation"
            :messageId="reviewMessageId"
            @close="handleReviewClose"
            @submitted="commitLikeState"
          />
        </div>

        <!-- 聊天底部工具栏 -->
        <div class="chat-footer" :class="[isMobel ? 'chat-footer-mobel' : '']">
          <!-- 功能按钮区域 -->
          <div
            class="chat-footer-header"
            ref="chatFooterHeader"
            @wheel="handleWheelFooter"
            @pointerdown="onFooterPointerDown"
            @pointermove="onFooterPointerMove"
            @pointerup="onFooterPointerUp"
            @pointercancel="onFooterPointerUp"
            @click.capture="onFooterClickCapture"
          >
            <!-- 智能回覆 / 靈感 -->
            <button
              type="button"
              class="footer-header-item footer-inspiration-item pointer"
              :class="{ 'is-active': showIdea }"
              :aria-label="$t('chat.inspirationTitle')"
              :aria-busy="inspirationLoading"
              @click="clickIdea"
            >
              <span
                v-if="inspirationLoading"
                class="footer-inspiration-loading"
                role="status"
                :aria-label="$t('common.loading')"
              ></span>
              <span
                v-else
                class="footer-raster-icon footer-image-icon--inspiration"
                aria-hidden="true"
              ></span>
            </button>

            <!-- 模型切換 -->
            <button
              type="button"
              class="footer-header-item footer-model-item pointer"
              ref="modelButtonRef"
              :aria-expanded="modelShow"
              aria-label="Switch model"
              @click="clickModel"
            >
              <span class="footer-raster-icon footer-image-icon--model" aria-hidden="true"></span>
              <span v-if="footerModelLabel" class="footer-model-label">{{ footerModelLabel }}</span>
              <span
                v-else
                class="footer-model-loading"
                role="status"
                :aria-label="$t('common.loading')"
              ></span>
              <svg class="footer-chevron-icon" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg>
            </button>
            <!-- 圖片 / 視頻 -->
            <button
              type="button"
              class="footer-header-item footer-media-item pointer"
              @click="getAITemp(t.type)"
              v-for="(t, i) in aiData"
              :key="i"
              :aria-label="t.title"
            >
              <span
                v-if="t.type === 'photo'"
                class="footer-raster-icon footer-image-icon--picture"
                aria-hidden="true"
              ></span>
              <span
                v-else
                class="footer-raster-icon footer-image-icon--video"
                aria-hidden="true"
              ></span>
            </button>
            <!-- 創建角色 -->
            <button
              type="button"
              class="footer-header-item footer-create-item pointer"
              @click="openCreateDialog"
              aria-label="Create"
            >
              <span class="footer-plus-symbol" aria-hidden="true">+</span>
            </button>
            <!-- 贈送禮物 -->
            <button
              type="button"
              class="footer-header-item footer-gift-item pointer"
              @click="openGift()"
              aria-label="Gift"
            >
              <span class="footer-raster-icon footer-image-icon--gift" aria-hidden="true"></span>
            </button>
            <!-- 故事模式 -->
            <button
              v-if="canCreateStoryFromChat && !isStoryChat"
              type="button"
              class="footer-header-item footer-story-item pointer"
              aria-label="Stories"
              @click="createStoryFromChat"
            >
              <span class="footer-raster-icon footer-image-icon--story" aria-hidden="true"></span>
            </button>
          </div>

          <!-- 输入框区域 -->
          <div class="chat-input-box">
            <!-- 重新開始聊天 -->
            <button type="button" class="chat-restart pointer" :aria-label="$t('chat.restart')" @click="clickRestart">
              <svg class="reset-line-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 11a8 8 0 1 1 2.35 5.65" />
                <path d="M4 5v6h6" />
              </svg>
              <span v-if="!isMobel" class="restart-text">{{ $t('chat.restart') }}</span>
            </button>

            <!-- 消息輸入區域 -->
            <div class="chat-enter-box">
              <!-- 當前操作者星芒標識 -->
              <button type="button" class="chat-star-text pointer" @pointerdown.prevent="insertAsterisks" aria-label="Insert emphasis markers">
                <span class="identity-star-text" aria-hidden="true">*</span>
              </button>
              <!-- 文本輸入框 -->
              <div class="chat-enter-input">
                <textarea
                  class="form-control"
                  :placeholder="$t('chat.inputMessage')"
                  v-model="message"
                  @keydown="handleKeyup"
                  ref="inputRef"
                  rows="1"
                  :dir="isRtl ? 'rtl' : 'ltr'"
                ></textarea>
              </div>
              <!-- 發送按鈕 -->
              <button
                type="button"
                class="chat-enter-btn pointer"
                :class="{ 'is-disabled': !hasMessage || messageLoading }"
                :aria-disabled="!hasMessage || messageLoading"
                @pointerdown="handleSendMessage"
              >
                <svg class="send-plane-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m3 11 17-8-5.5 18-3.25-7.25L3 11Z" />
                  <path d="M11.25 13.75 20 3" />
                </svg>
              </button>
            </div>
          </div>

          <div class="chat-footer-meta">
            <div class="chat-tips" v-if="!isMobel">
              <span class="disclaimer-dot">●</span>
              {{ $t('chat.aiDisclaimer') }}
            </div>
            <div class="chat-shortcuts" aria-label="Keyboard shortcuts">
              <span><kbd>Enter</kbd> <span>{{ $t('chat.sendShortcut') }}</span></span>
              <span class="shortcut-separator">·</span>
              <span><kbd>Shift + Enter</kbd> <span>{{ $t('chat.newLineShortcut') }}</span></span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 默认页面 - 未选中角色时显示热门角色 -->
    <div class="chat-default" v-else>

      <div
        class="right-btn pointer"
        @click="openChatGroup"
        v-if="showChatGroupBtn"
      >
        <img src="@/assets/pic/right_hide.png" alt="" />
      </div>
      <div class="chat-default-title">
        {{ $t('chat.hot') }}
        <img src="@/assets/pic/star.png" alt="" />
      </div>

      <!-- 热门角色列表 -->
      <div class="chat-hot-container">
        <div
          class="chat-hot-box pointer"
          v-for="item in translatedHotArr"
          :key="item.uuid"
          @click="hotCharactersFn(item, chatArr)"
        >
          <img class="pic" v-lazyload="item.cover" alt="" />
          <div class="mask"></div>
          <div>
            <div class="title">{{ item.name }}</div>
            <!-- 角色标签 -->
            <div class="tags" v-if="!isBelow">
              <template v-for="(i, index) in item.personality">
                <div v-if="index < 2" :key="i">
                  <span>{{ i }}</span>
                </div>
              </template>
            </div>
            <div class="desc text-ellipsis" v-if="item.bio">{{ item.bio }}</div>
          </div>
        </div>
      </div>

      <!-- 发现更多按钮 -->
      <div class="chat-hot-btn pointer" @click="router.push('/')">{{ $t('chat.discoverMore') }}</div>
    </div>

  </div>

  <!-- 右侧边栏 -->
  <transition name="drawer">
    <div
      class="right-sidebar right_sidebar_profile right-side-contact"
      id="middle1"
      ref="rightSidebarRef"
      v-if="setStore.showChatRight"
      :class="[
        {
          'show-right-sidebar': showSidebar,
          'hide-right-sidebar': !showSidebar
        },
        isMobel ? 'right-sidebar-mobel' : '',
        isMiddleMobel ? 'right-sidebar-middle-mobel' : ''
      ]"
    >
      <!-- 手机全屏侧栏的返回按钮：平板/桌面侧栏是布局里的一列，用点击侧栏外部关闭 -->
      <button
        class="right-sidebar-mobile-back"
        v-if="isMobel"
        type="button"
        :aria-label="$t('common.back')"
        @click.stop.prevent="closeMobileRightSidebar"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <div class="right-sidebar-wrap active">
        <div class="slimscroll">
            <perfect-scrollbar ref="rightSidebarScrollRef" :settings="settings">
              <chat-right-sidebar
                :runtimeCharacter="runtimeCharacterInfo || {}"
                :switching="runtimeCharacterSwitching"
                @lockFn="(state) => lockFn(state)"
                @PhotoClick="PhotoClick"
                @startPolling="startPolling"
                @auto-gem-change="autoGemEnabled = $event"
                @content-resize="refreshRightSidebarScroll"
              >
              </chat-right-sidebar>
            </perfect-scrollbar>
          </div>
        </div>
      </div>
  </transition>

  <!-- 图片预览组件 -->
  <vue-easy-lightbox
    :visible="visible"
    :index="index"
    :imgs="imgs"
    teleport="body"
    @hide="handleHide"
    @on-prev="handlePrev"
    @on-next="handleNext"
    @mousedown.capture="handleMouseDown"
    style="background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);"
  >
  </vue-easy-lightbox>

  <!-- 图片解锁弹窗 -->
  <UnlockPhoto @changeUnlockFlag="setStore.unlockPhotoDialogModel.showFlag = false" @unlocked="handleChatImageUnlocked" />

  <!-- 创建入口弹窗：复制此角色 / 创建新角色 / 取消 -->
  <transition name="chat-create-dialog-fade">
    <div
      v-if="showCreateDialog"
      class="chat-create-dialog-mask"
      @click.self="closeCreateDialog"
    >
      <div class="chat-create-dialog" role="dialog" aria-modal="true">
        <div class="chat-create-dialog-options">
          <button type="button" class="chat-create-dialog-btn is-copy pointer" @click="clickCharacterEntry">
            <span>{{ isMyCharacter ? t('role.editThisCharacter') : t('role.copyThisCharacter') }}</span>
            <!-- 复制别人的角色要消耗 100 钻石，按钮旁先给出价格提示；编辑自己的角色不收费 -->
            <span v-if="!isMyCharacter" class="chat-create-dialog-price">
              <img src="@/assets/pic/coins.png" alt="" />
              <span>100</span>
            </span>
          </button>
          <button type="button" class="chat-create-dialog-btn is-create pointer" @click="clickCreateNewCharacter">
            {{ t('role.createNewCharacter') }}
          </button>
        </div>
        <div class="chat-create-dialog-footer">
          <button
            type="button"
            class="chat-create-dialog-cancel pointer"
            @click="closeCreateDialog"
          >
            {{ t('common.cancel') }}
          </button>
        </div>
      </div>
    </div>
  </transition>

  <!-- 更换语言功能已注释 -->
  <!-- <LanguageSelector
    v-model="showLanguageModal"
    :characterAvatar="character.avatar"
    :userId="user.user_id"
    :conversationId="chat.init?.conversation"
  /> -->
</template>

<script setup>
// 导入状态管理
import { CONVERSATION_MESSAGE_TYPE } from '@/config/constant.ts'
import userAvatar from '@/assets/pic/user_avatar.png'
import { MEDIA_TYPE } from '@/utils/aiCreation/aiCreationModels'
import { saveMediaToAiCreationHistory } from '@/utils/aiCreation/saveMediaToHistory'
import { createMediaRefreshGuard, getFailedImageUrl, isExpiringMediaUrl } from '@/utils/mediaUrl'
import { router } from '@/router/index'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { generateInspirationAutoReply, changeModels, queryCharacter, userChat, getChatStreamEnabled, deleteMessages, editMessage,
  quickGenerateImageTemplates, invalidateQuickGenerateImageTemplates, refreshQuickGenerateImageTemplates, quickGenerateVideoTemplates, invalidateQuickGenerateVideoTemplates, refreshQuickGenerateVideoTemplates, createRawImageTask, getRawTaskStatus } from '@/utils/api'
import { importImage, importVideo } from '@/utils/assets.ts'
import { parseActionParams } from '@/utils/global'
import { getResponseQuotePair, stripOuterResponseQuotes } from '@/utils/stripOuterResponseQuotes'
import { openGemsInsufficientPurchase } from '@/utils/gemsInsufficientPurchase'
import { markGemsDirty } from '@/utils/gemsBalance'
import { getStorePath, usesLegacySubscription } from '@/utils/storeEntry'
import { ensureModelConfig, clearModelConfigCache } from '@/utils/modelConfigCache'
import { isSubscriptionProduct } from '@/utils/subscriptionBenefits'
import { notifyUserMessageSent } from '@/views/NewUserOffers/useNewUserOffers'
import { dismissBannerForSession, markBannerShown, shouldShowBannerAfterFirstMessage, shouldShowStrongPrompt } from '@/utils/downloadPromptManager'
import DownloadBanner from '@/views/frontend/layouts/download-banner.vue'
import UnlockPhoto from '@/views/mine/message/unlock-photo.vue'
import UnlockBadge from '@/components/mine/unlock-badge.vue'
import { useMediaQuery } from '@vueuse/core'
import { useInfiniteScroll } from 'vue-hooks-plus'
import { ElLoading, ElMessage } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, inject, nextTick, onActivated, onMounted, ref, watch, onDeactivated, onUnmounted, useAttrs } from 'vue'
import { useI18n } from 'vue-i18n'
import { getPageLoadMethod } from '@/utils/common.ts'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
import { enterCharacterChatPage, needsCompleteCharacterInfo } from '@/shared/char.ts'
import {
  appendStoryChatAssistantEvent,
  appendStoryChatGiftEvent,
  appendStoryChatUserEvent,
  buildStoryChat,
  editStoryChatEvent,
  recallStoryChatEvents,
  removeStoryChatEvent,
  removeStoryChatEvents,
  retargetStoryChatMediaTask,
  updateStoryChatEvent,
  updateStoryChatModelSettings,
  upsertStoryChatMediaEvent
} from '@/utils/story/storyChatAdapter'
import {
  createStorySessionId,
  createStorySessionRecord,
  findLatestStorySessionByCharacter,
  getStorySession,
  resolveStoryScope
} from '@/utils/story/storySessionRepository'
import { createStorySession } from '@/utils/story/storySessionService'
import { beginStoryChatRequest } from '@/utils/story/storyChatRequests'
import {
  clearStoryChatHandoff,
  isStoryChatRestoreSuppressed,
  readStoryChatHandoff,
  rememberStoryChatHandoff,
  suppressStoryChatRestore
} from '@/utils/story/storyChatHandoff'
import { appendCharacterMediaEntry } from '@/utils/aiCreation/characterMediaEntries'
import { DemonMitsuri, Hana, Mai, MelissaBrandson } from '@/config/json/hotCharacters.json'
import { getPreferredLanguage, resolveSupportedLanguage } from '@/i18n'
import { bindDefaultPersonaToConversation, currentPersona, readCachedDefaultPersonaId } from '@/utils/chatPersona'
import { useRoute } from 'vue-router'

// 更换语言功能已注释
// import LanguageSelector from './ChangeLanguage/index.vue'
import _ from 'lodash'


// 关闭大图预览时要还原侧栏原来的状态，而不是无条件打开（见 handleHide）。
// 快照必须在 pointerdown 时取：点聊天区图片时，onClickOutside 会在同一次点击的
// 捕获阶段先把侧栏关掉，等到 click 处理函数里再读就已经是 false 了。
let sidebarStateOnPointerDown = null
let sidebarStateBeforePreview = null
const rememberSidebarState = () => {
  sidebarStateOnPointerDown = setStore.showChatRight
}
useEventListener(document, 'pointerdown', rememberSidebarState)

// 打开大图前记下侧栏状态，关闭预览时由 handleHide 还原
const snapshotSidebarState = () => {
  sidebarStateBeforePreview = sidebarStateOnPointerDown === null
    ? setStore.showChatRight
    : sidebarStateOnPointerDown
}

// 判断预览图片后关闭预览时维持侧边栏的状态
const handleHide = () => {
  visible.value = false
  // 原来是写死 true，收起侧栏后关掉大图会被强制弹开，这里按快照还原
  if (typeof sidebarStateBeforePreview === 'boolean') {
    setStore.showChatRight = sidebarStateBeforePreview
  }
  sidebarStateBeforePreview = null
}


import Gift from './Gift/index.vue'
import MessageReview from './MessageReview/index.vue'
import ModelPanel from './ModelPanel.vue'
import { useTemplateRef } from 'vue'
import { onClickOutside, useEventListener } from '@vueuse/core'
import { logEvent } from '@/utils/logger'

// 状态管理初始化
const characterStore = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const route = useRoute()
const { character, chat, model, inspirationAutoReply, chatArr } = storeToRefs(characterStore)
const { user } = storeToRefs(mainStore)

// 用户消息气泡的头像：优先用人设头像（persona.avatar || persona.cover），
// 没有绑定人设时回落到账号头像，最后才是本地默认头像。
const userMessageAvatar = computed(() => {
  const persona = currentPersona.value
  return persona?.avatar || persona?.cover || user.value?.avatar || userAvatar
})

const handleUserAvatarError = (event) => {
  const image = event?.target
  if (!image || image.dataset.fallbackApplied) return
  image.dataset.fallbackApplied = 'true'
  image.src = userAvatar
}
const attrs = useAttrs()
const { t, locale } = useI18n()

// 页面活跃状态仅用于页面自身的 UI 生命周期；图片 / 视频任务轮询不能依赖它，
// 切到 Story 等其它页面时仍要在后台继续查询任务状态。
const isPageActive = ref(true)
// 组件真正销毁时才结束轮询；普通路由切换通常只是 KeepAlive deactivated。
let isChatComponentUnmounted = false
const runtimeCharacterInfo = ref(null)
const runtimeCharacterSwitching = ref(false)
const runtimeCharacterRequestSeq = ref(0)
const runtimeCharacterCache = new Map()
const runtimeCharacterInflight = new Map()

const runtimeCharacterCacheKey = (characterId) => {
  const userId = String(user.value?.user_id || '')
  const language = String(locale.value || 'en')
  return userId && characterId ? `${userId}:${language}:${characterId}` : ''
}

const createRuntimeCharacterSnapshot = (source) => {
  if (!source?.uuid) return null
  return {
    ...source,
    personality: Array.isArray(source.personality) ? [...source.personality] : [],
    photos: Array.isArray(source.photos) ? [...source.photos] : [],
    role_play: Array.isArray(source.role_play) ? [...source.role_play] : []
  }
}

const mergeRuntimeCharacter = (local, remote) => ({
  ...(local || {}),
  ...(remote || {}),
  personality: Array.isArray(remote?.personality)
    ? remote.personality
    : (Array.isArray(local?.personality) ? local.personality : []),
  photos: Array.isArray(remote?.photos)
    ? remote.photos
    : (Array.isArray(local?.photos) ? local.photos : []),
  role_play: Array.isArray(remote?.role_play)
    ? remote.role_play
    : (Array.isArray(local?.role_play) ? local.role_play : [])
})

// 角色性别统一走这里：会话里的角色资料不一定完整（见 needsCompleteCharacterInfo），
// 模板里直接 character.gender.toLowerCase() 会抛错，把整个聊天页渲染炸掉。
const characterGender = computed(() => String(character.value?.gender || '').toLowerCase())
const characterInfoLabel = computed(() => {
  const ownerName = String(character.value?.user_info?.name ?? '').trim().toLowerCase()
  return ownerName === 'official' ? 'Official' : 'OC'
})
const isCharacterInfoLoading = computed(() => {
  const ownerName = String(
    character.value?.user_info?.name
      || runtimeCharacterInfo.value?.user_info?.name
      || ''
  ).trim()
  return !ownerName && runtimeCharacterSwitching.value
})

const isFemaleCharacter = computed(() => characterGender.value === 'female')

// 剧场 → 聊天模式：这条会话是剧场会话的聊天视图。
const isStoryChat = computed(() => Boolean(chat.value?.isStorySession))
const storyChatSessionId = computed(() => chat.value?.storySessionId || '')
const storyChatReturnSessionId = computed(() => String(route.query.storySessionId || storyChatSessionId.value || ''))

let storyHydrationPromise = null
let storyHydratedSessionId = ''
const resolveRouteStorySessionId = () => {
  // 用户正在切去普通聊天时不参与 Story 恢复，避免旧 query 在路由清理完成前抢回会话。
  if (isStoryChatRestoreSuppressed()) return ''

  // URL 上的 sessionId 是用户明确进入 Story 聊天的信号，优先从故事仓库恢复。
  const fromRoute = String(route.query.storySessionId || '')
  if (fromRoute) return fromRoute

  // Story 临时会话不再写入 info store。这里直接使用当前用户对应的恢复标记，
  // 再从 storySessionRepository 读取原始 events，不依赖 chatArr 里的临时快照。
  const rememberedSessionId = readStoryChatHandoff()
  if (rememberedSessionId) return rememberedSessionId

  const currentConversation = String(characterStore.curConversationId || '')
  const currentChat = chatArr.value.find(item =>
    String(item?.init?.conversation || '') === currentConversation
  )
  const currentStory = currentChat?.isStorySession ? currentChat : null
  if (currentStory?.storySessionId) return String(currentStory.storySessionId)
  return ''
}
const hydrateStoryChatFromRoute = async({ retry = 0 } = {}) => {
  const userId = String(user.value?.user_id || '')
  if (!userId) {
    if (retry >= 20) return false
    await new Promise(resolve => setTimeout(resolve, 100))
    return hydrateStoryChatFromRoute({ retry: retry + 1 })
  }
  // 这个 watcher 在 setup 阶段就会立即执行，必须先等 info store 恢复完整。
  // 否则 activateStoryChat 会基于空 chatArr 重建列表，刷新后普通聊天会话及消息
  // 会被临时的 Story 会话覆盖。
  await characterStore.$hydrate?.()
  // hydrate 完成后再解析目标。不能在 hydrate 前先读取旧 query：用户已经退出 Story
  // 并切到普通聊天时，旧的 storySessionId 可能还留在地址栏，不能据此再次激活 Story。
  const sessionId = resolveRouteStorySessionId()
  if (!sessionId) {
    if (chat.value?.isStorySession) {
      // 地址上已经没有 storySessionId（从剧场返回普通聊天 / 从聊天模式退回剧场），
      // 但聊天页还挂着临时的 Story 会话：切回进入剧场前的普通会话。
      // 否则用户会在「普通聊天」里继续往临时 Story 会话里写消息，
      // 之后临时会话被移除时，这段消息（包括礼物记录）就丢了。
      clearStoryChatHandoff()
      characterStore.deactivateStoryChat()
      storyHydratedSessionId = ''
    } else if (chat.value) {
      clearStoryChatHandoff()
      if (route.query.storySessionId) {
        const query = { ...route.query }
        delete query.storySessionId
        void router.replace({ query })
      }
    }
    return false
  }
  if (storyHydratedSessionId === sessionId && chat.value?.storySessionId === sessionId) return true
  if (storyHydrationPromise) return storyHydrationPromise
  storyHydrationPromise = (async() => {
    try {
      const record = await getStorySession(resolveStoryScope(userId), sessionId)
      if (!record) return false
      // 读取记录期间用户可能已经点了「重新开始」/切去普通聊天：此时不能再把
      // 旧 Story 会话激活回来，否则会覆盖刚创建的新普通会话。
      if (isStoryChatRestoreSuppressed()) return false
      const storyChat = buildStoryChat(record)
      if (!storyChat?.init?.conversation) return false
      // 用户在模型面板里显式保存过的模型/记忆是权威值：故事记录可能被
      // 剧场旧快照覆盖回修改前的值，这里以 store 里的显式保存为准，
      // 同时把修正写回记录，保证之后从剧场进来也是新值。
      const storyConversationId = storyChat.init.conversation
      // 按故事记录恢复「是否套用全局」：store 里的按会话标记可能已丢失，
      // 丢失后会退回全局（套用）模型，看起来像自己设的模型没保存。
      const storyAppliesGlobal = record?.settings?.storyModelAppliesGlobal
      if (typeof storyAppliesGlobal === 'boolean') {
        if (storyAppliesGlobal) characterStore.clearConversationGlobalModelDisabled(storyConversationId)
        else characterStore.setConversationGlobalModelDisabled(storyConversationId, true)
      } else {
        // 老记录没有标记：用「按会话显式保存的模型 ≠ 当前全局模型」推断为不套用
        const explicitSavedModel = characterStore.isConversationModelExplicit(storyConversationId)
          ? String(characterStore.conversationModelSnapshots?.[storyConversationId] || '')
          : ''
        const globalModelId = String(characterStore.allCharactersModelId || '')
        if (explicitSavedModel && explicitSavedModel !== globalModelId) {
          characterStore.setConversationGlobalModelDisabled(storyConversationId, true)
        }
      }
      if (characterStore.isConversationModelExplicit(storyConversationId)) {
        // 直接读按会话保存的快照：getConversationBaseModel 会优先读 chatArr 里的旧 item
        const savedModel = String(characterStore.conversationModelSnapshots?.[storyConversationId] || '')
        if (savedModel && savedModel !== String(storyChat.model || '')) {
          storyChat.model = savedModel
          const savedMemory = Number(characterStore.getConversationBaseMemoryLimit(storyConversationId) || 0)
            || Number(record.baseMemoryLimit || record.memoryLimit || 0)
          void updateStoryChatModelSettings({
            sessionId,
            userId,
            modelId: savedModel,
            memoryLimit: savedMemory
          })
        }
      }
      characterStore.activateStoryChat(storyChat, { moveToFirst: true })
      characterStore.setCurConversation(storyChat.init.conversation)
      storyHydratedSessionId = sessionId
      // 保留当前 Story 会话的恢复标记：浏览器刷新时即使 query 被路由入口丢掉，
      // 仍可直接从故事仓库恢复原始 events。切换到普通聊天时由 chat-sidebar 清除。
      rememberStoryChatHandoff(sessionId)
      if (String(route.query.storySessionId || '') !== sessionId) {
        router.replace({ query: { ...route.query, storySessionId: sessionId } })
      }
      return true
    } catch (error) {
      console.error('恢复 Story 聊天失败:', error)
      return false
    } finally {
      storyHydrationPromise = null
    }
  })()
  return storyHydrationPromise
}

watch(
  () => [route.query.storySessionId, user.value?.user_id, characterStore.curConversationId, chatArr.value.length],
  ([sessionId, userId]) => {
    if ((sessionId || userId) && userId) void hydrateStoryChatFromRoute()
  },
  { immediate: true }
)
// 复制 / 编辑的判据：角色是当前用户自己建的 → 编辑，否则才是复制。
// 口径与角色主页一致（role-info 的 isMyCharacter）；会话资料缺 user_id 时用运行时补全的那份兜底。
const isMyCharacter = computed(() => {
  const runtimeOwnerId = runtimeCharacterInfo.value?.uuid === character.value?.uuid
    ? runtimeCharacterInfo.value?.user_id
    : ''
  const ownerId = character.value?.user_id || runtimeOwnerId || ''
  return Boolean(ownerId) && String(ownerId) === String(user.value?.user_id || '')
})

// 当前角色资料只用于侧栏展示；OC / Official 标签由左侧聊天列表切换会话时更新。
const fetchRuntimeCharacterInfo = async(characterId = character.value?.uuid, { force = false } = {}) => {
  const userId = String(user.value?.user_id || '')
  if (!characterId || !userId) {
    runtimeCharacterSwitching.value = false
    return null
  }

  const isCurrentCharacter = () => character.value?.uuid === characterId
  const key = runtimeCharacterCacheKey(characterId)
  const cached = key ? runtimeCharacterCache.get(key) : null
  const inflightKey = key ? `${key}:${force ? 'force' : 'normal'}` : ''

  if (inflightKey && runtimeCharacterInflight.has(inflightKey)) {
    return runtimeCharacterInflight.get(inflightKey)
  }

  const request = (async() => {
    // 非当前角色只做后台缓存刷新，不能污染右侧栏或当前会话的 switching 状态。
    if (!isCurrentCharacter()) {
      if (cached && !force) return cached
      try {
        const res = await queryCharacter({ userId, characterId: [characterId] })
        const info = Array.isArray(res) ? res[0] : null
        if (info?.uuid) {
          runtimeCharacterCache.set(key, info)
          return info
        }
      } catch (error) {
        console.error('fetch runtime character info failed:', error)
      }
      return null
    }

    const seq = ++runtimeCharacterRequestSeq.value
    const local = createRuntimeCharacterSnapshot(character.value)
    if (cached && !force) {
      runtimeCharacterInfo.value = mergeRuntimeCharacter(local, cached)
      runtimeCharacterSwitching.value = false
      return cached
    }

    // 先显示当前会话已有的资料；缓存未命中时后台补全。
    runtimeCharacterInfo.value = mergeRuntimeCharacter(local, cached)
    runtimeCharacterSwitching.value = true

    try {
      const res = await queryCharacter({
        userId,
        characterId: [characterId]
      })
      const info = Array.isArray(res) ? res[0] : null

      // 请求期间可能快速切到 B/C：旧响应不能覆盖当前角色。
      if (seq !== runtimeCharacterRequestSeq.value || character.value?.uuid !== characterId) return null

      if (info?.uuid === characterId) {
        const merged = mergeRuntimeCharacter(local, info)
        runtimeCharacterCache.set(key, merged)
        runtimeCharacterInfo.value = merged
        if (info.user_info && typeof info.user_info === 'object') {
          characterStore.updateChatCharacterInfo({ user_info: info.user_info }, characterId)
        }
        return merged
      }
    } catch (error) {
      console.error('fetch runtime character info failed:', error)
    } finally {
      if (seq === runtimeCharacterRequestSeq.value && character.value?.uuid === characterId) {
        runtimeCharacterSwitching.value = false
      }
    }

    return null
  })()

  if (inflightKey) {
    runtimeCharacterInflight.set(inflightKey, request)
    request.then(
      () => runtimeCharacterInflight.delete(inflightKey),
      () => runtimeCharacterInflight.delete(inflightKey)
    )
  }
  return request
}

// 会话资料自愈：个人主页的收藏 / 已喜歡列表接口只返回 uuid / name / cover / bio 这类
// 摘要字段，用它建出来的会话缺 gender、photos 等渲染必需字段（历史上已经产生的坏会话
// 还留在本地 IndexedDB 里）。这里补一次完整资料写回会话，之后条件不再成立也就不会再请求。
const incompleteInfoFetching = new Set()
const ensureCompleteCharacterInfo = async(characterId = character.value?.uuid) => {
  if (!characterId || !user.value?.user_id) return
  // 资料已经是完整的（首页 / 角色主页进来的会话）就不用请求
  if (!needsCompleteCharacterInfo(character.value)) return
  // 同一个角色只补一次，避免多个入口同时触发重复请求
  if (incompleteInfoFetching.has(characterId)) return
  incompleteInfoFetching.add(characterId)

  const info = await fetchRuntimeCharacterInfo(characterId)
  if (info?.uuid && character.value?.uuid === characterId) {
    // 合并写回会话资料：右侧栏、AI 动作弹窗、礼物弹窗读的都是这份数据
    characterStore.updateChatCharacterInfo(info, characterId)
    // 补全成功就撤掉标记（条件不再成立，也不会再请求）；万一后端也缺字段则保留，
    // 避免每次激活都重复打接口
    if (!needsCompleteCharacterInfo(character.value)) incompleteInfoFetching.delete(characterId)
    return
  }
  // 请求失败 / 期间切了角色：允许下次进入时再补一次
  incompleteInfoFetching.delete(characterId)
}

watch(
  () => [character.value?.uuid, user.value?.user_id],
  ([characterId]) => {
    if (characterId) ensureCompleteCharacterInfo(characterId)
  },
  { immediate: true }
)

// 签名图片（icdn1）过期时会加载失败，此时重新请求接口换取新地址
const mediaRefreshGuard = createMediaRefreshGuard()

const refreshCharacterMediaUrls = async() => {
  const characterId = character.value?.uuid
  if (!characterId || !user.value?.user_id) return null
  // 同一角色只刷新一次，避免多个 <img> 同时报错时并发重复请求
  if (!mediaRefreshGuard.shouldRefresh(characterId)) return null

  try {
    const res = await queryCharacter({
      userId: user.value.user_id,
      characterId: [characterId]
    })
    const info = Array.isArray(res) ? res[0] : null
    if (!info?.uuid) return null

    // 仅在图片加载失败时才更新持久化存储中的 URL
    characterStore.updateCharacterImages({
      avatar: info.avatar,
      cover: info.cover
    }, characterId)
    // 切换角色后不要再用上一个角色的结果覆盖，否则右侧栏会整个退回上一个角色；
    // 返回 null 也让调用方跳过"按这批数据重映射聊天图片地址"的步骤。
    if (character.value?.uuid !== characterId) return null
    // 同时更新右侧边栏的实时数据
    runtimeCharacterInfo.value = info
    return info
  } catch (error) {
    console.error('refresh character media url failed:', error)
    return null
  }
}

// 用新数据把聊天里已过期的图片地址重新映射（按 sku / taskId 精确匹配）
const remapChatMediaUrls = (info) => {
  if (!info) return
  const photos = Array.isArray(info.photos) ? info.photos : []
  const gallery = Array.isArray(info.gallery) ? info.gallery : []

  // 会话初始图片
  const initSku = chat.value?.init?.sku
  if (chat.value?.init?.image && initSku) {
    const hit = photos.find(p => p.sku === initSku)
    if (hit?.large && hit.large !== chat.value.init.image) {
      chat.value.init.image = hit.large
    }
  }

  const messages = chat.value?.messages || []
  let changed = false
  messages.forEach(m => {
    // 相册/解锁图片：按 sku 匹配
    if (m.image && m.sku) {
      const hit = photos.find(p => p.sku === m.sku)
      if (hit?.large && hit.large !== m.image) {
        m.image = hit.large
        changed = true
      }
    }
    // 生成图片：按 taskId 匹配
    if (m.taskImg && m.taskId) {
      const hit = gallery.find(g => g.task_id === m.taskId)
      if (hit?.large && hit.large !== m.taskImg) {
        m.taskImg = hit.large
        changed = true
      }
    }
  })
  if (changed) {
    characterStore.updateCharacterMessage(messages, chat.value.init.conversation)
  }
}

// 图片加载失败回调：签名过期的图片重新请求换取新地址
const handleMediaError = async(event) => {
  const failedUrl = getFailedImageUrl(event)
  if (failedUrl && !isExpiringMediaUrl(failedUrl)) return
  const info = await refreshCharacterMediaUrls()
  remapChatMediaUrls(info)
}

const handleAvatarError = handleMediaError

// 打开解锁框时记下「哪条消息的图片」正在解锁：接口返回可能没有 sku，
// 或图片地址已经变化，解锁成功后按稳定标识更新，避免匹配不到。
const pendingUnlockImage = ref(null)

const findPendingUnlockMessage = (messages, pending) => {
  if (!Array.isArray(messages) || !pending) return null

  // 优先使用服务端消息 id；消息数组发生插入、删除或重排时它仍然稳定。
  if (pending.messageId) {
    const byMessageId = messages.find((message) =>
      message?.id === pending.messageId || message?.message?.id === pending.messageId
    )
    if (byMessageId) return byMessageId
  }

  // 生成图片可能没有消息 id，但通常会带 sku；最后用点击时记录的图片地址兜底。
  if (pending.sku !== undefined && pending.sku !== null && pending.sku !== '') {
    const bySku = messages.find((message) => String(message?.sku) === String(pending.sku))
    if (bySku) return bySku
  }

  if (pending.image) {
    return messages.find((message) =>
      message?.image === pending.image || message?.message?.image === pending.image
    ) || null
  }

  return null
}

const handleChatImageUnlocked = async(image) => {
  const conversationId = chat.value?.init?.conversation || ''
  const owner = getOwnerChat(conversationId)
  const characterId = owner?.info?.uuid || character.value?.uuid || ''
  const imageUrl = image?.large || image?.image || ''

  // 直接按「打开解锁框时记下的那条消息」更新，避免接口返回里没有 sku、
  // 或图片地址已经换过导致 store 里按 sku / URL 匹配失败。
  const pending = pendingUnlockImage.value
  if (pending && imageUrl) {
    const targetChat = getOwnerChat(pending.conversationId)
    const targetMessage = findPendingUnlockMessage(targetChat?.messages, pending)
    if (targetMessage) {
      const targetMessageIndex = targetChat.messages.indexOf(targetMessage)
      targetChat.messages[targetMessageIndex] = {
        ...targetMessage,
        image: imageUrl,
        paid: true,
        imageUnlocked: true,
        ...(targetMessage.message && typeof targetMessage.message === 'object'
          ? { message: { ...targetMessage.message, image: imageUrl } }
          : {})
      }
      characterStore.updateCharacterMessage(targetChat.messages, pending.conversationId)
    }
  }
  pendingUnlockImage.value = null

  if (imageUrl && characterId) {
    const mediaOwner = getOwnerChat(pending?.conversationId || conversationId) || owner
    appendRoleMediaEntry({
      taskId: `photo-${image?.sku || imageUrl}`,
      isImage: true,
      resultUrl: imageUrl,
      posterUrl: imageUrl,
      prompt: '',
      ownerCharacter: mediaOwner?.info || character.value,
      paid: true,
      conversationId: mediaOwner?.init?.conversation || conversationId,
      source: mediaOwner?.isStorySession ? 'story' : 'chat',
      storySessionId: mediaOwner?.storySessionId || ''
    })
  }
  await fetchRuntimeCharacterInfo(character.value?.uuid, { force: true })
}

const closeMobileRightSidebar = () => {
  if (!isMobel.value) return
  setStore.showChatRight = false
}

const openChatRightSidebar = () => {
  // 平板/窄桌面（768–1024）：右侧栏参与布局，空间不够，
  // 打开时先把左侧会话列表收起来，避免把聊天内容挤没。
  if (isMiddleMobel.value) setStore.showChatGroup = false
  // 直接打开，使用已预请求的 runtime 角色信息
  setStore.showChatRight = true
}

const rightSidebarScrollRef = ref(null)
// 侧栏内部高度变化（展开/收起简介、切换人设等）后重新测量滚动范围，
// 否则收起时会残留展开时的高度，底部露出空白。
const refreshRightSidebarScroll = () => {
  nextTick(() => rightSidebarScrollRef.value?.update())
}

// 打开会话列表：桌面端展开常驻侧栏，手机端以浮层形式打开（不离开聊天页）
const openChatGroup = () => {
  if (isMobel.value) {
    setStore.mobileChatGroupOpen = true
    return
  }
  setStore.showChatGroup = true
}

// 会话列表按钮：桌面端侧栏隐藏时显示；手机端常显，但右侧栏展开时隐藏，避免和右侧栏叠在一起
const showChatGroupBtn = computed(() =>
  isMobel.value ? !setStore.showChatRight : !setStore.showChatGroup
)

const handleMouseDown = (e) => {
  // button == 2 代表鼠标右键
  if (e.button === 2) {
    // 阻止事件冒泡，不让插件捕获到这个点击
    e.stopPropagation()
  }
}

// 任务进度的更新必须写回「任务所属的那个会话」，不能按 taskId 去当前会话里找。
// 生成过程中用户切到别的会话时 chat.value 已指向另一条会话，按 taskId 找不到那条消息，
// 于是进度被静默丢弃 —— 那个会话的进度会冻在切走时的数值，切回来也不动（任务其实还在跑）。
// 传了 conversationId 就按它定位；没传（其它调用点）保持原来的「当前会话」语义。
const getOwnerChat = (conversationId) => {
  // 没传 conversationId：保持原来的「当前会话」语义
  if (!conversationId) return chat.value
  // 传了就必须精确定位；找不到（会话已被删）返回 null，绝不退回当前会话乱写
  return characterStore.chatArr.find(item => item.init?.conversation === conversationId) || null
}

const findTaskMessage = (taskId, conversationId) =>
  getOwnerChat(conversationId)?.messages?.find(m => m.taskId === taskId) || null

const updateStoryMediaTask = (taskId, patch = {}, conversationId = '') => {
  if (!taskId) return
  const owner = getOwnerChat(conversationId)
  const sessionId = owner?.isStorySession ? String(owner.storySessionId || '') : ''
  if (!sessionId) return
  void upsertStoryChatMediaEvent({
    sessionId,
    userId: user.value?.user_id,
    taskId,
    patch
  })
}

// 更新预览条目进度
const updatePreviewItemProgress = (taskId, progress, conversationId = '') => {
  const msg = findTaskMessage(taskId, conversationId)
  if (msg) {
    msg.progress = progress
    updateStoryMediaTask(taskId, { progress }, conversationId)
  }
}

// 更新预览条目错误状态
const updatePreviewItemError = (taskId, conversationId = '') => {
  const owner = getOwnerChat(conversationId)
  const msg = findTaskMessage(taskId, conversationId)
  if (!msg) return
  msg.error = true
  msg.progress = 0 // 重置进度
  updateStoryMediaTask(taskId, { error: true, progress: 0 }, conversationId)
  characterStore.updateCharacterMessage(owner.messages, owner.init?.conversation || '')
}

// 聊天页生成的图片/视频同步写入角色主页的本地媒体记录（key、结构与 role-info 保持一致）
const appendRoleMediaEntry = ({ taskId, isImage, resultUrl, posterUrl, prompt, ownerCharacter, paid, conversationId, source, storySessionId }) => {
  const userId = String(user.value?.user_id || '')
  const targetCharacter = ownerCharacter || character.value
  const characterId = String(targetCharacter?.uuid || '')
  if (!userId || !characterId || !taskId || !resultUrl) return

  appendCharacterMediaEntry({
    userId,
    characterId,
    taskId,
    resultUrl,
    posterUrl: isImage ? String(targetCharacter?.cover || posterUrl || '') : String(posterUrl || ''),
    mediaType: isImage ? MEDIA_TYPE.IMAGE : MEDIA_TYPE.VIDEO,
    prompt,
    paid,
    source: source || (isStoryChat.value ? 'story' : 'chat'),
    conversationId: conversationId || chat.value?.init?.conversation || '',
    storySessionId: storySessionId || (isStoryChat.value ? storyChatSessionId.value : '')
  })
}

// 自动生图的图片同时补进角色媒体记录和用户级 AI 创作历史：
// 前者供角色主页 / 个人中心相册读取，后者供 AI 创作历史读取。
const saveAutoGeneratedImage = ({ url, taskId, conversationId, prompt, ownerCharacter, paid, source, storySessionId }) => {
  const userId = String(user.value?.user_id || '').trim()
  const characterId = String(ownerCharacter?.uuid || character.value?.uuid || '').trim()
  const imageUrl = String(url || '').trim()
  if (!userId || !characterId || !imageUrl) return

  const mediaTaskId = String(taskId || `auto-${conversationId}-${Date.now()}`)
  appendRoleMediaEntry({
    taskId: mediaTaskId,
    isImage: true,
    resultUrl: imageUrl,
    posterUrl: ownerCharacter?.cover || '',
    prompt,
    ownerCharacter,
    paid,
    conversationId,
    source,
    storySessionId
  })
  saveMediaToAiCreationHistory({
    taskId: mediaTaskId,
    url: imageUrl,
    payload: {
      userId,
      character: characterId,
      conversation: conversationId,
      source: source || (isStoryChat.value ? 'story' : 'chat'),
      description: String(prompt || '')
    },
    mediaType: MEDIA_TYPE.IMAGE,
    userId
  })
}

// 渲染完成状态 (更新图片链接)
// conversationId：任务所属会话。不传则按当前会话处理（历史调用点的语义）。
const renderCompletedState = (taskId, videoUrl, isImage, conversationId = '') => {
  const owner = getOwnerChat(conversationId)
  const msg = findTaskMessage(taskId, conversationId)
  if (!msg) return

  // 结果图会覆盖 taskImg，先留住生成中的封面（用于同步到角色主页时当封面）
  const posterUrl = msg.taskImg || ''

  if (videoUrl) {
    const key = isImage ? 'taskImg' : 'taskVideo'
    msg.taskImg = ''
    msg[key] = videoUrl
    updateStoryMediaTask(taskId, {
      taskImg: msg.taskImg,
      taskVideo: msg.taskVideo,
      resultUrl: videoUrl,
      mediaType: isImage ? MEDIA_TYPE.IMAGE : MEDIA_TYPE.VIDEO,
      progress: 100,
      error: false
    }, conversationId)
    // 生成完成：以服务端 gallery 为准刷新。轮询返回的是短时效签名 URL，
    // 直接写入 gallery 会过期导致 403；服务端可能尚未同步新图，延迟再刷一次兜底。
    // 注意刷新的是「任务所属角色」，不是当前打开的角色 —— 两者在切走会话时不同。
    if (isImage) {
      const uuid = owner?.info?.uuid || character.value.uuid
      fetchRuntimeCharacterInfo(uuid, { force: true })
      setTimeout(() => fetchRuntimeCharacterInfo(uuid, { force: true }), 3000)
    }
    // 补录进 AI 创作历史（聊天页 / 侧边栏 / 角色主页的生成都汇聚到这里）
    saveMediaToAiCreationHistory({
      taskId,
      url: videoUrl,
      payload: {
        userId: user.value?.user_id || '',
        character: owner?.info?.uuid || character.value?.uuid || '',
        conversation: owner?.init?.conversation || chat.value?.init?.conversation || '',
        source: 'chat'
      },
      mediaType: isImage ? MEDIA_TYPE.IMAGE : MEDIA_TYPE.VIDEO,
      userId: user.value?.user_id || ''
    })
  }
  msg.progress = 100
  // 可以清除 error 状态
  msg.error = false
  updateStoryMediaTask(taskId, {
    progress: 100,
    error: false,
    // 图片任务的结果就在 taskImg 上（上面已写入 videoUrl），这里必须原样回写，
    // 否则会把刚存进 Story 的图片地址覆盖成空字符串，Story 里只剩一个空任务。
    taskImg: msg.taskImg,
    taskVideo: msg.taskVideo
  }, conversationId)
  characterStore.updateCharacterMessage(owner.messages, owner.init?.conversation || '')

  // 聊天页生成的图片/视频（模板按钮、情景生图、make it move）都同步到角色主页对应列表，最新的排在最前
  if (videoUrl) {
    appendRoleMediaEntry({
      taskId,
      isImage,
      resultUrl: videoUrl,
      posterUrl,
      prompt: msg.prompt,
      // 与上面刷新 gallery 同一个口径：写的是「任务所属角色」的角色主页列表
      ownerCharacter: owner?.info || character.value,
      conversationId: owner?.init?.conversation || '',
      // 按任务所属会话判断归属：轮询完成时用户可能已经切到别的会话。
      source: owner?.isStorySession ? 'story' : 'chat',
      storySessionId: owner?.storySessionId || ''
    })
  }
}

// 引入网络状态监听
import { useNetwork } from '@vueuse/core'
const { isOnline } = useNetwork()
const APP_MOBILE_EXIT_INTENT_EVENT = 'chat-mobile-exit-intent'

// 连点返回键时只处理第一次：手机端第一帧还没切走，用户很容易重复点，
// 每多点一次就会再退一条历史，看起来就像在几个页面之间来回跳。
let chatBackNavigating = false
let chatBackUnlockTimer = null
const lockChatBackNavigation = () => {
  chatBackNavigating = true
  // 兜底解锁：万一导航落在同一个地址上没有触发路由变化，也不能把返回按钮永久锁死。
  if (chatBackUnlockTimer) clearTimeout(chatBackUnlockTimer)
  chatBackUnlockTimer = setTimeout(() => {
    chatBackUnlockTimer = null
    chatBackNavigating = false
  }, 1200)
}
watch(() => route.fullPath, () => {
  if (chatBackUnlockTimer) {
    clearTimeout(chatBackUnlockTimer)
    chatBackUnlockTimer = null
  }
  chatBackNavigating = false
})

const goBack = () => {
  if (isMobel.value && shouldShowStrongPrompt()) {
    window.dispatchEvent(new Event(APP_MOBILE_EXIT_INTENT_EVENT))
    return
  }
  if (chatBackNavigating) return

  isPageActive.value = false
  // 从剧场进入的聊天模式：返回当前这条界面 2 会话，不依赖 /chat 历史栈。
  // 界面 2 可能是从聊天列表进入的；返回聊天模式时要把它的 returnTo 一并带回，
  // 否则 StoryScene 会误以为是从 Story 流进入，下一次返回就落到 Story 流而不是聊天列表。
  if (storyChatReturnSessionId.value) {
    const storySceneReturnTo = typeof route.query.returnTo === 'string'
      ? route.query.returnTo
      : String(mainStore.storySceneReturnTo || '')
    lockChatBackNavigation()
    router.replace({
      name: 'story-scene',
      params: route.params.lang ? { lang: route.params.lang } : {},
      query: {
        sessionId: storyChatReturnSessionId.value,
        ...(storySceneReturnTo ? { returnTo: storySceneReturnTo } : {})
      }
    })
    return
  }

  const chatReturnTo = typeof route.query.returnTo === 'string'
    ? route.query.returnTo
    : String(mainStore.storySceneReturnTo || '')
  const resolvedChatReturn = chatReturnTo.startsWith('/')
    && !chatReturnTo.startsWith('//')
    ? router.resolve(chatReturnTo)
    : null
  const isInternalChatReturn = Boolean(resolvedChatReturn?.matched.length)
  // returnTo 指回当前这一页时 replace 是空操作（按钮像点了没反应，用户会反复点）。
  // 这种情况按历史退回上一页，才是用户按下返回真正想做的事。
  const isReturningToSelf = Boolean(resolvedChatReturn && resolvedChatReturn.fullPath === route.fullPath)
  if (isInternalChatReturn && !isReturningToSelf) {
    mainStore.clearStorySceneReturnTo()
    lockChatBackNavigation()
    router.replace(chatReturnTo)
    return
  }

  const hasBackRoute = Boolean(window.history.state?.back)
  if (hasBackRoute) {
    lockChatBackNavigation()
    router.back()
    return
  }

  // 直接进入 #/chat 时没有站内历史，回退到首页而不是离开当前站点。
  lockChatBackNavigation()
  router.replace('/home')
}

// 轮询配置常量
const POLLING_CONFIG = {
  INITIAL_INTERVAL: 4000,   // 初始间隔 4s
  MULTIPLIER: 1.5,          // 系数 1.5
  MAX_INTERVAL: 20000,      // 最大间隔 20s
  MAX_DURATION: 5 * 60 * 1000, // 最大总时间 5分钟
  RETRY_COUNT: 2,           // 单次请求重试次数
  TIMEOUT: 5000            // 单次超时时间 5s
}

// 轮询注册表：taskId -> true。同一 taskId 同时只允许存在一条轮询循环。
// 原来 startPolling 内部没有任何去重，而 initChatMessageState 在每次 onActivated
// 都会为同一个未完成任务再调一次 startPolling，于是同一条任务被并发轮询：
// 请求量翻倍、进度被后来的循环重置回 0（1018 行的无条件写入）、
// 先耗尽重试的那条循环会把任务误标为失败。
const activePollings = new Map()

// 轮询任务状态（外层只做去重与注册表维护，循环逻辑见 runPollingLoop）
const startPolling = async(taskId, isImage) => {
  if (!taskId) return
  if (activePollings.has(taskId)) {
    console.log("[Polling] Already polling, skip duplicate start for:", taskId)
    return
  }
  activePollings.set(taskId, true)
  try {
    await runPollingLoop(taskId, isImage)
  } finally {
    // 无论正常结束、break、return 还是抛异常，都必须释放注册表，
    // 否则该 taskId 之后再也无法启动轮询。
    activePollings.delete(taskId)
  }
}

const runPollingLoop = async(taskId, isImage) => {
  console.log("[Polling] Start polling for taskId:", taskId)
  // 记下任务所属的会话：轮询期间用户可能切到别的会话，之后的进度/结果都要写回这条会话
  const ownerConversation = chat.value?.init?.conversation || ''
  const msgItem = findTaskMessage(taskId, ownerConversation)
  if (!msgItem) return

  // 进度来自会话消息本身，不能在重新激活页面时无条件归零。
  // 否则用户离开后再回来，界面会先从 54% 闪回 0%，甚至把旧进度覆盖掉。
  let currentProgress = Math.max(0, Math.min(99, Number(msgItem.progress) || 0))

  // 记录开始时间
  const startTime = Date.now()

  let currentInterval = POLLING_CONFIG.INITIAL_INTERVAL
  // N-1次轮询后的时间记录，用于计算下一次等待

  // 等待指定时间
  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

  // 带重试的API请求
  const fetchStatusWithRetry = async() => {
    let retries = POLLING_CONFIG.RETRY_COUNT
    while (retries > 0) {
      try {
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Request timeout')), POLLING_CONFIG.TIMEOUT)
        )
        // silent：轮询失败由下面的重试逻辑统一处理，不要弹全局错误弹窗
        return await Promise.race([getRawTaskStatus(taskId, { silent: true }), timeoutPromise])
      } catch (error) {
        console.warn(`[Polling] Request failed or timed out (attempt ${POLLING_CONFIG.RETRY_COUNT - retries + 1}):`, error)
        retries--
        if (retries === 0) throw error
        await wait(1000) // 重试间隔1s
      }
    }
  }

  // 第一次轮询延迟
  await wait(POLLING_CONFIG.INITIAL_INTERVAL)

  while (true) {
    // 0. 任务所属会话的消息数据保存在 Pinia 中，不依赖当前页面是否可见。
    // 切换到 Story 等页面时继续轮询，回来后直接看到最新进度/结果。
    if (isChatComponentUnmounted) {
      console.log("[Polling] Chat component destroyed, stopping polling for:", taskId)
      break
    }

    // 1. 检查是否达到最大总时间
    if (Date.now() - startTime > POLLING_CONFIG.MAX_DURATION) {
      console.log("[Polling] Max duration reached for taskId:", taskId)
      // 如果还没拿到结果，就停止轮询
      updatePreviewItemError(taskId, ownerConversation)
      break
    }

    // 2. 检查网络状态
    if (!isOnline.value) {
      console.log("[Polling] Network offline, waiting...")
      ElMessage.warning(t('chat.networkConnectionLostPollingPaused'))

      // 等待网络恢复
      while (!isOnline.value) {
        // 检查是否在等待期间超时
        if (Date.now() - startTime > POLLING_CONFIG.MAX_DURATION) {
          updatePreviewItemError(taskId, ownerConversation)
          return
        }
        // 等待网络恢复期间，切换页面不应中断图片 / 视频任务轮询；
        // 只有组件真正销毁时才退出。
        if (isChatComponentUnmounted) return

        await wait(1000)
      }
      console.log("[Polling] Network recovered, resuming...")
    }

    try {
      const statusRes = await fetchStatusWithRetry()

      const code = Number(statusRes?.code)
      const resultUrl = statusRes?.video || statusRes?.image || statusRes?.url

      // 轮询结果可能在页面切换期间返回，仍然写回所属会话；
      // 页面重新激活时直接使用这个已保存的最新进度。
      const progress = Number(statusRes?.progress)
      if (Number.isFinite(progress) && progress > currentProgress) {
        currentProgress = Math.min(progress, 99)
        updatePreviewItemProgress(taskId, currentProgress, ownerConversation)
      }

      if (code === 200) {
        currentProgress = 100
        updatePreviewItemProgress(taskId, 100, ownerConversation)
        renderCompletedState(taskId, resultUrl, isImage, ownerConversation)
        break
      } else if (code === 500 || code === 404) {
        updatePreviewItemError(taskId, ownerConversation)
        break
      } else {
        // queueing or processing
        updatePreviewItemProgress(taskId, currentProgress, ownerConversation)
      }
    } catch (error) {
      console.error('Polling error after retries:', error)
      updatePreviewItemError(taskId, ownerConversation)
      break // 重试多次后依然失败，停止轮询
    }

    // 计算下一次轮询间隔

    const nextInterval = currentInterval * POLLING_CONFIG.MULTIPLIER
    currentInterval = Math.min(nextInterval, POLLING_CONFIG.MAX_INTERVAL)

    await wait(currentInterval)
  }
}

// 自动补回复每次整页刷新最多触发一次，避免 onActivated 与持久化恢复 watcher
// 先后执行时对同一条用户消息重复发起 regenerate。
let reloadReplyRecoveryStarted = false

const initChatMessageState = () => {
  if (chat.value.messages) {
    chat.value.messages.forEach((item => {
    // 恢复 AI 任务轮询进度
      if (item.taskId && item.progress !== 100 && !item.error) {
        startPolling(item.taskId, item.isImage)
      }
    }))
    // 只对当前正在查看的会话做「孤儿用户消息」检查。
    // 切换到其他聊天后，messageLoading 代表的是新会话；不能用它判断旧会话的请求，
    // 否则 Story 聊天的正常异步回复会被误标记成红色感叹号。
    const conversationId = chat.value?.init?.conversation || ''
    if (!conversationId || isMessageLoading(conversationId)) return
    const lastMsg = chat.value.messages[chat.value.messages.length - 1]
    if (lastMsg && lastMsg.type === CONVERSATION_MESSAGE_TYPE.USER) {
      // 超时或断网后的失败由用户手动决定是否重试，刷新页面时不再自动生成。
      if (lastMsg.err && ['timeout', 'offline'].includes(lastMsg.errReason)) {
        lastMsg.errKind = 'noReply'
        return
      }

      const shouldAutoResume = getPageLoadMethod() === 'reload' && !reloadReplyRecoveryStarted
      if (shouldAutoResume) {
        // 用户信息还没从 IndexedDB 恢复完成时先不处理，onMounted 完成 hydrate 后会再次调用。
        if (!user.value?.user_id || !chat.value?.init?.conversation) return

        if (!isOnline.value || !(user.value.gems > 0)) {
          lastMsg.err = true
          lastMsg.errKind = 'noReply'
          return
        }

        reloadReplyRecoveryStarted = true
        // 进入 regenerate 前先清掉感叹号，由 chatAction 的 catch 在实际失败时重新标回。
        lastMsg.err = false
        lastMsg.errKind = 'noReply'
        Promise.resolve().then(() => {
          if (!resumeInterruptedReply()) {
            lastMsg.err = true
            lastMsg.errKind = 'noReply'
          }
        })
        return
      }

      lastMsg.err = true
      lastMsg.errKind = 'noReply'
    }
  }
}

// 热门角色数据（硬编码）
const hotArr = [Hana, Mai, DemonMitsuri, MelissaBrandson]

// 热门角色多语言映射
const translatedHotArr = computed(() => {
  return hotArr.map(item => ({
    ...item,
    name: t(`chat.hotCharacters.${item.i18nKey}.name`) || item.name,
    bio: t(`chat.hotCharacters.${item.i18nKey}.bio`) || item.bio,
    personality: item.personality.map((fallback, index) =>
      t(`chat.hotCharacters.${item.i18nKey}.personality.${index}`) || fallback
    )
  }))
})

// 响应式状态定义
const showSidebar = ref(true) // 侧边栏显示状态
const visible = ref(false) // 图片预览显示状态
const index = ref(0) // 图片预览索引
const imgs = ref(null) // 图片预览数据
const settings = ref({
  // 滚动条配置
  suppressScrollX: true,
  handlers: ['click-rail', 'drag-thumb', 'keyboard', 'wheel'],
  wheelPropagation: false,
  usePassiveScroll: true,
  usePassive: true
})
const isLocked = ref(false) // 滚动条锁定状态
const isBelow = useMediaQuery('(max-width: 1620px)') // 中等屏幕断点
const isMobel = useMediaQuery('(max-width: 767px)') // 移动端断点
const isMiddleMobel = useMediaQuery('(min-width: 768px) and (max-width: 1024px)') // 中等移动端断点
const message = ref('') // 输入消息内容
const draftMessages = {} // 每个对话的草稿文本，key 为 conversationId
const mainScroll = ref(null) // 主滚动区域引用
// keep-alive 页面重新显示时，先隐藏正文，等滚动位置恢复后再一次性展示。
const isChatScrollRestoring = ref(true)
let chatScrollRestoreVersion = 0
const messageLoadingByConversation = ref({}) // 消息等待状态按会话隔离
const isMessageLoading = (conversationId) => {
  return Boolean(conversationId && messageLoadingByConversation.value[conversationId])
}
const activeChatRequestControllers = new Map()
const abortActiveChatRequests = () => {
  activeChatRequestControllers.forEach((controller, conversationId) => {
    characterStore.updateLastMessage({
      err: true,
      errKind: 'noReply',
      errReason: 'offline'
    }, conversationId)
    controller.abort()
  })
  activeChatRequestControllers.clear()
}
useEventListener(window, 'offline', abortActiveChatRequests)

const markChatRequestFailed = (conversationId, error) => {
  const errorMessage = String(error?.message || '').toLowerCase()
  const timedOut = error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT' ||
    errorMessage.includes('timeout')
  const offline = navigator.onLine === false || error?.code === 'ERR_NETWORK'

  if (!timedOut && !offline) {
    characterStore.updateLastMessage({ err: true }, conversationId)
    return
  }

  characterStore.updateLastMessage({
    err: true,
    errKind: 'noReply',
    errReason: offline ? 'offline' : 'timeout'
  }, conversationId)
}

const setMessageLoading = (conversationId, loading) => {
  if (!conversationId) return
  const next = { ...messageLoadingByConversation.value }
  if (loading) next[conversationId] = true
  else delete next[conversationId]
  messageLoadingByConversation.value = next
}
const messageLoading = computed(() => {
  return isMessageLoading(chat.value?.init?.conversation || '')
})
const streamingViewConversationId = computed(() => chat.value?.init?.conversation || '')
const streamingReplyByConversation = ref({})
const streamingMaskedByConversation = ref({})

const streamingReply = computed(
  () => streamingReplyByConversation.value[streamingViewConversationId.value] || ''
)
const streamingMasked = computed(
  () => Boolean(streamingMaskedByConversation.value[streamingViewConversationId.value])
)
const hasStreamingReply = computed(() => Boolean(streamingReply.value.trim()))

// 运行时状态（字符队列、定时器、drain promise）按会话隔离，不能放在组件级单例里，
// 否则 A 还没敲完的字会混进切过去之后的 B。
const streamingRuntimeByConversation = new Map()

const getStreamingRuntime = (conversationId) => {
  if (!conversationId) return null
  let runtime = streamingRuntimeByConversation.get(conversationId)
  if (!runtime) {
    runtime = {
      chars: [],
      charIndex: 0,
      typingTimer: null,
      drainResolvers: [],
      scrollFrame: null
    }
    streamingRuntimeByConversation.set(conversationId, runtime)
  }
  return runtime
}

const setStreamingReply = (conversationId, text) => {
  streamingReplyByConversation.value = {
    ...streamingReplyByConversation.value,
    [conversationId]: text
  }
}

const scrollStreamingReply = (conversationId) => {
  if (conversationId !== streamingViewConversationId.value) return
  const runtime = getStreamingRuntime(conversationId)
  if (!runtime || runtime.scrollFrame) return
  runtime.scrollFrame = requestAnimationFrame(() => {
    runtime.scrollFrame = null
    if (conversationId !== streamingViewConversationId.value) return
    scrollToBottom()
  })
}

const settleStreamingDrain = (runtime) => {
  const resolvers = runtime.drainResolvers
  runtime.drainResolvers = []
  resolvers.forEach(resolve => resolve())
}

const typeNextStreamingChar = (conversationId) => {
  const runtime = getStreamingRuntime(conversationId)
  if (!runtime) return

  if (runtime.charIndex >= runtime.chars.length) {
    clearInterval(runtime.typingTimer)
    runtime.typingTimer = null
    runtime.chars = []
    runtime.charIndex = 0
    settleStreamingDrain(runtime)
    return
  }

  const char = runtime.chars[runtime.charIndex]
  runtime.charIndex += 1
  setStreamingReply(
    conversationId,
    (streamingReplyByConversation.value[conversationId] || '') + char
  )
  scrollStreamingReply(conversationId)
}

const startStreamingTyping = (conversationId) => {
  const runtime = getStreamingRuntime(conversationId)
  if (!runtime || runtime.typingTimer) return
  runtime.typingTimer = setInterval(() => typeNextStreamingChar(conversationId), 20)
}

const enqueueStreamingReply = (chunk, conversationId) => {
  const text = String(chunk || '')
  if (!text || !conversationId) return
  const runtime = getStreamingRuntime(conversationId)
  runtime.chars.push(...Array.from(text))
  startStreamingTyping(conversationId)
}

const handleStreamingChunk = (chunk, payload, conversationId) => {
  if (!conversationId) return
  if (payload?.masked === true || payload?.paid === false) {
    streamingMaskedByConversation.value = {
      ...streamingMaskedByConversation.value,
      [conversationId]: true
    }
  }
}

const waitForStreamingReply = (conversationId = streamingViewConversationId.value) => {
  const runtime = streamingRuntimeByConversation.get(conversationId)
  if (!runtime || (!runtime.typingTimer && runtime.charIndex >= runtime.chars.length)) {
    return Promise.resolve()
  }
  return new Promise(resolve => runtime.drainResolvers.push(resolve))
}

const resetStreamingReply = (conversationId = '') => {
  const id = conversationId || streamingViewConversationId.value
  if (!id) return

  const runtime = streamingRuntimeByConversation.get(id)
  if (runtime) {
    if (runtime.typingTimer) clearInterval(runtime.typingTimer)
    if (runtime.scrollFrame) cancelAnimationFrame(runtime.scrollFrame)
    settleStreamingDrain(runtime)
    streamingRuntimeByConversation.delete(id)
  }

  if (id in streamingReplyByConversation.value) {
    const next = { ...streamingReplyByConversation.value }
    delete next[id]
    streamingReplyByConversation.value = next
  }

  if (id in streamingMaskedByConversation.value) {
    const next = { ...streamingMaskedByConversation.value }
    delete next[id]
    streamingMaskedByConversation.value = next
  }
}
const getFinalReplyText = (res, fallbackText = '') => {
  // 先取 message.content：聊天页渲染的就是这个字段。
  // 顶层 content 在部分响应里是别的含义（甚至只有一个标点），
  // 之前优先读它会把 Story 里的正文写成单个字符。
  if (typeof res?.message?.content === 'string' && res.message.content) return stripOuterResponseQuotes(res.message.content)
  if (Array.isArray(res?.greeting_blocks)) {
    const text = res.greeting_blocks
      .filter(block => block?.type === 'text' && typeof block.text === 'string')
      .map(block => block.text)
      .join('\n')
    if (text) return stripOuterResponseQuotes(text)
  }
  if (typeof res?.greeting_blocks === 'string') return stripOuterResponseQuotes(res.greeting_blocks)
  if (Array.isArray(res?.message?.greeting_blocks)) {
    const text = res.message.greeting_blocks
      .filter(block => block?.type === 'text' && typeof block.text === 'string')
      .map(block => block.text)
      .join('\n')
    if (text) return stripOuterResponseQuotes(text)
  }
  if (typeof res?.content === 'string' && res.content) return stripOuterResponseQuotes(res.content)
  return stripOuterResponseQuotes(fallbackText || '')
}

const getReplyImages = (res) => {
  const blocks = Array.isArray(res?.greeting_blocks)
    ? res.greeting_blocks
    : (Array.isArray(res?.message?.greeting_blocks) ? res.message.greeting_blocks : [])
  return [...new Set([
    res?.image,
    res?.message?.image,
    ...blocks.filter(block => block?.type === 'image').map(block => block.url)
  ].filter(Boolean))]
}

// 聊天页当前会话的 messages 只是 Story events 的临时投影，不能直接把接口原始
// response 塞进去。流式接口可能已经通过 onChunk 给了正文，但最终 response 的
// message/content 为空；原样保存会产生一个只有头像、没有内容的 AI 气泡。
const normalizeChatAssistantMessage = (res, fallbackText = '') => {
  const content = getFinalReplyText(res, fallbackText).trim()
  const images = getReplyImages(res)
  const sourceBlocks = Array.isArray(res?.greeting_blocks) && res.greeting_blocks.length
    ? res.greeting_blocks
    : (Array.isArray(res?.message?.greeting_blocks) && res.message.greeting_blocks.length
      ? res.message.greeting_blocks
      : null)
  const greetingBlocks = sourceBlocks || [
    ...(content ? [{ type: 'text', text: content }] : []),
    ...images.map(url => ({ type: 'image', url }))
  ]
  const taskImg = res?.taskImg || res?.message?.taskImg || ''
  const hasImage = Boolean(images.length || taskImg)

  return {
    ...res,
    message: {
      ...(res?.message || {}),
      content,
      greeting_blocks: greetingBlocks,
      image: images[0] || res?.message?.image || ''
    },
    image: images[0] || res?.image || res?.message?.image || '',
    images,
    taskImg,
    taskVideo: hasImage ? '' : (res?.taskVideo || res?.message?.taskVideo || ''),
    video: hasImage ? '' : (res?.video || res?.message?.video || '')
  }
}

const hasRenderableChatAssistantMessage = (message) => Boolean(
  String(message?.message?.content || '').trim()
  || (Array.isArray(message?.message?.greeting_blocks) && message.message.greeting_blocks.some(block => (
    (block?.type === 'text' && String(block.text || '').trim())
    || (block?.type === 'image' && block.url)
  )))
  || message?.image
  || message?.taskImg
  || message?.taskVideo
  || message?.video
  || message?.masked
)

const syncStoryAssistantReply = async(res, { sessionId, userId, fallbackText = '' } = {}) => {
  if (!sessionId) return
  // 锁定内容也要留下文字，否则回到 Story 少一条回复；只对图片做保护，避免把待付费图片写进本地故事历史。
  const locked = Boolean(res?.masked) || res?.paid === false
  const content = getFinalReplyText(res, fallbackText)
  const images = locked ? [] : getReplyImages(res)
  const taskImg = locked ? '' : (res?.taskImg || '')
  // 一次生成只会是图片或视频：后端有时在返回图片的同时还带上 video 字段，
  // 原样落库会在图片下面多渲染一个空播放器。有图时不再收视频字段。
  const hasImage = Boolean(images.length || taskImg)
  const taskVideo = locked ? '' : (res?.taskVideo || '')
  const video = locked ? '' : (res?.video || '')
  if (!content && !images.length && !taskImg && !taskVideo && !video) return
  // 必须等待故事仓库写入完成，再让聊天界面认为本轮回复结束。
  // 否则用户在回复刚显示后立即刷新，IndexedDB 可能还没有保存这条 event。
  await appendStoryChatAssistantEvent({
    sessionId,
    userId: userId || user.value?.user_id,
    content,
    image: images[0] || '',
    images,
    media: {
      taskId: res?.task_id || res?.taskId || res?.id || '',
      taskImg,
      taskVideo: hasImage ? '' : taskVideo,
      video: hasImage ? '' : video,
      paid: res?.paid,
      masked: res?.masked,
      sku: res?.sku || '',
      prompt: res?.prompt || '',
      action: res?.action || ''
    }
  })
}
const autoGemEnabled = ref(false) // 是否启用自动生图
// 灵感回复加载状态：按会话记，A 在加载不该把 B 的按钮也锁住
const inspirationLoadingByConversation = ref({})
const isInspirationLoading = (conversationId) =>
  Boolean(conversationId && inspirationLoadingByConversation.value[conversationId])
const setInspirationLoading = (conversationId, loading) => {
  if (!conversationId) return
  const next = { ...inspirationLoadingByConversation.value }
  if (loading) next[conversationId] = true
  else delete next[conversationId]
  inspirationLoadingByConversation.value = next
}
const showDownloadBanner = ref(false)
const msgAction = ref(null) // 消息操作弹窗状态：{ index, role, x, y } 或 null（role: 'user' | 'ai'）

const editMessageDialog = ref({
  visible: false,
  index: -1,
  role: '',
  content: '',
  saving: false
})

// 点赞/点踩状态持久化：按 characterId 记录最新消息是点赞、点踩还是无状态
const LIKE_STORAGE_KEY = 'chat_message_like_state'
const likeState = ref('') // 'like' | 'dislike' | ''
const showReview = ref(false) // 消息评价面板显示状态
const showDislike = ref(false) // 不满意/打分评价面板显示状态

const readAllLikeStates = () => {
  try {
    return JSON.parse(localStorage.getItem(LIKE_STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

const readLikeState = (characterId) => {
  if (!characterId) return ''
  const state = readAllLikeStates()[characterId]
  return state === 'like' || state === 'dislike' ? state : ''
}

const writeLikeState = (characterId, state) => {
  if (!characterId) return
  const all = readAllLikeStates()
  if (state) {
    all[characterId] = state
  } else {
    delete all[characterId]
  }
  localStorage.setItem(LIKE_STORAGE_KEY, JSON.stringify(all))
}

// 清除当前角色的点赞/点踩标红状态（新一轮对话开始时调用）
const resetLikeState = () => {
  likeState.value = ''
  writeLikeState(character.value?.uuid, '')
}

// 切换角色时同步读取该角色最新消息的点赞/点踩状态
watch(
  () => character.value?.uuid,
  (uuid) => {
    likeState.value = readLikeState(uuid)
  },
  { immediate: true }
)

const modelShow = ref(false) // 模型选择面板显示状态
const modelButtonRef = ref(null)
const modelLoading = ref(false)
const modelSaving = ref(false)
const modelMemoryConfig = ref({
  memory_slider: {},
  current_conversation_tokens: 0,
  current_conversation_model_id: '',
  models: []
})
// 当前 modelMemoryConfig 属于哪个会话，避免新建会话时沿用上一个会话的
// current_conversation_model_id（它是后端按会话返回的，不能跨会话复用）。
const modelConfigConversationId = ref('')
const inputRef = ref(null) // 输入框引用

const modelArr = computed(() => Array.isArray(modelMemoryConfig.value.models)
  ? modelMemoryConfig.value.models
  : [])
// 老订阅的模型列表只保留给「老订阅账号 + 当前订阅仍有效」的用户。
// use_old_subscription 是账号归属标记，订阅到期后后端不一定把它改掉，
// 所以再用 product 判断订阅是否还在有效期内（与全站 isSubscriptionProduct 同一口径），
// 过期后自动回落到新版模型列表。
const showLegacyModels = computed(() =>
  usesLegacySubscription(user.value) && isSubscriptionProduct(user.value?.product)
)
const allCharactersModelId = computed(() => characterStore.allCharactersModelId)
const allCharactersMemoryLimit = computed(() => characterStore.allCharactersMemoryLimit)
const isCurrentConversationGlobalDisabled = computed(() =>
  characterStore.isConversationGlobalModelDisabled(chat.value?.init?.conversation || '')
)
// 当前会话是否正在显示/修改全局设置（全局存在且该会话没有单独退出）。
const currentAppliesGlobal = computed(() =>
  Boolean(allCharactersModelId.value) && Number(allCharactersMemoryLimit.value) > 0 && !isCurrentConversationGlobalDisabled.value
)
const currentModelId = computed(() => characterStore.getConversationModel(chat.value?.init?.conversation) || model.value)
const baseModelId = computed(() => characterStore.getConversationBaseModel(chat.value?.init?.conversation))
const currentModel = computed(() => modelArr.value.find(item => String(item.client_id ?? '') === String(currentModelId.value ?? '')) || {})
const currentConversationTokens = computed(() => modelMemoryConfig.value.current_conversation_tokens || 0)
const displayedConversationTokens = computed(() => {
  if (currentAppliesGlobal.value) return currentConversationTokens.value
  return Number(modelMemoryConfig.value.current_conversation_tokens || 0)
})
const currentModelMemoryMin = computed(() => modelMemoryConfig.value.memory_slider?.min ?? currentModel.value.memory_min ?? currentModel.value.min ?? 0)
const currentModelMemoryMax = computed(() => modelMemoryConfig.value.memory_slider?.max ?? currentModel.value.memory_max ?? currentModel.value.max ?? 0)
const currentMemoryLimit = computed(() => characterStore.getConversationMemoryLimit(chat.value?.init?.conversation))
const baseMemoryLimit = computed(() => characterStore.getConversationBaseMemoryLimit(chat.value?.init?.conversation))

// 普通聊天还没发第一条消息时，允许把这个 conversation 转成 Story 聊天；
// 发过消息后入口消失（由下面的 messages 长度判断）。
const creatingStoryFromChat = ref(false)
const canCreateStoryFromChat = computed(() => Boolean(
  !isStoryChat.value
  && chat.value?.init?.conversation
  && character.value?.uuid
  && !(chat.value?.messages?.length)
  && !messageLoading.value
  && !creatingStoryFromChat.value
))

const ensureConversationModel = (conversationId = '') => {
  if (!conversationId) return ''
  const target = characterStore.chatArr.find(item => item.init?.conversation === conversationId)
  // client_id 可能是数字也可能是字符串，统一按字符串比较。
  const catalogIds = new Set(modelArr.value.map(item => String(item.client_id ?? '')).filter(Boolean))
  const targetModelId = String(target?.model ?? '')
  // 列表还没拉到时不校验；已拉到列表但本地模型不在列表里（模型下线 / 换端 / 订阅变更）
  // 就继续往下选默认值，否则面板里会出现「一个都没选中」。
  if (targetModelId && (!catalogIds.size || catalogIds.has(targetModelId))) return targetModelId

  const serverModelId = modelConfigConversationId.value === conversationId
    ? String(modelMemoryConfig.value.current_conversation_model_id ?? '')
    : ''
  const modelId = (catalogIds.has(serverModelId) ? serverModelId : '')
    || modelArr.value.find(item => Number(item.id) === 1)?.client_id
    || modelArr.value[0]?.client_id
  if (modelId) characterStore.setConversationModel(modelId, conversationId, false)
  return modelId || ''
}

watch(
  [() => chat.value?.init?.conversation, () => modelArr.value.length, () => characterStore.allCharactersModelId],
  ([conversationId]) => ensureConversationModel(conversationId),
  { immediate: true }
)

const saveModelConfig = (config) => {
  if (!config || !Array.isArray(config.models)) return
  modelMemoryConfig.value = {
    ...config,
    models: [...config.models].sort((a, b) => Number(a.id) - Number(b.id))
  }
  characterStore.setModelCatalog(modelMemoryConfig.value)
}

const closeDownloadBanner = () => {
  showDownloadBanner.value = false
  dismissBannerForSession()
  logEvent('close_download_app_banner', {
    place: 'chat_after_first_message'
  })
}

const handleDownloadBanner = () => {
  window.open('/app.html', '_blank')
  closeDownloadBanner()
  logEvent('click_download_app', {
    place: 'chat_inline_banner'
  })
}

const tryShowDownloadBanner = () => {
  if (showDownloadBanner.value || !shouldShowBannerAfterFirstMessage()) {
    return
  }

  showDownloadBanner.value = true
  markBannerShown()
  logEvent('show_download_app_banner', {
    place: 'chat_after_first_message'
  })
}

// RTL 布局判断
const isRtl = computed(() => document.documentElement.dir === 'rtl')

//监听输入框中是否有有效内容
const hasMessage = computed(() => {
  //去除所有*号和前后空格
  return  message.value.replaceAll('*', '').trim().length > 0
})

// 最后一条可评价的 AI 回复（有 message.id 的回复消息）
const lastAiMessage = computed(() => {
  return [...chat.value.messages].reverse().find(
    (m) => m.type === CONVERSATION_MESSAGE_TYPE.AI && m.message?.id != null
  )
})

// 评价所需的 messageId（取最后一条 AI 回复的 message.id）
const reviewMessageId = computed(() => lastAiMessage.value?.message?.id)

const lockFn = (state) => {
  isLocked.value = state
}
// 注入对话框服务
const action = inject('actionDialog')

const footerModelLabel = computed(() =>
  String(currentModel.value?.title || currentModel.value?.name || currentModel.value?.display_name || currentModel.value?.client_id || '')
)

//灵感提示显示控制状态
// const Selected =ref(false);
// 灵感建议按会话存（store 里的 inspirationAutoReply.byConversation），
// 这里只取「当前会话」那一份，A 的灵感不会再显示到 B 的会话上。
const inspirationVisibleByConversation = ref({})
const inspirationRequestVersionByConversation = ref({})
const currentInspiration = computed(() => {
  const conversationId = chat.value?.init?.conversation || ''
  if (!conversationId) return []
  return inspirationAutoReply.value?.byConversation?.[conversationId] || []
})
const setInspirationVisible = (conversationId, visible) => {
  if (!conversationId) return
  const next = { ...inspirationVisibleByConversation.value }
  if (visible) next[conversationId] = true
  else delete next[conversationId]
  inspirationVisibleByConversation.value = next
}
const showIdea = computed(() => {
  const conversationId = chat.value?.init?.conversation || ''
  return Boolean(conversationId && inspirationVisibleByConversation.value[conversationId] && currentInspiration.value.length)
})
const inspirationLoading = computed(() =>
  isInspirationLoading(chat.value?.init?.conversation || '')
)

// 收起当前会话的灵感面板，但保留结果；真正发送消息时再清理缓存。
const closeInspiration = () => {
  setInspirationVisible(chat.value?.init?.conversation || '', false)
}
const getInspirationRequestVersion = (conversationId) =>
  Number(inspirationRequestVersionByConversation.value[conversationId] || 0)
const invalidateInspirationRequests = (conversationId) => {
  if (!conversationId) return
  inspirationRequestVersionByConversation.value = {
    ...inspirationRequestVersionByConversation.value,
    [conversationId]: getInspirationRequestVersion(conversationId) + 1
  }
}
const clearCurrentInspiration = (conversationId = chat.value?.init?.conversation || '') => {
  setInspirationVisible(conversationId, false)
  invalidateInspirationRequests(conversationId)
  characterStore.clearInspiration(conversationId)
}

// 单星号只用于展示斜体，不改变发送到输入框/消息接口的原始文本。
const parseInspirationSegments = (text) => {
  const source = String(text ?? '')
  const segments = []
  let cursor = 0

  for (const match of source.matchAll(/\*([^*\n]+)\*/g)) {
    if (match.index > cursor) {
      segments.push({ text: source.slice(cursor, match.index), italic: false })
    }
    segments.push({ text: match[0], italic: true })
    cursor = match.index + match[0].length
  }

  if (cursor < source.length) {
    segments.push({ text: source.slice(cursor), italic: false })
  }
  if (!segments.length && source) {
    segments.push({ text: source, italic: false })
  }
  return segments
}

// 组件挂载时初始化
onMounted(async() => {
  await mainStore.$hydrate()
  await characterStore.$hydrate()
  await modelList()
  // Story 会话通过路由 watcher 按 user scope 恢复；这里再等待一次，
  // 确保 hydrate / userId 已准备好后才初始化聊天 UI。
  await hydrateStoryChatFromRoute()
  // 首次进入聊天页时 onActivated 不一定会触发（KeepAlive 还没匹配到当前路由、
  // 或组件是异步加载的），而 isChatScrollRestoring 初值是 true（visibility: hidden）。
  // 必须在 mount 阶段自己收尾，否则刷新后消息其实渲染了却被一直隐藏，
  // 看起来就像「刷新后聊天消息不见了」。
  initChatMessageState()
  await restoreChatScroll()
  // 当前会话真正进入聊天页后才同步全局模型，避免保存设置时批量同步所有会话。
  void syncCurrentModelSettings(characterStore.curConversationId || chat.value?.init?.conversation || '')
  // 点击聊天区域之外的地方收起撤回小框
  document.addEventListener('click', closeRecallMenu)
  // 键盘收起后把视口钉回原位
  document.body.addEventListener('focusout', handleBodyFocusOut)
})


// 组件激活时滚动到底部和预请求角色信息
onActivated(() => {
  isPageActive.value = true
  // 从角色页等其它页面回来时不要再隐藏正文（见 restoreChatScroll 的说明）：
  // KeepAlive 已经保留了 DOM，隐藏再显示只会让 iOS 侧滑预览出现空白和闪烁。
  isChatScrollRestoring.value = false
  initChatMessageState()
  void syncCurrentModelSettings(characterStore.curConversationId || chat.value?.init?.conversation || '')
  // 直接在下一微任务里滚到底（不再等两帧）：DOM 重新插入后先显示顶部再跳到底，
  // 在 iOS 侧滑返回时就是一帧明显的闪烁。这里只补一次 rAF，等布局稳定后校正。
  void scrollToBottom()
  requestAnimationFrame(() => { void scrollToBottom() })
  // 后台预请求当前语言的角色信息
  fetchRuntimeCharacterInfo(character.value.uuid)
  // 会话资料不完整（列表摘要数据建的会话）时补全一次，避免聊天页渲染报错
  ensureCompleteCharacterInfo(character.value.uuid)
})

onDeactivated(() => {
  // KeepAlive 切换页面只暂停聊天 UI，不停止图片 / 视频任务轮询。
  // isPageActive 保留给其它页面交互逻辑，不再作为任务轮询的退出条件。
  isPageActive.value = false
  chatScrollRestoreVersion += 1
})

onUnmounted(() => {
  // 仅在组件真正销毁时结束轮询；普通路由切换通常只触发 onDeactivated。
  isChatComponentUnmounted = true
  isPageActive.value = false
  document.removeEventListener('click', closeRecallMenu)
  // 键盘收起监听必须成对注销：只注册不注销会在组件重建时往 document.body 上叠加
  // 一个永远拿不回来的监听器（见 handleBodyFocusOut 的注释）。
  document.body.removeEventListener('focusout', handleBodyFocusOut)
  // IntersectionObserver 不 disconnect 会继续持有已脱离文档的 video 节点，
  // 使这些节点连同 observer 本身都无法被回收。
  videoObserver?.disconnect()
  videoObserver = null
  clearPhotoImageLoading()
  clearVideoImageLoading()
})

watch(
  () => characterStore.chat.messages,
  (newValue, oldValue) => {
    console.log('chat messages changed:', oldValue, newValue)

    if (oldValue === undefined && newValue && Array.isArray(newValue) && newValue.length > 0) {
      const pageOpenMode = getPageLoadMethod()
      // 增加防御性判断，确保数据存在
      if (pageOpenMode === 'reload') {
        console.log('检测到消息内容，开始状态恢复...')
        initChatMessageState()
      }
    }
  },
  { immediate: true }
)

// 键盘收起时，触发页面滚动。
// 必须是具名函数并与注册成对（onMounted 注册 / onUnmounted 注销）：
// 原先写成 <script setup> 顶层的匿名监听，既拿不到引用无法移除，
// 又会在组件每次重建时（keep-alive 的 :max="5" 淘汰后会重建）再叠加一个，
// 而 document.body 的寿命等于页面寿命，泄漏永不回收。
const handleBodyFocusOut = () => {
  window.scrollTo(0, window.scrollY)
}

// 屏幕尺寸变化处理：不再按宽度自动展开右侧栏，只在缩到手机端时收起，
// 避免手机全屏抽屉突然铺满聊天内容。用户点按钮打开后保持打开。
const handleWidthChange = () => {
  if (isMobel.value) setStore.showChatRight = false
}
const hotCharactersFn = async(item) => {
  // 和探索页卡片走同一套入口：补全角色资料、检查昵称/人设（未设置时先弹
  // 「如何开始聊天」设置框），通过后再建会话或复用已有会话进入聊天。
  // 直接改 character.uuid 再 clickRestart 会绕过昵称检查，导致未设置人设也直接进聊天。
  // 这几个角色来自 hotCharacters.json 的静态数据，不能拿它自带的 user_role 判断昵称，
  // 强制走后端查一次，和聊天页进入后的昵称校验保持同一口径。
  await enterCharacterChatPage({ ...item, isMini: true }, chatArr)
}

handleWidthChange()
watch(isMobel, handleWidthChange)

watch(
  [() => character.value?.uuid, () => isMobel.value],
  ([characterId, isMobile]) => {
    if (characterId && isMobile) tryShowDownloadBanner()
  },
  { immediate: true }
)

// 监听角色切换。只依赖 uuid：character 对象的其他字段（图片、资料补全）变化
// 不应该重置右侧栏或触发整页滚动。
watch(() => character.value?.uuid, () => {
  scrollToBottom()
  aiGenerate.value = false
})

// 切换对话时保存/恢复输入框草稿
watch(
  () => chat.value.init?.conversation,
  (newConvId, oldConvId) => {
    if (oldConvId) {
      draftMessages[oldConvId] = message.value
    }
    message.value = draftMessages[newConvId] || ''
  }
)

// 监听当前角色 / 语言变化：不依赖右侧栏是否打开，后台补全详情并缓存。
watch(
  () => [character.value?.uuid, locale.value, user.value?.user_id],
  ([uuid]) => {
    if (!uuid) {
      runtimeCharacterInfo.value = null
      runtimeCharacterSwitching.value = false
      return
    }

    runtimeCharacterRequestSeq.value += 1
    runtimeCharacterInfo.value = null
    runtimeCharacterSwitching.value = true
    fetchRuntimeCharacterInfo(uuid)
  },
  { immediate: true }
)

// 监听 store 中 character.photos 的变化，同步更新 runtimeCharacterInfo
watch(
  () => character.value.photos,
  (newPhotos) => {
    if (newPhotos && runtimeCharacterInfo.value?.uuid === character.value.uuid) {
      runtimeCharacterInfo.value = {
        ...runtimeCharacterInfo.value,
        photos: newPhotos
      }
    }
  },
  { deep: true }
)

const unlockEncryptedMessagesForSubscription = () => {
  const conversationId = chat.value?.init?.conversation || ''
  const messages = chat.value?.messages
  if (!conversationId || !Array.isArray(messages)) return
  if (!messages.some(item => item?.masked)) return

  const unlockedMessages = messages.map(item => (
    item?.masked ? { ...item, masked: false } : item
  ))
  chat.value.messages = unlockedMessages
  characterStore.updateCharacterMessage(unlockedMessages, conversationId)
}

watch(
  () => [
    user.value?.product,
    chat.value?.init?.conversation,
    chat.value?.messages?.length
  ],
  (newValue, oldValue = []) => {
    const newProduct = String(newValue?.[0] || '')
    const oldProduct = String(oldValue?.[0] || '')
    if (newProduct !== oldProduct) clearModelConfigCache()

    // 只有用户真正拥有有效订阅产品时才解锁加密消息。
    // 同时监听会话和消息数量，覆盖订阅成功时消息尚未从 IndexedDB 恢复的情况。
    if (isSubscriptionProduct(newProduct)) unlockEncryptedMessagesForSubscription()
  },
  {
    immediate: true
  }
)

/**
   * 滚动到聊天底部
   */
const scrollToBottom = async() => {
  // 滚动容器 .chat-content-main 在 v-if="character.uuid" 里面（见模板开头），
  // 只有「当前会话存在」不代表这个 DOM 一定渲染了：会话在、但角色资料丢了 uuid 时
  // （比如重启聊天/热门角色把对话的 info 换成了一份没有 uuid 的资料）容器根本不存在。
  if (!chat.value.init || !character.value.uuid) return
  await nextTick()
  // nextTick 之前判断的、nextTick 之后才用，中间 DOM 可能已经变过：
  // 切会话、删除/清空会话、退出登录、组件卸载都会让下面这个 ref 变成 null，
  // 所以这里必须重新取一次再做空值判断（历史上这层保护是有的，后来被删掉了）。
  const target = mainScroll.value
  if (!target) return
  target.scrollTop = chat.value.messages?.length ? target.scrollHeight : 0
}

const restoreChatScroll = async({ hide = true } = {}) => {
  const version = ++chatScrollRestoreVersion
  // 只有首次进入 / 切换会话时才需要先隐藏正文，避免先闪出第一条消息。
  // KeepAlive 重新激活时不能隐藏：iOS 侧滑返回的预览会拍到隐藏状态，
  // 表现为侧滑过程中露出空白背景、回到聊天页后闪烁一下。
  if (hide) isChatScrollRestoring.value = true
  await nextTick()

  const scroll = () => {
    const target = mainScroll.value
    if (target) target.scrollTop = chat.value.messages?.length ? target.scrollHeight : 0
  }

  // 等浏览器完成 keep-alive 页面布局和合成后再显示，避免先看到第一条消息。
  scroll()
  await new Promise(resolve => requestAnimationFrame(resolve))
  scroll()
  await new Promise(resolve => requestAnimationFrame(resolve))
  scroll()
  if (version !== chatScrollRestoreVersion) return
  isChatScrollRestoring.value = false
}

// 图片预览导航回调
const handlePrev = (oldIndex, newIndex) => {}
const handleNext = (oldIndex, newIndex) => {}

//发送消息
const sendMessage = async() => {
  if (messageLoading.value) return
  if (!user.value?.user_id) {
    console.warn('user not login')
    return
  }
  // 宝石数量不足
  // if (user.value.remains_message <= 0 && user.value.gems <= 0) {
  //   console.warn('user gems is not enough')
  //   setStore.showGemsDialog = true
  //   return
  // }

  const trimmedMessage = message.value.trim()
  //全是*号不发送
  if (!message.value.replaceAll('*', '')) {
    return
  }
  //消息为空不发送
  if (!trimmedMessage) {
    return
  }

  const conversationId = chat.value?.init?.conversation || ''
  // 只有消息确认可以写入当前会话后，才清理灵感缓存；收起面板本身不会丢结果。
  // 剧场会话：这一句先写进剧场历史，发送失败再按 id 回滚
  const storyEventId = isStoryChat.value
    ? `${storyChatSessionId.value}:chat-user:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`
    : ''
  if (isStoryChat.value) {
    try {
      await appendStoryChatUserEvent({
        sessionId: storyChatSessionId.value,
        userId: user.value?.user_id,
        content: trimmedMessage,
        eventId: storyEventId
      })
    } catch (error) {
      // 剧场事件没写进去时不能继续：否则聊天里出现了这句话，剧场历史里没有，
      // 下次回到剧场这两边就对不上。输入框和草稿保持原样，用户可以直接重试。
      console.error('写入剧场历史失败，取消本次发送:', error)
      ElMessage.error(t('common.unexpectedErrorTryLater'))
      return
    }
  }
  clearCurrentInspiration(conversationId)
  characterStore.addMessage({
    content: trimmedMessage,
    ts: new Date().getTime(),
    type: CONVERSATION_MESSAGE_TYPE.USER,
    // 剧场会话：记住这条消息对应的剧场事件 id，撤回时按它同步删除故事记录
    ...(storyEventId ? { storyEventId } : {})
  })
  if (chat.value.messages.filter((item) => item.type === CONVERSATION_MESSAGE_TYPE.USER).length === 2) {
    tryShowDownloadBanner()
  }
  chatMessage(trimmedMessage, {
    countAsUserMessage: true,
    storyEventId
  })
  message.value = ''
  // 发送后清除当前对话的草稿
  delete draftMessages[chat.value.init?.conversation]

  logEvent('send_message', {
    characterId: character.value.uuid
  })
}

/**
   * 点击图片处理
   * @param {string} data - 图片数据
   * @param {boolean} type - 是否已付费
   */
const isAutoGeneratedChatImage = (item) => Boolean(
  item?.autoGeneratedImage ||
  (item?.taskId && item?.image && !item?.sku)
)

const isMessageImageLocked = (item) => {
  if (!item) return false
  // masked 是整条文字内容的锁状态，不能用来判断自动生成图片是否锁定。
  return !isAutoGeneratedChatImage(item) &&
    !item.imageUnlocked &&
    Boolean(String(item.sku || '').trim()) &&
    (item.paid === false || item.imageLocked === true)
}

const clickImage = (data, type = true, item = null) => {
  // 自动生成图片没有商品 sku，无法也不应该走 /product 解锁流程。
  const imageLocked = item ? isMessageImageLocked(item) : !type
  if (!imageLocked) {
    imgs.value = Array.isArray(data) ? data : [data]
    snapshotSidebarState()
    visible.value = true
  } else {
    const unlockConversationId = chat.value?.init?.conversation || ''
    const messageId = item?.id || item?.message?.id || ''
    const image = item?.image || item?.message?.image || (Array.isArray(data) ? data[0] : data) || ''
    const sku = item?.sku ?? item?.message?.sku
    pendingUnlockImage.value = unlockConversationId && (messageId || sku || image)
      ? {
        conversationId: unlockConversationId,
        messageId,
        sku,
        image
      }
      : null
    setStore.unlockPhotoDialogModel.showFlag = true
    setStore.unlockPhotoDialogModel.targetSku = item?.sku
    setStore.unlockPhotoDialogModel.coverImg = item?.image
    setStore.unlockPhotoDialogModel.needPayGems = item?.price
    setStore.unlockPhotoDialogModel.unlockTargetType = 'photo'
  }
}

const clearOtherPopup = () => {
  modelShow.value = false
  closeInspiration()
}

/**
 * 拉取某个会话的灵感建议。
 * 会话 id 由调用方传进来（而不是用 chat.value 现取），这样请求期间切了会话，
 * 结果也只会写回它自己的会话，不会串到当前正在看的角色上。
 */
const regenerateInspirationAuReply = async(conversationId) => {
  const generateRes = await generateInspirationAutoReply({
    userId: user.value?.user_id,
    conversation: conversationId
  })
  // console.log('regenerateInspirationAuReply generateRes:', generateRes)
  const actionObj = parseActionParams(generateRes.action)

  // 权限不足，返回商店
  if (actionObj.action === 'action' && actionObj.type === 'store') {
    router.push(getStorePath())
    return null
  }

  // 权限足够：兼容接口返回数组、或包一层 data 的两种形式
  if (Array.isArray(generateRes)) return generateRes
  if (Array.isArray(generateRes?.data)) return generateRes.data
  return []
}

/**
   * 切换灵感建议显示状态
   */
const clickIdea = async() => {
  // AI 回复中不允许再拉取灵感建议，避免出现"可以连续发送"的入口
  if (messageLoading.value) return

  const conversationId = chat.value?.init?.conversation || ''
  const wasOpen = showIdea.value
  const hasCachedInspiration = currentInspiration.value.length > 0
  const hasMessages = Array.isArray(chat.value?.messages) && chat.value.messages.length > 0
  const initialTopics = Array.isArray(chat.value?.init?.topic)
    ? chat.value.init.topic.filter((item) => typeof item === 'string' && item.trim())
    : []

  aiGenerate.value = false
  clearOtherPopup()

  if (!user.value?.user_id || !conversationId) {
    console.warn('user or conversation is not exist')
    return
  }

  // 这个会话自己在加载中就忽略（别的会话在加载不影响这里）
  if (isInspirationLoading(conversationId)) return

  // 面板本来就开着：这次只收起，不重新请求，也不影响首次 topic 的原始值。
  if (wasOpen) {
    scrollToBottom()
    logEvent('click_inspiration_btn', {})
    return
  }

  // 只要当前会话已有灵感结果，就直接恢复这组缓存；跨会话切换不应触发新请求。
  if (hasCachedInspiration) {
    setInspirationVisible(conversationId, true)
    scrollToBottom()
    logEvent('click_inspiration_btn', {})
    return
  }

  // 新会话还没有用户消息时，优先展示首次 chat 返回的 topic；只有首次响应没有 topic
  // 时才调用灵感生成接口。topic 保留在 init 中，所以收起后再次打开仍能恢复。
  if (!hasMessages && initialTopics.length) {
    characterStore.setInspiration(conversationId, initialTopics)
    setInspirationVisible(conversationId, true)
    scrollToBottom()
    logEvent('click_inspiration_btn', {})
    return
  }

  setInspirationLoading(conversationId, true)
  const requestVersion = getInspirationRequestVersion(conversationId)
  try {
    // 按这个会话去拉；响应回来只写回它自己那份，也不能覆盖发送消息后已失效的旧请求。
    const list = await regenerateInspirationAuReply(conversationId)
    if (requestVersion === getInspirationRequestVersion(conversationId) && list) {
      characterStore.setInspiration(conversationId, list)
      setInspirationVisible(conversationId, true)
    }
  } finally {
    setInspirationLoading(conversationId, false)
  }

  scrollToBottom()

  logEvent('click_inspiration_btn', {})
}

/**
 * 在当前灵感面板内换一批建议，不关闭面板，也不影响其他会话。
 */
const refreshInspiration = async() => {
  if (messageLoading.value) return

  const conversationId = chat.value?.init?.conversation || ''
  if (!user.value?.user_id || !conversationId) return
  if (isInspirationLoading(conversationId)) return

  aiGenerate.value = false
  setInspirationLoading(conversationId, true)
  const requestVersion = getInspirationRequestVersion(conversationId)
  try {
    const list = await regenerateInspirationAuReply(conversationId)
    if (requestVersion === getInspirationRequestVersion(conversationId) && list) {
      characterStore.setInspiration(conversationId, list)
      setInspirationVisible(conversationId, true)
    }
  } finally {
    setInspirationLoading(conversationId, false)
  }

  logEvent('refresh_inspiration', {})
}

/**
   * 切换模型选择弹窗
   */
const clickModel = async() => {
  aiGenerate.value = false
  closeInspiration()
  modelShow.value = true
  await modelList()
}

/**
   * 跳转到角色详情页
   */
const gotoRole = () => {
  // 将预请求的角色信息传递到详情页
  if (runtimeCharacterInfo.value?.uuid) {
    characterStore.pendingCharacterForRole = runtimeCharacterInfo.value
  }
  fetchRuntimeCharacterInfo(character.value.uuid)
  const lang = resolveSupportedLanguage(router.currentRoute.value.params.lang) || getPreferredLanguage()
  // 带上 returnTo：角色主页的左上角显示「返回」而不是「首页」，点返回回到当前聊天。
  router.push({
    name: 'character',
    params: { lang, characterId: character.value.uuid },
    query: { returnTo: router.currentRoute.value.fullPath }
  })
}

// 将接口返回的 message / greeting_blocks 统一为可渲染的内容块。
const getMessageBlocks = (message, fallbackImage = '', directBlocks = null) => {
  const source = message || {}
  const blocks = Array.isArray(directBlocks) && directBlocks.length
    ? directBlocks
    : Array.isArray(source.greeting_blocks) && source.greeting_blocks.length
      ? source.greeting_blocks
      : null

  if (Array.isArray(blocks) && blocks.length) {
    return blocks.flatMap((block) => {
      if (block?.type === 'text' && typeof block.text === 'string') {
        return [{ type: 'text', text: block.text }]
      }
      if (block?.type === 'image' && typeof block.url === 'string' && block.url) {
        return [{ type: 'image', url: block.url }]
      }
      return []
    })
  }

  const normalized = []
  if (typeof source.content === 'string' && source.content) {
    normalized.push({ type: 'text', text: source.content })
  }

  const image = source.image || fallbackImage
  if (typeof image === 'string' && image) {
    normalized.push({ type: 'image', url: image })
  }

  return normalized
}

// 消息里已经有图片（taskImg 或正文/附加块里的图片）时不再渲染任务视频：
// 一次生成只会是图片或视频，后端有时会顺带返回 video 字段，
// 原样渲染会在图片下面多出一个空播放器。
const hasMessageMediaImage = (item) => Boolean(item?.taskImg)
  || getMessageBlocks(item?.message, item?.image, item?.greeting_blocks).some(block => block.type === 'image')

const getMessageLayoutClasses = (item) => {
  const blocks = getMessageBlocks(item?.message, item?.image, item?.greeting_blocks)
  const hasText = blocks.some(block => block.type === 'text')
  const hasMedia = blocks.some(block => block.type === 'image') ||
    Boolean(item?.taskImg || item?.taskVideo)

  return {
    'has-media-blocks': hasMedia,
    'is-media-only': hasMedia && !hasText,
    'is-mixed-content': hasMedia && hasText
  }
}

/**
 * 解析聊天文本里的格式标记。
 * 单星号和双星号都表示动作/旁白：不渲染星号本身，内容使用橙色。
 * 流式响应尚未闭合时也沿用当前格式，等响应结束后再完成解析。
 */
const splitFormattedText = (text) => {
  const value = String(text || '')
  const result = []
  let cursor = 0
  let segmentStart = 0
  let mode = 0 // 0: 普通文本，2: 星号强调文本

  const pushSegment = (end, type = mode === 2 ? 6 : 3) => {
    if (end <= segmentStart) return
    result.push({ type, text: value.slice(segmentStart, end) })
  }

  while (cursor < value.length) {
    if (mode === 2) {
      // 双星号作为一组结束标记，和单星号一样结束橙色旁白。
      if (value.startsWith('**', cursor)) {
        pushSegment(cursor, 6)
        cursor += 2
        segmentStart = cursor
        mode = 0
        continue
      }
      if (value[cursor] === '*') {
        pushSegment(cursor, 6)
        cursor += 1
        segmentStart = cursor
        mode = 0
        continue
      }
    }

    if (mode === 0) {
      // 双星号和单星号都开启橙色旁白，不再生成粗体片段。
      if (value.startsWith('**', cursor)) {
        pushSegment(cursor, 3)
        cursor += 2
        segmentStart = cursor
        mode = 2
        continue
      }
      if (value[cursor] === '*') {
        pushSegment(cursor, 3)
        cursor += 1
        segmentStart = cursor
        mode = 2
        continue
      }

      // 引号本身不显示，但包裹的对白保持白色；支持英文双引号和中文引号。
      const openingQuote = value[cursor]
      const closingQuote = getResponseQuotePair(openingQuote)
      if (closingQuote) {
        const closingIndex = value.indexOf(closingQuote, cursor + 1)
        pushSegment(cursor, 3)
        if (closingIndex < 0) {
          // 流式回复还没收到闭合引号：先把后面的内容按对白显示。
          result.push({ type: 2, text: value.slice(cursor + 1) })
          segmentStart = value.length
          break
        }
        result.push({ type: 2, text: value.slice(cursor + 1, closingIndex) })
        cursor = closingIndex + closingQuote.length
        segmentStart = cursor
        continue
      }
    }

    cursor += 1
  }

  // 未闭合的星号也不输出标记，内容先按当前格式显示。
  if (segmentStart < value.length) pushSegment(value.length)
  return result
}

const splitText = (text) => splitFormattedText(text)

// 流式和最终消息使用同一套解析规则，避免流式阶段显示星号、结束后又改变样式。
const splitStreamingText = (text) => splitFormattedText(text)

/**
   * 日期格式化函数
   * @param {number} date - 时间戳
   * @returns {string} 格式化后的日期字符串
   */
const dateFormate = (date) => {
  const d = new Date(date)
  const m = d.getMonth() + 1
  const day = d.getDate()
  const h = d.getHours()
  const min = d.getMinutes()
  const currentTimestamp = new Date().getTime()
  const twoHoursAgo = currentTimestamp - 2 * 60 * 60 * 1000

  // 2小时内的消息不显示时间
  if (d.getTime() > twoHoursAgo) {
    return ''
  } else {
    return `${m < 10 ? '0' + m : m}/${day < 10 ? '0' + day : day} ${h < 10 ? '0' + h : h}:${
      min < 10 ? '0' + min : min
    }`
  }
}

/**
   * 角色聊天功能
   * @param {string} message - 消息内容
   */
const chatMessage = async(message, {
  countAsUserMessage = false,
  storyEventId = ''
} = {}) => {
  const curConversationId = chat.value?.init?.conversation || ''
  if (isMessageLoading(curConversationId)) return
  const messageUserId = countAsUserMessage ? String(user.value?.user_id ?? '').trim() : ''
  // 请求发出后可能切到别的会话：剧场标识 / session / 用户都必须在第一个 await 前固定，
  // 否则完成时读到的是新会话的状态，Story 回复会丢失或写进错误会话。
  const requestIsStoryChat = isStoryChat.value
  const requestStorySessionId = requestIsStoryChat ? storyChatSessionId.value : ''
  const requestUserId = user.value?.user_id
  setMessageLoading(curConversationId, true)
  // 剧场会话覆盖「请求开始 → 回复写回 Story 仓库」整段：
  // 用户这时回剧场点「重新开始」，必须先等这一轮落库。
  const finishStoryRequest = requestIsStoryChat
    ? beginStoryChatRequest(requestStorySessionId)
    : null
  // 新一轮对话开始：清除上一条回复的点赞/点踩标红
  resetLikeState()
  scrollToBottom()

  try {
    // 检查角色是否已付费
    // const res = await quarySku({
    //   userId: user.value?.user_id,
    //   sku: character.value.uuid
    // })

    // if (res.paid) {
    // 已付费，直接发送消息
    const params = {
      userId: user.value.user_id,
      conversation: curConversationId,
      message: {
        content: message.trim(),
        ts: new Date().getTime()
      },
      model: currentModelId.value,
      auto_gen: characterStore.isConversationAutoGenEnabled(curConversationId)
    }

    // 每次正式聊天前同步当前会话实际使用的模型和记忆上限。
    // 仅在开启全局设置后，切换到某个尚未同步的会话时执行一次。
    await syncCurrentModelSettings(curConversationId)

    // 剧场第 3 个按钮进入的是「同一个 conversation 的普通聊天视图」：
    // 请求按普通聊天发送，不再带 storymode；回复照常写回故事记录（见下面的 Story 同步）。
    // 带 storymode 的请求只保留在剧场自身的剧情推进里（StoryScene）。
    // 自动生图和聊天页右侧栏共用同一个按会话的开关（剧场设置里改的也是它）
    params.auto_gen = characterStore.isConversationAutoGenEnabled(curConversationId)

    const streamEnabled = await getChatStreamEnabled()
    let receivedStreamChunk = false
    const requestController = new AbortController()
    activeChatRequestControllers.set(curConversationId, requestController)
    if (navigator.onLine === false) requestController.abort()
    const res = await userChat(params, {
      signal: requestController.signal,
      onChunk: (chunk, payload) => {
        handleStreamingChunk(chunk, payload, curConversationId)
        receivedStreamChunk = true
        if (characterStore.curConversationId === curConversationId) {
          enqueueStreamingReply(chunk, curConversationId)
        }
      }
    })
    const streamedReply = streamingReplyByConversation.value[curConversationId] || ''
    if (streamEnabled && !receivedStreamChunk && characterStore.curConversationId === curConversationId) {
      enqueueStreamingReply(getFinalReplyText(res), curConversationId)
    }
    if (streamEnabled) await waitForStreamingReply(curConversationId)
    const normalizedRes = normalizeChatAssistantMessage(
      res,
      streamedReply || streamingReplyByConversation.value[curConversationId] || ''
    )
    // 聊天路由跳转
    if (res.action) {
      console.log('user chat action:', res.action)
      // action 形如 aichat://store?type=store；后端也可能返回 'store'、'openGems'
      // 这类非法 URL —— 直接 new URL 会抛 TypeError 打断整条消息流程（回复收不到、
      // 订阅/钻石引导也不弹）。统一用项目自带的 parseActionParams 解析，它只做正则、不会抛。
      const actionObj = parseActionParams(res.action)
      const isSubscribe = actionObj.action === 'controlweb' && actionObj.hashroot === 'subscribe'
      if (isSubscribe || actionObj.type === 'store') {
        // 跳订阅 / 商店
        router.push(getStorePath())
      } else {
        openGemsInsufficientPurchase()
      }

      // action弹窗显示
      if (_.isEmpty(res?.message)) {
        characterStore.updateLastMessage({ err: true }, curConversationId)
        return
      }
    }

    // 对齐 iOS：只累计后端正常完成的标准用户消息；锁定内容计数，但取消本次高频推荐。
    if (countAsUserMessage && messageUserId && !res.action) {
      void notifyUserMessageSent(messageUserId, {
        suppressOffer: Boolean(res.masked) || res.paid === false
      })
    }

    console.log('user chat res:', res)
    // 把服务端返回的 id 回填到本次发送的用户消息上（撤回单条消息时需要用它）
    const ownerChat = getOwnerChat(curConversationId)
    const lastMessage = ownerChat?.messages?.[ownerChat.messages.length - 1]
    if (lastMessage?.type === CONVERSATION_MESSAGE_TYPE.USER) {
      const userMessagePatch = { err: false }
      if (res.id && lastMessage.id !== res.id) userMessagePatch.id = res.id
      characterStore.updateLastMessage(userMessagePatch, curConversationId)
      delete lastMessage.errReason
    }
    const nextAiMessage = {
      type: CONVERSATION_MESSAGE_TYPE.AI,
      ts: new Date().getTime(),
      ...normalizedRes
    }
    if (!hasRenderableChatAssistantMessage(nextAiMessage)) {
      characterStore.updateLastMessage({ err: true }, curConversationId)
      return
    }
    await syncStoryAssistantReply(normalizedRes, {
      sessionId: requestStorySessionId,
      userId: requestUserId,
      fallbackText: streamedReply
    })
    // 自动生图返回的图片不走付费解锁：本前端会话内直接展示，点击也直接看大图。
    // 只要聊天接口返回图片，就同步到角色媒体记录。
    // 后端可能在自动生图开关之外返回图片（例如付费图片/模型直出图片），
    // 否则聊天里看得到，右侧 Gallery 和角色主页却没有。
    if (res.image) {
      // 本轮请求开启了自动生图时，返回的图片就是本次生成结果，可直接查看。
      // masked 只控制同一消息的文字遮罩，不能把自动生成图片再次标记成待解锁。
      const autoGeneratedImage = Boolean(params.auto_gen) && Boolean(res.image)
      nextAiMessage.autoGeneratedImage = autoGeneratedImage
      if (autoGeneratedImage) {
        nextAiMessage.imageUnlocked = true
        nextAiMessage.paid = true
      } else {
        nextAiMessage.paid = res.paid === false ? false : res.paid
      }
      const ownerChat = getOwnerChat(curConversationId)
      saveAutoGeneratedImage({
        url: res.image,
        // 后端字段是 task_id（下划线），旧代码只读 taskId 会退化成临时 id，
        // 之后按任务号续期地址 / 删除媒体都对不上。
        taskId: res.task_id || res.taskId || res.ask_id || res.id,
        conversationId: curConversationId,
        prompt: res.prompt || message,
        ownerCharacter: ownerChat?.info || character.value,
        paid: autoGeneratedImage ? true : res.paid,
        source: requestIsStoryChat ? 'story' : 'chat',
        storySessionId: requestStorySessionId
      })
    }
    resetStreamingReply(curConversationId)
    characterStore.addMessage(nextAiMessage, curConversationId)

    // 更新这个会话的"最后一条消息"预览（比如聊天列表页显示的最后一句），
    // 让用户在外面的会话列表里能看到最新回复的摘要。
    characterStore.updateChat(normalizedRes, curConversationId)
    // 把当前会话移到列表第一位
    characterStore.moveConversationToFirst(curConversationId)
    // 只有回复仍属于用户正在看的会话时才滚到底：已经切到别的角色时，这次回复
    // 只记未读（角标），不该把人家正在看的会话强行拉到底部
    if (characterStore.curConversationId === curConversationId) scrollToBottom()
    // } else {
    //   // 未付费，处理付费提示
    //   const obj = parseActionParams(res.action)
    //   if (obj.action === 'action' && obj.type === 'store') {
    //     const result = await action({
    //       title: obj.title,
    //       message: obj.message
    //         ? obj.message
    //         : "Your current subscription's message quota has been used up. Would you like to upgrade your subscription to continue chatting?",
    //       type: 'warn',
    //       confirmText: obj.confirmTitle ? obj.confirmTitle : 'OK'
    //     })

    //     if (result) {
    //       router.push('/store')
    //     }
    //   }

    //   if (obj.action === 'action' && obj.type === 'exchange') {
    //     setStore.showGemsDialog = true
    //   }
    //   if (obj.action === 'action' && obj.type === 'gems') {
    //     setStore.showGemsDialog = true
    //   }
    // }
    // 聊天成功会扣钻石。这里只打「余额已过期」标记，不立即请求：
    // 连续对话时每条消息都拉一次 userinfo 太重。真正展示余额的地方
    // （首页、商店/购买页）进入时会消费这个标记并刷新（见 utils/gemsBalance.ts）。
    // 钻石流水也不在这里拉：见 top-message.vue 的说明，隐式 userHistory 已被刻意移除。
    markGemsDirty()
  } catch (error) {
    console.error('chat 请求失败:', error)
    markChatRequestFailed(curConversationId, error)
    // 剧场会话：发送失败，把刚写进剧场历史的用户台词回滚掉
    if (requestIsStoryChat && storyEventId) {
      void removeStoryChatEvent({
        sessionId: requestStorySessionId,
        userId: requestUserId,
        eventId: storyEventId
      })
    }
  } finally {
    activeChatRequestControllers.delete(curConversationId)
    resetStreamingReply(curConversationId)
    setMessageLoading(curConversationId, false)
    finishStoryRequest?.()
  }
}

// 继续 / 重新生成 AI 回复（区别于普通聊天 chatMessage，使用 continue / regenerate 标记）
// @param {'continue'|'regenerate'} flag
const chatAction = async(flag) => {
  const curConversationId = chat.value?.init?.conversation || ''
  if (isMessageLoading(curConversationId)) return
  // 同 chatMessage：请求期间可能切换会话，剧场上下文必须在 await 前固定。
  const requestIsStoryChat = isStoryChat.value
  const requestStorySessionId = requestIsStoryChat ? storyChatSessionId.value : ''
  const requestUserId = user.value?.user_id
  setMessageLoading(curConversationId, true)
  // 同 chatMessage：重新生成 / 继续生成也算一轮剧场回复，重新创建前要等它落库。
  const finishStoryRequest = requestIsStoryChat
    ? beginStoryChatRequest(requestStorySessionId)
    : null
  // 新一轮回复：清除上一条回复的点赞/点踩标红
  resetLikeState()
  scrollToBottom()
  // 模型同步也必须位于 try/finally 内，否则同步失败会让 loading 永久保持。
  try {
    const params = {
      userId: user.value.user_id,
      conversation: curConversationId,
      model: currentModelId.value
    }
    await syncCurrentModelSettings(curConversationId)
    // 同 chatMessage：Story 聊天视图按普通聊天请求，不带 storymode。
    // 与聊天页右侧栏共用同一个按会话的自动生图开关
    params.auto_gen = characterStore.isConversationAutoGenEnabled(curConversationId)
    if (flag === 'continue') {
      params.continue = true
    } else {
      params.regenerate = true
    }

    const streamEnabled = await getChatStreamEnabled()
    let receivedStreamChunk = false
    const requestController = new AbortController()
    activeChatRequestControllers.set(curConversationId, requestController)
    if (navigator.onLine === false) requestController.abort()
    const res = await userChat(params, {
      signal: requestController.signal,
      onChunk: (chunk, payload) => {
        handleStreamingChunk(chunk, payload, curConversationId)
        receivedStreamChunk = true
        if (characterStore.curConversationId === curConversationId) {
          enqueueStreamingReply(chunk, curConversationId)
        }
      }
    })
    const streamedReply = streamingReplyByConversation.value[curConversationId] || ''
    if (streamEnabled && !receivedStreamChunk && characterStore.curConversationId === curConversationId) {
      enqueueStreamingReply(getFinalReplyText(res), curConversationId)
    }
    if (streamEnabled) await waitForStreamingReply(curConversationId)
    const normalizedRes = normalizeChatAssistantMessage(
      res,
      streamedReply || streamingReplyByConversation.value[curConversationId] || ''
    )
    // 聊天路由跳转（订阅 / 钻石不足）
    if (res.action) {
      // 同 chatMessage：用 parseActionParams 解析，避免 new URL 在非法 action 上抛错
      const actionObj = parseActionParams(res.action)
      const isSubscribe = actionObj.action === 'controlweb' && actionObj.hashroot === 'subscribe'
      if (isSubscribe || actionObj.type === 'store') {
        // 跳商店 / 订阅页：商店页在 onMounted 会消费脏标记刷新余额，这里不必重复请求。
        router.push(getStorePath())
      } else {
        // 直接弹宝石不足购买框：弹窗里的余额必须是扣费后的最新值，这里立即刷新。
        await mainStore.updateUser()
        setStore.showGemsDialog = true
      }
      if (_.isEmpty(res?.message)) {
        characterStore.updateLastMessage({ err: true }, curConversationId)
        return
      }
    }

    const owner = getOwnerChat(curConversationId)
    const lastUserMessage = [...(owner?.messages || [])]
      .reverse()
      .find(item => item?.type === CONVERSATION_MESSAGE_TYPE.USER)
    if (lastUserMessage?.err) {
      lastUserMessage.err = false
      delete lastUserMessage.errReason
    }

    if (!hasRenderableChatAssistantMessage(normalizedRes)) {
      characterStore.updateLastMessage({ err: true }, curConversationId)
      return
    }
    await syncStoryAssistantReply(normalizedRes, {
      sessionId: requestStorySessionId,
      userId: requestUserId,
      fallbackText: streamedReply
    })
    resetStreamingReply(curConversationId)
    characterStore.addMessage({
      type: CONVERSATION_MESSAGE_TYPE.AI,
      ts: new Date().getTime(),
      ...normalizedRes
    }, curConversationId)
    characterStore.updateChat(normalizedRes, curConversationId)
    characterStore.moveConversationToFirst(curConversationId)
    // 同 chatMessage：后台会话的回复不抢当前会话的滚动位置
    if (characterStore.curConversationId === curConversationId) scrollToBottom()
    // 继续 / 重新生成同样会扣钻石，同样只打标记（与 chatMessage 同口径）。
    markGemsDirty()
  } catch (error) {
    console.error('chat 请求失败:', error)
    markChatRequestFailed(curConversationId, error)
  } finally {
    activeChatRequestControllers.delete(curConversationId)
    resetStreamingReply(curConversationId)
    setMessageLoading(curConversationId, false)
    finishStoryRequest?.()
  }
}

// 打开消息操作弹窗（复制 / 撤回），固定在触发消息的正上方，不遮挡消息本身
const openMsgAction = (index, event, role = 'user') => {
  const rect = event?.currentTarget?.getBoundingClientRect?.()
  if (!rect) return

  // 弹窗最小宽度 110px，水平方向留出半个宽度做居中夹取，避免贴边溢出
  const halfWidth = 60
  const centerX = rect.left + rect.width / 2
  const clampedX = Math.min(
    Math.max(centerX, halfWidth),
    Math.max(window.innerWidth - halfWidth, halfWidth)
  )

  // 上方空间不足时改为显示在消息下方
  const POPUP_ESTIMATED_HEIGHT = 96
  const showBelow = rect.top < POPUP_ESTIMATED_HEIGHT + 12
  const anchorY = showBelow ? rect.bottom : rect.top

  msgAction.value = {
    index,
    role, // 'user' 用户消息（可复制 + 撤回） / 'ai' 角色消息（仅可复制）
    x: clampedX,
    y: anchorY,
    showBelow
  }
}

// 关闭用户消息操作弹窗
const closeMsgAction = () => {
  msgAction.value = null
}

const openEditMessage = () => {
  const index = msgAction.value?.index
  const role = msgAction.value?.role
  if (index === undefined || index === null) return

  const item = chat.value.messages[index]
  const messageData = role === 'ai' ? item?.message || item : item
  const content = typeof messageData?.content === 'string'
    ? messageData.content
    : getMessageBlocks(messageData).filter(block => block.type === 'text').map(block => block.text).join('\n')
  if (!item || typeof content !== 'string') return

  editMessageDialog.value = {
    visible: true,
    index,
    role,
    content,
    saving: false
  }
  closeMsgAction()
}

const closeEditMessage = () => {
  if (editMessageDialog.value.saving) return
  editMessageDialog.value.visible = false
}

/**
 * 编辑保存后把新文本写回消息。
 *
 * greeting_blocks（新格式）里可能混着图片等非文本 block，而编辑框里只有文本：
 * 这里只替换 text block，其它 block 原地保留 —— 早期写法是把整组 blocks 覆盖成单个
 * text block（还顺手 delete 了 image），编辑一次文字就会把同一条消息里的图片静默删掉：
 * 渲染时 getMessageBlocks 还能从 image block 读到图，写回去就没了，属于纯数据丢失。
 * 换语言时改 greeting_blocks 用的是同一套口径（见 utils/localizedData.js）。
 */
const applyEditedContent = (messageData, content) => {
  if (!Array.isArray(messageData?.greeting_blocks)) {
    messageData.content = content
    return
  }

  const blocks = messageData.greeting_blocks
  const textIndex = blocks.findIndex((block) => block?.type === 'text')
  const hasImageBlock = blocks.some((block) => block?.type === 'image' && block?.url)
  const nextBlocks = []
  blocks.forEach((block, index) => {
    // 编辑框里的内容是所有文本块拼起来的，写回时合并到第一处文本块的位置
    if (block?.type === 'text') {
      if (index === textIndex) nextBlocks.push({ type: 'text', text: content })
      return
    }
    nextBlocks.push(block)
  })

  if (textIndex < 0) {
    // 原本没有文本块（只有图片，或者干脆是空数组）：文本插到最前面
    nextBlocks.unshift({ type: 'text', text: content })
  }

  // 兼容旧格式图片字段：如果 blocks 中还没有图片，但顶层 image 有值，
  // 先迁移成 image block，再删除旧字段，避免编辑文本时图片静默丢失。
  if (!hasImageBlock && typeof messageData.image === 'string' && messageData.image) {
    nextBlocks.push({ type: 'image', url: messageData.image })
  }

  messageData.greeting_blocks = nextBlocks
  // content / image 是旧格式字段，blocks 生效后不该再留着（留着下次编辑会读回旧的 content）
  delete messageData.content
  delete messageData.image
}

const saveEditedMessage = async() => {
  const dialog = editMessageDialog.value
  if (dialog.saving || dialog.index < 0) return

  const content = dialog.content.trim()
  if (!content) {
    ElMessage.warning(t('common.clear'))
    return
  }

  const item = chat.value.messages[dialog.index]
  const conversationId = chat.value.init?.conversation || ''
  const messageId = dialog.role === 'ai' ? (item?.message?.id || item?.id) : item?.id

  // Story 转普通聊天的消息来自本地 story events，不属于普通聊天 API 的 message；
  // 必须写回 story session，否则当前气泡虽然可能变化，返回剧场又会恢复旧文字。
  if (chat.value?.isStorySession && storyChatSessionId.value && item && messageId) {
    dialog.saving = true
    try {
      await editStoryChatEvent({
        sessionId: storyChatSessionId.value,
        userId: user.value?.user_id,
        eventId: messageId,
        content
      })
      const messageData = dialog.role === 'ai' ? (item.message || item) : item
      applyEditedContent(messageData, content)
      characterStore.updateCharacterMessage(chat.value.messages, conversationId)
      characterStore.refreshChatPreview(conversationId)
      editMessageDialog.value.visible = false
      ElMessage.success(t('common.save'))
    } catch (error) {
      console.error('编辑故事消息失败:', error)
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    } finally {
      dialog.saving = false
    }
    return
  }

  if (!messageId || !conversationId) {
    // 剧场转普通聊天的临时消息来自 story events，也允许通过 sessionId 写回本地故事记录；
    // 它们没有后端普通消息 id，不能因此阻止编辑保存。
    if (chat.value?.isStorySession && item) {
      const messageData = dialog.role === 'ai' ? (item.message || item) : item
      if (storyChatSessionId.value && messageId) {
        await editStoryChatEvent({
          sessionId: storyChatSessionId.value,
          userId: user.value?.user_id,
          eventId: messageId,
          content
        })
      }
      applyEditedContent(messageData, content)
      characterStore.updateCharacterMessage(chat.value.messages, conversationId)
      characterStore.refreshChatPreview(conversationId)
      editMessageDialog.value.visible = false
      ElMessage.success(t('common.save'))
      return
    }
    ElMessage.error(t('common.unexpectedErrorTryLater'))
    return
  }

  dialog.saving = true
  try {
    await editMessage({
      conversationId,
      messageId,
      content
    })

    const messageData = dialog.role === 'ai' ? (item.message || item) : item
    applyEditedContent(messageData, content)
    characterStore.updateCharacterMessage(chat.value.messages, conversationId)
    characterStore.refreshChatPreview(conversationId)
    editMessageDialog.value.visible = false
    ElMessage.success(t('common.save'))
  } catch (error) {
    console.error('编辑消息失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  } finally {
    dialog.saving = false
  }
}

// 复制消息内容（用户消息取 content，角色消息取 message.content）
const copyMessage = async() => {
  const index = msgAction.value?.index
  const role = msgAction.value?.role
  closeMsgAction()
  if (index === undefined || index === null) return
  const item = chat.value.messages[index]
  const messageData = role === 'ai' ? (item?.message || item) : item
  const content = typeof messageData?.content === 'string'
    ? messageData.content
    : getMessageBlocks(messageData, role === 'ai' ? item?.image : '').filter(block => block.type === 'text').map(block => block.text).join('\n')
  if (!content) return
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(content)
    } else {
      // 兜底方案
      const textarea = document.createElement('textarea')
      textarea.value = content
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    console.error('复制失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  }
}

// 撤回：删除当前用户消息及其之后的所有消息（用户消息和角色消息）
const recallMessage = async() => {
  const index = msgAction.value?.index
  closeMsgAction()
  if (index === undefined || index === null) return

  const confirmed = await action({
    title: t('chat.recallTitle'),
    message: t('chat.recallMessage'),
    type: 'warn',
    confirmText: t('chat.recall')
  })
  if (!confirmed) return

  const conversationId = chat.value?.init?.conversation || ''
  if (!conversationId) return
  // chat 是 store 的 getter，每次访问都会按当前 curConversationId 重新 find，
  // 先持有目标对话对象的引用，避免 await 期间用户切换对话后回滚误插到其它对话
  const targetChat = chat.value
  // 用户消息的 id 存在其后 AI 回复消息的顶层 id（与 message 同级），而非 message.id
  const aiReply = targetChat.messages[index + 1]
  const messageId = aiReply?.id || ''
  // 剧场会话：用户消息上记着对应的剧场事件 id，撤回成功后要同步删掉故事记录
  //（以及这条之后的所有事件），否则回剧场还能看到被撤回的对话。
  const storyEventId = targetChat.isStorySession
    ? String(targetChat.messages[index]?.storyEventId || '')
    : ''
  const storySessionId = targetChat.isStorySession ? String(targetChat.storySessionId || '') : ''

  // 没有服务端 id 就撤回不了：只提示失败、不做本地删除，
  // 否则会留下「本地删了、服务端还在」的静默不一致
  if (!messageId) {
    console.warn('撤回失败：没有可用的服务端 messageId', index)
    ElMessage.error(t('chat.recallFailed'))
    return
  }

  // 乐观删除：先本地截断（当前消息及其之后的所有消息），失败再回滚
  const removedMessages = targetChat.messages.slice(index)
  characterStore.updateCharacterMessage(
    targetChat.messages.slice(0, index),
    conversationId
  )
  characterStore.refreshChatPreview(conversationId)

  // 调用删除接口
  try {
    await deleteMessages({ data: { conversationId: conversationId, messageId: messageId } })
    // 服务端删除成功后，再从这里对应的剧场事件开始截断故事记录。
    // 放在成功分支里：上面本地回滚时故事记录保持不动，两边才不会对不上。
    if (storyEventId && storySessionId) {
      try {
        const recalled = await recallStoryChatEvents({
          sessionId: storySessionId,
          userId: user.value?.user_id,
          eventId: storyEventId
        })
        // 返回 false 表示故事侧没找到对应用户事件（可能已被别处删掉），
        // 没有实际截断但也不算写入失败，留日志便于排查两边不一致。
        if (!recalled) console.warn('剧场历史撤回未生效：未找到对应的用户事件', storyEventId)
      } catch (syncError) {
        // 服务端消息已经删掉了，这时再回滚本地只会显示服务端不存在的消息；
        // 至少要让用户知道剧场历史没同步成功。
        console.error('同步撤回剧场历史失败:', syncError)
        ElMessage.error(t('chat.recallFailed'))
      }
    }
  } catch (error) {
    console.error('删除消息失败:', error)
    // 回滚：把被截断的片段插回原位置。用 splice 而不是整体覆盖快照，
    // 避免把请求期间用户新发的消息一起覆盖掉。
    // 从 targetChat 现取 messages（乐观截断已把该字段换成新数组），
    // 并始终回滚到原对话，不受当前选中对话变化影响
    targetChat.messages.splice(index, 0, ...removedMessages)
    characterStore.refreshChatPreview(conversationId)
    ElMessage.error(t('chat.recallFailed'))
  }
}

const msgActionRef = useTemplateRef('msgActionRef')
onClickOutside(msgActionRef, closeMsgAction)

/**
   * 输入框回车发送消息
   * @param {Event} e - 键盘事件
   */
const handleKeyup = (e) => {
  if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return
  e.preventDefault()
  if (message.value.trim()) sendMessage()
}

/**
 * 点击灵感建议的编辑图标：只填入输入框，由用户决定是否修改或发送。
 */
const fillIdea = (data) => {
  if (!data) return
  message.value = String(data)
  closeInspiration()
  nextTick(() => {
    const input = inputRef.value
    if (!input) return
    input.focus()
    const end = message.value.length
    input.setSelectionRange?.(end, end)
  })
}

/**
   * 点击灵感建议整条消息：直接发送
   * @param {string} data - 灵感内容
   */
const sendIdea = (data) => {
  // AI 回复中不允许再发送，避免先把内容写进输入框造成"已经发出去了"的错觉
  if (!data || messageLoading.value) return
  // 只允许发送"当前会话这份灵感里的内容"：防止切会话瞬间把上一个角色的灵感发到当前角色
  if (!currentInspiration.value.includes(String(data))) return
  message.value = String(data)
  // 复用正常发送链路：扣费校验、建消息、清空灵感面板都由 sendMessage 负责
  sendMessage()
}

/**
   * 开启新的聊天
   * @param {Object} newChatData - 新的聊天数据
   */
const restartNewChat = (newChatData, defaultPersonaId = '') => {
  if (!newChatData) return
  characterStore.addChat(newChatData)
  characterStore.changeChat(newChatData.init.conversation, false)
  bindDefaultPersonaToConversation(newChatData.init.conversation, defaultPersonaId)
}

/**
   * 只保存发送了消息的聊天
   */
const needRestartNewChat = () => {
  return characterStore.chat.messages.length > 0
}

// 普通聊天（还没发第一条消息）→ 进入这个角色的 Story：
// 已有 Story 时直接进去，没有才用当前角色新建一个 storymode 会话、写入记录再进剧场。
// 不是把当前这条普通聊天切换成 Story，普通聊天保持原样。
const createStoryFromChat = async() => {
  if (creatingStoryFromChat.value || !canCreateStoryFromChat.value) return
  const userId = String(user.value?.user_id || '')
  const characterId = String(character.value?.uuid || '')
  if (!userId || !characterId) return
  creatingStoryFromChat.value = true
  try {
    const scope = resolveStoryScope(userId)

    // 同一角色已经有 Story 时始终回到那一条：反复点这个入口不应该不断生成新故事。
    const existing = await findLatestStorySessionByCharacter(
      scope,
      characterId,
      character.value?._id
    )
    if (existing?.sessionId) {
      setStore.storyScenePendingRecord = existing
      logEvent('chat_resume_story', {
        conversation: existing.conversationId || '',
        session: existing.sessionId
      })
      await router.push({
        name: 'story-scene',
        params: route.params.lang ? { lang: route.params.lang } : {},
        query: { sessionId: existing.sessionId, returnTo: route.fullPath }
      })
      return
    }

    const defaultPersonaId = readCachedDefaultPersonaId()
    const sourceConversationId = chat.value?.init?.conversation || ''
    const autoGen = characterStore.isConversationAutoGenEnabled(sourceConversationId)
    const globalModelId = String(allCharactersModelId.value || '')
    const globalMemoryLimit = Number(allCharactersMemoryLimit.value || 0)
    const followsGlobal = Boolean(globalModelId && globalMemoryLimit > 0)
    const ownModel = String(baseModelId.value || currentModelId.value || '')
    const ownMemoryLimit = Number(baseMemoryLimit.value || currentMemoryLimit.value || 0)
    const model = followsGlobal ? globalModelId : ownModel
    const memoryLimit = followsGlobal ? globalMemoryLimit : ownMemoryLimit

    const res = await userChat({
      storymode: true,
      userId,
      character: characterId,
      model,
      auto_gen: autoGen
    }, { silent: true, forceNonStream: true })

    if (parseActionParams(res?.action).type === 'store') {
      router.push(getStorePath())
      return
    }

    const sessionId = createStorySessionId()
    const openingMessage = res?.message || null
    const openingImage = res?.image || res?.message?.image || ''
    if (res?.conversation) {
      characterStore.clearConversationGlobalModelDisabled(res.conversation)
      if (followsGlobal) {
        characterStore.setConversationModel(globalModelId, res.conversation, false)
        characterStore.setConversationMemoryLimit(globalMemoryLimit, res.conversation, false)
      }
    }
    const record = createStorySessionRecord({
      scope,
      userId,
      sessionId,
      character: chat.value?.info || character.value,
      conversationId: res?.conversation || '',
      persona: defaultPersonaId ? { id: defaultPersonaId } : null,
      model,
      baseModel: model,
      baseMemoryLimit: memoryLimit,
      memoryLimit,
      topic: Array.isArray(res?.topic) ? res.topic : [],
      settings: {
        autoSceneImage: autoGen,
        storyModelAppliesGlobal: followsGlobal
      },
      opening: openingMessage
        ? { ...openingMessage, image: openingImage }
        : { content: '', image: openingImage }
    })
    await createStorySession(scope, record)
    bindDefaultPersonaToConversation(res?.conversation || '', defaultPersonaId)
    // 交给新剧场实例先渲染，避免进场时先白一帧
    setStore.storyScenePendingRecord = record
    logEvent('chat_create_story', { conversation: res?.conversation || '', session: sessionId })
    await router.push({
      name: 'story-scene',
      params: route.params.lang ? { lang: route.params.lang } : {},
      query: { sessionId, returnTo: route.fullPath }
    })
  } catch (error) {
    console.error('从普通聊天创建 Story 失败:', error)
    ElMessage.error(t('story.createFailed'))
  } finally {
    creatingStoryFromChat.value = false
  }
}

// 从 Story 聊天点「重新开始」时，先退出 Story 模式：
// 清掉恢复标记/URL 上的 storySessionId，并短暂压制恢复 watcher。
// 否则新会话刚建好，就会被旧 storySessionId 的恢复逻辑重新抢回旧故事。
const exitStoryChatForRestart = async() => {
  suppressStoryChatRestore()
  clearStoryChatHandoff()
  if (!route.query.storySessionId) return
  const query = { ...route.query }
  delete query.storySessionId
  await router.replace({ path: route.path, query }).catch(() => undefined)
}

const clickRestart = async() => {
  const loading = ElLoading.service({
    lock: true,
    text: 'Loading',
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  // 先退出 Story 聊天模式，再创建新的普通会话，保证「重新开始」是一条
  // 和旧故事无关的新聊天，并停留在新会话页面上。
  await exitStoryChatForRestart()

  // 如果当前聊天没有发送过消息，则不需要开启新的聊天
  // if (!needRestartNewChat()) {
  //   loading.close()
  //   return
  // }

  // 重启会话应继承当前会话的实际开关状态，而不是重新读取全局默认值。
  // 当前会话可能已单独关闭自动生图，此时新会话也应继续关闭。
  // 重启创建新会话时捕获当前默认人设；旧会话的人设不变。
  const defaultPersonaId = readCachedDefaultPersonaId()
  const currentConversationId = characterStore.chat?.init?.conversation || ''
  const autoGen = characterStore.isConversationAutoGenEnabled(currentConversationId)

  const initChatInfo = new Promise((resolve, reject) => {
    // 如果当前聊天数据存在，则直接使用，使用本地数据
    if (characterStore.chat.init && false) {
    } else {
      userChat({
        userId: user.value?.user_id,
        character: character.value.uuid,
        auto_gen: autoGen
      })
        .then((initChatRes) => {
          resolve(initChatRes)
        })
        .catch((error) => {
          reject(error)
        })
    }
  })

  const characterInfo = new Promise((resolve, reject) => {
    // 如果当前角色数据存在，则直接使用，使用本地数据
    if (characterStore.character && false) {
    } else {
      queryCharacter({
        userId: user.value?.user_id,
        characterId: [character.value.uuid]
      })
        .then((characterRes) => {
          resolve(characterRes[0])
        })
        .catch((error) => {
          reject(error)
        })
    }
  })

  await Promise.all([initChatInfo, characterInfo])
    .then(([initChatRes, characterRes]) => {
      // 构建新的聊天数据
      const newChatData = {
        info: characterRes,
        init: {
          ...initChatRes,
          topic: Array.isArray(initChatRes?.topic)
            ? initChatRes.topic.filter((item) => typeof item === 'string' && item.trim())
            : []
        },
        messages: [],
        ts: new Date(),
        auto_gen: autoGen
      }
      restartNewChat(newChatData, defaultPersonaId)
    })
    .catch((error) => {
      console.error('重新开始聊天失败:', error)
    })
    .finally(() => {
      loading.close()
    })
}


//重新生成AI回复消息
const clickGenerateMessage = async() => {
  //有钻石且有消息才能重新生成
  if (chat.value.messages.length && !messageLoading.value && user.value.gems > 0) {
    if (chat.value.messages.at(-1).type === CONVERSATION_MESSAGE_TYPE.USER) {
      // 最后一条是用户消息，直接重新生成
      chatAction('regenerate')
    } else {
      // 最后一条是AI消息，找到对应的用户消息，删除AI消息后重新生成
      const lastUserMessage = [...chat.value.messages].reverse().find(
        msg => msg.type === CONVERSATION_MESSAGE_TYPE.USER
      )
      if (lastUserMessage) {
        // 普通聊天只删 chatArr 里的旧回复；Story 聊天还要同步删除 Story session
        // 里的对应 event，否则重新生成后回到剧场会同时看到旧回复和新回复。
        const previousAiMessage = chat.value.messages.at(-1)
        const previousStoryEventId = chat.value?.isStorySession
          ? (previousAiMessage?.id || previousAiMessage?.message?.id || '')
          : ''
        if (previousStoryEventId && storyChatSessionId.value) {
          try {
            await removeStoryChatEvents({
              sessionId: storyChatSessionId.value,
              userId: user.value?.user_id,
              eventIds: [previousStoryEventId]
            })
          } catch (error) {
            console.error('删除故事旧回复失败:', error)
            ElMessage.error(t('common.unexpectedErrorTryLater'))
            return
          }
        }

        characterStore.removeMessage()
        if (lastUserMessage.giftImg) {
          sendGift(lastUserMessage.giftId, lastUserMessage.storyEventId || '')
        } else {
          chatAction('regenerate')
        }
      }
    }
  } else {
    console.warn('user gems is not enough')
    openGemsInsufficientPurchase()
    return
  }
}

//继续生成AI回复消息（不删除当前回复，追加一条新回复）
const clickContinueMessage = async() => {
  //有钻石且有消息才能继续生成
  if (chat.value.messages.length && !messageLoading.value && user.value.gems > 0) {
    // 找到最后一条用户消息
    const lastUserMessage = [...chat.value.messages].reverse().find(
      msg => msg.type === CONVERSATION_MESSAGE_TYPE.USER
    )
    if (lastUserMessage) {
      //判断是否为礼物消息
      if (lastUserMessage.giftImg) {
        sendGift(lastUserMessage.giftId, lastUserMessage.storyEventId || '')
      } else {
        chatAction('continue')
      }
    }
  } else {
    console.warn('user gems is not enough')
    openGemsInsufficientPurchase()
    return
  }
}

const DEFAULT_MEMORY_LIMIT = 4000
const isValidMemoryLimit = (value) => Number.isFinite(Number(value)) && Number(value) > 0

const modelList = async() => {
  const conversationId = chat.value?.init?.conversation || ''
  if (!conversationId) return

  const savedMemoryLimit = characterStore.getConversationBaseMemoryLimit(conversationId)
  const usesGlobalForThisConversation = Boolean(allCharactersModelId.value)
    && Number(allCharactersMemoryLimit.value) > 0
    && !characterStore.isConversationGlobalModelDisabled(conversationId)
  const requestMemoryLimit = usesGlobalForThisConversation
    ? allCharactersMemoryLimit.value
    : (savedMemoryLimit > 0 ? savedMemoryLimit : DEFAULT_MEMORY_LIMIT)

  modelLoading.value = true
  try {
    const config = await ensureModelConfig(conversationId, requestMemoryLimit)
    if (!config || !Array.isArray(config.models) || !config.models.length) return

    saveModelConfig(config)
    modelConfigConversationId.value = conversationId
    if (!isValidMemoryLimit(savedMemoryLimit)) {
      const fallbackLimit = Number(config.memory_slider?.min) || DEFAULT_MEMORY_LIMIT
      characterStore.setConversationMemoryLimit(fallbackLimit, conversationId, false)
    }
    const validIds = new Set(modelArr.value.map(item => String(item.client_id ?? '')).filter(Boolean))
    const target = characterStore.chatArr.find(item => item.init?.conversation === conversationId)
    const localModelId = String(characterStore.getConversationBaseModel(conversationId) ?? '')
    const serverModelId = String(config.current_conversation_model_id ?? '')
    // 这里只决定会话自己的「默认模型」，不能用全局值，否则关闭全局后无法回到默认（id=1）。
    const preferred = localModelId
    const nextModel = validIds.has(preferred)
      ? preferred
      : validIds.has(serverModelId)
        ? serverModelId
        : modelArr.value.find(item => Number(item.id) === 1)?.client_id
          || modelArr.value[0]?.client_id
    // 本地缓存的模型可能已不在当前接口返回的列表里（换端/老订阅过期/模型下线），
    // 这种情况下也要回落到有效模型，否则面板和底部按钮都显示不出选中项。
    const targetModelValid = Boolean(target?.model) && validIds.has(String(target.model))
    if (nextModel && !targetModelValid) characterStore.setConversationModel(nextModel, conversationId, false)
  } catch (error) {
    console.error('get model 请求失败:', error)
  } finally {
    modelLoading.value = false
  }
}

const globalModelSyncByConversation = new Map()
const globalModelSyncInflight = new Map()

const syncCurrentModelSettings = async(conversationId = chat.value?.init?.conversation || '') => {
  if (characterStore.isConversationGlobalModelDisabled(conversationId)) return
  const globalModelId = allCharactersModelId.value
  const globalMemoryLimit = allCharactersMemoryLimit.value
  if (!conversationId || !globalModelId || !isValidMemoryLimit(globalMemoryLimit)) return

  const signature = `${globalModelId}:${globalMemoryLimit}`
  if (globalModelSyncByConversation.get(conversationId) === signature) return
  const inflightKey = `${conversationId}:${signature}`
  if (globalModelSyncInflight.has(inflightKey)) return globalModelSyncInflight.get(inflightKey)

  const request = (async() => {
    const result = await changeModels({
      conversationId,
      memoryLimit: globalMemoryLimit,
      modelId: globalModelId,
      applyToAll: false
    }, { silent: true })
    if (result?.success !== true) throw new Error(result?.message || '模型设置同步失败')
    globalModelSyncByConversation.set(conversationId, signature)
  })()
  globalModelSyncInflight.set(inflightKey, request)
  const clearInflight = () => {
    if (globalModelSyncInflight.get(inflightKey) === request) globalModelSyncInflight.delete(inflightKey)
  }
  request.then(clearInflight, clearInflight)
  return request
}

const restoreConversationModel = async(item) => {
  const params = {
    conversationId: item.conversationId,
    memoryLimit: item.memoryLimit,
    modelId: item.modelId,
    applyToAll: false
  }
  let lastResult = null
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      lastResult = await changeModels(params, { silent: true })
      if (lastResult?.success === true) return lastResult
    } catch {
      lastResult = null
    }
  }
  return lastResult
}

// 恢复已有会话时限制同时进行的请求数量，避免会话较多时瞬间打满后端。
const restoreConversationModelsWithLimit = async(items, concurrency = 3) => {
  const results = new Array(items.length)
  let nextIndex = 0
  const workerCount = Math.min(Math.max(Number(concurrency) || 1, 1), items.length)

  const worker = async() => {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await restoreConversationModel(items[index])
    }
  }

  await Promise.all(Array.from({ length: workerCount }, worker))
  return results
}

const handleModelPanelSave = async({ modelId, globalEnabled, memoryLimit }) => {
  const conversationId = chat.value?.init?.conversation || ''
  const normalizedModelId = String(modelId || '').trim()
  const normalizedMemoryLimit = Number(memoryLimit)
  if (!conversationId || !normalizedModelId || !isValidMemoryLimit(normalizedMemoryLimit) || modelSaving.value) return

  const useGlobal = Boolean(globalEnabled)

  modelSaving.value = true
  try {
    // 全局保存只同步当前会话；其它会话等真正发送消息时由
    // syncCurrentModelSettings 懒同步，避免按会话数量批量调用 changeModels。
    const result = await changeModels({
      conversationId,
      memoryLimit: normalizedMemoryLimit,
      modelId: normalizedModelId,
      applyToAll: false
    }, { silent: true })

    if (result?.success !== true) {
      throw new Error(result?.message || '模型设置保存失败')
    }

    if (useGlobal) {
      characterStore.applyModelToAll(normalizedModelId, normalizedMemoryLimit)
      characterStore.clearAllConversationGlobalDisabled()
      characterStore.setConversationModel(normalizedModelId, conversationId)
      characterStore.setConversationMemoryLimit(normalizedMemoryLimit, conversationId)
      characterStore.clearConversationGlobalModelDisabled(conversationId)
      clearModelConfigCache()
      globalModelSyncByConversation.clear()
    } else {
      // 关闭当前会话的套用状态：只保存当前会话自己的配置，不删除全局默认值。
      // 因此其他已套用全局的会话和后续新会话仍然继续使用全局。
      characterStore.setConversationGlobalModelDisabled(conversationId, true)
      characterStore.setConversationModel(normalizedModelId, conversationId)
      characterStore.setConversationMemoryLimit(normalizedMemoryLimit, conversationId)
      clearModelConfigCache(conversationId)
      globalModelSyncByConversation.delete(conversationId)
    }
    // 剧场 → 聊天模式：这条会话是由故事记录临时投影出来的，
    // 切走再回剧场重新进入聊天模式时，会用 record.model 重新 buildStoryChat。
    // 所以这次保存必须同时写回故事记录，否则回来就变回保存前的模型/记忆。
    if (isStoryChat.value && storyChatSessionId.value) {
      try {
        await updateStoryChatModelSettings({
          sessionId: storyChatSessionId.value,
          userId: user.value?.user_id,
          modelId: normalizedModelId,
          memoryLimit: normalizedMemoryLimit,
          // 把「这次保存是否套用全局」一并写进故事记录：
          // 重新进入这个故事时按它恢复套用状态，否则 store 标记丢失后会退回全局模型。
          globalEnabled: useGlobal
        })
      } catch (error) {
        // 本地/服务端设置已经保存成功，故事记录同步失败只记日志，不打断这次保存
        console.error('同步剧场模型设置失败:', error)
      }
    }
    modelShow.value = false
  } catch (error) {
    console.error('保存模型设置失败:', error)
    ElMessage.error(error?.message || t('network.errorRefreshTry'))
  } finally {
    modelSaving.value = false
  }
}

/**
   * 在输入框中插入星号格式化标记
   */
const insertAsterisks = async() => {
  const input = inputRef.value
  if (!input) return

  const hadFocus = document.activeElement === input
  // 获取当前光标位置
  const cursorPos = input.selectionStart ?? message.value.length
  if (!hadFocus) input.focus({ preventScroll: true })

  // 优先走浏览器原生编辑命令。直接给 v-model 赋新字符串会让部分输入法
  // 把输入框当成新的编辑上下文并切回英文；insertText 与手动键入路径更接近。
  if (input.selectionStart !== input.selectionEnd) input.setSelectionRange(cursorPos, cursorPos)
  const previousValue = input.value
  let insertedNatively = false
  try {
    insertedNatively = document.execCommand('insertText', false, '**') &&
      input.value !== previousValue
  } catch {
    insertedNatively = false
  }

  if (!insertedNatively) {
    // execCommand 不可用或被浏览器禁用时保留原有插入逻辑。
    message.value = message.value.slice(0, cursorPos) +
      '**' +
      message.value.slice(cursorPos)
  } else {
    message.value = input.value
  }

  // 设置光标位置到两个 * 中间（第一个 * 后）
  await nextTick()
  input.setSelectionRange(cursorPos + 1, cursorPos + 1)
}

// 用户消息走 v-html 渲染，内容必须先当纯文本转义，
// 否则 <img onerror=...> / <svg onload=...> 这类内容会被直接注入 DOM
const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}
const escapeHtml = (str) => String(str ?? '').replace(/[&<>"']/g, char => HTML_ESCAPE_MAP[char])

// **样式改变：转义在前、插入 <span> 在后，顺序不能反，
// 否则刚插入的 span 标签也会被一起转义成文本
const formatText = (str) => {
  return escapeHtml(str)
    .replace(/\*\*(.*?)\*\*/g, '<span style="font-weight: bold;">$1</span>')
    .replace(/「(.*?)」/g, '<span style="display: block;">「$1」</span>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<span style="display: block; font-style: italic; color: #ccb0e3;">$2</span>')
}

//发送消息new
const handleSendMessage = (e) => {
  // console.log("123",characterStore.chat.messages)
  if (isMobel.value) e.preventDefault()
  sendMessage()
  // inputRef.value.focus();
}

// ai功能部分
const aiGenerate = ref(false)
const aiData = [
  { title: t('chat.sendPhoto'), type: 'photo' },
  { title: t('chat.sendVideo'), type: 'video' }
]
const aiListReady = ref(false)
const photoImageStates = ref([])
const photoIdleTimer = ref(null)
const photoIdleScheduled = ref(false)
const photoImageObserver = ref(null)
const photoImageIdleHandles = new Set()
const VIDEO_PRELOAD_ROOT_MARGIN = '0px 240px 0px 0px'
const videoImageStates = ref([])
const videoImageObserver = ref(null)
const videoIdleTimer = ref(null)
const videoIdleScheduled = ref(false)
const videoImageIdleHandles = new Set()
const firstItem = ref({ id: 0, title: t('chat.custom'), cover: '', gems: 0, gender: 2, categorize: t('chat.custom') })

const genderMap = { 'female': 0, 'male': 1, 'non-binary': 0 }
const aiType = ref('photo')
const dataList = computed(() => {
  return data.value ? [...data.value.list] : []
})

const preloadQuickImageTemplates = () => {
  const userId = String(user.value?.user_id || '').trim()
  if (!userId) return
  // 只在内存缓存没有数据时发请求；正在请求时由 api 层合并成同一个 Promise。
  void quickGenerateImageTemplates(userId).catch((error) => {
    console.warn('[chat-content] 预加载生图模板失败:', error)
  })
}

const preloadQuickVideoTemplates = () => {
  const userId = String(user.value?.user_id || '').trim()
  if (!userId) return
  void quickGenerateVideoTemplates({ userId, page: 1, type: 'video' }).catch((error) => {
    console.warn('[chat-content] 预加载视频模板失败:', error)
  })
}

watch(
  () => user.value?.user_id,
  () => {
    preloadQuickImageTemplates()
    preloadQuickVideoTemplates()
  },
  { immediate: true }
)

const createPhotoImageStates = (list) => {
  photoImageStates.value = list.map(() => ({ requested: false, loaded: false, failed: false }))
}

const getPhotoImageState = (index) => {
  return photoImageStates.value[index] || { requested: false, loaded: false, failed: false }
}

const requestPhotoImage = (index) => {
  const state = photoImageStates.value[index]
  if (!state || state.requested) return
  state.requested = true
}

const handlePhotoImageLoad = (index) => {
  const state = photoImageStates.value[index]
  if (!state) return
  state.loaded = true
}

const handlePhotoImageError = (index) => {
  const state = photoImageStates.value[index]
  if (!state) return
  state.loaded = true
  state.failed = true
}

const requestVisiblePhotoImages = () => {
  const container = scrollContainer.value
  if (!container || aiType.value !== 'photo') return

  const items = container.querySelectorAll('.ai_item')
  const containerRect = container.getBoundingClientRect()
  items.forEach((item, index) => {
    const rect = item.getBoundingClientRect()
    const isVisible = rect.right > containerRect.left && rect.left < containerRect.right
    if (isVisible) requestPhotoImage(index)
  })
}

const preloadRemainingPhotoImages = () => {
  if (aiType.value !== 'photo') return
  const nextIndex = photoImageStates.value.findIndex((state) => !state.requested)
  if (nextIndex < 0) return

  requestPhotoImage(nextIndex)
  schedulePhotoIdlePreload()
}

const schedulePhotoIdlePreload = () => {
  if (photoIdleScheduled.value) return
  photoIdleScheduled.value = true
  const callback = () => {
    photoImageIdleHandles.delete(callback)
    photoIdleScheduled.value = false
    preloadRemainingPhotoImages()
  }

  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(callback, { timeout: 1500 })
    photoImageIdleHandles.add(callback)
    photoIdleTimer.value = handle
    return
  }

  photoIdleTimer.value = window.setTimeout(callback, 300)
}

const initPhotoImageObserver = () => {
  photoImageObserver.value?.disconnect()
  photoImageObserver.value = null
  const container = scrollContainer.value
  if (!container || aiType.value !== 'photo') return

  if (typeof IntersectionObserver === 'undefined') {
    requestVisiblePhotoImages()
    schedulePhotoIdlePreload()
    return
  }

  photoImageObserver.value = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const index = Number(entry.target.getAttribute('data-photo-index'))
        if (Number.isInteger(index)) requestPhotoImage(index)
      }
    })
    schedulePhotoIdlePreload()
  }, {
    root: container,
    rootMargin: '0px 120px 0px 0px',
    threshold: 0
  })

  container.querySelectorAll('.ai_item').forEach((item) => photoImageObserver.value.observe(item))
  requestVisiblePhotoImages()
  schedulePhotoIdlePreload()
}

const clearPhotoImageLoading = () => {
  photoImageObserver.value?.disconnect()
  photoImageObserver.value = null
  if (photoIdleTimer.value !== null) {
    if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(photoIdleTimer.value)
    else window.clearTimeout(photoIdleTimer.value)
    photoIdleTimer.value = null
  }
  photoIdleScheduled.value = false
  photoImageIdleHandles.clear()
}

const createVideoImageStates = (list) => {
  videoImageStates.value = list.map(() => ({
    posterRequested: false,
    posterLoaded: false,
    videoRequested: false,
    videoLoaded: false,
    failed: false
  }))
}

const getVideoImageState = (index) => {
  return videoImageStates.value[index] || {
    posterRequested: false,
    posterLoaded: false,
    videoRequested: false,
    videoLoaded: false,
    failed: false
  }
}

const requestVideoPoster = (index) => {
  const state = videoImageStates.value[index]
  if (!state) return
  state.posterRequested = true
}

const requestVideoResource = (index) => {
  const state = videoImageStates.value[index]
  if (!state || state.videoRequested) return
  state.videoRequested = true
}

const handleVideoPosterLoad = (index) => {
  const state = videoImageStates.value[index]
  if (!state) return
  state.posterLoaded = true
  requestVideoResource(index)
}

const handleVideoPosterError = (index) => {
  const state = videoImageStates.value[index]
  if (!state) return
  state.posterLoaded = true
  // 静态封面失败时仍然允许视频资源作为兜底显示。
  requestVideoResource(index)
}

const handleVideoCanPlay = (index) => {
  const state = videoImageStates.value[index]
  if (state) state.videoLoaded = true
}

const handleVideoError = (index) => {
  const state = videoImageStates.value[index]
  if (state) state.failed = true
}

const preloadRemainingVideoResources = () => {
  if (aiType.value !== 'video') return
  const nextIndex = videoImageStates.value.findIndex((state) => !state.posterRequested)
  if (nextIndex < 0) return
  requestVideoPoster(nextIndex)
  scheduleVideoIdlePreload()
}

const scheduleVideoIdlePreload = () => {
  if (videoIdleScheduled.value) return
  videoIdleScheduled.value = true
  const callback = () => {
    videoImageIdleHandles.delete(callback)
    videoIdleScheduled.value = false
    preloadRemainingVideoResources()
  }

  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(callback, { timeout: 1500 })
    videoImageIdleHandles.add(callback)
    videoIdleTimer.value = handle
    return
  }
  videoIdleTimer.value = window.setTimeout(callback, 300)
}

const initVideoImageObserver = () => {
  videoImageObserver.value?.disconnect()
  videoImageObserver.value = null
  const container = scrollContainer.value
  if (!container || aiType.value !== 'video') return

  const requestVisibleAndNearbyVideos = () => {
    const containerRect = container.getBoundingClientRect()
    const items = Array.from(container.querySelectorAll('.ai-video-template-item'))
    const visibleIndexes = items
      .map((item, index) => ({ item, index, rect: item.getBoundingClientRect() }))
      .filter(({ rect }) => rect.right > containerRect.left && rect.left < containerRect.right)
      .map(({ index }) => index)
    const lastVisibleIndex = visibleIndexes[visibleIndexes.length - 1] ?? -1
    const indexesToRequest = new Set([
      ...visibleIndexes,
      ...Array.from({ length: 2 }, (_, offset) => lastVisibleIndex + offset + 1)
    ])

    indexesToRequest.forEach((index) => {
      if (index < 0 || index >= items.length) return
      requestVideoPoster(index)
    })
  }

  if (typeof IntersectionObserver === 'undefined') {
    requestVisibleAndNearbyVideos()
    scheduleVideoIdlePreload()
    return
  }

  videoImageObserver.value = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const index = Number(entry.target.getAttribute('data-video-index'))
      if (!Number.isInteger(index)) return
      requestVideoPoster(index)
    })
    scheduleVideoIdlePreload()
  }, {
    root: container,
    rootMargin: VIDEO_PRELOAD_ROOT_MARGIN,
    threshold: 0
  })

  container.querySelectorAll('.ai-video-template-item').forEach((item) => videoImageObserver.value.observe(item))
  requestVisibleAndNearbyVideos()
  scheduleVideoIdlePreload()
}

const clearVideoImageLoading = () => {
  videoImageObserver.value?.disconnect()
  videoImageObserver.value = null
  if (videoIdleTimer.value !== null) {
    if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(videoIdleTimer.value)
    else window.clearTimeout(videoIdleTimer.value)
    videoIdleTimer.value = null
  }
  videoIdleScheduled.value = false
  videoImageIdleHandles.clear()
}

// 分页请求
const { data, loading: aiLoadings, reloadAsync, loadMoreAsync, loadingMore } = useInfiniteScroll(async(currentData) => {
  if (aiType.value == 'photo') {
    // 性别统一走 characterGender 兜底：会话资料可能来自列表摘要数据（缺 gender），
    // 自愈请求 ensureCompleteCharacterInfo 返回之前直接读 character.value.gender 会抛 TypeError。
    const genderNum = genderMap[characterGender.value]
    if (typeof genderNum !== 'number') {
      // 性别缺失 / 不在映射表里：留一条日志便于定位，下面改为展示全部模板，
      // 不猜一个默认性别（猜错会露出错误性别的模板，比多展示几条更难排查）。
      console.warn('[chat-content] AI 模板缺少可用性别，改为展示全部模板，gender =', character.value?.gender)
    }
    const res = await quickGenerateImageTemplates(user.value.user_id)
    // 性别未知（genderNum 为 undefined）时不按性别筛：否则 filter 会把模板全部滤掉，
    // 弹窗看起来就是空白的。宁可多展示几条，也不要空白。
    const filtered = (typeof genderNum === 'number'
      ? res.filter((t) => t.gender == genderNum)
      : res
    ).map((t) => {
      // 模板的钻石消耗后端可能返回 gems，也可能是单数 gem，统一成 gems 给角标用
      const gems = Number(t?.gems ?? t?.gem ?? 0)
      return { ...t, gems: Number.isFinite(gems) ? gems : 0 }
    })

    return { list: filtered, page: 1, has_more: false }
  } else {
    const page = currentData && currentData.page ? currentData.page + 1 : 1
    const res = await quickGenerateVideoTemplates({
      userId: user.value.user_id,
      page,
      type: 'video'
    })
    res.list = res.data || []
    return res
  }
}, {
  manual: true,
  isNoMore: (res) => !res.has_more,
  onSuccess: async(res) => {
    if (aiType.value == 'photo') {
      createPhotoImageStates(Array.isArray(res?.list) ? res.list : [])
      const name = characterGender.value === 'male' ? 'ai-image-male.png' : 'ai-image.png'
      firstItem.value.cover = await importImage(name)
    } else {
      createVideoImageStates(Array.isArray(res?.list) ? res.list : res?.data || [])
      nextTick(() => initIntersectionObserver())
      firstItem.value.cover = await importVideo('ai-generate-entry-img.mp4')
    }
  }
})
const isTemplateResourceError = (error) => {
  const status = error?.response?.status
  const code = String(error?.response?.data?.code || error?.response?.data?.error_code || '').toLowerCase()
  const message = String(error?.response?.data?.message || error?.response?.data?.msg || '').toLowerCase()
  return [400, 404, 409, 422].includes(status) && (
    code.includes('template') ||
    code.includes('resource') ||
    message.includes('template') ||
    message.includes('resource') ||
    message.includes('not found') ||
    message.includes('invalid')
  )
}

const refreshImageTemplatesAfterResourceError = async() => {
  const userId = String(user.value?.user_id || '').trim()
  if (!userId) return
  invalidateQuickGenerateImageTemplates(userId)
  invalidateQuickGenerateVideoTemplates(userId)
  try {
    await Promise.all([
      refreshQuickGenerateImageTemplates(userId),
      refreshQuickGenerateVideoTemplates(userId)
    ])
  } catch (refreshError) {
    console.warn('[chat-content] 刷新生图模板失败:', refreshError)
  }
}

// 图片模板接口一次返回列表，正常打开优先使用内存缓存；
// 只有创建任务明确提示模板资源失效时，才让下一次打开重新拉取。
const getAITemp = async(type) => {
  data.value = []
  dataList.value = []
  if (aiGenerate.value && aiType.value == type) {
    clearPhotoImageLoading()
    aiGenerate.value = false
    return
  }
  clearPhotoImageLoading()
  clearVideoImageLoading()
  data.value = []
  dataList.value = []
  aiListReady.value = false
  aiType.value = type
  aiGenerate.value = true
  await nextTick()
  try {
    await reloadAsync()
    aiListReady.value = true
    await nextTick()
    if (type === 'photo') initPhotoImageObserver()
    else initVideoImageObserver()
  } catch (err) {
    ElMessage.error(err.message || t('chat.failedGetImageTemplates'))
    aiGenerate.value = false
  }

  logEvent(`click_ai_generate_${type}`, {})
}

const setScroll = () => {
  const items = document.querySelectorAll('.item_span')

  items.forEach(item => {
    const text = item.querySelector('.text')

    const style = getComputedStyle(item)
    const padding =
      parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)

    const containerWidth = item.clientWidth - padding
    const textWidth = text.scrollWidth

    if (textWidth > containerWidth) {
      item.classList.add('scroll')
    }
  })
}

watch([aiListReady, loadingMore], async([newAiListReady, newLoadingMore]) => {
  console.log('input -----> newVal', newAiListReady, newLoadingMore)
  if (newAiListReady || newLoadingMore) {
    await nextTick()
    setScroll()
  }
})

let videoObserver = null
// 记录每个 video 元素当前挂着的 canplay 处理器，用于重新进入视口时先摘掉旧的。
// 用 WeakMap 是为了不阻塞 video 元素被回收。
const videoCanplayHandlers = new WeakMap()
const initIntersectionObserver = () => {
  if (videoObserver) videoObserver.disconnect()

  // 设置中心触发区域：左右各收缩 25%，只剩中间 50% 区域触发播放
  videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const video = entry.target
      if (entry.isIntersecting) {
        if (video.paused) {
          // ios中，只有自动播放的视频会进行预加载？为了避免直接播放导致poster和play间的闪烁，我们先使用load加载video数据，等数据好了再play
          // 先摘掉上一次进入视口时挂的处理器：滚出视口时下面的 video.pause() 会把 paused
          // 改回 true，所以每次重新滚入都会走到这里。不摘就会在同一个 video 上不断叠加监听器，
          // 而下面的 video.load() 会重新触发 canplay，导致一次 canplay 触发 N 次 play()。
          // 注意不能只依赖 { once: true }：once 仅在 canplay 真的触发时回收，
          // 媒体加载失败时 canplay 不触发，监听器会留下来。
          const previousOnCanplay = videoCanplayHandlers.get(video)
          if (previousOnCanplay) video.removeEventListener('canplay', previousOnCanplay)

          const onCanplay = (e) => {
            videoCanplayHandlers.delete(video)
            e.target.play().catch(err => {
              if (err.name !== 'AbortError') console.warn('Video play aborted', err)
            })
          }
          videoCanplayHandlers.set(video, onCanplay)
          video.addEventListener('canplay', onCanplay, { once: true })
          video.load()
        }
      } else {
        video.pause()
      }
    })
  }, {
    root: scrollContainer.value,
    rootMargin: '0px -25% 0px 0px',
    threshold: 0
  })

  document.querySelectorAll('.action-video').forEach(el => videoObserver?.observe(el))
}

const scrollContainer = ref(null)
const chatFooterHeader = ref(null)
const isDragging = ref(false)
const startX = ref(0)
const scrollLeft = ref(0)

const checkScrollEnd = async(element) => {
  const scrollLeft = element.scrollLeft
  const scrollWidth = element.scrollWidth
  const clientWidth = element.clientWidth

  // 距离右边界小于 50px 时触发加载
  const threshold = 50

  if (scrollLeft + clientWidth >= scrollWidth - threshold) {
    try {
      await loadMoreAsync()
    } catch (err) {
      ElMessage.error(err.message || t('chat.failedLoadMore'))
    }
  }
}
function handleWheel(e) {
  // 阻止默认的纵向滚动行为
  e.preventDefault()
  scrollContainer.value.scrollLeft += e.deltaY
  checkScrollEnd(e.currentTarget)
}
function handleWheelFooter(e) {
  // 阻止默认的纵向滚动行为
  e.preventDefault()
  chatFooterHeader.value.scrollLeft += e.deltaY
}

// 底部快捷功能栏左右滑动：
// - 触屏交给原生横向滚动（CSS touch-action: pan-x）；
// - 桌面鼠标支持按住拖动，拖动结束后不触发按钮点击。
const footerDragging = ref(false)
const footerMoved = ref(false)
let footerStartX = 0
let footerStartScroll = 0

function onFooterPointerDown(e) {
  if (e.pointerType === 'touch' || e.button !== 0) return
  const el = chatFooterHeader.value
  if (!el) return
  footerDragging.value = true
  footerMoved.value = false
  footerStartX = e.clientX
  footerStartScroll = el.scrollLeft
  el.style.cursor = 'grabbing'
  // 指针在工具条外松开时也要复位，否则下一次点击会被误判成拖动
  window.addEventListener('pointerup', onFooterPointerUp, { once: true })
  window.addEventListener('pointercancel', onFooterPointerUp, { once: true })
}

function onFooterPointerMove(e) {
  if (!footerDragging.value) return
  const el = chatFooterHeader.value
  if (!el) return
  const dx = e.clientX - footerStartX
  if (!footerMoved.value && Math.abs(dx) > 4) {
    footerMoved.value = true
    // 只有确认是在拖动后才捕获指针，否则 click 会被重定向到工具条本身，
    // 子按钮就收不到点击了。
    try { el.setPointerCapture(e.pointerId) } catch {}
  }
  if (!footerMoved.value) return
  e.preventDefault()
  el.scrollLeft = footerStartScroll - dx
}

function onFooterPointerUp(e) {
  if (!footerDragging.value) return
  footerDragging.value = false
  if (chatFooterHeader.value) {
    chatFooterHeader.value.style.cursor = 'grab'
    if (e?.pointerId != null) {
      try { chatFooterHeader.value.releasePointerCapture(e.pointerId) } catch {}
    }
  }
  // click 在 pointerup 之后同步触发，用下一帧清空，避免误吞下一次正常点击
  setTimeout(() => { footerMoved.value = false }, 0)
}

function onFooterClickCapture(e) {
  if (!footerMoved.value) return
  e.preventDefault()
  e.stopPropagation()
  footerMoved.value = false
}

function startDrag(e) {
  if (e.button !== 0) return          // 只响应左键
  isDragging.value = true
  startX.value = e.pageX - scrollContainer.value.offsetLeft
  scrollLeft.value = scrollContainer.value.scrollLeft
  scrollContainer.value.style.cursor = 'grabbing'
}

function onDrag(e) {
  if (!isDragging.value) return
  e.preventDefault()
  const x = e.pageX - scrollContainer.value.offsetLeft
  const walk = (x - startX.value) * 1.5
  scrollContainer.value.scrollLeft = scrollLeft.value - walk
  checkScrollEnd(e.currentTarget)
}

function stopDrag() {
  isDragging.value = false
  scrollContainer.value.style.cursor = 'grab'
}

// 重试任务
const retryTask = async(item, toVideo = false, cover = '') => {
  const loadingInstance = ElLoading.service({
    lock: true,
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  // 重置状态
  const msgIndex = chat.value.messages.findIndex(m => m.taskId === item.taskId)
  // 重试 / make it move 会换成新的 taskId，剧场事件还挂在旧 id 上，需要跟着迁移
  const previousTaskId = item.taskId

  try {
    const params = {
      id: toVideo ? -1 : item.templateId,
      userId: user.value.user_id,
      character: character.value.uuid,
      gender: character.value.gender,
      image: cover || character.value.cover,
      type: (item?.isImage && !toVideo) ? "album" : 'video',
      lastTaskId: item.taskId // 传入上次任务ID以便重试
    }
    toVideo && (delete params.lastTaskId)
    // 重试失败的情况
    const res = await createRawImageTask(params)
    chat.value.messages[msgIndex].error = false
    chat.value.messages[msgIndex].progress = 0
    chat.value.messages[msgIndex].ts = new Date().getTime()
    chat.value.messages[msgIndex].taskId = res.taskId
    chat.value.messages[msgIndex].taskImg = res.default_image
    // 剧场记录里的媒体事件按 taskId 定位：不迁移的话，完成时会在新 taskId 下再建一条事件，
    // 回到故事聊天 / 剧场就会同时看到原来的图片和新生成的视频。
    let retargetPatch = { taskImg: res.default_image || '', progress: 0 }
    if (toVideo) {
      // make it move：旧的图片字段一并清掉，这一拍只保留生成后的视频。
      retargetPatch = {
        taskImg: res.default_image || '',
        taskVideo: '',
        video: '',
        resultUrl: '',
        image: '',
        images: [],
        progress: 0
      }
    }
    void retargetStoryChatMediaTask({
      sessionId: storyChatSessionId.value,
      userId: user.value?.user_id,
      fromTaskId: previousTaskId,
      toTaskId: res.taskId,
      patch: retargetPatch
    })
    // chat.value.messages[msgIndex].hasLoaded = false;
    let isImg
    if (toVideo) isImg = false
    else isImg = item.isImage
    startPolling(res.taskId, isImg)
  } catch (err) {
    chat.value.messages[msgIndex].showMove = false
    // chat.value.messages[msgIndex].hasLoaded = true;
    const action = err.response.data.action
    if (action) {
      openGemsInsufficientPurchase()
    }
    ElMessage.error(toVideo ? t('chat.makeItMoveFailed') : t('chat.retryFailed'))
    if (toVideo) {
      throw err
    }
    return
  } finally {
    loadingInstance.close()
  }
}


// ai生成图片任务
const aiCreate = async(item, isImage = true) => {
  // if (isImage && !user.value?.email) {
  //   setStore.showLogin = true
  //   ElMessage.warning(t('store.userNotLoggedIn'))
  //   return
  // }

  console.log('input -----> item', item)
  const params = {
    id: item.id,
    userId: user.value.user_id,
    character: character.value.uuid,
    gender: character.value.gender,
    image: character.value.cover,
    conversation: chat.value?.init?.conversation || '',
    source: isStoryChat.value ? 'story' : 'chat',
    storySessionId: isStoryChat.value ? storyChatSessionId.value : ''
  }
  if (isImage) {
    params.type = "album"
  } else {
    params.type = "video"
  }
  const loadingInstance = ElLoading.service({
    lock: true,
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })
  try {
    const res = await createRawImageTask(params)

    characterStore.addMessage({
      templateId: item.id,
      prompt: item?.prompt || '',
      ts: new Date().getTime(),
      type: CONVERSATION_MESSAGE_TYPE.AI,
      taskId: res.taskId,
      taskImg: res.default_image,
      progress: 0, // 初始进度
      rawId: res.taskId, // 保存原始ID
      isImage: isImage
    })

    updateStoryMediaTask(res.taskId, {
      taskImg: res.default_image || '',
      progress: 0,
      isImage,
      prompt: item?.prompt || '',
      ownerCharacter: character.value?.uuid || '',
      conversationId: chat.value?.init?.conversation || ''
    }, chat.value?.init?.conversation || '')

    // 开始轮询
    startPolling(res.taskId, isImage)

  } catch (err) {
    const action = err?.response?.data?.action
    if (action) {
      openGemsInsufficientPurchase()
      return
    }
    // 创建任务失败后重新拉取模板，覆盖后端已下线 / 替换的模板资源。
    // 不设置定时刷新，只有真正使用旧模板失败时才使缓存失效。
    if (isTemplateResourceError(err)) {
      await refreshImageTemplatesAfterResourceError()
    }
    ElMessage.error(t('chat.failedStartGenerationTask'))
  } finally {
    loadingInstance.close()
    aiGenerate.value = false
    scrollToBottom()
  }
}

// 点击make it move
const movePhoto = async(data) => {
  console.log('input -----> data', data)
  try {
    await retryTask(data, true, data.taskImg)
    data.showMove = true
    data.isImage = false
  } catch (err) {
    data.isImage = true
    data.showMove = false
    // data.hasLoaded = true;
  }
}


//礼物功能函数
const GiftShow = ref(false)
const openGift = () => {
  GiftShow.value = !GiftShow.value
  logEvent('click_gift_btn', {
    characterId: character.value.uuid
  })
}
const GiftClose = () => {
  console.log("close gift")
  GiftShow.value = false
}
const hasSentGift = (gift) => {
  console.log(gift.id, gift.name, gift.image, gift.count)
  GiftShow.value = false
  sendGiftMessage(gift)
}

// 创建入口弹窗：复制此角色（消耗 100 钻石）/ 创建新角色 / 取消
// 复制角色（source_type=clone）后端固定扣 100 钻石，入口处按这个数先拦一道余额
const COPY_CHARACTER_GEMS = 100
const showCreateDialog = ref(false)
const openCreateDialog = () => {
  showCreateDialog.value = true
}
const closeCreateDialog = () => {
  showCreateDialog.value = false
}

// 复制此角色：和角色主页「编辑此角色」的克隆分支同一套动作（缓存 curClone / cloneData 后进创作中心），
// 区别是多带一个 source_type=clone —— 后端据此按「热门角色」计价扣 100 钻石，
// create-center 提交时会把该参数透传给 /v3/ai/create-character。
const clickCopyThisCharacter = () => {
  const target = character.value
  if (!target?.uuid) return

  closeCreateDialog()
  // 复制要花 100 钻石：余额不够就别进创作中心白填一遍表单了，直接走充值的入口
  // （和角色主页/生成图片同一套口径，见 utils/gemsInsufficientPurchase）
  if ((user.value?.gems ?? 0) < COPY_CHARACTER_GEMS) {
    openGemsInsufficientPurchase()
    return
  }
  characterStore.setCloneData(target)
  characterStore.curClone = target
  router.push({
    path: '/create-center',
    query: {
      action: 'clone',
      characterId: target.uuid,
      source_type: 'clone',
      returnTo: router.currentRoute.value.fullPath
    }
  })
}

// 编辑自己的角色：走创作中心的编辑态（和角色主页的「编辑此角色」同一套），
// 不带 source_type，也就不会扣那 100 钻石
const clickEditThisCharacter = () => {
  const target = character.value
  if (!target?.uuid) return

  closeCreateDialog()
  characterStore.setCloneData(target)
  characterStore.curClone = target
  // 复制来的角色（source_type=clone）编辑时也带上来源标记：
  // 编辑页据此隐藏公开/私有选项，避免把复制角色改成公开。
  const isCloneSource = String(target?.source_type || '').toLowerCase() === 'clone'
  router.push({
    path: '/create-center',
    query: {
      action: 'edit',
      characterId: target.uuid,
      ...(isCloneSource ? { source_type: 'clone' } : {}),
      returnTo: router.currentRoute.value.fullPath
    }
  })
}

// 弹窗第一个按钮：自己的角色是「编辑」，别人的角色才是「复制」（要花 100 钻石）
const clickCharacterEntry = () => {
  if (isMyCharacter.value) {
    clickEditThisCharacter()
    return
  }
  clickCopyThisCharacter()
}

// 创建新角色：逻辑与角色主页的「创建新角色」一致（未登录先弹登录，再进创作中心的新建态）
const clickCreateNewCharacter = () => {
  if (!user.value?.user_id) {
    closeCreateDialog()
    setStore.showLogin = true
    ElMessage.warning(t('store.userNotLoggedIn'))
    return
  }

  closeCreateDialog()
  characterStore.setCloneData(null)
  router.push({
    path: '/create-center',
    query: {
      action: 'create',
      owned: '1',
      returnTo: router.currentRoute.value.fullPath
    }
  })
}

//发送礼物消息
const sendGiftMessage = async(gift) => {
  // AI 回复中不允许再发送礼物，避免列表里插入一条实际没发出去的消息
  if (messageLoading.value) return
  console.log("giftMessage:", gift.image, gift.name, gift.count, gift.id)
  const storyEventId = isStoryChat.value
    ? `${storyChatSessionId.value}:chat-gift:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`
    : ''
  if (isStoryChat.value) {
    await appendStoryChatGiftEvent({
      sessionId: storyChatSessionId.value,
      userId: user.value?.user_id,
      giftImg: gift.image,
      giftName: gift.name,
      giftCount: gift.count,
      giftId: gift.id,
      eventId: storyEventId
    })
  }
  //加入聊天历史
  characterStore.addMessage({
    content: '',
    ts: new Date().getTime(),
    type: CONVERSATION_MESSAGE_TYPE.USER,
    ...(storyEventId ? { storyEventId } : {}),
    giftImg: gift.image,
    giftCount: gift.count,
    giftName: gift.name,
    giftId: gift.id
  })
  sendGift(gift.id, storyEventId)
}
//发送礼物消息请求
const sendGift = async(giftid, storyEventId = '') => {
  const curConversationId = chat.value?.init?.conversation || ''
  if (isMessageLoading(curConversationId)) return
  // 请求期间可能切会话，剧场上下文必须在 await 前固定。
  const requestIsStoryChat = isStoryChat.value
  const requestStorySessionId = requestIsStoryChat ? storyChatSessionId.value : ''
  const requestUserId = user.value?.user_id
  setMessageLoading(curConversationId, true)
  // 同 chatMessage：礼物回复也要写回 Story 仓库。
  const finishStoryRequest = requestIsStoryChat
    ? beginStoryChatRequest(requestStorySessionId)
    : null
  scrollToBottom()
  const params = {
    userId: user.value.user_id,
    conversation: curConversationId,
    model: currentModelId.value,
    giftId: giftid
  }
  try {
    const streamEnabled = await getChatStreamEnabled()
    let receivedStreamChunk = false
    const requestController = new AbortController()
    activeChatRequestControllers.set(curConversationId, requestController)
    if (navigator.onLine === false) requestController.abort()
    const res = await userChat(params, {
      signal: requestController.signal,
      onChunk: (chunk, payload) => {
        handleStreamingChunk(chunk, payload, curConversationId)
        receivedStreamChunk = true
        if (characterStore.curConversationId === curConversationId) {
          enqueueStreamingReply(chunk, curConversationId)
        }
      }
    })
    const streamedReply = streamingReplyByConversation.value[curConversationId] || ''
    if (streamEnabled && !receivedStreamChunk && characterStore.curConversationId === curConversationId) {
      enqueueStreamingReply(getFinalReplyText(res), curConversationId)
    }
    if (streamEnabled) await waitForStreamingReply(curConversationId)
    const normalizedRes = normalizeChatAssistantMessage(
      res,
      streamedReply || streamingReplyByConversation.value[curConversationId] || ''
    )

    console.log('user chat res:', res)
    if (!hasRenderableChatAssistantMessage(normalizedRes)) {
      characterStore.updateLastMessage({ err: true }, curConversationId)
      return
    }
    await syncStoryAssistantReply(normalizedRes, {
      sessionId: requestStorySessionId,
      userId: requestUserId,
      fallbackText: streamedReply
    })
    resetStreamingReply(curConversationId)
    characterStore.addMessage({
      type: CONVERSATION_MESSAGE_TYPE.AI,
      ts: new Date().getTime(),
      ...normalizedRes
    }, curConversationId)
    characterStore.updateChat(normalizedRes, curConversationId)
    characterStore.moveConversationToFirst(curConversationId)
    if (characterStore.curConversationId === curConversationId) scrollToBottom()
    // 送礼成功会扣钻石，同样只打标记。
    markGemsDirty()
  } catch (error) {
    console.error('send gift failed:', error)
    // 剧场会话：礼物请求失败时回滚已经写入 StorySession 的礼物事件。
    if (requestIsStoryChat && storyEventId) {
      void removeStoryChatEvent({
        sessionId: requestStorySessionId,
        userId: requestUserId,
        eventId: storyEventId
      })
    }
    // 必须写回请求所属会话，切到别的聊天后不能把感叹号标到当前会话上。
    characterStore.updateLastMessage({ err: true }, curConversationId)
    // 钻石不足等后端 action 走统一购买引导，其余情况给出失败提示
    if (error?.response?.data?.action) {
      openGemsInsufficientPurchase()
    } else {
      ElMessage.error(t('common.unexpectedErrorTryLater'))
    }
  } finally {
    activeChatRequestControllers.delete(curConversationId)
    // 无论成功失败都要解锁发送入口，否则请求异常后 messageLoading 一直是 true，
    // 发送 / 礼物入口会永久点不动
    resetStreamingReply(curConversationId)
    setMessageLoading(curConversationId, false)
    finishStoryRequest?.()
  }
}

//点击弹窗外部关闭功能
const target = useTemplateRef('giftRef')
const target2 = useTemplateRef('aiPopRef')
const target3 = useTemplateRef('inspireRef')
const ideaHintRef = useTemplateRef('ideaHintRef')
const ideaHintScrolling = ref(false)

const startIdeaHintScroll = () => {
  const hint = ideaHintRef.value
  const text = hint?.querySelector('.idea-hint-text')
  if (!hint || !text || text.scrollWidth <= hint.clientWidth) return
  const distance = text.scrollWidth - hint.clientWidth
  const direction = getComputedStyle(hint).direction === 'rtl' ? 1 : -1
  text.style.setProperty('--idea-hint-shift', `${distance * direction}px`)
  ideaHintScrolling.value = true
}

const stopIdeaHintScroll = () => {
  ideaHintScrolling.value = false
}

onClickOutside(target2, () => {aiGenerate.value = false})
onClickOutside(target3, () => {closeInspiration()})

// 点击右侧边栏外部关闭右侧边栏
const rightSidebarRef = useTemplateRef('rightSidebarRef')
onClickOutside(rightSidebarRef, (event) => {
  // KeepAlive 缓存后这个 document 级监听仍然存活：在角色主页等其它页面点击时，
  // 会被误判成「点了右侧栏外部」，把用户离开聊天页前打开的侧栏关掉。
  // 只有聊天页处于激活状态时才处理外部点击。
  if (!isPageActive.value) return
  // 左侧会话列表 / 侧边菜单 / 打开会话列表的按钮是页面自己的控件：
  // 在里面收起列表、切换会话、重新打开列表时，不应该顺带把右侧人物栏也关掉。
  const target = event?.target
  if (target instanceof Element && target.closest('.chat-group-container, .sidebar-menu, .right-btn')) return
  // 模型面板是 teleport 到 body 的独立浮层，点它不算「点右侧栏外部」
  if (modelShow.value) return
  // 图片预览 / 解锁照片等弹窗打开时不关闭侧边栏
  if (visible.value || setStore.unlockPhotoDialogModel.showFlag) return
  // 确认弹窗（ElMessageBox）打开时不关闭侧边栏
  if (setStore.sidebarDialogOpen || document.querySelector('.el-overlay-message-box')) return
  if (setStore.showChatRight) setStore.showChatRight = false
})

// 等评价接口提交成功后，才把外部按钮更新为已评价状态。
// 点击按钮时只记录待提交方向，关闭弹窗或提交失败都不会改变外部图标。
const pendingLikeState = ref('')

const commitLikeState = () => {
  if (!pendingLikeState.value) return
  const characterId = character.value?.uuid
  likeState.value = pendingLikeState.value
  writeLikeState(characterId, pendingLikeState.value)
  pendingLikeState.value = ''
}

const handleReviewClose = () => {
  showReview.value = false
  showDislike.value = false
  pendingLikeState.value = ''
}

// 点赞：先打开评价面板，评价成功提交后才更新外部爱心样式。
const toggleLike = () => {
  pendingLikeState.value = 'like'
  showDislike.value = false
  showReview.value = true
}
// 点踩：先打开评价面板，评价成功提交后才更新外部心碎样式。
const toggleDislike = () => {
  pendingLikeState.value = 'dislike'
  showReview.value = false
  showDislike.value = true
}

// 根据当前回复生成一张图片（消耗 50 gems）
const clickGenerateImage = async() => {
  if (!user.value?.user_id || !chat.value.init?.conversation) {
    console.warn('user or conversation is not exist')
    return
  }

  // 宝石不足，跳转商店
  if ((user.value?.gems ?? 0) < 50) {
    router.push(getStorePath())
    return
  }

  const loadingInstance = ElLoading.service({
    lock: true,
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  try {
    const res = await createRawImageTask({
      conversationId: chat.value.init.conversation,
      type: 'chat_image'
    })

    const generationPrompt = (() => {
      const lastMeaningfulMessage = [...(chat.value.messages || [])]
        .reverse()
        .find((item) => String(item?.content || item?.prompt || '').trim())

      return String(lastMeaningfulMessage?.content || lastMeaningfulMessage?.prompt || '')
    })()

    characterStore.addMessage({
      ts: new Date().getTime(),
      type: CONVERSATION_MESSAGE_TYPE.AI,
      taskId: res.taskId,
      taskImg: res.default_image,
      progress: 0, // 初始进度
      rawId: res.taskId, // 保存原始ID
      isImage: true,
      hideActions: true, // 生成图片这条消息不显示底部操作按钮
      prompt: generationPrompt
    })

    updateStoryMediaTask(res.taskId, {
      taskImg: res.default_image || '',
      progress: 0,
      isImage: true,
      prompt: generationPrompt
    }, chat.value.init.conversation)

    // 开始轮询任务状态
    startPolling(res.taskId, true)
  } catch (err) {
    const action = err?.response?.data?.action
    if (action) {
      openGemsInsufficientPurchase()
      return
    }
    ElMessage.error(t('chat.failedStartGenerationTask'))
  } finally {
    loadingInstance.close()
    scrollToBottom()
  }
}
// 评价弹窗点击外部关闭
const reviewRef = useTemplateRef('reviewRef')
const likeBtnRef = useTemplateRef('likeBtnRef')
const dislikeReviewRef = useTemplateRef('dislikeReviewRef')
const dislikeBtnRef = useTemplateRef('dislikeBtnRef')
onClickOutside(reviewRef, handleReviewClose, { ignore: [likeBtnRef] })
onClickOutside(dislikeReviewRef, handleReviewClose, { ignore: [dislikeBtnRef] })

// 切换聊天语言
// 更换语言功能已注释
// const showLanguageModal = ref(false)

/**
 * 点消息左边那个红色感叹号的重试入口。
 *
 * 两种来源要分开处理：
 * - errKind === 'noReply'：刷新 / 关页面 / 断网后重新进页面时，发现这条用户消息后面没有回复。
 *   消息其实已经发出去了，只补 AI 回复（regenerate），不能重发内容 ——
 *   否则服务端会多出一条一模一样的用户消息。
 * - 其它（发送失败、消息没发出去）：重新把这条内容发一次。
 */
const retrySend = (item, index) => {
  const hasNewerUserMessage = chat.value.messages
    .slice(index + 1)
    .some(message => message.type === CONVERSATION_MESSAGE_TYPE.USER)
  if (item?.errKind === 'noReply' && !hasNewerUserMessage) {
    // 点了就先让感叹号消失（表示正在补回复）；这次要是又失败，chatAction 的 catch
    // 会把 err 重新标回这条消息，感叹号会再出现。errKind 保留，下次点仍然只补回复、不重发内容。
    if (resumeInterruptedReply()) {
      item.err = false
      delete item.errReason
    }
    return
  }
  // 正在发送中先不处理：下面会先把这条消息从列表里摘掉，此时重发会被 sendMessage 的
  // 并发保护直接拦下，消息就白丢了。
  if (messageLoading.value) return
  message.value = item.content
  characterStore.removeMessageByIndex(index, chat.value.init.conversation)
  sendMessage()
}

/**
 * 补上「刷新页面 / 关掉页面 / 切换网络」丢掉的 AI 回复。
 *
 * 用户消息在发请求之前就已经落库（本地 store 会持久化），请求没回来时服务端可能已经收到、
 * 也可能没收到。这里走 regenerate：只让服务端对上一条用户消息补一次回复，
 * 不重发消息内容，所以不会在服务端复制出一条一样的用户消息。
 * 失败时 chatAction 会把 err 重新标回这条消息，重试入口还在。
 * 返回是否真的发起了这次补回复（离线 / 钻石不足 / 正在发送时返回 false，调用方不要清掉感叹号）。
 */
const resumeInterruptedReply = () => {
  if (messageLoading.value) return false
  if (!user.value?.user_id || !chat.value?.init?.conversation) return false
  if (!isOnline.value) {
    ElMessage.warning(t('chat.networkConnectionLostPollingPaused'))
    return false
  }
  if (!(user.value.gems > 0)) {
    openGemsInsufficientPurchase()
    return false
  }
  chatAction('regenerate')
  return true
}

// 撤回小框当前展开的消息下标，-1 表示未展开
const recallIndex = ref(-1)

// 点击自己发送的消息，切换撤回小框的显示
const toggleRecallMenu = (index) => {
  recallIndex.value = recallIndex.value === index ? -1 : index
}

// 关闭撤回小框
const closeRecallMenu = () => {
  recallIndex.value = -1
}

// 撤回自己发送的单条消息，连同紧随其后的 AI 回复
const handleRecallMessage = async(item, index) => {
  closeRecallMenu()
  const conversationId = chat.value.init?.conversation
  const reply = chat.value.messages[index + 1]
  // 用户消息需要服务端 id 才能撤回，缺失时不再发请求，避免后端返回无意义的 400
  if (!item.id) {
    console.warn('撤回失败：这条消息没有 id', item)
    ElMessage.error(t('chat.recallFailed'))
    return
  }

  // 索引从大到小排列，先删 AI 回复再删用户消息，避免 splice 后索引错位
  const targets = [{ messageId: item.id, message: item, at: index }]
  if (reply?.type === CONVERSATION_MESSAGE_TYPE.AI && reply.message?.id) {
    targets.unshift({ messageId: reply.message.id, message: reply, at: index + 1 })
  }
  // 先移除本地消息，不等网络往返，失败时再回滚
  targets.forEach(({ at }) => characterStore.removeMessageByIndex(at, conversationId))

  await Promise.all(
    targets.map(({ messageId, message, at }) =>
      recallMessage({ conversationId, messageId }).catch((error) => {
        console.warn('撤回失败:', error)
        chat.value.messages.splice(at, 0, message)
        if (messageId === item.id) ElMessage.error(t('chat.recallFailed'))
      })
    )
  )
}
//右侧边栏图片点击
const PhotoClick = (img, Index) => {
  imgs.value = img
  index.value = Index
  snapshotSidebarState()
  visible.value = true
}

</script>

<style lang="scss" scoped>

  /* 胶囊样式 */
  /* 更换语言功能已注释 */
  /* .lang-pill {
    font-size: 10px;
    background-color: #2a2a35;
    border: 1px solid #3f3f4b;
    color: #fff;
    transition: all 0.2s;
    span {
      margin-left: 4px;
    }
  }
  .lang-pill:hover {
    border-color: #a855f7;
    color: #a855f7;
    background-color: #2a2a35;
  } */

  .chat-content-container {
    position: relative;
    height: 100dvh;
    width: 100%;
    overflow-y: hidden;
    .chat-content-box {
      width: 100%;
      height: 100%;
      position: relative;
      // transform: translate(0, 0);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      // 主聊天区和底部 footer 共用同一张背景，避免两个区域因渐变尺寸不同而产生色差。
      background-image:
        radial-gradient(
          ellipse 72% 58% at 50% 0%,
          rgba(59, 7, 100, 0.2) 0%,
          rgba(59, 7, 100, 0) 100%
        ),
        radial-gradient(
          ellipse 68% 62% at 0% 100%,
          rgba(26, 15, 55, 0.3) 0%,
          rgba(26, 15, 55, 0) 100%
        ),
        radial-gradient(
          circle,
          rgba(38, 29, 71, 0.25) 1px,
          transparent 1px
        );
      background-size: auto, auto, 18px 18px;
      background-position: center top, left bottom, 0 0;
      background-repeat: no-repeat, no-repeat, repeat;
      background-color: #0d0919;

      ::-webkit-scrollbar {
        width: 10px;
      }

      ::-webkit-scrollbar-track {
        background-color: transparent;
      }

      ::-webkit-scrollbar-track:hover {
        background-color: #d6d6d6;
      }

      ::-webkit-scrollbar-thumb {
        background-color: #555;
        border-radius: 4px;
      }

      ::-webkit-scrollbar-thumb:hover {
        background-color: #555;
      }

      .coins-box {
        display: flex;
        position: absolute;
        right: clamp(40px, 4vw, 60px);
        top: 6px;
        z-index: 2;

        .coins {
          height: 30px;
          padding: 0 10px;
          font-size: 14px;
          color: white;
          border-radius: 8px;
          border: 1px solid #ffffff;
          display: flex;
          justify-content: center;
          align-items: center;
          background-color: #161718;

          img {
            width: 18px;
            height: 18px;
            margin-right: 8px;
          }
        }
      }

      .right-btn {
        width: 32px;
        height: 32px;
        top: 17px;
        left: 10px;
        position: absolute;
        z-index: 30;

        &:dir(rtl) {
          left: auto;
          right: 10px;
        }

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .back-btn {
        width: 20px;
        height: 20px;
        position: absolute;
        top: calc(env(safe-area-inset-top) + 10px);
        left: 10px;
        z-index: 30;

        &:dir(rtl) {
          left: auto;
          right: 10px;
        }

        img {
          width: 100%;
          height: 100%;
        }
      }

      // 手机端顶部栏是「头像 + 名字」一行（行高 48px、距顶部 safe-area + 8px）。
      // 「<」用同样的起点和行高垂直居中，才能和头像、名字在同一条水平线上。
      @media (max-width: 767px) {
        .back-btn {
          top: calc(env(safe-area-inset-top) + 8px);
          width: 20px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 18px;
            height: 18px;
          }
        }
      }

      .chat-content-main {
        flex: 1;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        overflow-y: scroll;
        overflow-x: hidden;
        overscroll-behavior: contain;

        &.is-restoring-scroll {
          visibility: hidden;
        }

        // 聊天内容使用深紫氛围背景：顶部主光晕、左下角光斑和细密点阵叠加，
        // 不再让角色封面图作为背景，避免内容区的明暗随角色图片变化。
        background-image:
          radial-gradient(
            ellipse 72% 58% at 50% 0%,
            rgba(59, 7, 100, 0.2) 0%,
            rgba(59, 7, 100, 0) 100%
          ),
          radial-gradient(
            ellipse 68% 62% at 0% 100%,
            rgba(26, 15, 55, 0.3) 0%,
            rgba(26, 15, 55, 0) 100%
          ),
          radial-gradient(
            circle,
            rgba(38, 29, 71, 0.25) 1px,
            transparent 1px
          );
        background-size: auto, auto, 18px 18px;
        background-position: center top, left bottom, 0 0;
        background-repeat: no-repeat, no-repeat, repeat;
        background-color: #0d0919;

        /* 隐藏滚动条但保持可滚动 */
        scrollbar-width: none; /* Firefox */
        &::-webkit-scrollbar {
          display: none; /* Chrome/Safari */
        }

        .chat-main-avatar {
          padding-top: calc(env(safe-area-inset-top) + 10px);
          // 必须高于消息里的解锁遮罩（.image-pro-overlay z-index: 2）：
          // 否则聊天往上滚时，图片上的锁会盖在顶部渐变遮罩上，把遮罩「破」出一个洞。
          z-index: 10;
          position: sticky;
          top: 0;
          flex: 0 0 auto;
          width: 100%;
          min-height: 71px;
          box-sizing: border-box;
          padding-right: 24px;
          padding-bottom: 10px;
          padding-left: 24px;
          background-color: #141427;
          backdrop-filter: blur(4px);
          mask-image: linear-gradient(to bottom, #141427 90%, transparent);
          margin: 0 auto;
          display: flex;
          flex-direction: row;
          align-items: center;
          // 顶部栏只保留角色头像、名称和右侧菜单按钮。
          .chat-main-avatar-link {
            display: flex;
            flex: 1;
            min-width: 0;
            flex-direction: row;
            align-items: center;

            &.pointer {
              cursor: pointer;
            }

            &:focus-visible {
              outline: 2px solid #ffef63;
              outline-offset: 4px;
              border-radius: 8px;
            }
          }

          // 只约束头像本身，避免把按钮里的 right_hide.png 也裁成椭圆。
          .chat-main-avatar-link img {
            width: 50px;
            height: 50px;
            flex: 0 0 50px;
            border-radius: 50%;
            object-fit: cover;
            object-position: center top;
          }

          p {
            min-width: 0;
            margin: 0 0 0 16px;
            overflow: hidden;
            color: #fff;
            font-size: 20px;
            font-weight: 700;
            text-align: left;
            text-overflow: ellipsis;
            white-space: nowrap;

            &:dir(rtl) {
              margin-right: 16px;
              margin-left: 0;
              text-align: right;
            }
          }

          .chat-sidebar-menu-button {
            display: inline-flex;
            width: 40px;
            height: 40px;
            flex: 0 0 40px;
            align-items: center;
            justify-content: center;
            margin: 0;
            padding: 0;
            border: 0;
            border-radius: 8px;
            background: transparent;
            cursor: pointer;

            &:hover,
            &:focus-visible {
              background: rgba(255, 255, 255, 0.08);
            }

            &:focus-visible {
              outline: 2px solid #ffef63;
              outline-offset: 2px;
            }
          }

          &.has-right-sidebar-btn {
            padding-right: 76px;

            &:dir(rtl) {
              padding-right: 24px;
              padding-left: 76px;
            }
          }

          // 手机会话列表按钮：只当点击区域，不额外铺底色或圆角，
          // 背景完全由 right_hide.png 自身决定（和原来的 right-btn 一致）。
          .chat-group-menu-button {
            display: inline-flex;
            width: 32px;
            height: 32px;
            flex: 0 0 32px;
            align-items: center;
            justify-content: center;
            margin: 0;
            padding: 0;
            border: 0;
            background: transparent;
            cursor: pointer;

            &:focus-visible {
              outline: 2px solid #ffef63;
              outline-offset: 2px;
            }
          }

          .chat-group-menu-icon {
            display: block;
            width: 32px;
            height: 32px;
          }

          // 会话列表按钮（左上角 / 手机右上角）显示时整体让位：
          // 桌面端按钮在左侧，加左内边距；手机端按钮改为顶部栏内右对齐，
          // 这里只需要给左上角的返回按钮留出空间。
          &.has-chat-group-btn {
            padding-left: 52px;

            &:dir(rtl) {
              padding-right: 52px;
              padding-left: 24px;
            }
          }
        }

        // 三条杠菜单图标：顶部「打开右侧栏」和「关闭右侧栏」两个按钮共用。
        .chat-sidebar-menu-icon,
        .chat-sidebar-menu-icon::before,
        .chat-sidebar-menu-icon::after {
          display: block;
          width: 22px;
          height: 2px;
          border-radius: 2px;
          background: #aeb5c9;
        }

        .chat-sidebar-menu-icon {
          position: relative;
        }

        .chat-sidebar-menu-icon::before,
        .chat-sidebar-menu-icon::after {
          position: absolute;
          left: 0;
          content: '';
        }

        .chat-sidebar-menu-icon::before {
          top: -7px;
        }

        .chat-sidebar-menu-icon::after {
          top: 7px;
        }

        // 关闭右侧栏的图标用高亮黄，和「打开」的灰色区分。
        .chat-sidebar-menu-icon.is-highlight,
        .chat-sidebar-menu-icon.is-highlight::before,
        .chat-sidebar-menu-icon.is-highlight::after {
          background: #ffef63;
        }

        @media (max-width: 767px) {
          .chat-main-avatar {
            min-height: 64px;
            padding-top: calc(env(safe-area-inset-top) + 6px);
            padding-right: 14px;
            padding-bottom: 6px;
            padding-left: 14px;

            .chat-main-avatar-link img {
              width: 48px;
              height: 48px;
              flex-basis: 48px;
            }

            p {
              margin-left: 10px;
              font-size: 16px;

              &:dir(rtl) {
                margin-right: 10px;
                margin-left: 0;
              }
            }

            .chat-sidebar-menu-button {
              width: 36px;
              height: 36px;
              flex-basis: 36px;
            }

            // 手机右侧关闭按钮也在顶部栏内：同时给左侧头像/名称和右侧按钮留出空间。
            &.has-right-sidebar-btn {
              padding-right: 64px;
              padding-left: 14px;

              &:dir(rtl) {
                padding-right: 14px;
                padding-left: 64px;
              }
            }
          }
        }

        .chat-main-info {
          max-width: 95%;
          padding: 5px 10px;
          margin: 15px 0 30px 0;
          background-color: #3b3148;
          border-radius: 8px;
          color: #9f9f9f;
          padding: 10px;

          .title {
            width: 60px;
            font-size: 20px;
            font-weight: 800;
            font-style: italic;
            border-bottom: 0.1rem solid white;
            color: #e0e0e0;
            margin-right: 10px;

            &:dir(rtl) {
              margin-right: 0;
              margin-left: 10px;
            }
          }

          .character-info-loading {
            display: inline-block;
            width: 14px;
            height: 14px;
            margin-inline-end: 6px;
            border: 2px solid rgba(224, 214, 255, 0.28);
            border-top-color: #7c5cfc;
            border-right-color: #9a7bff;
            border-radius: 50%;
            vertical-align: -1px;
            animation: character-info-spin 0.8s linear infinite;
          }

          @keyframes character-info-spin {
            to {
              transform: rotate(360deg);
            }
          }
        }

        .chat-message-row {
          width: 95%;
          display: flex;
          align-items: flex-start;
          margin: 0 auto 30px;
        }

        .chat-receive-message .chat-message-loading {
          flex: 0 0 120px;
          width: 120px;
          height: 40px;
          padding: 0;
          background-color: rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 32px;
            height: 32px;
            max-width: 100%;
            max-height: 100%;
            filter: brightness(0) invert(1);
            animation: chat-message-loading-pulse 1.1s ease-in-out infinite;
          }
        }

        .chat-message-avatar {
          width: 50px;
          height: 50px;
          flex: 0 0 50px;
          margin-right: 10px;

          &:dir(rtl) {
            margin-right: 0;
            margin-left: 10px;
          }

          img {
            display: block;
            width: 100%;
            height: 100%;
            border-radius: 50%;
            object-fit: cover;
            object-position: center top;
          }
        }

        .chat-receive-message {
          height: auto;

          .chat-message-box {
            min-width: 0;
            // 不要把 flex-basis 设为 70%，否则短消息也会被撑成固定宽度。
            // 使用 auto 让气泡按内容收缩，同时由 max-width 限制长消息。
            flex: 0 1 auto;
            max-width: 70%;
            width: fit-content;
            box-sizing: border-box;
            padding: 10px;
            border-radius: 8px;
            background-color: #665096;
            overflow: hidden;
          }

          .chat-message-column {
            height: auto;
            max-width: 70%;

            .chat-message-box {
              height: auto;
              max-width: 100%;
              flex-basis: auto;
            }
          }
        }

        .chat-message-column {
          display: flex;
          flex-direction: column;
          align-items: flex-start;

          // 纯图片/纯视频不套聊天气泡底色，只保留媒体自身的圆角。
          &.is-media-only .chat-message-box {
            padding: 0;
            border-radius: 0;
            background-color: transparent;
            overflow: visible;
          }

          &.has-media-blocks {
            --chat-mixed-image-width: 150px;
            --chat-mixed-text-max-width: calc(var(--chat-mixed-image-width) * 2.5);
            max-width: min(
              70%,
              calc(var(--chat-mixed-text-max-width) + 20px)
            );

            .chat-message-text {
              max-width: var(--chat-mixed-text-max-width);
            }
          }
        }

        .chat-receive-message {
          .chat-message-box {
            .chat-message-text {
              max-width: 100%;
              box-sizing: border-box;
              overflow-wrap: anywhere;
              word-break: break-word;
              padding: 0;
              background-color: transparent;
              position: relative;

              p {
                margin: 0;
                overflow-wrap: anywhere;
                word-break: break-word;
              }

              .text2 {
                color: #df8461;
              }

              .text-bold {
                font-weight: 700;
              }

              .text-emphasis {
                color: #df8461;
              }

              &.is-masked-text > p {
                filter: blur(5px);
                -webkit-filter: blur(5px);
                transform: translateZ(0);
                user-select: none;
              }

              .masked {
                position: absolute;
                height: 100%;
                top: 0;
                left: 0;
                right: 0;
                background: rgba(0, 0, 0, 0.2);
                border-radius: 8px;
                backdrop-filter: blur(5px);
                -webkit-backdrop-filter: blur(5px);
                display: flex;
                align-items: center;
                justify-content: center;
                .get_pro {
                  font-size: 14px;
                  color: #FFBD58;
                  background: #000000;
                  border-radius: 100px;
                  padding: 2px 14px;
                }
              }
            }

            .chat-message-image {
              width: 150px;
              margin-top: 1%;
              position: relative;
              // 锁定时图片用了 filter: blur()，模糊会向外溢出；
              // 这里裁掉容器外沿，避免出现一圈向外扩散的光晕。
              overflow: hidden;
              border-radius: 8px;

              img {
                width: 150px;
                border-radius: 8px;
                display: block;
              }

              .image-pro-overlay {
                position: absolute;
                inset: 0;
                z-index: 2;
                display: flex;
                flex-direction: column;
                gap: 0.25rem;
                align-items: center;
                justify-content: center;
                border-radius: 8px;
                // 不用 backdrop-filter：部分浏览器会把遮罩裁成一条，出现上半截发黑、
                // 下半截才模糊的断层。模糊直接作用在图片本身，遮罩只负责压暗和放锁。
                background: rgba(0, 0, 0, 0.18);

                .image-pro-lock {
                  color: #fff;
                  font-size: 34px;
                  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));
                }

              }

              &.is-paid-locked img {
                filter: blur(8px);
                // 稍微放大，让模糊后的透明边缘落在容器外，再由 overflow 裁掉。
                transform: scale(1.08);
              }

              .img-lock {
                position: absolute;
                width: 100%;
                height: 100%;
                border-radius: 8px;
                top: 0;
                left: 0;
                background: rgba(0, 0, 0, 0.2);
                backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
              }
            }

            .ai_task {
              width: 150px;
              aspect-ratio: 176 / 256;
              position: relative;

              img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: 8px;
              }
              video {
                width: 150px;
                border-radius: 8px;
              }

              .make_it_move {
                position: absolute;
                bottom: 10px;
                left: 50%;
                transform: translateX(-50%);
                display: flex;
                align-items: center;
                background: #00000078;
                padding: 5px 10px;
                border-radius: 100px;
                backdrop-filter: blur(11px);
                img {
                  width: 22px;
                  height: 22px;
                }
                span {
                  font-size: 12px;
                  font-weight: 600;
                  white-space: nowrap;
                  margin-left: 4px;
                }
              }
            }

            .spicy_pro {
              margin-top: 8px;
              font-size: 12px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding: 9px 20px;
              border-radius: 100px;
              background: #00000080;
              backdrop-filter: blur(20px);
              .lft {
                .lft_f_img {
                  width: 5px;
                  height: 5px;
                }
                .lft_r_img {
                  width: 10px;
                  height: 10px;
                  margin: 0 4px;
                }
              }
              .rgt {
                display: flex;
                align-items: center;
                color: #FFBD58;
              }
            }
          }

          .re-btns {
            width: 100%;
            display: flex;
            flex-direction: row;
            align-items: center;
            align-self: stretch;
            gap: 4px;
            margin-top: 8px;
            padding: 0 2px;
            box-sizing: border-box;

            .re-btns-left {
              display: flex;
              align-items: center;
              gap: 4px;
            }

            .re-like {
              width: 22px;
              height: 22px;
              display: flex;
              align-items: center;
              justify-content: center;
              background-color: #3b3148;
              border-radius: 50%;

              svg {
                transition: fill 0.2s ease, stroke 0.2s ease;
              }
            }

            .re-btns-right {
              display: flex;
              align-items: center;
              gap: 4px;
              margin-left: auto;

              &:dir(rtl) {
                margin-left: 0;
                margin-right: auto;
              }
            }

            .re-btn {
              width: 22px;
              height: 22px;

              img {
                max-width: 100%;
                max-height: 100%;
              }
            }

            .continue-btn {
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 16px;
              color: #ffffff;
              background-color: #3b3148;
              border-radius: 50%;
            }
          }
        }

        .chat-message-ts {
          text-align: center;
          color: #9f9f9f;
          font-size: 12px;
          margin-bottom: 20px;
        }

        .chat-system-notice {
          text-align: center;
          color: #b3a6bf;
          font-size: 13px;
          margin: 16px auto;
          padding: 6px 16px;
          width: fit-content;
          max-width: 80%;
          border-radius: 100px;
          background: rgba(130, 110, 254, 0.15);
        }

        .user_msg {
          position: relative;
          height: auto;
          .chat-send-message {
            min-width: 0;
            max-width: 70%;
            padding: 10px;
            background-color: rgba(255, 255, 255, 0.2);
            border-radius: 8px;
            cursor: pointer;
            overflow-wrap: anywhere;
            white-space: pre-wrap;
            box-sizing: border-box;
          }
          .recall-box {
            position: absolute;
            top: calc(100% + 8px);
            right: 0;
            z-index: 10;
            min-width: 92px;
            padding: 6px 0;
            background-color: #3b3148;
            border-radius: 8px;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
            &:dir(rtl) {
              right: auto;
              left: 0;
            }
            .recall-item {
              padding: 8px 18px;
              font-size: 14px;
              line-height: 1;
              color: #ffffff;
              text-align: center;
              white-space: nowrap;
              &:hover {
                background-color: rgba(255, 255, 255, 0.08);
              }
            }
          }
          .msg_err {
            color: red;
            margin-left: 10px;
            font-size: 18px;
            flex-shrink: 0;
            &:dir(rtl) {
              margin-left: 0;
              margin-right: 10px;
            }
          }

        }
        .user_gift{
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;

          margin-left: auto;
          margin-right: 3%;
          margin-bottom: 50px;

          &:dir(rtl) {
            margin-left: 3%;
            margin-right: auto;
          }
          padding: 10px;
          background-color: rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          img{
            width: 100px;
            height: 100px;
          }
        }

        .chat-message-loading-box {
          width: 95%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: flex-start;

          .character-avatar {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            object-fit: cover;
            object-position: center top;
            margin-right: 10px;

            &:dir(rtl) {
              margin-right: 0;
              margin-left: 10px;
            }
          }

          .chat-message-loading {
            height: 40px;
            display: flex;
            align-items: center;
            width: 120px;
            background-color: rgba(255, 255, 255, 0.2);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;

            img {
              width: 32px;
              height: 32px;
              max-width: 100%;
              max-height: 100%;
              filter: brightness(0) invert(1);
              animation: chat-message-loading-pulse 1.1s ease-in-out infinite;
            }
          }
        }

        @keyframes chat-message-loading-pulse {
          0%,
          100% {
            opacity: 0.65;
            transform: scale(0.9);
          }

          50% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .chat-message-loading img {
            animation: none;
          }
        }

        .show-right-btn {
          position: absolute;
          top: 15px;
          // left: -44px;
          right: 10px;
          width: 40px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin: 0;
          padding: 0;
          border: 0;
          border-radius: 8px;
          background: transparent;
          cursor: pointer;
          // border: 3px solid white;
          z-index: 99;
          transform: translateZ(0);

          &:dir(rtl) {
            right: auto;
            left: 10px;
          }

          &:hover,
          &:focus-visible {
            background: rgba(255, 255, 255, 0.08);
          }

          &:focus-visible {
            outline: 2px solid #ffef63;
            outline-offset: 2px;
          }
        }
      }

      .chat-footer-wrapper {
        position: relative;
        z-index: 2;
        width: 100%;
        margin-top: auto;
        padding-top: 12px;
        padding-bottom: 6px;
        box-sizing: border-box;
        background: transparent;

        .chat-download-banner {
          width: 97%;
          margin: 8px auto 0;
          border-radius: 12px;
          overflow: hidden;
        }

        .chat-message-idea {
          position: relative;
          isolation: isolate;
          width: fit-content;
          max-width: calc(100% - clamp(24px, 8vw, 120px));
          margin: 0 auto 8px 3px;
          padding: clamp(8px, 1.5vw, 18px);
          box-sizing: border-box;
          border: 1px solid rgba(165, 108, 255, 0.38);
          border-radius: clamp(16px, 2vw, 22px);
          background: linear-gradient(145deg, rgba(35, 20, 62, 0.86), rgba(13, 8, 27, 0.92));
          box-shadow: 0 18px 42px rgba(3, 1, 12, 0.58), 0 0 26px rgba(126, 61, 211, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.07);
          -webkit-backdrop-filter: blur(24px) saturate(125%);
          backdrop-filter: blur(24px) saturate(125%);

          &::before {
            position: absolute;
            top: 0;
            left: 12%;
            right: 12%;
            height: 1px;
            content: '';
            background: linear-gradient(90deg, transparent, rgba(238, 218, 255, 0.72), transparent);
            pointer-events: none;
          }

          .idea-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            min-height: 42px;
            padding: 0 2px 12px;
            border-bottom: 1px solid rgba(157, 102, 226, 0.2);
          }

          .idea-title {
            display: flex;
            align-items: center;
            min-width: 0;
            gap: 9px;
            color: #fff;
            font-size: clamp(15px, 1.25vw, 17px);
            font-weight: 600;
            line-height: 1.3;
            text-shadow: 0 1px 6px rgba(35, 13, 60, 0.5);

            .idea-title-icon {
              width: 34px;
              height: 34px;
              flex: 0 0 34px;
              filter: drop-shadow(0 0 7px rgba(166, 111, 255, 0.58));
            }

            .idea-title-icon.footer-image-icon--inspiration {
              background-image: linear-gradient(135deg, #38bdf8 0%, #67e8f9 42%, #e879f9 74%, #f472b6 100%);
              -webkit-mask-image: url('@/assets/pic/chat/Inspiration.png');
              mask-image: url('@/assets/pic/chat/Inspiration.png');
              -webkit-mask-position: center;
              mask-position: center;
              -webkit-mask-repeat: no-repeat;
              mask-repeat: no-repeat;
              -webkit-mask-size: contain;
              mask-size: contain;
            }
          }

          .idea-hint {
            display: block;
            min-width: 0;
            max-width: min(42vw, 360px);
            overflow: hidden;
            color: rgba(205, 186, 230, 0.7);
            font-size: clamp(11px, 0.85vw, 13px);
            font-weight: 400;
            text-overflow: ellipsis;
            white-space: nowrap;

            .idea-hint-text {
              display: inline-block;
              max-width: 100%;
              white-space: nowrap;
            }

            &.is-scrolling {
              text-overflow: clip;

              .idea-hint-text {
                max-width: none;
                padding-inline-start: 0;
                animation: idea-hint-marquee 5s linear infinite alternate;
              }
            }
          }

          .idea-refresh {
            flex: none;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            padding: 0;
            border: 1px solid rgba(166, 112, 246, 0.3);
            border-radius: 12px;
            background: rgba(38, 20, 69, 0.82);
            color: #eadcff;
            transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;

            svg {
              width: 21px;
              height: 21px;
            }

            &:hover:not(:disabled),
            &:focus-visible {
              border-color: rgba(206, 168, 255, 0.8);
              background: rgba(92, 52, 143, 0.78);
              box-shadow: 0 0 16px rgba(157, 89, 255, 0.3);
              outline: none;
            }

            &:focus-visible {
              outline: 2px solid #ffef63;
              outline-offset: 2px;
            }

            &:disabled {
              cursor: default;
              opacity: 0.58;
            }

            &.is-loading svg {
              animation: inspiration-refresh-rotate 1s linear infinite;
            }
          }

          .idea-loading {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 110px;
            color: #d9bfff;
          }

          .idea-loading-spinner {
            width: 30px;
            height: 30px;
            border: 3px solid rgba(218, 191, 255, 0.2);
            border-top-color: #c084fc;
            border-right-color: #8b5cf6;
            border-radius: 50%;
            animation: inspiration-refresh-rotate 0.8s linear infinite;
          }

          .idea-list {
            min-width: 0;
          }

          .idea-item {
            display: grid;
            grid-template-columns: 44px minmax(0, 1fr) 44px;
            align-items: center;
            gap: 12px;
            min-width: 0;
            margin-top: 12px;
            // padding: 10px;
            border: 1px solid rgba(151, 101, 218, 0.26);
            border-radius: 15px;
            background: rgba(29, 17, 50, 0.78);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.025);
            transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;

            &:hover {
              border-color: rgba(179, 121, 255, 0.62);
              background: rgba(51, 29, 79, 0.88);
              box-shadow: 0 8px 18px rgba(7, 2, 20, 0.28), 0 0 16px rgba(133, 73, 220, 0.14);
              transform: translateY(-1px);
            }
          }

          .idea-action {
            flex: 0 0 44px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 44px;
            min-height: 44px;
            padding: 0;
            border-radius: 11px;
            cursor: pointer;
            transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;

            svg {
              width: 20px;
              height: 20px;
            }

            &:focus-visible {
              outline: 2px solid #ffef63;
              outline-offset: 2px;
            }
          }

          .idea-edit {
            border: 1px solid rgba(181, 145, 240, 0.32);
            background: rgba(115, 71, 174, 0.24);
            color: #d9bfff;

            &:hover {
              border-color: rgba(213, 180, 255, 0.7);
              background: rgba(136, 86, 201, 0.45);
              color: #fff;
            }
          }

          .idea-copy {
            align-self: center;
            flex: 1 1 auto;
            min-width: 0;
            max-width: 100%;
            color: #f8f5ff;
            font-size: clamp(13px, 1vw, 15px);
            font-weight: 500;
            line-height: 1.5;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
          }

          .idea-italic {
            color: #c9a9ea;
            font-style: italic;
          }

          .idea-dialogue {
            color: #f8f5ff;
            font-style: normal;
          }

          .idea-send {
            border: 1px solid rgba(192, 132, 252, 0.82);
            background: linear-gradient(145deg, rgba(126, 67, 202, 0.9), rgba(78, 37, 137, 0.95));
            color: #fff;
            box-shadow: 0 0 15px rgba(151, 87, 235, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.14);

            &:hover:not(:disabled) {
              border-color: rgba(235, 213, 255, 0.98);
              background: linear-gradient(145deg, rgba(157, 89, 235, 0.98), rgba(97, 48, 166, 0.98));
              box-shadow: 0 0 20px rgba(171, 100, 255, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.2);
              transform: translateY(-1px);
            }

            &:disabled {
              cursor: default;
              opacity: 0.52;
            }
          }
        }

        @media (max-width: 767px) {
          .chat-message-idea {
            width: fit-content;
            max-width: calc(100% - 16px);
            margin-bottom: 4px;
            padding: 10px;
            border-radius: 16px;

            .idea-header {
              gap: 8px;
              padding-bottom: 9px;
            }

            .idea-title {
              gap: 6px;
              font-size: 14px;

              .idea-title-icon {
                width: 30px;
                height: 30px;
                flex-basis: 30px;
              }
            }

            .idea-hint {
              max-width: 42vw;
              font-size: 10px;
            }

            .idea-hint.is-scrolling .idea-hint-text {
              animation-name: idea-hint-marquee;
            }

            .idea-refresh,
            .idea-action {
              width: 42px;
              min-height: 42px;
              flex-basis: 42px;
            }

            .idea-item {
              grid-template-columns: 42px minmax(0, 1fr) 42px;
              gap: 7px;
              margin-top: 9px;
              padding: 7px;
              border-radius: 12px;
            }

            .idea-copy {
              font-size: 12px;
              line-height: 1.4;
            }
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .chat-message-idea {
            .idea-item,
            .idea-action,
            .idea-refresh,
            .footer-image-icon--inspiration {
              transition: none;
            }

            .idea-item:hover,
            .idea-send:hover:not(:disabled) {
              transform: none;
            }

            .idea-refresh.is-loading svg,
            .idea-loading-spinner,
            .idea-hint-text {
              animation: none;
            }
          }
        }

        .model-container {
          position: absolute;
          z-index: 100;
          width: 240px;
          background-color: #2e2738;
          bottom: 130px;
          left: 55px;
          padding: 5px;
          border-radius: 10px;

          &:dir(rtl) {
            left: auto;
            right: 55px;
          }

          .model-item {
            width: 100%;
            display: flex;
            align-items: center;
            .model-item-img {
              width: 70px;
              height: 70px;
              background-image: url('@/assets/pic/model-bg.png');
              background-size: 100% 100%;
              background-repeat: no-repeat;
              display: flex;
              align-items: center;
              justify-content: center;

              img {
                max-width: 40%;
                max-height: 40%;
              }
            }

            .model-item-right {
              .model-item-title {
              }

              .model-item-sub {
                color: #e4dcf4;
                font-size: 12px;
              }
            }
          }
        }

        .chat-footer {
          --footer-tool-size: clamp(34px, calc(3vw + 12px), 44px);
          --footer-icon-size: clamp(16px, calc(1.2vw + 10px), 20px);
          --footer-tool-gap: clamp(6px, 0.65vw, 10px);
          --footer-model-width: clamp(60px, 8vw, 154px);


          --footer-input-height: clamp(48px, calc(4vw + 20px), 58px);
          --footer-send-size: clamp(36px, calc(3vw + 16px), 44px);
          --footer-star-size: clamp(32px, calc(2.5vw + 18px), 40px);
          --footer-reset-width: clamp(44px, calc(4vw + 20px), 56px);
          --footer-edge-distance: clamp(12px, 1.2vw, 20px);
          width: 100%;
          margin-bottom: env(safe-area-inset-bottom, 0px);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;

          .chat-footer-header {
            white-space: nowrap;
            width: calc(100% - var(--footer-edge-distance));
            min-height: var(--footer-tool-size);
            display: flex;
            flex-wrap: wrap;
            align-content: center;
            align-items: center;
            column-gap: var(--footer-tool-gap);
            row-gap: var(--footer-tool-gap);
            padding: 0;
            box-sizing: border-box;
            overflow-x: auto;
            touch-action: pan-x pan-y;
            -webkit-overflow-scrolling: touch;
            overscroll-behavior-x: contain;
            padding-top:4px;
            cursor: grab;

            &:dir(rtl) {
              padding-inline: 0;
            }

            &::-webkit-scrollbar,
            &::-webkit-scrollbar:horizontal {
              display: none;
            }

            .footer-header-item {
              position: relative;
              display: inline-flex;
              flex: 0 0 var(--footer-tool-size);
              width: var(--footer-tool-size);
              height: var(--footer-tool-size);
              align-items: center;
              justify-content: center;
              gap: clamp(5px, 0.5vw, 8px);
              padding: 0;
              border: 1px solid rgba(158, 126, 255, 0.34);
              border-radius: clamp(11px, 0.9vw, 14px);
              color: #dcd3ff;
              background: linear-gradient(145deg, rgba(42, 28, 76, 0.8), rgba(17, 12, 34, 0.92));
              box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 22px rgba(5, 2, 18, 0.16);
              box-sizing: border-box;
              cursor: pointer;
              appearance: none;
              -webkit-backdrop-filter: blur(12px);
              backdrop-filter: blur(12px);
              transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;

              &.footer-model-item {
                flex: 0 1 auto;
                width: fit-content;
                min-width: var(--footer-model-width);
                max-width: calc(100vw - 32px);
                gap: clamp(4px, 0.5vw, 8px);
                padding-inline: clamp(8px, 1vw, 14px);
                justify-content: flex-start;
              }

              &:hover,
              &:focus-visible,
              &.is-active {
                color: #fff;
                border-color: rgba(173, 140, 255, 0.86);
                background: linear-gradient(145deg, rgba(92, 65, 157, 0.72), rgba(29, 18, 58, 0.96));
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 0 22px rgba(124, 92, 252, 0.24);
                outline: none;
                transform: translateY(-1px);
              }

              &.is-disabled {
                opacity: 0.48;
                filter: saturate(0.55);
                cursor: default;
                pointer-events: none;
              }
            }

            .footer-raster-icon {
              width: var(--footer-icon-size);
              height: var(--footer-icon-size);
              flex: 0 0 var(--footer-icon-size);
              display: block;
              background-color: #a98cff;
              background-position: center;
              background-repeat: no-repeat;
              background-size: contain;
              -webkit-mask-position: center;
              -webkit-mask-repeat: no-repeat;
              -webkit-mask-size: contain;
              mask-position: center;
              mask-repeat: no-repeat;
              mask-size: contain;
            }

            .footer-inspiration-loading {
              width: var(--footer-icon-size);
              height: var(--footer-icon-size);
              flex: 0 0 var(--footer-icon-size);
              border: 2px solid rgba(220, 211, 255, 0.25);
              border-top-color: #a855f7;
              border-right-color: #f472b6;
              border-radius: 50%;
              animation: footer-icon-spin 0.8s linear infinite;
            }

            .footer-image-icon--inspiration {
              background-image: linear-gradient(135deg, #38bdf8 0%, #67e8f9 42%, #e879f9 74%, #f472b6 100%);
              -webkit-mask-image: url('@/assets/pic/chat/Inspiration.png');
              mask-image: url('@/assets/pic/chat/Inspiration.png');

              &.is-loading {
                border: 2px solid rgba(218, 191, 255, 0.28);
                border-top-color: #d9bfff;
                border-right-color: #8b5cf6;
                border-radius: 50%;
                background-image: none;
                animation: footer-icon-spin 0.8s linear infinite;
              }
            }

            .footer-image-icon--model {
              background-image: linear-gradient(135deg, #a855f7 0%, #8b5cf6 58%, #f43f5e 100%);
              -webkit-mask-image: url('@/assets/pic/chat/model.png');
              mask-image: url('@/assets/pic/chat/model.png');
            }

            .footer-image-icon--picture {
              background-image: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
              -webkit-mask-image: url('@/assets/pic/chat/picture.png');
              mask-image: url('@/assets/pic/chat/picture.png');
            }

            .footer-image-icon--video {
              background-image: linear-gradient(135deg, #facc15 0%, #fbbf24 100%);
              -webkit-mask-image: url('@/assets/pic/chat/video.png');
              mask-image: url('@/assets/pic/chat/video.png');
            }

            .footer-image-icon--gift {
              background-image: linear-gradient(135deg, #f472b6 0%, #fb7185 100%);
              -webkit-mask-image: url('@/assets/pic/chat/Gifts.png');
              mask-image: url('@/assets/pic/chat/Gifts.png');
            }

            .footer-image-icon--story {
              background-image: linear-gradient(135deg, #9333ea 0%, #a855f7 55%, #fbbf24 100%);
              -webkit-mask-image: url('@/assets/pic/chat/Stories.png');
              mask-image: url('@/assets/pic/chat/Stories.png');
            }

            .footer-create-item {
              background: linear-gradient(145deg, #241a42 0%, #1f1635 52%, #130d24 100%);
              border-color: rgba(192, 132, 252, 0.38);
            }

            .footer-model-item .footer-raster-icon {
              width: var(--footer-icon-size);
              height: var(--footer-icon-size);
              flex-basis: var(--footer-icon-size);
            }

            .footer-plus-symbol {
              color: transparent;
              background: linear-gradient(145deg, #ffffff 0%, #e9d5ff 46%, #c084fc 100%);
              -webkit-background-clip: text;
              background-clip: text;
              filter: drop-shadow(0 0 5px rgba(192, 132, 252, 0.55));
              font-size: clamp(18px, calc(1.1vw + 13px), 22px);
              font-weight: 300;
              line-height: 1;
              transform: translateY(-6%);
            }

            .footer-line-icon {
              width: 25px;
              height: 25px;
              flex: 0 0 25px;
              fill: none;
              stroke: currentColor;
              stroke-width: 1.7;
              stroke-linecap: round;
              stroke-linejoin: round;
              filter: drop-shadow(0 0 5px rgba(157, 126, 255, 0.22));
            }

            .footer-spark-icon {
              width: 27px;
              height: 27px;
              stroke-width: 1.5;
            }

            .footer-spinner-icon {
              animation: footer-icon-spin 1s linear infinite;
            }

            .footer-model-loading {
              width: 14px;
              height: 14px;
              flex: 0 0 14px;
              border: 2px solid rgba(220, 211, 255, 0.25);
              border-top-color: #a855f7;
              border-right-color: #f472b6;
              border-radius: 50%;
              animation: footer-icon-spin 0.8s linear infinite;
            }

            .footer-model-label {
              flex: 0 1 auto;
              width: auto;
              min-width: 0;
              max-width: calc(100vw - 90px);
              overflow: hidden;
              color: currentColor;
              font-size: clamp(11px, calc(0.8vw + 8px), 13px);
              font-weight: 600;
              letter-spacing: 0.01em;
              line-height: 1.2;
              white-space: nowrap;
              text-overflow: ellipsis;
            }

            .footer-chevron-icon {
              margin-inline-start: auto;
              width: clamp(8px, 0.7vw, 10px);
              height: clamp(6px, 0.5vw, 8px);
              flex: 0 0 clamp(8px, 0.7vw, 10px);
              fill: none;
              stroke: currentColor;
              stroke-width: 1.6;
              stroke-linecap: round;
              stroke-linejoin: round;
              opacity: 0.75;
            }
          }

          @keyframes footer-icon-spin {
            to {
              transform: rotate(360deg);
            }
          }

          .chat-input-box {
            width: calc(100% - var(--footer-edge-distance));
            min-height: var(--footer-input-height);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: clamp(8px, calc(1vw + 4px), 14px);
            box-sizing: border-box;

            .chat-restart {
              display: flex;
              flex: 0 0 var(--footer-reset-width);
              width: var(--footer-reset-width);
              height: var(--footer-reset-width);
              min-height: var(--footer-reset-width);
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: clamp(2px, 0.3vw, 4px);
              padding: clamp(3px, 0.4vw, 6px) clamp(2px, 0.25vw, 4px);
              border: 1px solid rgba(151, 119, 239, 0.34);
              border-radius: 14px;
              color: #a99dc5;
              background: linear-gradient(145deg, rgba(42, 28, 76, 0.56), rgba(17, 12, 34, 0.68));
              cursor: pointer;
              appearance: none;
              transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;

              &:hover,
              &:focus-visible {
                color: #eee8ff;
                border-color: rgba(150, 117, 239, 0.32);
                background: rgba(103, 75, 174, 0.16);
                outline: none;
              }

              &:focus-visible {
                outline: 2px solid #ffef63;
                outline-offset: 2px;
              }

              .reset-line-icon {
                width: clamp(18px, 1.6vw, 24px);
                height: clamp(18px, 1.6vw, 24px);
                fill: none;
                stroke: currentColor;
                stroke-width: 1.7;
                stroke-linecap: round;
                stroke-linejoin: round;
              }

              .restart-text {
                font-size: clamp(10px, 0.7vw, 11px);
                line-height: 1.1;
                white-space: nowrap;
              }
            }

            .chat-enter-box {
              position: relative;
              flex: 1 1 auto;
              min-width: 0;
              height: var(--footer-input-height);
              min-height: 0;
              border: 1px solid rgba(151, 119, 239, 0.35);
              border-radius: clamp(20px, calc(2vw + 14px), 30px);
              background: linear-gradient(135deg, rgba(25, 18, 48, 0.96), rgba(15, 10, 30, 0.96));
              display: flex;
              align-items: center;
              gap: clamp(8px, calc(1vw + 4px), 14px);
              padding: clamp(3px, 0.4vw, 6px) clamp(12px, calc(1.2vw + 8px), 12px);
              box-sizing: border-box;
              box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 28px rgba(4, 2, 14, 0.2);
              transition: border-color 0.25s ease, box-shadow 0.25s ease;

              &:focus-within {
                border-color: rgba(164, 128, 255, 0.84);
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 3px rgba(124, 92, 252, 0.12), 0 0 28px rgba(124, 92, 252, 0.2);
              }

              .chat-star-text {
                width: var(--footer-star-size);
                height: var(--footer-star-size);
                flex: 0 0 var(--footer-star-size);
                display: flex;
                align-items: center;
                justify-content: center;
                border: 0;
                border-radius: 50%;
                color: #fff;
                background: #bba5ff;
                cursor: pointer;
                appearance: none;
                transition: color 0.2s ease, background-color 0.2s ease, filter 0.2s ease;

                &:hover,
                &:focus-visible {
                  color: #f2edff;
                  background: rgba(124, 92, 252, 0.16);
                  filter: drop-shadow(0 0 8px rgba(124, 92, 252, 0.5));
                  outline: none;
                }

                &:focus-visible {
                  outline: 2px solid #ffef63;
                  outline-offset: 2px;
                }

                .identity-star-text {
                  color: currentColor;
                  font-size: clamp(20px, 1.6vw, 26px);
                  font-weight: 500;
                  line-height: 1;
                  transform: translateY(20%);
                }
              }

              .chat-enter-input {
                display: flex;
                align-items: center;
                height: 100%;
                flex: 1 1 auto;
                min-width: 0;
                padding: 0;
                box-sizing: border-box;

                .form-control {
                  align-self: center;
                  margin: 0;
                  padding-left: 0;
                  padding-right: 0;
                  text-align: start;
                }

                textarea {
                  display: block;
                  width: 100%;
                  min-width: 0;
                  min-height: 0;
                  height: calc(var(--footer-input-height) - 14px);
                  max-height: 150px;
                  margin: 0;
                  box-sizing: border-box;
                  padding: calc((var(--footer-input-height) - 14px - 1.4em) / 2) 0;
                  border: none;
                  outline: none;
                  resize: none;
                  overflow-y: auto;
                  background: transparent;
                  color: #f7f3ff;
                  font: inherit;
                  font-size: clamp(0.875rem, calc(0.25vw + 0.8rem), 1rem);
                  line-height: 1.4;
                  white-space: pre-wrap;

                  &::placeholder {
                    color: #9489ac;
                    opacity: 1;
                  }

                  &:dir(rtl) {
                    text-align: right;
                  }
                }
              }

              .chat-enter-btn {
                width: var(--footer-send-size);
                height: var(--footer-send-size);
                flex: 0 0 var(--footer-send-size);
                display: flex;
                align-items: center;
                justify-content: center;
                border: 0;
                border-radius: 50%;
                color: #fff;
                background: linear-gradient(135deg, #7c5cfc, #9061f9);
                box-shadow: 0 8px 20px rgba(124, 92, 252, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.2);
                cursor: pointer;
                appearance: none;
                transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease, filter 0.2s ease;

                &:hover:not(.is-disabled) {
                  transform: translateY(-1px) scale(1.03);
                  box-shadow: 0 10px 24px rgba(124, 92, 252, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.24);
                }

                &:active:not(.is-disabled) {
                  transform: scale(0.97);
                }

                &:focus-visible {
                  outline: 2px solid #ffef63;
                  outline-offset: 3px;
                }

                &.is-disabled {
                  opacity: 0.54;
                  filter: saturate(0.7);
                  box-shadow: 0 5px 14px rgba(50, 31, 117, 0.2);
                }

                .send-plane-icon {
                  width: clamp(22px, 1.75vw, 27px);
                  height: clamp(22px, 1.75vw, 27px);
                  fill: none;
                  stroke: currentColor;
                  stroke-width: 1.8;
                  stroke-linecap: round;
                  stroke-linejoin: round;
                  transform: translate(-1px, 1px);
                }
              }
            }
          }

          .chat-footer-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 18px;
            width: calc(100% - var(--footer-edge-distance));
            min-height: 18px;
            padding: 0;
            box-sizing: border-box;
          }

          .chat-tips {
            min-width: 0;
            margin: 0;
            color: rgba(188, 177, 203, 0.62);
            font-size: 12px;
            line-height: 1.2;
            text-align: start;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;

            .disclaimer-dot {
              color: #7c5cfc;
              font-size: 11px;
              margin-inline-end: 5px;
            }
          }

          .chat-shortcuts {
            display: flex;
            flex: 0 0 auto;
            align-items: center;
            gap: 7px;
            color: rgba(188, 177, 203, 0.6);
            font-size: 11px;
            white-space: nowrap;

            kbd {
              padding: 2px 6px;
              border: 1px solid rgba(139, 111, 216, 0.3);
              border-radius: 5px;
              color: #cfc2ee;
              background: rgba(30, 21, 57, 0.8);
              box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.28);
              font: inherit;
              font-size: 10px;
              letter-spacing: 0.02em;
            }

            .shortcut-separator {
              color: rgba(170, 151, 204, 0.46);
            }
          }
        }

        .ai_pop {
          width: 100%;
          background: #1B1C21;
          border-radius: 16px 16px 0 0;
          padding: 20px 0 32px 16px;
          h3 {
            font-size: 16px;
            color: #EBEBEB;
            font-weight: 600;
          }
          p {
            font-size: 14px;
            color: #AEAEAE;
          }
          .ai_close {
            width: 16px;
            height: 16px;
            display: block;
            margin-left: auto;
            margin-right: 16px;
            cursor: pointer;
          }
          .ai_photo {
            width: 100%;
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 10px;
            overflow-x: auto;
            min-height: 160px;
            user-select: none;
            padding-right: 10px;
            padding-bottom: 10px;
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            /* 横向滚动条整体 */
            &::-webkit-scrollbar {
              height: 6px;
            }

            /* 滑块轨道 */
            &::-webkit-scrollbar-track {
              background: rgba(255, 255, 255, 0.05);
              border-radius: 3px;
            }

            /* 滑块本体 */
            &::-webkit-scrollbar-thumb {
              background-color: rgba(255, 255, 255, 0.2);
              border-radius: 3px;
              transition: background-color 0.3s;
            }

            /* 悬停效果 */
            &::-webkit-scrollbar-thumb:hover {
              background-color: rgba(255, 255, 255, 0.4);
            }

            .ai_item {
              display: flex;
              flex-direction: column;
              align-items: center;
              .ai-image-wrap {
                position: relative;
                width: 109px;
                height: 162px;
                border-radius: 10px;
                overflow: hidden;
                background: #292832;
              }
              .ai-image-skeleton {
                position: absolute;
                inset: 0;
                z-index: 3;
                background: linear-gradient(100deg, #292832 25%, #3a3945 40%, #292832 55%);
                background-size: 200% 100%;
                animation: ai-image-skeleton-shimmer 1.4s ease-in-out infinite;
                opacity: 1;
                transition: opacity 0.2s ease;
                pointer-events: none;
                &.is-hidden {
                  opacity: 0;
                }
              }
              .custom_img {
                position: absolute;
                inset: 0;
                z-index: 1;
                width: 100%;
                height: 100%;
                object-fit: cover;
                aspect-ratio: 109 / 162;
                pointer-events: auto;
                -webkit-user-drag: none;
                user-drag: none;
                border-radius: 10px;
                opacity: 0;
                transition: opacity 0.2s ease;
                &.is-loaded {
                  opacity: 1;
                }
                &:hover {
                  border: 2px solid #9d74fe;
                }
              }
              .video-poster {
                z-index: 2;
              }
              .action-video {
                z-index: 1;
              }
              @keyframes ai-image-skeleton-shimmer {
                0% { background-position: 100% 0; }
                100% { background-position: -100% 0; }
              }
              .coins_price {
                position: absolute;
                top: 0;
                right: 0;
                // 图片(z-index:1)、视频封面(2)、骨架屏(3)都是定位元素：
                // 角标不写 z-index 会被它们盖住，表现为「图片加载完角标就消失」
                z-index: 4;
                pointer-events: none;
                display: flex;
                align-items: center;
                background: linear-gradient(110.22deg, rgba(167, 98, 215, 0.64) 19.66%, rgba(62, 49, 126, 0.64) 76.69%);
                border-top-right-radius: 10px;
                border-bottom-left-radius: 10px;
                padding: 1px;
                img {
                  width: 14px;
                  height: 14px;
                }
                span {
                  font-size: 12px;
                  color: #FFFFFF;
                  font-weight: 600;
                  margin-left: 4px;
                }
              }
              .item_span {
                margin-top: 14px;
                font-size: 14px;
                padding: 2px 10px;
                background: #FFFFFF1A;
                border-radius: 100px;
                white-space: nowrap;
                max-width: 100px;
                overflow: hidden;
                position: relative;
                .text {
                  display: inline-block;
                  white-space: nowrap;
                }
                &.scroll {
                  .text {
                    display: inline-block;
                    padding-left: 100%; /* 从右侧进入 */
                    animation: scroll-left linear infinite;
                    animation-duration: 5s;
                  }
                }
              }

              @keyframes scroll-left {
                0% {
                  transform: translateX(0%);
                }
                100% {
                  transform: translateX(-120%);
                }
              }

              .try_video {
                position: absolute;
                bottom: 10px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0,0,0,.3);
                padding:4px 15px;
                border-radius: 100px;
                display: flex;
                align-items: center;
                white-space: nowrap;
                gap: 5px;
                img {
                  width: 20px;
                  height: 20px;
                }
                span {
                  font-size: 12px;
                  color: #FFFFFF;
                  font-weight: 600;
                }
              }

            }
            .ai_loading {
              width: 30px;
              height: 30px;
            }
          }
        }

        .giftPop{
          width: 100%;
          display: flex;

          flex-direction: column;
          background: url("@/assets/images/Gift/header-back.png");
          background-size: cover;
          background-repeat: no-repeat;
          background-position: top;
          border-radius: 30px 30px 0 0;
          padding: 20px 0 5px 0;
        }

        .reviewPop {
          width: 100%;
          display: flex;
          flex-direction: column;
        }
      }

      .chat-footer-mobel {
        bottom: 30px;
      }

      @media (max-width: 767px) {
        .chat-footer {
          --footer-tool-size: 34px;
          --footer-icon-size: clamp(16px, 6vw, 20px);
          --footer-tool-gap: clamp(5px, 1.8vw, 7px);
          --footer-model-width: clamp(96px, 28vw, 124px);
          --footer-input-height: clamp(44px, 13vw, 52px);
          --footer-send-size: 36px;
          --footer-star-size: clamp(30px, 9vw, 36px);
          --footer-reset-width: clamp(44px, 12vw, 50px);
          gap: var(--footer-tool-gap);
          padding-inline: 0;

          .chat-footer-header,
          .chat-input-box,
          .chat-footer-meta {
            width: calc(100% - 16px);
          }

          .chat-footer-header {
            min-height: var(--footer-tool-size);
            gap: var(--footer-tool-gap);
            padding-inline: 4px;

            .footer-header-item {
              flex-basis: var(--footer-tool-size);
              width: var(--footer-tool-size);
              height: var(--footer-tool-size);
              border-radius: clamp(10px, 3vw, 12px);

              &:not(.footer-model-item) {
                flex-shrink: 0;
              }

              &.footer-model-item {
                width: fit-content;
                min-width: var(--footer-model-width);
                max-width: calc(100vw - 24px);
                padding-inline: clamp(8px, 2.5vw, 10px);
              }

              .footer-raster-icon {
                width: var(--footer-icon-size);
                height: var(--footer-icon-size);
                flex-basis: var(--footer-icon-size);
              }

              .footer-model-item .footer-raster-icon {
                width: var(--footer-icon-size);
                height: var(--footer-icon-size);
                flex-basis: var(--footer-icon-size);
              }

              .footer-plus-symbol {
                font-size: clamp(18px, 5vw, 22px);
              }

              .footer-model-label {
                font-size: clamp(11px, 3.4vw, 13px);
              }
            }
          }

          .chat-input-box {
            min-height: var(--footer-input-height);
            gap: var(--footer-tool-gap);

            .chat-restart {
              justify-content: center;
              gap: 0;
            }

            .chat-enter-box {
              min-height: var(--footer-input-height);
              border-radius: clamp(20px, 6vw, 24px);
              padding-inline: clamp(4px, 1.4vw, 5px);

              .chat-star-text {
                width: var(--footer-star-size);
                height: var(--footer-star-size);
                flex-basis: var(--footer-star-size);

                .identity-star-text {
                  font-size: clamp(24px, 7vw, 27px);
                }
              }

              .chat-enter-input {
                display: flex;
                align-items: center;
                padding-inline: 0;

                textarea {
                  height: calc(var(--footer-input-height) - 14px);
                  padding: calc((var(--footer-input-height) - 14px - 1.4em) / 2) 0;
                  font-size: clamp(21px, 5.2vw, 26px);
                  line-height: 1.4;
                }
              }

              .chat-enter-btn {
                width: var(--footer-send-size);
                height: var(--footer-send-size);
                flex-basis: var(--footer-send-size);

                .send-plane-icon {
                  width: clamp(21px, 6vw, 23px);
                  height: clamp(21px, 6vw, 23px);
                }
              }
            }
          }

          .chat-footer-meta {
            gap: 8px;
            padding-inline: 4px;

            .chat-shortcuts {
              display: none;
            }
          }
        }
      }
    }

    .chat-isBleow {
      ::-webkit-scrollbar:horizontal {
        width: 0;
        height: 0;
        display: none;
      }

      ::-webkit-scrollbar {
        width: 0;
        height: 0;
        display: none;
      }
    }

    .chat-default {
      width: 100%;
      height: 100%;
      background-color: #1a1523;
      // padding: 80px 120px;
      position: relative;
      overflow: hidden;

      .right-btn {
        width: 32px;
        height: 32px;
        top: 5px;
        left: 0;
        position: absolute;

        &:dir(rtl) {
          left: auto;
          right: 0;
        }

        img {
          max-width: 100%;
          max-height: 100%;
        }
      }

      .chat-default-title {
        font-size: 30px;
        font-weight: bold;
        padding-left: 10%;
        margin-top: 10%;

        &:dir(rtl) {
          padding-left: 0;
          padding-right: 10%;
        }

        img {
          width: 20px;
          height: 20px;
        }
      }

      .chat-hot-container {
        width: 80%;
        height: 300px;
        background-color: #2a2037;
        border-radius: 20px;
        margin-top: 100px;
        margin-left: auto;
        margin-right: auto;
        display: flex;
        align-items: center;
        justify-content: space-around;
        padding: 10px 5px;
        overflow-x: auto;

        .chat-hot-box {
          width: 23%;
          height: 100%;
          border-radius: 8px;
          gap: 0px;
          position: relative;

          .pic {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 16px;
          }

          .mask {
            width: 100%;
            height: 60%;
            border-radius: 16px;
            background: linear-gradient(to bottom, rgba(0, 0, 0, 0), #302e3b);
          }

          > div {
            width: 100%;
            height: 156px;
            padding: 16px 12px 16px 12px;
            position: absolute;
            z-index: 9;
            bottom: 0;
            left: 0;

            &:dir(rtl) {
              left: auto;
              right: 0;
            }

            .title {
              color: white;
              font-size: 18px;
              text-overflow: ellipsis;
              overflow: hidden;
            }

            .tags {
              height: 24px;
              display: flex;
              flex-wrap: wrap;
              margin: 10px 0;
              color: #c5c5c5;
              overflow: hidden;

              > div {
                background-color: rgba(0, 0, 0, 0.18);
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                padding: 4px;
                border-radius: 4px;
                margin-right: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 24px;
                word-spacing: nowrap;

                &:dir(rtl) {
                  margin-right: 0;
                  margin-left: 8px;
                }
              }
            }

            .desc {
              width: 100%;
              font-size: 14px;
              color: rgba(255, 255, 255, 0.75);
              line-height: 1.5;
              -webkit-line-clamp: 3;
              // backdrop-filter: blur(8px);
              // background-color: rgba(0, 0, 0, 0.4);
              // -webkit-backdrop-filter: blur(8px);
              padding: 0 5px;
            }
          }
        }
      }

      .chat-hot-btn {
        width: 200px;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
        background: linear-gradient(to right, #9d74fe, #814fff);
        font-size: 20px;
        margin-left: auto;
        margin-right: auto;
        margin-top: 160px;
        font-weight: 500;
      }

      ::-webkit-scrollbar:horizontal {
        width: 0;
        height: 0;
        display: none;
      }

      ::-webkit-scrollbar {
        width: 0;
        height: 0;
        display: none;
      }
    }

  .right-sidebar {
    flex: 0 0 320px !important;
    width: 320px !important;
    max-width: 320px !important;
    min-width: 0 !important;
    height: 100dvh;
    position: relative;
    box-sizing: border-box;

    .right-sidebar-wrap {
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    .slimscroll {
      height: 100%;
    }

    .scroll-area {
      height: 100%;
      overscroll-behavior: contain;
    }

    // 竖向滚动条固定在侧栏右边缘（左到右语言下不应出现在左边）
    &:dir(ltr) {
      :deep(.ps__rail-y) {
        right: 0 !important;
        left: auto !important;
      }

      :deep(.ps__thumb-y) {
        right: 2px;
        left: auto;
      }
    }
  }

  // 手机（<768）人物侧栏全屏覆盖，避免左侧聊天内容和上方按钮露出。
  // 平板/窄桌面（768–1024）仍作为右侧栏参与布局，打开时由 JS 收起左侧会话列表腾出空间。
  @media (max-width: 767px) {
    .right-sidebar.right-sidebar-mobel {
      position: fixed !important;
      inset: 0 !important;
      z-index: 9999 !important;
      display: block !important;
      width: 100vw !important;
      max-width: none !important;
      min-width: 0 !important;
      height: 100dvh !important;
      margin: 0 !important;
      padding: 0 !important;
      transform: none !important;
      box-sizing: border-box;

      .right-sidebar-wrap,
      .right-sidebar-wrap .slimscroll,
      .right-sidebar-wrap .scroll-area,
      .right-sidebar-wrap .ps {
        width: 100% !important;
        min-width: 0 !important;
        height: 100% !important;
      }

      .sidebar-body {
        width: 100% !important;
        max-width: none !important;
      }

      &:dir(rtl) {
        right: auto;
        left: 0;
      }
    }
  }

  .right-sidebar-middle-mobel {
    padding: 0 !important;
  }
  // .drawer-leave-to {
  //   transform: translateX(100%);
  // }

  .progress-mask {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    background: rgba(0, 0, 0, .0);
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 8px;

    .progress-text {
      margin-top: 40px;
      color: white;
      font-size: 14px;
      font-weight: bold;
      margin-bottom: 8px;
    }

    .progress-bar-bg {
      width: 80%;
      height: 6px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 3px;
      overflow: hidden;

      .progress-bar-fill {
        height: 100%;
        background: #9d74fe;
        border-radius: 3px;
        transition: width 0.3s ease;
      }
    }
  }

  .error-mask {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.0);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 8px;

    .error-text {
      margin-top: 60px;
      color: #ff4d4f;
      font-size: 12px;
      margin-bottom: 10px;
      font-weight: bold;
      text-align: center;
      line-height: 1.2;
    }

    .retry-btn {
      display: flex;
      align-items: center;
      background: rgba(255, 255, 255, 0.2);
      padding: 4px 10px;
      border-radius: 14px;
      cursor: pointer;

      img {
        width: 14px !important;
        height: 14px !important;
        margin-right: 4px;
      }

      span {
        color: white;
        font-size: 12px;
      }

      &:hover {
        background: rgba(255, 255, 255, 0.3);
      }
    }
  }
  }

  /* ---------- 创建入口弹窗：复制此角色 / 创建新角色 / 取消 ---------- */
  .chat-create-dialog-mask {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(15, 6, 23, 0.72);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .chat-create-dialog {
    width: 320px;
    max-width: 100%;
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    background: #20182e;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  }

  .chat-create-dialog-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .chat-create-dialog-btn {
    width: 100%;
    min-height: 52px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: none;
    border-radius: 14px;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.3;
    color: #fff;
    cursor: pointer;
    transition: background-color 0.2s ease, opacity 0.2s ease, transform 0.2s ease;

    &:active {
      transform: scale(0.98);
    }

    // 复制此角色：次级按钮，半透明底
    &.is-copy {
      background: rgba(255, 255, 255, 0.1);
    }

    &.is-copy:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    // 创建新角色：主操作，用主题紫和上面拉开层级
    &.is-create {
      background: linear-gradient(135deg, #826efe, #a48bff);
    }

    &.is-create:hover {
      opacity: 0.9;
    }
  }

  /* 复制按钮旁的 100 钻石价格提示 */
  .chat-create-dialog-price {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 4px 10px;
    flex: none;
    border: 1px solid rgba(255, 255, 255, 0.55);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.04);
    color: #ffd995;
    font-size: 14px;
    font-weight: 600;
    line-height: 1;

    img {
      width: 16px;
      height: 16px;
      display: block;
      flex: none;
    }
  }

  // 取消单独一行，加一条分隔线弱化处理
  .chat-create-dialog-footer {
    padding-top: 14px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  .chat-create-dialog-cancel {
    width: 100%;
    min-height: 46px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 14px;
    background: transparent;
    color: #bba9d8;
    font-size: 15px;
    cursor: pointer;
    transition: color 0.2s ease, background-color 0.2s ease;

    &:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.06);
    }
  }

  .chat-create-dialog-fade-enter-active,
  .chat-create-dialog-fade-leave-active {
    transition: opacity 0.2s ease;
  }

  .chat-create-dialog-fade-enter-from,
  .chat-create-dialog-fade-leave-to {
    opacity: 0;
  }

  @media (max-width: 767px) {
    .chat-create-dialog {
      width: 100%;
      padding: 16px;
      border-radius: 18px;
    }

    .chat-create-dialog-btn {
      min-height: 48px;
    }
  }
</style>

<style lang="scss" scoped>
  /* 右侧人物栏是 .chat-content-container 的兄弟节点（模板里在其闭合之后），
     所以不能写在容器嵌套里，必须单独用顶层选择器约束宽度。 */
  .right-sidebar {
    flex: 0 0 320px !important;
    width: 320px !important;
    max-width: 320px !important;
    min-width: 0 !important;
    height: 100dvh;
    position: relative;
    box-sizing: border-box;
    background: #21152a;

    .right-sidebar-wrap,
    .slimscroll,
    .scroll-area {
      width: 100%;
      height: 100%;
    }
  }

  /* 手机 / 平板：右侧栏全屏覆盖 */
  @media (max-width: 1024px) {
    .right-sidebar-mobile-back {
      position: absolute;
      top: calc(env(safe-area-inset-top, 0px) + 12px);
      left: 12px;
      z-index: 10001;
      width: 40px;
      height: 40px;
      padding: 8px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.45);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(6px);

      &:dir(rtl) {
        left: auto;
        right: 12px;
      }

      svg {
        width: 100%;
        height: 100%;
      }
    }

    // 只有手机（<768）的人物侧栏全屏覆盖；平板/窄桌面（768–1024）仍作为右侧栏参与布局。
    .right-sidebar.right-sidebar-mobel {
      position: fixed !important;
      inset: 0 !important;
      z-index: 9999 !important;
      display: block !important;
      flex: none !important;
      width: 100vw !important;
      max-width: none !important;
      min-width: 0 !important;
      height: 100dvh !important;
      margin: 0 !important;
      padding: 0 !important;
      transform: none !important;
      box-sizing: border-box;

      .right-sidebar-wrap,
      .right-sidebar-wrap .slimscroll,
      .right-sidebar-wrap .scroll-area,
      .right-sidebar-wrap .ps,
      .sidebar-body {
        width: 100% !important;
        min-width: 0 !important;
        height: 100% !important;
      }
    }

    // 手机：和剧场右侧栏一致的弹层动效，整块面板从右侧滑入/滑出，同时淡入淡出。
    // 基础规则是 transform: none !important，所以这里的位移也要 !important，
    // 并用多个 class 提高优先级（规则写在基础规则之后，同级时后写生效）。
    .right-sidebar.right-sidebar-mobel.drawer-enter-active,
    .right-sidebar.right-sidebar-mobel.drawer-leave-active {
      transition:
        transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1),
        opacity 200ms ease;
    }

    .right-sidebar.right-sidebar-mobel.drawer-enter-from,
    .right-sidebar.right-sidebar-mobel.drawer-leave-to {
      opacity: 0;
      transform: translateX(100%) !important;
    }

    .right-sidebar.right-sidebar-mobel.drawer-enter-from:dir(rtl),
    .right-sidebar.right-sidebar-mobel.drawer-leave-to:dir(rtl) {
      transform: translateX(-100%) !important;
    }

    @media (prefers-reduced-motion: reduce) {
      .right-sidebar.drawer-enter-active,
      .right-sidebar.drawer-leave-active {
        transition: none;
      }
    }
  }

  // 平板/桌面：侧栏是布局里的一列，用宽度展开/收起（和剧场宽屏侧栏一致）。
  // 不能整块位移 —— 否则会把聊天内容一起挤出屏幕。
  // 手机（<768）在上面单独用滑入/滑出，这里的规则不能影响它。
  @media (min-width: 768px) {
    .right-sidebar.drawer-enter-active,
    .right-sidebar.drawer-leave-active {
      overflow: hidden;
      transition:
        width 300ms cubic-bezier(0.22, 0.61, 0.36, 1),
        flex-basis 300ms cubic-bezier(0.22, 0.61, 0.36, 1),
        opacity 200ms ease;
    }

    .right-sidebar.drawer-enter-from,
    .right-sidebar.drawer-leave-to {
      width: 0 !important;
      flex-basis: 0 !important;
      opacity: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .right-sidebar.drawer-enter-active,
      .right-sidebar.drawer-leave-active {
        transition: none;
      }
    }
  }

</style>

<style lang="scss">
  /* 这段不要加 scoped */
  .right-sidebar .ps {
    height: 100%;
  }

  .el-overlay-dialog {
    top: auto !important;
  }
  @media (max-width: 480px) {
    .el-overlay-dialog {
      top: 0 !important;
    }
  }

  // 确认弹窗（ElMessageBox）teleport 到 body，默认 z-index 只有 2000 左右，
  // 手机上会被全屏右侧人设栏（z-index: 9999）盖住，必须抬到其之上。
  .el-overlay.is-message-box {
    z-index: 10000 !important;
  }

  // 全屏 loading（侧栏里的解锁全部 / Make it Move）同样挂到 body，会被侧栏盖住。
  .el-loading-mask.is-fullscreen {
    z-index: 10000 !important;
  }

  // 轻提示（ElMessage）也 teleport 到 body，需高于全屏侧栏和上面的弹框，
  // 否则侧栏里「复制成功」等提示会被盖住，看起来像点击没反应。
  .el-message {
    z-index: 10001 !important;
  }

  // 图片预览（vue-easy-lightbox）自带 z-index: 9998，手机上会被全屏右侧人设栏
  // （z-index: 9999）压住，点了相簿图片看起来「没反应」。组件已 teleport 到 body，
  // 这里再把它抬到侧栏之上。
  .vel-modal {
    z-index: 10000 !important;
  }

  // 用户消息操作弹窗（teleport 到 body，需全局样式）
  .msg-action-popup {
    position: fixed;
    z-index: 9999;
    min-width: 110px;
    background: #080808;
    border-radius: 10px;
    box-shadow: 0 4px 16px rgba(123, 3, 188, 0.4);
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 2px;

    .msg-action-item {
      padding: 8px 14px;
      border-radius: 8px;
      color: #ebebeb;
      font-size: 14px;
      white-space: nowrap;
      text-align: center;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }

      &.msg-action-recall {
        color: #ff6b6b;
      }
    }
  }

  .message-edit-overlay {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0, 0, 0, 0.55);
  }

  .message-edit-dialog {
    width: min(100%, 520px);
    padding: 20px;
    border-radius: 12px;
    background: #2e2738;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
  }

  .message-edit-textarea {
    display: block;
    width: 100%;
    min-height: 160px;
    box-sizing: border-box;
    padding: 12px;
    border: 1px solid #81758f;
    border-radius: 8px;
    outline: none;
    background: #1b1820;
    color: #fff;
    font: inherit;
    resize: vertical;
  }
  .message-edit-textarea:focus {
    border-color: #9d74fe;
  }

  .message-edit-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 16px;

    button {
      padding: 8px 18px;
      border: 0;
      border-radius: 6px;
      color: #fff;
      cursor: pointer;

      &:disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
    }

    .message-edit-cancel {
      background: #62586d;
    }

    .message-edit-save {
      background: #8c63df;
    }
  }

  @keyframes idea-hint-marquee {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(var(--idea-hint-shift, -100%));
    }
  }

  @keyframes inspiration-refresh-rotate {
    to {
      transform: rotate(360deg);
    }
  }
</style>
