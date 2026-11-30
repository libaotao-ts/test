<template>
  <!-- 真正的创建和修改oc人物信息的区域 -->
  <div class="create-center">
    <!-- 侧边栏 -->
    <side-menu class="sidebar-menu"></side-menu>

    <div class="create-center-container" :class="[isBleow ? 'create-center-container-bleow' : '']">
      <div class="top-message">
        <button type="button" class="top-back pointer" @click="safeBack()" :aria-label="$t('common.back')">
          <img src="@/assets/pic/back-arrow.png" alt="" />
        </button>
      </div>
      <div class="create-hero">
        <h1>{{ $t(isPersona ? 'create.personaBannerTitle' : 'create.bannerTitle') }}</h1>
        <p>{{ $t(isPersona ? 'create.personaBannerSubtitle' : 'create.bannerSubtitle') }}</p>
      </div>
      <!-- 填写进度：下滑时吸顶显示，回到顶部时回到标题下方正常排列 -->
      <div
        ref="progressWrapRef"
        class="create-progress-wrap"
        :class="{ 'is-stuck': progressStuck }"
      >
        <div class="create-progress" :aria-label="$t('create.progressLabel')">
          <span
            v-for="(completed, index) in sectionProgress"
            :key="index"
            :class="{ active: completed }"
          ></span>
        </div>
      </div>
      <!-- 创造盒子 -->
      <div class="create-center-box">
        <section class="form-card basic-card">
          <div class="form-section-heading">
            <span class="section-number">01</span>
            <div><h2>{{ $t(isPersona ? 'create.personaBasicInfo' : 'create.characterBasicInfo') }}</h2></div>
          </div>

        <div class="basic-fields">
        <!-- 角色名 -->
        <div class="basic-field name-field">
          <div class="create-title">
            <div class="create-text">{{ isPersona ? $t('create.personaName') : $t('create.characterName') }}<span class="required-mark" aria-hidden="true">*</span></div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <div class="create-input">
            <input
              type="text"
              :placeholder="$t(isPersona ? 'create.personaNamePlaceholder' : 'create.characterNamePlaceholder')"
              class="form-control"
              maxlength="50"
              v-model="name"
            />
            <div class="name-input-tools">
              <button
                type="button"
                class="random-name-btn pointer"
                @click="randomizeName"
              >
                <img src="@/assets/images/create/dice.png" alt="" />
              </button>
              <div class="input-count">{{ name ? name.length : 0 }}/50</div>
            </div>
          </div>
        </div>

        <!-- 角色年龄 -->
        <div class="basic-field age-field">
          <div class="create-title">
            <div class="create-text">{{ $t('create.characterAge') }}</div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <div class="create-input" :class="{ 'has-error': ageError }">
            <input
              type="number"
              :placeholder="isBleow ? $t('create.characterAge') : $t('create.agePlaceholder')"
              class="form-control"
              min="18"
              max="150"
              v-model="age"
              :aria-invalid="Boolean(ageError)"
            />
          </div>
          <div v-if="ageError" class="age-error" role="alert">{{ ageError }}</div>
        </div>

        <!-- 角色性别 -->
        <div class="basic-field gender-field">
          <div class="create-title">
            <div class="create-text gender-heading-text">
              <span>{{ $t('create.gender') }}</span>
              <!-- <small>({{ $t('create.genderImmutableHint') }})</small> -->
              <span class="required-mark" aria-hidden="true">*</span>
            </div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <div class="create-gender">
            <div
              v-for="option in genderOptions"
              :key="option.value"
              class="create-gender-item pointer"
              @click="gender = option.value"
            >
              <div class="doat" :class="gender === option.value ? 'active' : ''">
                <el-icon size="10" color="#000" v-if="gender === option.value"><Select /></el-icon>
              </div>
              <div class="gender-item-name">{{ option.label }}</div>
            </div>
          </div>
        </div>
        </div>

        </section>

        <!-- 图片视觉与上传 -->
        <section class="form-card visual-card">
          <div class="form-section-heading">
            <span class="section-number">02</span>
            <div><h2>{{ $t(isPersona ? 'create.personaPhotoFeature' : 'create.characterPhotoFeature') }}</h2></div>
          </div>
        <!-- 图片风格：角色和人设创建时可选，编辑时不显示；放在角色照片上方 -->
        <template v-if="!isEditMode && !isEdit && shouldShowImageStyle">
          <div class="create-title">
            <div class="create-text">{{ $t('aiCreation.style') }}<span class="required-mark" aria-hidden="true">*</span></div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <!-- 风格说明放在标题下面、图片卡片上面 -->
          <div class="create-tips create-style-tips">
            {{ $t('create.styleSelectionTips') }}
          </div>
          <div v-if="!styleOptionsLoaded" class="create-style-skeleton-list" aria-hidden="true">
            <div v-for="index in 4" :key="index" class="create-style-skeleton-item">
              <span class="create-style-skeleton-image"></span>
              <span class="create-style-skeleton-name"></span>
            </div>
          </div>
          <div v-else ref="styleListRef" class="create-style-list" role="listbox" :aria-label="$t('aiCreation.style')" @wheel="handleStyleWheel">
            <button
              v-for="style in availableStyles"
              :key="style.id"
              type="button"
              role="option"
              class="create-style-item pointer"
              :class="{ active: selectedStyleId === style.id }"
              :aria-selected="selectedStyleId === style.id"
              @click="selectedStyleId = style.id"
            >
              <img
                v-if="style.image"
                class="create-style-image"
                :src="style.image"
                alt=""
                loading="lazy"
              />
              <span v-else class="create-style-image create-style-image-fallback" aria-hidden="true">
                {{ style.name.slice(0, 1) }}
              </span>
              <span class="create-style-name">{{ style.name }}</span>
            </button>
          </div>
        </template>
        <!-- 照片必填标题：同时覆盖上传照片 / AI 生图 / 图生文区域 -->
        <div class="create-title photo-title-row">
          <div class="create-text">{{ isPersona ? $t('create.personaPhoto') : $t('create.characterPhoto') }}<span class="required-mark" aria-hidden="true">*</span></div>
          <img src="@/assets/pic/star.png" alt="" />
          <!-- 图生文入口：紧跟在「角色照片」标题后面 -->
          <button
            v-if="!isEdit"
            type="button"
            class="image-to-text-action"
            data-testid="image-to-text"
            :aria-label="t('create.imageToTextHint')"
            @click="openImageToText"
          >
            <span class="generate-with-ai-icon" aria-hidden="true">✦</span>
            {{ t('create.imageToTextHint') }}
          </button>
        </div>
        <!-- <div class="create-info">
          {{ $t('create.photoFormatTips') }}
        </div> -->
        <div class="create-tips">
          {{ $t('create.uploadPolicyTips') }}
        </div>
        <div class="create-photo" :class="[isBleow ? 'create-photo-mobel' : '']">
         <!-- <div class="create-photo-group">
          <div>cover</div>
          <div
            class="create-select-item pointer"
            @click="onPhotoClick('cover')"
            :class="[isBleow ? 'create-photo-bleow' : '']"
          >
            <div class="cover-img" v-if="cover"><img :src="cover" alt="" @error="handleMediaError" /></div>
            <div class="default-photo" v-else>
              <div class="upload-icon"><img src="@/assets/pic/upload.png" alt="" /></div>
              <div class="default-photo-text">{{ $t('create.setCoverImage') }}</div>
            </div>
          </div>
         </div> -->
         <div class="create-photo-group">
          <!-- <div>avatar</div> -->
          <div
            class="create-select-item pointer"
            @click="onPhotoClick('avatar')"
            :class="[isBleow ? 'create-photo-bleow' : '']"
          >
            <div class="avatar-img" v-if="avatar"><img :src="avatar" alt="" @error="handleMediaError" /></div>
            <div class="default-photo" v-else-if="!photoGenerating && !photoFailed">
              <div class="upload-icon"><img src="@/assets/pic/upload.png" alt="" /></div>
              <div class="default-photo-text">{{ $t('create.setAvatarImage') }}</div>
            </div>
            <!-- AI 生图中：只在该图片框内显示加载，不阻塞其它操作 -->
            <div class="photo-generating" v-if="photoGenerating">
              <img src="@/assets/pic/loading2.svg" alt="" />
              <!-- 接口返回 progress 时才显示，拿不到就不显示（不显示假的 0%） -->
              <span v-if="photoProgress > 0" class="generating-progress">{{ photoProgress }}%</span>
              <span>{{ $t('create.generatingPhoto') }}</span>
            </div>
            <!-- AI 生图失败：停止轮询，等待用户手动重试 -->
            <!-- 点击只绑在图标和文字上，不再整块覆盖层吞点击：点框里其它地方会冒泡到
                 外层 onPhotoClick，用户可以改成自己上传（钻石不足时重试注定失败，
                 必须给他另一条出路，否则这一页只能刷新重来） -->
            <div class="photo-generating photo-retry" v-else-if="photoFailed">
              <div class="retry-icon pointer" @click.stop="retryCharacterPhoto">↻</div>
              <span class="pointer" @click.stop="retryCharacterPhoto">{{ $t('create.retryGenerate') }}</span>
            </div>
          </div>
          </div>
          <div class="create-photo-group">
            <!-- <div>AI</div>  -->
          <button
            v-if="!isEdit"
            type="button"
            class="create-select-item generate-with-ai"
            data-testid="generate-with-ai"
            @click="openAiCreation"
          >
            <span class="generate-with-ai-icon" aria-hidden="true">✦</span>
            <strong>{{ t('create.textToImage') }}</strong>
            <small>{{ t('create.textToImageHint') }}</small>
          </button>
          </div>
        </div>
        </section>

        <!-- 角色标签 -->
        <section class="form-card settings-card">
          <div class="form-section-heading">
            <span class="section-number">03</span>
            <div><h2>{{ $t(isPersona ? 'create.personaSettings' : 'create.characterSettings') }}</h2></div>
          </div>
        <!-- 标签必填标题 -->
        <div class="create-title">
          <div class="create-text">{{ isPersona ? $t('create.personaTags') : $t('create.characterTags') }}<span class="required-mark" aria-hidden="true">*</span></div>
          <img src="@/assets/pic/star.png" alt="" />
        </div>
        <!-- 标签说明放在卡片外，和「角色標籤」标题同一列 -->
        <div class="create-tags-title">
          {{ $t('create.tagsPrompt') }}
        </div>
        <div class="create-tags">
          <div class="create-tags-group">
            <div v-for="i in tags" :key="i" class="tags-group-item pointer">
              <el-icon @click="removeTag(i)">
                <CloseBold />
              </el-icon>
              {{ i }}
            </div>
          </div>
          <div class="create-tags-input">
            <input
              v-model="manualTag"
              type="text"
              class="tags-manual-input"
              maxlength="30"
              :placeholder="$t('create.tagsInputPlaceholder')"
              @keyup.enter="addManualTag"
            />
            <div class="tags-manual-add pointer" @click="addManualTag">{{ $t('create.addTag') }}</div>
          </div>
          <div class="create-tags-container" v-if="tagGroups.length">
            <!-- 分组标签页：种族 / 身份 / 关系 / 性格 / 故事 / 主题（数据来自创建模板接口） -->
            <div v-if="tagGroups.length" class="tag-category-tabs" role="tablist">
              <button
                v-for="(group, gi) in tagGroups"
                :key="group.type"
                type="button"
                role="tab"
                class="tag-category-tab pointer"
                :class="{ active: gi === activeTagGroupIndex }"
                :aria-selected="gi === activeTagGroupIndex"
                @click="selectTagGroup(gi)"
              >
                {{ group.type }}
              </button>
            </div>
              <div v-if="activeGroupTags.length" class="tag-chip-grid tag-chip-grid-measure" ref="tagMeasureRef" aria-hidden="true">
                <button
                  v-for="tag in activeGroupTags"
                  :key="tag"
                  type="button"
                  class="tag-chip"
                  tabindex="-1"
                >
                  {{ tag }}
                </button>
              </div>
              <div v-if="activeGroupTags.length" class="tag-chip-grid">
                <button
                  v-for="tag in visibleActiveGroupTags"
                  :key="tag"
                  type="button"
                  class="tag-chip pointer"
                  :class="{ active: tags.includes(tag) }"
                  :aria-pressed="tags.includes(tag)"
                  @click="clickTags(tag)"
                >
                  {{ tag }}
                </button>
              </div>
              <button
                v-if="activeGroupTags.length > collapsedTagCount"
                type="button"
                class="tag-group-more pointer"
                @click="toggleActiveGroupExpanded"
              >
              <span class="tag-group-more-line" aria-hidden="true"></span>
              <span class="tag-group-more-text">
                {{ activeTagGroupExpanded ? $t('create.showLess') : $t('create.showMore') }}
                <el-icon class="tag-group-more-icon" :class="{ expanded: activeTagGroupExpanded }">
                  <ArrowRightBold />
                </el-icon>
              </span>
              <span class="tag-group-more-line" aria-hidden="true"></span>
            </button>
          </div>
        </div>

        <!-- 角色介紹與開場白：一次根據上方設定生成兩個欄位；人设把按钮放到「簡介」标题行右侧 -->
        <div v-if="!isPersona" class="write-from-settings-header">
          <div class="write-from-settings-heading">
            <div class="write-from-settings-title">
              <div class="create-text">{{ $t('create.introAndOpening') }}</div>
              <img src="@/assets/pic/star.png" alt="" />
            </div>
            <p>{{ $t('create.writeFromSettingsHint') }}</p>
          </div>
          <button
            type="button"
            class="write-from-settings-btn pointer"
            @click="writeIntroAndGreeting"
          >
            <span class="write-from-settings-icon" aria-hidden="true">✦</span>
            <strong>{{ $t('create.writeFromSettings') }}</strong>
          </button>
        </div>
        <div class="create-title intro-title-row">
          <div class="create-text">{{ $t('create.intro') }}<span class="required-mark" aria-hidden="true">*</span></div>
          <img src="@/assets/pic/star.png" alt="" />
          <button
            v-if="isPersona"
            type="button"
            class="write-from-settings-btn intro-inline-write-btn pointer"
            @click="writeIntroAndGreeting"
          >
            <span class="write-from-settings-icon" aria-hidden="true">✦</span>
            <strong>{{ $t('create.writeFromSettings') }}</strong>
          </button>
        </div>
        <div class="create-aiwrite info-textarea" @click.stop="focusTextarea($event)">
          <el-input
            v-model="intro"
            type="textarea"
            :autosize="{ minRows: 5 }"
            :placeholder="$t('create.introPlaceholder')"
          />
          <!-- <div class="ai-write-btn pointer ai-writer" @click.stop="clickAiWrite('intro')">
            <span>{{ $t('create.aiWriter') }}</span>
          </div> -->
        </div>

        <!-- 开场白 / 背景故事 / 对话风格（人设模式下隐藏：人设不需要这三项） -->
        <template v-if="!isPersona">
          <!-- 开场语 -->
          <div class="create-title">
            <div class="create-text">{{ $t('create.opening') }}<span class="required-mark" aria-hidden="true">*</span></div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <div class="create-info" style="margin-bottom: 15px">
            {{ $t('create.openingGuide') }}
          </div>
          <div class="create-aiwrite" @click.stop="focusTextarea($event)">
            <el-input
              v-model="greeting"
              type="textarea"
              :autosize="{ minRows: 3 }"
              :placeholder="$t('create.openingPlaceholder')"
            />
            <!-- <div class="ai-write-btn pointer" @click.stop="clickAiWrite('greeting')">
              <span>{{ $t('create.aiWriter') }}</span>
            </div> -->
          </div>

          <!-- 背景故事 / 对话风格：非必填项收进可折叠的进阶设定 -->
          <button
            type="button"
            class="advanced-settings-toggle pointer"
            :aria-expanded="advancedSettingsExpanded"
            @click="advancedSettingsExpanded = !advancedSettingsExpanded"
          >
            <span class="advanced-settings-line" aria-hidden="true"></span>
            <span class="advanced-settings-label">{{ $t('create.advancedSettings') }}</span>
            <el-icon class="advanced-settings-icon" :class="{ expanded: advancedSettingsExpanded }">
              <ArrowRightBold />
            </el-icon>
            <span class="advanced-settings-line" aria-hidden="true"></span>
          </button>

          <template v-if="advancedSettingsExpanded">
            <!-- 背景故事 -->
          <div class="create-title">
            <div class="create-text">{{ $t('create.background') }}</div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <div class="create-aiwrite" @click.stop="focusTextarea($event)">
            <el-input
              v-model="background"
              type="textarea"
              :autosize="{ minRows: 3, maxRows: 8 }"
              :placeholder="$t('create.backgroundPlaceholder')"
            />
            <div class="ai-write-btn pointer" @click.stop="clickAiWrite('background')">
              <span>{{ $t('create.aiWriter') }}</span>
            </div>
          </div>

          <!-- 对话风格 -->
          <div class="create-title">
            <div class="create-text">{{ $t('create.dialogue') }}</div>
            <img src="@/assets/pic/star.png" alt="" />
          </div>
          <div class="create-aiwrite" @click.stop="focusTextarea($event)">
            <el-input
              v-model="dialogue"
              type="textarea"
              :autosize="{ minRows: 3, maxRows: 8 }"
              :placeholder="$t('create.dialoguePlaceholder')"
            />
            <div class="ai-write-btn pointer" @click.stop="clickAiWrite('dialogue')">
              <span>{{ $t('create.aiWriter') }}</span>
            </div>
          </div>
          </template>
        </template>

        </section>

        <!-- 创建按钮 -->
        <div class="create-bottom-btn" :style="bottomBarStyle">
          <!-- <div class="create-bottom-hint">
            {{ $t(isPersona ? 'create.personaBeforeSubmitHint' : 'create.characterBeforeSubmitHint') }}
          </div> -->
          <!-- 人设始终显示「设为预设人设」：编辑当前预设人设时保持选中且不可关闭，
               避免整块消失后底部栏只剩右侧按钮、看起来像少了一块 -->
          <div v-if="isPersona" class="create-bottom-persona-default-slot">
            <div class="create-bottom-persona-default">
              <div
                class="switch-box"
                :class="{
                  active: isDefaultPersona,
                  locked: isDefaultPersonaLocked,
                  checking: isCheckingPersonaDefault
                }"
                @click="toggleDefaultPersona"
              >
                <div class="switch-dot"></div>
              </div>
              <div class="create-bottom-persona-copy">
                <div class="visibility-name">{{ $t('persona.setDefaultLabel') }}</div>
                <small>{{ isDefaultPersonaLocked && !isEdit ? $t('persona.setDefaultLockedGuide') : $t('persona.setDefaultGuide') }}</small>
              </div>
            </div>
          </div>
          <div v-if="!isPersona && !isCloneFlow" class="create-bottom-visibility">
            <div
              class="create-visibility-item pointer"
              @click="isPublic = true"
            >
              <div class="visibility-doat" :class="isPublic ? 'active' : ''">
                <el-icon color="#000" v-if="isPublic"><Check /></el-icon>
              </div>
              <div class="visibility-name">{{ $t('create.visibilityPublic') }}</div>
            </div>
            <div
              class="create-visibility-item pointer"
              @click="isPublic = false"
            >
              <div class="visibility-doat" :class="isPublic ? '' : 'active'">
                <el-icon color="#000" v-if="!isPublic"><Check /></el-icon>
              </div>
              <div class="visibility-name">{{ $t('create.visibilityPrivate') }}</div>
            </div>
          </div>
          <div v-if="!isPersona && isCloneFlow" class="create-bottom-visibility create-bottom-visibility--clone">
            <div class="create-visibility-item is-fixed-private" :aria-label="$t('create.visibilityPrivate')">
              <div class="visibility-doat active">
                <el-icon color="#000"><Check /></el-icon>
              </div>
              <div class="visibility-name">{{ $t('create.visibilityPrivate') }}</div>
            </div>
          </div>
          <div class="create-bottom-actions">
            <div class="create-cancle-btn pointer" @click="cancle">{{ $t('create.cancel') }}</div>
            <div class="create-submit-btn pointer" @click="submit">
              {{ isEditMode ? $t('create.update') : isPersona ? $t('common.save') : $t('create.create') }} <span aria-hidden="true">→</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <ImgCorpper
    v-model:dialogVisibleCorpper="dialogVisibleCorpper"
    @confirm="imgConfirm"
    :imgUrl="imgUrl"
  ></ImgCorpper>
  <!-- 更换图片：裁剪 / 上传 -->
  <el-dialog
    v-model="showPhotoAction"
    width="320px"
    append-to-body
    class="photo-action-dialog"
    :show-close="true"
  >
    <div class="photo-action-list">
      <!-- 老图床（icdn1）的图不带 CORS，裁剪器读不到像素、只会裁出空白，
           所以那种图只给「上传图片」这一条路，不显示裁剪入口 -->
      <div
        v-if="!isCurrentPhotoUncroppable"
        class="photo-action-item pointer"
        @click="chooseCrop"
      >
        <el-icon><Crop /></el-icon>
        <span>{{ $t('create.cropImage') }}</span>
      </div>
      <div class="photo-action-item pointer" @click="chooseUpload">
        <el-icon><Upload /></el-icon>
        <span>{{ $t('create.uploadImage') }}</span>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import ImgCorpper from '@/components/mine/img-corpper.vue'
import { useSetFontSize } from '@/hook/useSetFontSize'
import { useCreateCharacterDraftStore } from '@/store/createCharacterDraft'
import { useCharacterInfo } from '@/store/info/index.ts'
import { useMainStore } from '@/store/main'
import { settingStore } from '@/store/notPresist'
import { MEDIA_TYPE } from '@/utils/aiCreation/aiCreationModels'
import { saveMediaToAiCreationHistory } from '@/utils/aiCreation/saveMediaToHistory'
import { addOcCharacter, createRawImageTask, getAiText, getCharacterCollection, getRawTaskStatus, queryCharacter, setUserNickname, switchChatProfile, updateOcCharacter, uploadImage, uploadImageGenerateText } from '@/utils/api'
import { getCachedCreatedImageTemplates, getCreatedImageTemplates } from '@/utils/createTemplateCache'
import { getCachedImageStyles, getImageStyles } from '@/utils/imageStyleCache'
import fakeTagGroups, { names } from './fake-tags'
import { base64ToFile, parseActionParams } from '@/utils/global'
import { isCompleteImageToTextResponse } from '@/utils/createImageToTextResponse'
import { takeImageToTextPrefill } from '@/utils/createImageToTextPrefill'
import { cacheDefaultPersonaId, clearPersonaListCache, markCharacterEdited, markPersonaEdited, readCachedDefaultPersonaId, refreshPersonaListCache } from '@/utils/chatPersona'
import { safeBackNavigate } from '@/utils/navigation-back'
import { getStorePath } from '@/utils/storeEntry'
import { writePersonaByConversation } from '@/utils/chatPersona'
import { createMediaRefreshGuard, getFailedImageUrl, isExpiringMediaUrl } from '@/utils/mediaUrl'
import { useFileDialog, useMediaQuery } from '@vueuse/core'
import { Crop, Upload } from '@element-plus/icons-vue'
import { ElLoading } from 'element-plus'
import { storeToRefs } from 'pinia'
import { computed, inject, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'

useSetFontSize()

const sectionProgress = computed(() => [
  Boolean(
    name.value.trim() &&
    gender.value &&
    // 空值和非数字文本（回填的 "Unknown" 之类，输入框里显示为空）都算「未填」，
    // 与 normalizeAgeValue 的提交口径保持一致
    (age.value === '' || Number.isNaN(Number(age.value)) ||
      (Number.isInteger(Number(age.value)) && Number(age.value) >= AGE_MIN && Number(age.value) <= AGE_MAX))
  ),
  Boolean(avatar.value || cover.value),
  Boolean(tags.value.length && intro.value.trim() && (isPersona.value || greeting.value.trim()))
])

const isBleow = useMediaQuery('(max-width: 767px)')

// 手机端键盘弹出时，Safari 会把 position: fixed 的底部栏顶到键盘上方，
// 并且随页面滚动上下跳（fixed 元素被按可视视口重新定位，用 transform
// 平移也不稳定）。这里改成：文本输入框聚焦（键盘弹出）期间直接隐藏底部栏，
// 键盘收起后恢复。视觉上它就固定在屏幕底部，不会浮到键盘上方。
const editableFocused = ref(false)
const syncEditableFocus = () => {
  const el = document.activeElement
  editableFocused.value = Boolean(el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'))
}
const bindKeyboardBar = () => {
  window.addEventListener('focusin', syncEditableFocus)
  window.addEventListener('focusout', syncEditableFocus)
}
const unbindKeyboardBar = () => {
  window.removeEventListener('focusin', syncEditableFocus)
  window.removeEventListener('focusout', syncEditableFocus)
  editableFocused.value = false
}
const bottomBarStyle = computed(() => (
  isBleow.value && editableFocused.value
    ? { opacity: '0', visibility: 'hidden', pointerEvents: 'none' }
    : {}
))

// 顶部填写进度吸顶：滚过标题区后固定到顶部，回到顶部时恢复原位置。
// 用 sticky 承担固定效果，这里只负责切换「吸顶后加底色」的状态类。
const progressWrapRef = ref(null)
const progressStuck = ref(false)
let progressStuckFrame = 0
const updateProgressStuck = () => {
  progressStuckFrame = 0
  const el = progressWrapRef.value
  if (!el) return
  progressStuck.value = el.getBoundingClientRect().top <= 0
}
const onProgressScroll = () => {
  if (progressStuckFrame) return
  progressStuckFrame = requestAnimationFrame(updateProgressStuck)
}
const route = useRoute()
const store = useCharacterInfo()
const mainStore = useMainStore()
const setStore = settingStore()
const draftStore = useCreateCharacterDraftStore()
const { user } = storeToRefs(mainStore)
const { cloneData, curClone } = storeToRefs(store)
const action = inject('actionDialog') // action弹窗
const router = useRouter()
const { t } = useI18n()

// 返回：离开的确认统一由 onBeforeRouteLeave 处理（避免和它重复弹两次）
const safeBack = () => {
  safeBackNavigate({
    router,
    route,
    defaultBasePath: 'create'
  })
}

const name = ref('')
const randomizeName = () => {
  if (!names.length) return
  name.value = names[Math.floor(Math.random() * names.length)]
}
const gender = ref('female')
const genderOptions = computed(() => [
  { value: 'female', label: t('create.female') },
  { value: 'male', label: t('create.male') },
  { value: 'non-binary', label: t('create.nonBinary') }
])
const age = ref('')
const imgUrl = ref('')
//用来存图片地址
const avatar = ref('')
const cover = ref('')
const intro = ref('')
const personality = ref('')
const background = ref('')
const dialogue = ref('')
const greeting = ref('')
const advancedSettingsExpanded = ref(false)
const tags = ref([])
const manualTag = ref('')
const isPublic = ref(true)
// 标签分组：由创建模板接口的 character_edit 下发（[{ type, data: [标签...] }]）
const tagGroups = ref([])
const activeTagGroupIndex = ref(0)
// 单个分组默认只展示前 N 个标签，点「更多」再展开
const TAG_GROUP_COLLAPSED_COUNT = 10
const activeTagGroupExpanded = ref(false)
const tagMeasureRef = ref(null)
const collapsedTagCount = ref(TAG_GROUP_COLLAPSED_COUNT)
const activeGroupTags = computed(() => tagGroups.value[activeTagGroupIndex.value]?.data || [])
const visibleActiveGroupTags = computed(() =>
  activeTagGroupExpanded.value
    ? activeGroupTags.value
    : activeGroupTags.value.slice(0, collapsedTagCount.value)
)

let tagResizeObserver
const updateCollapsedTagCount = async() => {
  await nextTick()
  const measureElement = tagMeasureRef.value
  if (!measureElement) return

  const availableWidth = measureElement.clientWidth
  const tagElements = Array.from(measureElement.children)
  let usedWidth = 0
  let count = 0
  const gap = Number.parseFloat(getComputedStyle(measureElement).columnGap) || 0

  for (const tagElement of tagElements) {
    const tagWidth = tagElement.getBoundingClientRect().width
    const nextWidth = count ? usedWidth + gap + tagWidth : tagWidth
    if (nextWidth > availableWidth) break
    usedWidth = nextWidth
    count += 1
  }

  // 容器极窄时至少保留一个标签，避免「更多」入口无法出现。
  collapsedTagCount.value = Math.max(1, count)
}
// 图片风格：数据来自 /v3/ai/userGeneratedImages（与 AI 创作页同一套配置）
const styleOptions = ref([])
const styleOptionsLoaded = ref(false)
const styleListRef = ref(null)
const selectedStyleId = ref('')

const handleStyleWheel = (event) => {
  const list = styleListRef.value
  if (!list || list.scrollWidth <= list.clientWidth) return
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
  if (!delta) return
  event.preventDefault()
  list.scrollLeft += delta
}
// 后端风格对象可能把示例图放在不同字段里，按常见字段名兜底读取
const STYLE_IMAGE_FIELDS = ['image', 'image_url', 'cover', 'thumbnail', 'thumb', 'preview', 'preview_url', 'picture', 'photo', 'img', 'src', 'url', 'avatar', 'icon']
const readStyleImage = (style) => {
  const url = STYLE_IMAGE_FIELDS
    .map((field) => style?.[field])
    .find((value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim()))
  return url ? url.trim() : ''
}
const normalizeStyleList = (payload) => {
  const root = payload?.data && typeof payload.data === 'object' && !Array.isArray(payload.data) && !payload.image_style
    ? payload.data
    : payload
  const list = Array.isArray(root?.image_style) ? root.image_style : []
  const genders = { 0: 'female', 1: 'male', 2: 'other', female: 'female', male: 'male', other: 'other', 'non-binary': 'other' }
  return list.flatMap((style) => {
    if (!style || typeof style !== 'object') return []
    const id = String(style.id ?? style.style_id ?? '').trim()
    const name = String(style.name ?? style.style_name ?? '').trim()
    if (!id || !name) return []
    const genderKey = String(style.gender ?? '').trim().toLowerCase()
    return [{ id, name, gender: genders[genderKey] || '', image: readStyleImage(style) }]
  })
}
// 同一风格的男女版本（以及个别重复项）会用相同 name 重复下发，界面上按名字去重
const uniqueStylesByName = (list) => {
  const seen = new Set()
  return list.filter((style) => {
    const key = style.name.trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
// 风格按性别区分（与 AI 创作页一致）；表单性别为空时展示全部（去重后）
const imageToTextActive = ref(route.query.mode === 'image-to-text')
const shouldShowImageStyle = computed(() => !imageToTextActive.value && route.query.mode !== 'image-to-text')

const availableStyles = computed(() => {
  const all = styleOptions.value
  const target = gender.value === 'non-binary' ? 'other' : gender.value
  if (!target) return uniqueStylesByName(all)
  const matched = uniqueStylesByName(all.filter((style) => style.gender === target))
  return matched.length ? matched : uniqueStylesByName(all)
})
// 性别切换或风格列表加载后，保证当前选择仍然有效（默认选第一个）
watch(availableStyles, (list) => {
  if (!list.some((style) => style.id === selectedStyleId.value)) {
    selectedStyleId.value = list[0]?.id || ''
  }
}, { immediate: true })
const dialogVisibleCorpper = ref(false)
const coverUrl = ref('')
const avatarUrl = ref('')
const isEdit = ref(false)
// 是否为人设（profile）：仅认本次路由意图，避免持久化的 curClone 残留影响新建 OC
// - ?action=persona：创建人设
// - ?action=edit 且被编辑对象是人设：编辑人设
const isPersona = computed(() => {
  const action = route.query.action
  if (action === 'persona') return true
  if (action === 'edit') return curClone.value?.entity_type === 'profile'
  return false
})
const isCloneFlow = computed(() =>
  String(route.query.source_type || '').toLowerCase() === 'clone' || route.query.action === 'clone'
)
// 当前操作的图片框：cover 封面 / avatar 头像
const activePhotoType = ref('')
// 是否显示「裁剪 / 上传」选择弹窗
const showPhotoAction = ref(false)
// 当前图片能不能裁剪：老图床（icdn1.emarachat.ai）不给 CORS 响应头，
// 页面 fetch 不下来、裁剪器的 canvas 也就拿不到像素（只会裁出空白），
// 所以那种图不给裁剪入口，只留「上传图片」。
// 复用 isExpiringMediaUrl 是刻意的：那一个 host 列表同时代表「会过期的签名图」
// 和「不能跨域读取的图」，两件事的判定源是同一个，新增 host 时只需要改一处。
const isCurrentPhotoUncroppable = computed(() => {
  const current = activePhotoType.value === 'cover'
    ? coverUrl.value || cover.value
    : avatarUrl.value || avatar.value
  return isExpiringMediaUrl(current)
})
// AI 生图中（只在该图片框内显示加载，不阻塞其它操作）
const photoGenerating = ref(false)
// AI 生图失败，等待用户手动重试（失败后不再自动请求接口）
const photoFailed = ref(false)
// 生图进度（0-100），来自轮询接口返回的 progress 字段；拿不到时保持 0 → 不显示
const photoProgress = ref(0)
// 组件是否已卸载：卸载后轮询立即退出，避免继续发请求或弹出不属于当前页面的弹窗
let isUnmounted = false
onUnmounted(() => {
  isUnmounted = true
  tagResizeObserver?.disconnect()
  unbindKeyboardBar()
  window.removeEventListener('scroll', onProgressScroll)
  if (progressStuckFrame) cancelAnimationFrame(progressStuckFrame)
  progressStuckFrame = 0
})
// 是否设为默认人设：创建时默认打开；编辑时按被编辑人设当前的状态初始化
// （在 setup 里就定好，避免首帧先按「默认打开」渲染、随后再闪一下）
const isDefaultPersona = ref(
  route.query.action === 'edit' && curClone.value?.entity_type === 'profile'
    ? Boolean(curClone.value?.is_default)
    : true
)
// 「用户是否已有人设」查询中：结果未知前不让用户改开关，
// 否则查询返回「没有已有人设」时会把开关锁死在一个「关闭」的状态上
const isCheckingPersonaDefault = ref(false)
// 用户是否已经有其它人设：没有的话这是第一个人设，强制作为默认人设、不可关闭
const hasExistingPersona = ref(true)
// 首次创建人设：开关锁死为「默认人设」
// 编辑的本来就是当前预设人设：也锁死（不能把预设关掉），但界面上保持选中状态
const isDefaultPersonaLocked = computed(() =>
  isPersona.value && (
    (!isEdit.value && !hasExistingPersona.value) ||
    (isEdit.value && editingPersonaIsDefault.value)
  )
)

// 正在编辑的人设「原本」是不是默认人设：只用来决定「设为默认人设」这块要不要显示。
// 不能用开关状态 isDefaultPersona —— 那是用户正在编辑的值，一打开开关这块就会自己消失。
const editingPersonaIsDefault = computed(() => {
  const source = curClone.value || cloneData.value
  if (!source) return false
  if (source.is_default) return true
  // 列表接口可能不返回 is_default：用本地缓存的默认人设 id 兜底，
  // 否则编辑当前预设人设时开关会显示成关闭。
  const sourceId = String(source.uuid || '')
  return Boolean(sourceId && readCachedDefaultPersonaId() === sourceId)
})

const toggleDefaultPersona = () => {
  // 锁定态（第一个人设）与查询期间都不响应点击
  if (isDefaultPersonaLocked.value || isCheckingPersonaDefault.value) return
  isDefaultPersona.value = !isDefaultPersona.value
}

// 锁定态与开关状态必须一致：任何时候只要锁死，就回执为「默认人设」，
// 避免出现「已锁定却没选中默认」的矛盾状态
watch(isDefaultPersonaLocked, (locked) => {
  if (locked) isDefaultPersona.value = true
})

// 创建人设时的默认值：默认打开「设为默认人设」；
// 并查询是否已有人设，用于决定开关能否关闭
const initPersonaDefaults = async() => {
  isDefaultPersona.value = true
  isCheckingPersonaDefault.value = true
  try {
    const res = await getCharacterCollection({
      userId: user.value?.user_id,
      type: 3,
      page: 1
    })
    hasExistingPersona.value = (res?.data || []).length > 0
  } catch (error) {
    console.error('获取人设列表失败:', error)
    // 取不到时按「已有人设」处理，至少让用户可自行决定，不要锁死
    hasExistingPersona.value = true
  } finally {
    isCheckingPersonaDefault.value = false
  }
}
const editingCharacterId = computed(() =>
  // 优先路由里的 characterId；其次 curClone —— 编辑态回填/人设判定用的就是它，
  // 创作中心列表的编辑入口不带 characterId，只能靠 curClone 认人。
  // 放在 cloneData 之前：cloneData 可能是上一次克隆流程残留的，用它当 uuid
  // 会把这次编辑的表单数据更新到另一个角色上。
  route.query.action === 'edit'
    ? String(route.query.characterId || curClone.value?.uuid || cloneData.value?.uuid || '')
    : ''
)
const isEditMode = computed(() => Boolean(editingCharacterId.value))

const restoreDraft = ({ draft, selectedGeneration }) => {
  name.value = draft.name || ''
  gender.value = draft.gender || ''
  age.value = draft.age ?? ''
  avatar.value = draft.avatar || ''
  cover.value = draft.cover || ''
  intro.value = draft.intro || ''
  personality.value = draft.personality || ''
  background.value = draft.background || ''
  dialogue.value = draft.dialogue || ''
  greeting.value = draft.greeting || ''
  tags.value = Array.isArray(draft.tags) ? [...draft.tags] : []
  // 草稿里没有该字段时保持当前值，不要重置成默认的「公开」
  if (typeof draft.isPublic === 'boolean') isPublic.value = draft.isPublic
  coverUrl.value = draft.coverUrl || ''
  avatarUrl.value = draft.avatarUrl || ''
  // 编辑态下进入 AI 生成后返回，凭草稿里的 uuid 还原编辑态，避免退回成“新建”
  isEdit.value = Boolean(draft.uuid)
  // 同理：编辑人设往返时草稿只带 uuid，这里用当前编辑对象还原「是否默认人设」，
  // 否则开关会回落到默认打开的状态
  const editingSource = curClone.value || cloneData.value
  if (
    isPersona.value &&
    draft.uuid &&
    String(editingSource?.uuid || '') === String(draft.uuid) &&
    typeof editingSource?.is_default === 'boolean'
  ) {
    isDefaultPersona.value = editingSource.is_default
  }

  if (selectedGeneration?.url) {
    cover.value = selectedGeneration.url
    avatar.value = selectedGeneration.url
    coverUrl.value = selectedGeneration.url
    avatarUrl.value = selectedGeneration.url
  }
}

// 用角色数据回填表单
const fillFromCharacter = (data) => {
  name.value = data.name || data.theme || ''
  gender.value = data.gender || ''
  age.value = data.age ?? ''
  avatar.value = data.avatar || ''
  cover.value = data.cover || ''
  intro.value = data.bio || ''
  tags.value = Array.isArray(data.personality) ? [...data.personality] : []
  personality.value = data.description || ''
  background.value = data.background || ''
  dialogue.value = data.voice_description || ''
  greeting.value = data.greeting || ''
  avatarUrl.value = data.avatar || ''
  coverUrl.value = data.cover || ''

  // 回填可见性：兼容 is_public（布尔）与 visibility（字符串）两种字段。
  // 两个字段都没有时保持当前值 —— 之前完全不回填，编辑「私有」角色再打开会
  // 被重置成默认的「公开」。
  if (typeof data.is_public === 'boolean') {
    isPublic.value = data.is_public
  } else if (typeof data.visibility === 'string' && data.visibility) {
    isPublic.value = data.visibility.toLowerCase() === 'public'
  }
}


// 表单是否已提交成功：提交后跳转会走同一个路由守卫，靠它放行而不是弹确认
let formSubmitted = false
// 用户已经在别处确认过「离开」（如「取消」按钮），跳过路由守卫的二次确认
let skipLeaveConfirm = false

// 表单快照（只含用户填写的字段，不含 isEdit 等控制态）
const snapshotForm = () => ({
  name: name.value,
  gender: gender.value,
  age: age.value,
  avatar: avatar.value,
  cover: cover.value,
  avatarUrl: avatarUrl.value,
  coverUrl: coverUrl.value,
  intro: intro.value,
  personality: personality.value,
  background: background.value,
  dialogue: dialogue.value,
  greeting: greeting.value,
  tags: Array.isArray(tags.value) ? [...tags.value] : [],
  isPublic: isPublic.value
})

// 表单有没有用户填过的东西：决定离开时要不要弹确认
const hasFormContent = () => {
  const s = snapshotForm()
  return Boolean(
    s.name.trim() ||
    s.age ||
    s.gender ||
    s.avatar ||
    s.cover ||
    s.intro.trim() ||
    s.personality.trim() ||
    s.background.trim() ||
    s.dialogue.trim() ||
    s.greeting.trim() ||
    s.tags.length
  )
}

// 进入页面（表单填完）时的表单指纹，用来判断用户「到底改没改」。
// 不能只看「表单有没有内容」：编辑态打开时表单本来就是满的，那样「点开修改、
// 什么都没动、再离开」也会弹确认框。
let initialFormSignature = ''

// 表单指纹：只含用户能改的字段。
// 图片只比路径、去掉 ?exp&sig 这类签名参数 —— 签名图过期后系统会自动换成新的签名地址，
// 同一张图的 URL 会变，不去掉查询串就会把「系统刷新签名」误判成用户改了图。
const formSignature = () => JSON.stringify([
  name.value.trim(),
  gender.value,
  String(age.value ?? ''),
  intro.value.trim(),
  personality.value.trim(),
  background.value.trim(),
  dialogue.value.trim(),
  greeting.value.trim(),
  Array.isArray(tags.value) ? [...tags.value] : [],
  isPublic.value,
  String(avatarUrl.value || avatar.value).split('?')[0],
  String(coverUrl.value || cover.value).split('?')[0]
])

// 用来判断传递到创作页中的数据是oc编辑还是oc创作还是人物创作

// 兼容旧调用名：表单回填统一走 fillFromCharacter
const fillFormFromCharacter = (character) => fillFromCharacter(character)

// 标签面板常驻展示：分组切换或数据更新后重新测量一行能放几个标签
watch(activeGroupTags, () => observeTagMeasureElement(), { flush: 'post' })

onMounted(() => {
  const returnContext = draftStore.takeReturnContext(user.value?.user_id || '')
  bindKeyboardBar()
  window.addEventListener('scroll', onProgressScroll, { passive: true })
  updateProgressStuck()
  getTagsList()
  getStyleList()
  observeTagMeasureElement()

  if (returnContext?.draft) {
    restoreDraft(returnContext)
  } else if (route.query.action === 'edit' && (curClone.value || cloneData.value)) {
    // 编辑：OC 用 curClone，探索页/克隆进入编辑态时用 cloneData 兜底
    isEdit.value = true
    fillFromCharacter(curClone.value || cloneData.value)
    // 编辑人设：把开关还原成这个人设当前是不是默认，避免打开编辑就默认勾上、
    // 一提交反而把非默认的人设改成了默认
    if (isPersona.value) {
      // 接口没回 is_default 时用本地缓存的默认人设 id 兜底，和 editingPersonaIsDefault 同口径
      isDefaultPersona.value = editingPersonaIsDefault.value
    }
    // 「复制自」模板图是带过期时间的签名地址，进页时先引导用户下载后重新上传
    const expiring = findExpiringImage()
    if (expiring) promptReuploadExpiringImage(expiring)
  } else if (route.query.action === 'clone' && cloneData.value) {
    // 克隆角色始终创建为私有，不继承源角色的公开状态。
    isPublic.value = false
    // 克隆任意角色（含探索页角色）
    fillFromCharacter(cloneData.value)
    // 与 soultalk.cc_pub 保持一致：进克隆页不再主动弹「请重新上传图片」。
    // 恢复时把下面两行放回来（提交那道在 submit 里）。
    // // 「复制自」模板图是带过期时间的签名地址，进页时先引导用户下载后重新上传
    // const expiring = findExpiringImage()
    // if (expiring) promptReuploadExpiringImage(expiring)
  }
  // 其余情况是普通的「新建」入口：不还原任何东西，永远是空表单
  // （离开页面不保留未提交内容，见文件下方 onBeforeRouteLeave 的说明）

  // 创作中心的「图生文」入口：选图后解析出的角色信息暂存在 sessionStorage，
  // 这里一次性取出来回填。只在普通新建流程里消费，避免串到编辑/克隆/草稿流程。
  if (!returnContext?.draft && !isEdit.value && !route.query.action) {
    const prefill = takeImageToTextPrefill(user.value?.user_id || '')
    if (prefill) {
      // 从创作中心外部「图生文」进入：回填后自动展开进阶设定，
      // 让用户能直接看到背景故事和对话风格字段。
      advancedSettingsExpanded.value = true
      fillFromGeneratedText(prefill)
    }
  }

  // 创建人设：默认打开「设为默认人设」，并根据是否已有人设决定能否关闭
  if (isPersona.value && !isEdit.value) {
    initPersonaDefaults()
  }

  // 表单已填好，记下基准指纹：之后离开时只有「和这里不一样」才弹确认。
  // 必须放在所有回填之后（包括 initPersonaDefaults），否则回填本身会被算成用户改动
  initialFormSignature = formSignature()
})

// 离开本页面前确认：侧边栏跳转（探索/聊天/AI 创作…）、返回、浏览器后退都走这里。
// 只用「返回按钮」确认会漏掉侧边栏，所以放在路由守卫里统一处理。
//
// 离开即丢弃：页面不再缓存表单，确认后未提交的内容就真的没了 —— 这也正是
// leaveConfirm 文案说「不会保存」的原因，两者必须一致。
// 因此只要有改动就一律确认：以前创作流程内部的跳转（创作中心列表 / 克隆页）是免确认的，
// 那时表单会被缓存、回来还能接着填；现在没有这层兜底，再免确认就成了静默丢数据。
// 同一次离开可能连续触发多次本守卫：侧边栏推的是无语言前缀的路径，
// 全局守卫会先把它重定向成带前缀的路径，两次导航各跑一遍守卫。
// 不去重就会叠出两个确认框，用户必须点两次才关得掉；这里复用同一个进行中的确认。
let leaveConfirmPromise = null

onBeforeRouteLeave(async() => {
  // 提交成功 / 已在别处确认过 / 表单没内容 / 表单和进来时一样（没改过，空表单也算没改）→ 直接放行
  if (
    formSubmitted ||
    skipLeaveConfirm ||
    !hasFormContent() ||
    formSignature() === initialFormSignature
  ) return true

  if (leaveConfirmPromise) return leaveConfirmPromise

  // 确认离开后记住这个结果：无语言前缀的路径还会被全局守卫再重定向一次，
  // 那条新导航会再次进入本守卫；不记住就会紧接着再弹一个确认框。
  leaveConfirmPromise = action({
    title: t('create.tips'),
    message: t('create.leaveConfirm'),
    type: 'confuse',
    confirmText: t('common.yes')
  }).then((confirmed) => {
    if (confirmed) skipLeaveConfirm = true
    return confirmed
  }).finally(() => {
    leaveConfirmPromise = null
  })

  return leaveConfirmPromise
})

// 年龄合法区间。input[type="number"] 的 min/max 只参与浏览器原生表单校验，
// 不会拦住 v-model：负数、0、1e3、18.5 都会原样进入 age.value，
// 所以发送给后端前（生图 / 创建 / 编辑）统一在这里兜住。
const AGE_MIN = 18
const AGE_MAX = 150

// 输入年龄后即时显示错误，空值仍视为未填写。
const ageError = computed(() => {
  if (age.value === '' || age.value === null || age.value === undefined) return ''
  const text = String(age.value).trim()
  if (!text || Number.isNaN(Number(text))) return ''
  const parsed = Number(text)
  if (!Number.isInteger(parsed) || parsed < AGE_MIN || parsed > AGE_MAX) {
    return t('create.ageInvalid', { min: AGE_MIN, max: AGE_MAX })
  }
  return ''
})

// 归一化 age：空值表示未填（年龄是选填项），填了就必须是区间内的整数。
// 返回 { ok: false } 表示填了但非法，调用方需要提示用户并中断提交。
const normalizeAgeValue = () => {
  if (age.value === '' || age.value === null || age.value === undefined) {
    return { ok: true, value: undefined }
  }
  const text = String(age.value).trim()
  // 非数字文本（图生文 / 模板回填可能给 "unknown"、"18 years" 这类值）在
  // input[type="number"] 里会显示成空，用户看到的就是「没填」，按未填写处理，
  // 不要因为一个看不见的值弹「年龄需为整数」。
  if (!text || Number.isNaN(Number(text))) {
    return { ok: true, value: undefined }
  }
  const parsed = Number(text)
  if (!Number.isInteger(parsed) || parsed < AGE_MIN || parsed > AGE_MAX) {
    return { ok: false, value: undefined }
  }
  return { ok: true, value: parsed }
}

// 校验年龄，非法时给出提示；ok 为 false 时调用方直接 return，不要发请求
const ensureValidAge = () => {
  const result = normalizeAgeValue()
  if (!result.ok) {
    action({
      title: t('common.warning'),
      message: t('create.ageInvalid', { min: AGE_MIN, max: AGE_MAX }),
      type: 'warn',
      confirmText: t('common.ok')
    })
  }
  return result
}

const refreshStylesAfterGenerationFailure = () => {
  // 仅在用户选择了风格且文生图失败后强制刷新，正常进入创建页始终复用 localStorage 缓存。
  if (!selectedStyleId.value) return
  getStyleList({ forceRefresh: true })
}

// 使用 AI 生成角色照片：先创建生图任务，再轮询任务状态，成功后回填为封面/头像
const openAiCreation = async() => {
  // 生图任务进行中直接忽略：入口按钮可连点，重复进入会并发创建多个生图任务，
  // 多个 pollCharacterPhoto 轮询同时回填封面/头像互相覆盖，并重复消耗钻石额度。
  if (photoGenerating.value) return

  if (!user.value?.user_id) {
    action({
      title: t('common.warning'),
      message: t('store.userNotLoggedIn'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  const ageCheck = ensureValidAge()
  if (!ageCheck.ok) return
  const ageValue = ageCheck.value
  const payload = {
    userId: user.value.user_id,
    character: isEdit.value ? curClone.value?.uuid || '' : '',
    cover: coverUrl.value || cover.value || '',
    type: 'oc_image',
    // 用户在表单顶部选的图片风格（与 AI 创作页生图请求同名字段）
    ...(selectedStyleId.value ? { style: selectedStyleId.value } : {}),
    promptInputType: 'default',
    promptInputIds: [],
    name: name.value,
    age: ageValue,
    gender: gender.value,
    intro: intro.value,
    bio: intro.value,
    greeting: greeting.value,
    // 人设不需要背景故事：生图请求里也不带
    ...(isPersona.value ? {} : { backstory: background.value, background: background.value }),
    dialogueStyle: dialogue.value,
    voice_description: dialogue.value,
    tags: tags.value,
    personality: personality.value,
    description: personality.value
  }

  photoGenerating.value = true
  photoFailed.value = false
  photoProgress.value = 0 // 新一轮生图，进度归零

  try {
    const res = await createRawImageTask(payload)
    console.log('生成角色照片 创建任务响应:', res)
    // 余额不在这里刷新：统一在进入探索页时同步；钻石不足时后端会返回 action。
    const taskId = res?.taskId
    if (!taskId) {
      photoGenerating.value = false
      photoFailed.value = true
      refreshStylesAfterGenerationFailure()
      action({
        title: t('common.error'),
        message: res?.message || t('create.generatePhotoFailed'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }
    await pollCharacterPhoto(taskId, payload)
  } catch (error) {
    photoGenerating.value = false
    photoFailed.value = true
    console.log('生成角色照片 创建任务错误:', error)
    // 创建任务失败（含钻石不足 403）时服务端也可能已产生扣费，
    // 同样刷新一次，保证跳商店前的余额是最新的
    mainStore.updateUser()
    // 钻石不足 / 需要订阅：后端会带回路由，直接跳转，不再弹通用失败弹窗
    if (handleGenerateActionError(error)) return
    action({
      title: t('common.error'),
      message: t('create.generatePhotoFailed'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  }
}

// 编辑角色成功后，用接口返回的最新数据覆盖本地会话里的角色信息，
// 否则聊天页（头像/名字/简介/右侧栏）还是编辑前的内容
const syncEditedCharacterToChat = async(uuid) => {
  if (!uuid) return
  try {
    const res = await queryCharacter({
      userId: user.value?.user_id,
      characterId: [uuid]
    })
    const info = Array.isArray(res) ? res[0] : null
    if (info?.uuid) {
      store.updateChatCharacterInfo(info, uuid)
    }
  } catch (error) {
    console.error('同步角色信息到聊天页失败:', error)
  }
}

const handleCreateCharacterAction = async(actionUrl) => {
  if (!actionUrl) return false

  const obj = parseActionParams(actionUrl)
  // create-character 可能以 200 返回 action，而不是抛 HTTP 错误。
  // aichat://action?type=store 表示先展示后端给出的额度提示，
  // 用户确认 Upgrade 后再前往当前账号对应的订阅/套餐页。
  if (obj.type !== 'store' && obj.action !== 'store') return false

  let confirmed = true
  if (obj.action === 'action') {
    confirmed = await action({
      title: t('create.personaQuotaTitle'),
      message: t('create.personaQuotaMessage'),
      type: 'warn',
      confirmText: t('create.personaQuotaUpgrade')
    })
  }

  if (!confirmed) return true

  // 跳转套餐页是额度不足流程，不要再被离开确认拦截。
  skipLeaveConfirm = true
  await router.push(getStorePath())
  return true
}

// 生成失败后由用户手动重试
const retryCharacterPhoto = () => {
  if (photoGenerating.value) return
  openAiCreation()
}

// 生成接口返回 action（钻石不足 / 需要订阅）时，按后端给的路由跳转
// 例：403 { code: 403, message: 'Insufficient gems balance.', action: 'aichat://store?type=store' }
// 返回 true 表示已处理（调用方不要再弹通用失败弹窗）
const handleGenerateActionError = (error) => {
  const actionUrl = error?.response?.data?.action
  if (!actionUrl) return false

  const obj = parseActionParams(actionUrl)

  // 用白名单匹配，只处理明确认识的语义。
  // 之前是「非 gems 一律跳商店」：后端以后新增 action 类型（verify / bind 等）
  // 会被静默重定向到商店页，而且因为返回 true，连通用失败弹窗都不会弹。
  if (obj.action === 'gems' || obj.type === 'gems') {
    setStore.showGemsDialog = true
    return true
  }
  if (obj.action === 'store') {
    // 钻石不足跳商店是必须离开的流程：不要再被「离开确认」拦一次。
    // 本页不缓存表单，跳过去之后未填完的内容就没了 —— 这是钻石不足这条链路上
    // 预期内的代价（用户得先充值才能继续）。
    skipLeaveConfirm = true
    router.push(getStorePath())
    return true
  }

  console.warn('[create-center] 未识别的 action，回退到通用错误提示:', actionUrl)
  return false
}

// 签名图片（icdn1）过期时会加载失败，此时重新请求角色数据换取新地址
const mediaRefreshGuard = createMediaRefreshGuard()
const handleMediaError = async(event) => {
  const failedUrl = getFailedImageUrl(event)
  if (failedUrl && !isExpiringMediaUrl(failedUrl)) return

  const characterId = curClone.value?.uuid || cloneData.value?.uuid
  if (!characterId || !user.value?.user_id) return
  if (!mediaRefreshGuard.shouldRefresh(characterId)) return

  try {
    const res = await queryCharacter({ userId: user.value.user_id, characterId: [characterId] })
    const info = Array.isArray(res) ? res[0] : null
    if (!info?.uuid) return

    // 只替换「实际报错的那一侧」。
    // 不能拿服务端返回值跟本地值直接比大小：用户可能刚在另一端上传了新图
    // （此时 avatar.value 是本地 base64 / 新上传地址），
    // 若按「不相等就覆盖」处理，会把用户刚上传的图冲掉。
    const isFailedSide = (currentValue) => {
      if (!currentValue) return false
      // 正常情况下 <img> 的 src 就是绑定值，直接比对即可
      if (failedUrl) return currentValue === failedUrl
      // 拿不到失败地址时退化为「只处理看起来会过期的那一侧」
      return isExpiringMediaUrl(currentValue)
    }
    const avatarFailed = isFailedSide(avatar.value)
    const coverFailed = isFailedSide(cover.value)

    if (info.avatar && avatarFailed) {
      avatar.value = info.avatar
      avatarUrl.value = info.avatar
    }
    if (info.cover && coverFailed) {
      cover.value = info.cover
      coverUrl.value = info.cover
    }
    // 同步刷新克隆重数据，避免继续用过期地址（同样只同步报错的一侧）
    if (cloneData.value?.uuid === characterId) {
      const nextClone = { ...cloneData.value }
      // 与上面的本地回填保持一致：接口没返回新地址时不要清空克隆数据
      if (info.avatar && avatarFailed) nextClone.avatar = info.avatar
      if (info.cover && coverFailed) nextClone.cover = info.cover
      store.setCloneData(nextClone)
    }
  } catch (error) {
    console.error('refresh create-center media url failed:', error)
  }
}

// 把创建中心生成的图片写入 AI 创作历史（本地完成任务记录，历史页会与远端历史合并展示）
const saveToAiCreationHistory = (taskId, url, payload) => {
  saveMediaToAiCreationHistory({
    taskId,
    url,
    payload,
    mediaType: MEDIA_TYPE.IMAGE,
    userId: user.value?.user_id || ''
  })
}

// 轮询生图任务状态，成功后把返回图片设置为封面与头像
const pollCharacterPhoto = async(taskId, payload) => {
  const POLL_INTERVAL = 3000
  const MAX_DURATION = 5 * 60 * 1000
  // 连续失败达到该次数即停止轮询，避免一直请求接口
  const MAX_CONSECUTIVE_ERRORS = 3
  let consecutiveErrors = 0
  const startTime = Date.now()
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  for (;;) {
    // 组件已卸载，立即退出轮询
    if (isUnmounted) return

    if (Date.now() - startTime > MAX_DURATION) {
      photoGenerating.value = false
      photoFailed.value = true
      refreshStylesAfterGenerationFailure()
      action({
        title: t('common.error'),
        message: t('create.generatePhotoFailed'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }

    await wait(POLL_INTERVAL)

    // 等待期间组件可能已卸载，此时不再发起请求
    if (isUnmounted) return

    try {
      // silent：轮询失败由本函数统一处理，不要弹全局错误弹窗
      const status = await getRawTaskStatus(taskId, { silent: true })
      // 请求期间组件可能已卸载，不再处理结果，避免弹出不属于当前页面的弹窗
      if (isUnmounted) return
      console.log('生成角色照片 任务状态:', status)
      // 同步进度（接口没有该字段时保持原值，不影响流程）
      const progressValue = Number(status?.progress)
      if (Number.isFinite(progressValue)) {
        photoProgress.value = Math.max(0, Math.min(100, progressValue))
      }
      const code = Number(status?.code)
      if (code === 200) {
        const url = status?.image || status?.url || status?.video || ''
        if (url) {
          cover.value = url
          avatar.value = url
          coverUrl.value = url
          avatarUrl.value = url
          // 同步写入 AI 创作历史记录（本地完成任务，历史页会合并展示）
          saveToAiCreationHistory(taskId, url, payload)
        }
        photoGenerating.value = false
        photoFailed.value = false
        action({
          title: t('common.success'),
          message: t('create.generatePhotoSuccess'),
          type: 'success',
          confirmText: t('common.ok')
        })
        return
      } else if (code === 500 || code === 404) {
        // 任务明确失败：停止轮询，改为等待用户手动重试
        photoGenerating.value = false
        photoFailed.value = true
        refreshStylesAfterGenerationFailure()
        // 接口正常返回但带 action（钻石不足等）时同样按路由跳转
        if (handleGenerateActionError({ response: { data: status } })) return
        action({
          title: t('common.error'),
          message: t('create.generatePhotoFailed'),
          type: 'fail',
          confirmText: t('common.ok')
        })
        return
      }
      // 其它状态（排队/处理中）继续轮询，成功一次即清零错误计数
      consecutiveErrors = 0
    } catch (error) {
      // 组件已卸载时不再处理错误，避免弹出不属于当前页面的弹窗
      if (isUnmounted) return
      const status = Number(error?.response?.status)
      // 服务端明确报错（4xx / 5xx，例如 500）：属于终态失败，立即停止轮询并显示重试
      if (Number.isFinite(status) && status >= 400) {
        console.log('生成角色照片 轮询失败，状态码:', status)
        photoGenerating.value = false
        photoFailed.value = true
        refreshStylesAfterGenerationFailure()
        // 钻石不足 / 需要订阅：按后端 action 路由跳转
        if (handleGenerateActionError(error)) return
        action({
          title: t('common.error'),
          message: t('create.generatePhotoFailed'),
          type: 'fail',
          confirmText: t('common.ok')
        })
        return
      }

      // 无响应的网络抖动：累计到上限再停，避免一直请求接口
      consecutiveErrors += 1
      console.log(`生成角色照片 轮询错误（连续第 ${consecutiveErrors} 次）:`, error)
      if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
        photoGenerating.value = false
        photoFailed.value = true
        refreshStylesAfterGenerationFailure()
        action({
          title: t('common.error'),
          message: t('create.generatePhotoFailed'),
          type: 'fail',
          confirmText: t('common.ok')
        })
        return
      }
    }
  }
}

const { open, files } = useFileDialog({
  multiple: false,
  accept: 'image/png, image/jpeg'
})

watch(files, (value) => {
  if (!value.length) return
  const file = value[0]
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
    action({
      title: t('common.warning'),
      message: t('create.imageFormatInvalid'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (file.size > 5 * 1025 * 1024) {
    action({
      title: t('common.warning'),
      message: t('create.imageSizeTooLarge'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  // 选择本地图后进入裁剪框
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    imgUrl.value = reader.result
    dialogVisibleCorpper.value = true
  }
})

// 点击图片框：弹出「裁剪 / 上传」选择
const onPhotoClick = (type) => {
  // 只在「真正生图中」屏蔽点击（避免裁剪/上传弹窗和生图流程打架）。
  // 生图失败待重试时不再屏蔽：失败不等于占用中，用户有权改成自己上传 ——
  // 否则钻石不足时既不能重试成功、又不能上传，这一页就卡死了。
  if (photoGenerating.value) return
  activePhotoType.value = type
  showPhotoAction.value = true
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// 重试时给未签名的 URL 加时间戳，绕开 CDN 缓存的「无 CORS 头」副本。
// 带签名的 URL（sig / exp / signature / token）不能追加参数，否则签名直接失效，
// 追加了也拿不到新副本 —— 这类 URL 的「重试」只是在等退避（见 downloadImageToLocal）。
const withCacheBust = (url, attempt) => {
  if (attempt === 0) return url
  // 带签名的 URL 不能追加参数，否则签名失效
  if (/[?&](sig|exp|signature|token)=/i.test(url)) return url
  return url + (url.includes('?') ? '&' : '?') + `_t=${Date.now()}`
}

// 是否是带签名的媒体地址：这类地址追加参数会失效，且重试命中的还是同一个 CDN 缓存键
const isSignedMediaUrl = (url) => /[?&](sig|exp|signature|token)=/i.test(url)

// 将图片下载为本地 data URL
// 部分 CDN（如 media.soultalk.cc）首次请求可能返回不带 CORS 头的缓存副本，
// 这里做多次重试 + 缓存穿透，成功返回 data URL，全部失败返回 ''。
// 带签名的地址无法穿透缓存（withCacheBust 会原样返回），多试只会白等退避时间，
// 所以这类地址只试一次，失败直接交给「手动下载」引导兜底。
const downloadImageToLocal = async(url, retries = 3) => {
  const maxAttempts = isSignedMediaUrl(url) ? 1 : retries
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(withCacheBust(url, attempt))
      if (!res.ok) {
        console.warn('下载图片失败，状态码:', res.status, url)
      } else {
        const blob = await res.blob()
        const dataUrl = await blobToDataUrl(blob)
        if (dataUrl) {
          console.log('图片已转为 data URL 用于裁剪')
          return dataUrl
        }
        const objectUrl = URL.createObjectURL(blob)
        console.log('图片已转为 blob URL 用于裁剪')
        return objectUrl
      }
    } catch (error) {
      console.warn(`下载图片失败（第 ${attempt + 1} 次）:`, url, error?.message)
    }
    // 指数退避后重试
    if (attempt < maxAttempts - 1) await sleep(500 * (attempt + 1))
  }
  return ''
}

// Blob 转 data URL（base64），vue-cropper 对 data URL 支持更稳
const blobToDataUrl = (blob) => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => resolve('')
    reader.readAsDataURL(blob)
  })
}

// 裁剪：直接裁剪当前已有的图片（不重新选本地图）
const chooseCrop = async() => {
  showPhotoAction.value = false
  const current = activePhotoType.value === 'cover' ? cover.value : avatar.value
  console.log('裁剪当前图片:', current)
  if (!current) {
    action({
      title: t('common.warning'),
      message: t('create.noImageToCrop'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }
  // icdn1.emarachat.ai 未开 CORS，无法下载，需先引导用户手动下载后重新选择
  if (current.includes('icdn1.emarachat.ai')) {
    handleNoCorsCrop(current)
    return
  }
  const isCrossOrigin = /^https?:\/\//.test(current) && !current.startsWith(window.location.origin)
  if (isCrossOrigin) {
    // 跨域图片：先 fetch 转成本地 data URL，避免 vue-cropper 的 canvas 被污染导致空白
    const loading = ElLoading.service({
      lock: true,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })
    const localUrl = await downloadImageToLocal(current)
    loading.close()
    if (!localUrl) {
      // 多次重试仍失败（CORS 未生效）：引导用户手动下载后重新选择
      handleNoCorsCrop(current)
      return
    }
    imgUrl.value = localUrl
  } else {
    imgUrl.value = current
  }
  dialogVisibleCorpper.value = true
}

// 处理带签名的临时图片（icdn1）：不支持跨域且会过期，无法直接裁剪/持久化，
// 引导用户先下载图片保存到本地，再重新选择该图片上传，换成一个不过期的地址
const promptReuploadExpiringImage = async({ url, type, message } = {}) => {
  if (!url) return
  if (type) activePhotoType.value = type

  const confirmed = await action({
    title: t('create.noCorsImageTitle'),
    message: message || t('create.noCorsImageMessage'),
    type: 'warn',
    confirmText: t('create.downloadAndReselect')
  })
  if (!confirmed) return

  // 新窗口打开图片，用户右键另存到本地
  window.open(url, '_blank')
  // 再引导用户选择刚下载的图片 → 裁剪 → 上传替换
  uploadImg()
}

// 找出当前表单里会过期的图片地址（封面优先），返回 { url, type }
const findExpiringImage = () => {
  const coverSrc = coverUrl.value || cover.value
  if (isExpiringMediaUrl(coverSrc)) return { url: coverSrc, type: 'cover' }
  const avatarSrc = avatarUrl.value || avatar.value
  if (isExpiringMediaUrl(avatarSrc)) return { url: avatarSrc, type: 'avatar' }
  return null
}

// 兼容原调用点
const handleNoCorsCrop = (url) => promptReuploadExpiringImage({ url, type: activePhotoType.value })

// 上传：选择本地图片后裁剪
const chooseUpload = () => {
  showPhotoAction.value = false
  uploadImg()
}

const uploadImg = () => {
  open()
}

// ---------- 图片生成文字 ----------
// 独立文件选择器，避免与封面/头像的裁剪流程共用 files 触发冲突
const { open: openTextFile, files: textFiles, reset: resetTextFiles } = useFileDialog({
  multiple: false,
  accept: 'image/png, image/jpeg'
})

const openImageToText = () => {
  // 这里先不隐藏图片风格：用户可能只是点开选图或最终没选，
  // 只有后端真的返回并回填了角色信息后才隐藏（见 generateTextFromImage）。
  // 创建页内部点击「图生文」后也展开进阶设定，
  // 接口回填完成时用户可以直接看到背景故事和对话风格。
  advancedSettingsExpanded.value = true
  // 清掉上一次 AI 生图失败留下的「重试」覆盖层：用户已经改走「图片生成文字」这条路，
  // 那个失败的生成任务不会再被重试，留着它既白占着图片框，也让人以为还在等它。
  // 顺带这也解除了 onPhotoClick 里「待重试时屏蔽点图」的限制，用户可以改为自己上传。
  photoFailed.value = false
  openTextFile()
}

watch(textFiles, (value) => {
  if (!value || !value.length) return
  const file = value[0]
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
    action({
      title: t('common.warning'),
      message: t('create.imageFormatInvalid'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    resetTextFiles()
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    action({
      title: t('common.warning'),
      message: t('create.imageSizeTooLarge'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    resetTextFiles()
    return
  }
  generateTextFromImage(file)
})

// 将后端返回的角色字段回填到表单
const fillFromGeneratedText = (data) => {
  if (!data) return
  if (data.name) name.value = data.name
  if (data.age !== undefined && data.age !== null && data.age !== '') age.value = String(data.age)
  if (data.gender) gender.value = normalizeGender(data.gender)
  if (Array.isArray(data.tags)) tags.value = data.tags.map(item => String(item)).filter(Boolean)
  else if (typeof data.tags === 'string' && data.tags) tags.value = data.tags.split(',').map(item => item.trim()).filter(Boolean)
  if (data.bio) intro.value = data.bio
  if (data.describe) personality.value = data.describe
  if (data.background) background.value = data.background
  if (data.dialogue) dialogue.value = data.dialogue
  if (data.greeting) greeting.value = data.greeting
  // 生成图片同时作为封面/头像
  if (data.url) {
    cover.value = data.url
    avatar.value = data.url
    coverUrl.value = data.url
    avatarUrl.value = data.url
  }
}

const normalizeGender = (value) => {
  const v = String(value || '').toLowerCase()
  if (['male', 'man', '男', 'm'].includes(v)) return 'male'
  if (['female', 'woman', '女', 'f'].includes(v)) return 'female'
  if (['non-binary', 'nonbinary', 'other', '其他'].includes(v)) return 'non-binary'
  return 'male'
}

const generateTextFromImage = async(file) => {
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const formData = new FormData()
  formData.append('image', file)
  formData.append('userId', user.value?.user_id || '')
  formData.append('detect', 'true')
  formData.append('generate_character_card', 'true')

  try {
    const res = await uploadImageGenerateText(formData)
    console.log('图片生成文字 响应:', res)
    if (res && isCompleteImageToTextResponse(res)) {
      fillFromGeneratedText(res)
      // 后端返回并回填完成后才收起「图片风格」入口：图生文生成的图片已经定稿，
      // 再选风格没有意义。请求失败 / 用户取消选图时保持原样。
      imageToTextActive.value = true
      action({
        title: t('common.success'),
        message: t('create.imageToTextSuccess'),
        type: 'success',
        confirmText: t('common.ok')
      })
    } else {
      action({
        title: t('common.error'),
        message: t('create.imageToTextFailed'),
        type: 'fail',
        confirmText: t('common.ok')
      })
    }
    loading.close()
  } catch (error) {
    console.log('图片生成文字 错误:', error)
    loading.close()
    action({
      title: t('common.error'),
      message: t('create.imageToTextFailed'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  } finally {
    resetTextFiles()
  }
}

const imgConfirm = async(data) => {
  if (data) {
    const loading = ElLoading.service({
      lock: true,
      text: t('common.loading'),
      background: 'rgba(0, 0, 0, 0.7)',
      customClass: 'el-custom-loading'
    })

    const file = base64ToFile(data, new Date().getTime())
    const formData = new FormData()
    formData.append('image', file)

    try {
      const res = await uploadImage(formData)
      if (res.url) {
        // 裁剪结果只更新当前操作的图片框
        if (activePhotoType.value === 'cover') {
          coverUrl.value = res.url
          cover.value = data
          // 「复制自」模板的封面与头像通常是同一张会过期的图，一并替换成一个地址
          if (isExpiringMediaUrl(avatarUrl.value || avatar.value)) {
            avatarUrl.value = res.url
            avatar.value = data
          }
        } else {
          avatarUrl.value = res.url
          avatar.value = data
          if (isExpiringMediaUrl(coverUrl.value || cover.value)) {
            coverUrl.value = res.url
            cover.value = data
          }
        }

        // 封面框已下线（见模板里被注释掉的 create-photo-group），头像框上传的这张图
        // 就是唯一的图：跟着补一份 cover，否则全新角色（人设/OC）的 cover 恒为空，
        // 提交时会一直被「请设置角色背景」拦住
        if (!cover.value) {
          coverUrl.value = res.url
          cover.value = data
        }

        // 用户自己裁剪上传成功了：上一次生图失败的状态已经过期，清掉它，
        // 否则那个「重试」覆盖层会一直盖在他刚传上去的图上
        photoFailed.value = false
      }
      loading.close()
      dialogVisibleCorpper.value = false
      activePhotoType.value = ''
    } catch (error) {
      dialogVisibleCorpper.value = false
      console.log('uploadImage 错误:', error)
      loading.close()
    }
  } else {
    dialogVisibleCorpper.value = false
    action({
      title: t('create.uploadErrorTitle'),
      message: t('create.uploadValidImage'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  }
}

const focusTextarea = (event) => {
  const container = event.currentTarget
  const textarea = container.querySelector('textarea')
  if (textarea) {
    textarea.focus()
  }
}

// 切换标签分组（种族/身份/关系…）
const selectTagGroup = async(index) => {
  if (index === activeTagGroupIndex.value) return
  activeTagGroupIndex.value = index
  activeTagGroupExpanded.value = false
  await updateCollapsedTagCount()
}

// 展开/收起当前分组里剩余的标签
const toggleActiveGroupExpanded = () => {
  activeTagGroupExpanded.value = !activeTagGroupExpanded.value
}

// 监听标签容器尺寸，窗口变化或字体布局变化时重新计算一行能容纳的标签数。
const observeTagMeasureElement = async() => {
  await nextTick()
  if (!tagMeasureRef.value) return

  tagResizeObserver?.disconnect()
  tagResizeObserver = new ResizeObserver(updateCollapsedTagCount)
  tagResizeObserver.observe(tagMeasureRef.value)
  updateCollapsedTagCount()
}

// 手动输入添加标签
const addManualTag = () => {
  const val = manualTag.value.trim()
  if (!val) return
  if (tags.value.includes(val)) {
    manualTag.value = ''
    return
  }
  if (tags.value.length >= 10) {
    action({
      title: t('common.warning'),
      message: t('create.tagLimitReached'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }
  tags.value.push(val)
  manualTag.value = ''
}

// 规范化创建模板接口返回的标签分组，兼容 data 包裹和 character_edit 直接返回两种结构。
const normalizeTagGroups = (payload) => {
  const root = payload?.data && typeof payload.data === 'object' && !Array.isArray(payload.data)
    ? payload.data
    : payload
  const groups = Array.isArray(root?.character_edit) ? root.character_edit : []
  return groups.map((group) => ({
    type: String(group?.type || '').trim(),
    data: Array.isArray(group?.data)
      ? group.data.map((tag) => String(tag || '').trim()).filter(Boolean)
      : []
  })).filter((group) => {
    const type = group.type.toLowerCase()
    return group.type && group.data.length && type !== 'gender' && type !== 'old'
  })
}

const applyFallbackTags = () => {
  tagGroups.value = fakeTagGroups.map((group) => ({
    type: group.type,
    data: group.data.filter((tag) => typeof tag === 'string' && tag.trim()).map((tag) => tag.trim())
  })).filter((group) => group.data.length)
  activeTagGroupIndex.value = 0
  activeTagGroupExpanded.value = false
  updateCollapsedTagCount()
}

// 获取标签分组：优先使用创作中心预加载的模板缓存，直接打开时再请求一次并缓存。
const getTagsList = async() => {
  if (!user.value?.user_id) await mainStore.$hydrate()
  const params = {
    userId: user.value?.user_id || '',
    page: 1,
    entity_type: 'profile'
  }
  const applyTags = (payload) => {
    const groups = normalizeTagGroups(payload)
    if (!groups.length) return false
    tagGroups.value = groups
    activeTagGroupIndex.value = 0
    activeTagGroupExpanded.value = false
    updateCollapsedTagCount()
    return true
  }

  const cached = getCachedCreatedImageTemplates(params)
  if (applyTags(cached)) return

  try {
    if (!applyTags(await getCreatedImageTemplates(params))) applyFallbackTags()
  } catch (error) {
    console.error('获取创建标签失败:', error)
    applyFallbackTags()
  }
}

// 获取图片风格列表：优先使用创作中心预加载的缓存，未命中时才请求一次。
const getStyleList = async({ forceRefresh = false } = {}) => {
  const params = {
    type: 'oc_image',
    character: '',
    userId: user.value?.user_id || '',
    language: route.params.lang || 'en'
  }
  const cached = !forceRefresh ? getCachedImageStyles(params) : null
  if (cached) {
    styleOptions.value = normalizeStyleList(cached)
    styleOptionsLoaded.value = true
    return
  }

  try {
    const payload = await getImageStyles({ ...params, forceRefresh })
    styleOptions.value = normalizeStyleList(payload)
  } catch (error) {
    console.log('风格列表加载失败:', error)
  } finally {
    styleOptionsLoaded.value = true
  }
}

// 选择标签
const clickTags = (name) => {
  const index = tags.value.findIndex((item) => item === name)
  if (index === -1) {
    if (tags.value.length >= 10) {
      action({
        title: t('common.warning'),
        message: t('create.tagLimitReached'),
        type: 'warn',
        confirmText: t('common.ok')
      })
      return
    }
    tags.value.push(name)
  } else {
    tags.value.splice(index, 1)
  }
}

// 删除标签
const removeTag = (data) => {
  const index = tags.value.findIndex((item) => item === data)
  if (index !== -1) {
    tags.value.splice(index, 1)
  }
}

// 各字段对应的后端 type：简介/开场白 = 3，背景故事 = 5，对话风格 = 6
const AI_WRITE_FIELD_TYPE = {
  intro: '3',
  greeting: '3',
  introAndGreeting: '3',
  background: '5',
  dialogue: '6'
}

// create-text 是后端整段角色文案的 LLM 生成，实测单次就要 20~35s（编辑态入参更全时更慢）。
// 原来 30s 的硬超时会把仍在生成的请求掐断，统一落到 catch 里的「生成失败，请重试」。
// 放宽到 90s（仍低于 http.js 里 100s 的全局上限），让慢不再等于失败。
const AI_WRITE_TIMEOUT_MS = 90000

const buildAiWriteCharacter = () => ({
  name: name.value || '',
  gender: gender.value || '',
  // type="number" 的 v-model 出来是数字，这里转成字符串：下面 hasAnyDetail 会对
  // character.age 调 trim()，直接放数字会抛 TypeError（顺带修掉 0 被当成空值的问题）
  age: String(age.value ?? ''),
  bio: intro.value || '',
  greeting: greeting.value || '',
  personality: Array.isArray(tags.value) ? tags.value : [],
  background: background.value || '',
  voice_description: dialogue.value || ''
})

// 点击AI生成文字
const clickAiWrite = (field) => {
  // 组装 character 参数，后端统一用 create-text 接口接收
  const character = buildAiWriteCharacter()

  // 只有当所有参数都为空时才弹出警告
  const hasAnyDetail = Boolean(
    character.name.trim() ||
    character.gender.trim() ||
    character.age.trim() ||
    character.bio.trim() ||
    character.greeting.trim() ||
    character.background.trim() ||
    character.voice_description.trim() ||
    character.personality.length
  )
  if (!hasAnyDetail) {
    action({
      title: t('common.warning'),
      message: t('create.aiWriteNeedDetails'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  aiWrite({
    field,
    type: AI_WRITE_FIELD_TYPE[field] || '',
    character
  })
}

const writeIntroAndGreeting = () => {
  const character = buildAiWriteCharacter()
  const hasAnyDetail = Boolean(
    character.name.trim() ||
    character.gender.trim() ||
    character.age.trim() ||
    character.bio.trim() ||
    character.greeting.trim() ||
    character.background.trim() ||
    character.voice_description.trim() ||
    character.personality.length
  )
  if (!hasAnyDetail) {
    action({
      title: t('common.warning'),
      message: t('create.aiWriteNeedDetails'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  aiWrite({
    // 人设没有开场白：只按上方设定生成简介，避免写入多余的 greeting
    field: isPersona.value ? 'intro' : 'introAndGreeting',
    type: '3',
    character
  })
}

const extractGeneratedFields = (res) => {
  const candidates = [res]
  if (res && typeof res === 'object') {
    for (const key of ['data', 'result', 'content']) {
      if (res[key] && typeof res[key] === 'object') candidates.push(res[key])
    }
  }

  const fields = {}
  for (const candidate of candidates) {
    if (typeof candidate?.bio === 'string' && candidate.bio.trim()) fields.bio = candidate.bio
    if (typeof candidate?.intro === 'string' && candidate.intro.trim()) fields.bio = candidate.intro
    if (typeof candidate?.greeting === 'string' && candidate.greeting.trim()) fields.greeting = candidate.greeting
  }
  return fields
}

// 从后端返回中提取生成文本：可能是纯字符串，也可能是 { code, data, text, ... } 之类的对象
const extractAiText = (res, field) => {
  if (typeof res === 'string') return res
  if (res && typeof res === 'object') {
    const fieldKeys = {
      intro: ['bio', 'intro'],
      greeting: ['greeting'],
      background: ['background', 'backstory'],
      dialogue: ['dialogue', 'dialogueStyle', 'voice_description']
    }
    // 先尝试字段对应的 key
    for (const key of fieldKeys[field] || []) {
      const val = res[key]
      if (typeof val === 'string' && val.trim()) return val
    }
    // 再尝试通用 key
    for (const key of ['text', 'content', 'result', 'data', 'message']) {
      const val = res[key]
      if (typeof val === 'string' && val.trim()) return val
    }
  }
  return ''
}

// ai生成文字
const aiWrite = async(data) => {
  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  const abortController = new AbortController()
  const timeoutId = setTimeout(() => {
    abortController.abort()
  }, AI_WRITE_TIMEOUT_MS)

  try {
    const res = await getAiText(
      {
        type: data.type,
        character: data.character
      },
      {
        timeout: AI_WRITE_TIMEOUT_MS,
        maxRetry: 0,
        signal: abortController.signal,
        silent: true
      }
    )
    clearTimeout(timeoutId)
    console.log('get 响应:', res)
    if (!res) {
      loading.close()
      action({
        title: t('create.aiWriteErrorTitle'),
        message: t('create.aiWriteFailedNeedDetails'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }
    if (res === 'Generation failed, please try again.') {
      loading.close()
      action({
        title: t('create.sorry'),
        message: t('create.generationFailedTryAgain'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }

    // 对象响应且 code 非 200 时视为失败，避免把错误信息当作生成文本
    if (res && typeof res === 'object' && res.code !== undefined && Number(res.code) !== 200) {
      loading.close()
      action({
        title: t('create.sorry'),
        message: t('create.generationFailedTryAgain'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }

    const generatedFields = data.field === 'introAndGreeting'
      ? extractGeneratedFields(res)
      : null
    const text = data.field === 'introAndGreeting'
      ? (generatedFields.bio || generatedFields.greeting || '')
      : extractAiText(res, data.field)
    if (!text) {
      loading.close()
      action({
        title: t('create.aiWriteErrorTitle'),
        message: t('create.aiWriteFailedNeedDetails'),
        type: 'fail',
        confirmText: t('common.ok')
      })
      return
    }

    if (data.field === 'introAndGreeting') {
      if (generatedFields.bio) intro.value = generatedFields.bio
      if (generatedFields.greeting) greeting.value = generatedFields.greeting
    } else if (data.field === 'intro') {
      intro.value = text
    } else if (data.field === 'greeting') {
      greeting.value = text
    } else if (data.field === 'background') {
      background.value = text
    } else if (data.field === 'dialogue') {
      dialogue.value = text
    }
    loading.close()
  } catch (error) {
    clearTimeout(timeoutId)
    console.log('get 错误:', error)
    loading.close()
    action({
      title: t('create.sorry'),
      message: t('create.generationFailedTryAgain'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  }
}

// 封面兜底：页面上只有头像一个图片框（封面框已隐藏），只传了头像时用头像当封面。
// 封面同时是聊天页的背景图，留空会卡住下面的封面校验、提交出去的 cover 也是空。
// 已经有封面（AI 生图 / 克隆 / 编辑 / 草稿还原）时不改动任何值。
const fillCoverFromAvatar = () => {
  if (!cover.value) cover.value = coverUrl.value || avatar.value || avatarUrl.value || ''
  if (!coverUrl.value) coverUrl.value = avatarUrl.value || ''
}

// 提交创建
const submit = async() => {
  if (!name.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterName'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!gender.value) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterGender'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  fillCoverFromAvatar()

  // 图片要求：avatar 和 cover「有一张就行」，cover 不是必填，不用要求也不该要求。
  // 封面框已下线（见模板里被注释掉的 create-photo-group），头像框上传的图会同步补一份 cover，
  // 所以正常路径下二者是同一张图；只有两者都为空时才拦（无图的角色会在创作中心卡片、
  // 聊天列表头像、探索页封面上都显示成空白）。
  //
  // 人设也必须有图：以前这里豁免了 isPersona，缺图直接发请求，后端报错后落到 HTTP
  // 拦截器弹出「网络错误」，用户看不出真正原因是没传图。现在改为本地拦截。
  //
  // ⚠️ 角色复用 needCharacterBackground（字面是「请设置角色背景」）：它历史上指的就是
  // 封面 / 背景图，跟下面那条「背景故事」校验（needCharacterBackstory）是两回事，改文案时别弄混。
  // 人设用 needCharacterPhoto，避免「角色背景」这个措辞和人设模式对不上。
  if (!avatar.value && !cover.value) {
    action({
      title: t('common.warning'),
      message: isPersona.value ? t('create.needPersonaPhoto') : t('create.needCharacterPhoto'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!tags.value.length) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterTags'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  if (!intro.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterDescription'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  // 背景故事、对话风格是选填项，不校验必填（创建角色与人设共用本表单）。
  // 开场白仍是必填；人设模式下开场白输入框是隐藏的（见模板 v-if="!isPersona"），跳过校验。
  if (!isPersona.value && !greeting.value.trim()) {
    action({
      title: t('common.warning'),
      message: t('create.needCharacterGreeting'),
      type: 'warn',
      confirmText: t('common.ok')
    })
    return
  }

  // 与 soultalk.cc_pub 保持一致：克隆流程不再用「复制自模板的签名图会过期」拦提交
  // （入口那道见 onMounted 的 clone 分支）。新建 / 编辑保持原有校验。
  if (route.query.action !== 'clone') {
    // 图片还是「复制自」模板的签名地址（会过期）：必须先下载重新上传后才能创建
    const expiringImage = findExpiringImage()
    if (expiringImage) {
      promptReuploadExpiringImage({
        ...expiringImage,
        message: t('create.reuploadBeforeCreate')
      })
      return
    }
  }

  const ageCheck = ensureValidAge()
  if (!ageCheck.ok) return
  const ageValue = ageCheck.value

  const obj = {
    userId: user.value.user_id,
    name: name.value,
    age: ageValue,
    gender: gender.value,
    avatar: avatarUrl.value,
    cover: coverUrl.value,
    intro: intro.value,
    personality: personality.value,
    // 人设不填背景故事：提交时不带这个字段，避免把旧值/空值写回后端
    ...(isPersona.value ? {} : { background: background.value }),
    voice_description: dialogue.value,
    greeting: greeting.value,
    tags: tags.value,
    is_public: isCloneFlow.value ? false : isPublic.value
  }

  // 人设：标记 entity_type 与默认标记
  if (isPersona.value) {
    obj.entity_type = 'profile'
    obj.set_default = isDefaultPersona.value
  }

  const loading = ElLoading.service({
    lock: true,
    text: t('common.loading'),
    background: 'rgba(0, 0, 0, 0.7)',
    customClass: 'el-custom-loading'
  })

  // loading 带 lock:true 会盖住整页并拦截点击，必须先关掉再弹额度提示，
  // 否则弹窗里的 Upgrade 按钮点不到，看起来就是一直卡在 Loading。
  let loadingClosed = false
  const closeLoading = () => {
    if (loadingClosed) return
    loadingClosed = true
    loading.close()
  }

  try {
    // 编辑：带上 uuid 调更新接口；新建：走创建接口
    const editingId = editingCharacterId.value || (isEdit.value ? String(curClone.value?.uuid || '') : '')
    // 聊天页「复制此角色」入口会带 source_type=clone：显式透传给创建接口，
    // 后端据此按「热门角色」计价扣 100 钻石。只在新建时带，编辑走 update 接口不带。
    // 其它入口（角色主页克隆、创作中心新建等）不带这个 query，行为不变。
    if (!editingId && String(route.query.source_type || '') === 'clone') {
      obj.source_type = 'clone'
    }
    const res = editingId
      ? await updateOcCharacter({ ...obj, uuid: editingId })
      : await addOcCharacter(obj)

    // 新建人设达到额度上限时，后端可能正常返回 action 而不是抛 HTTP 错误。
    // 必须在判断 uuid 之前处理，否则会被误报成「创建失败」。
    // 先关 loading 再弹提示 / 跳订阅页，避免遮罩挡住 Upgrade 按钮。
    if (!editingId && res?.action) {
      closeLoading()
      if (await handleCreateCharacterAction(res.action)) return
    }

    const isSuccess = editingId ? Boolean(res?.success || res?.uuid) : Boolean(res?.uuid)

    if (isSuccess) {
      draftStore.clearDraft(user.value?.user_id || '')
      // 标记已提交：下面的跳转会走同一个路由守卫，靠这个放行而不是再弹一次确认
      formSubmitted = true
      if (isPersona.value) {
        // 用户明确勾选了「设为默认」：先把新的默认人设写进本地缓存，再刷新列表。
        // 刷新结果会用本地默认值标记预设，避免接口短暂返回旧默认时把它改回去。
        if (isDefaultPersona.value) {
          cacheDefaultPersonaId(editingId || res?.uuid || '')
        }
        clearPersonaListCache(user.value?.user_id)
        await refreshPersonaListCache(user.value?.user_id)
        // 记录本次修改时间：回到个人中心 / 创作中心时，刚保存的人设要排在预设人设后面
        markPersonaEdited(editingId || res?.uuid || '')
      } else {
        // 「我的创作」：编辑保存后把这张卡排到列表第一位
        markCharacterEdited(editingId || res?.uuid || '')
      }

      // 复制角色（source_type=clone）会扣 100 钻石：成功后同步一次用户信息，
      // 顶栏/首页的钻石数跟着一起更新，不用再手动刷新页面
      if (obj.source_type === 'clone') {
        try {
          await mainStore.updateUser()
        } catch (error) {
          // 角色此时已经创建成功，用户信息同步失败不能回滚创建结果，
          // 也不能让外层 catch 误报「创建失败」。
          console.error('创建角色后同步用户信息失败:', error)
        }
      }

      // 创建人设成功且用户还没有昵称时，把人设名设置为昵称
      if (isPersona.value && !isEdit.value && !localStorage.getItem('nikeName')) {
        try {
          const nickRes = await setUserNickname({
            userId: user.value.user_id,
            isGlobal: true,
            info: { name: name.value.trim() }
          })
          localStorage.setItem('nikeName', nickRes?.name || name.value.trim())
          localStorage.setItem('currentUserId', String(user.value.user_id))
        } catch (error) {
          console.error('设置昵称失败:', error)
        }
      }

      // 从聊天页右侧栏「去创建人设」进来（带 conversationId）时：
      // 创建成功后把新创建的人设切换为当前会话使用的人设（后端 + 本地映射），
      // 这样聊天里 AI 用的是这个人设、消息气泡头像也立即用上它的头像。
      const personaConversationId = String(route.query.conversationId || '')
      if (isPersona.value && !editingId && personaConversationId && res?.uuid) {
        try {
          await switchChatProfile({ profileId: res.uuid, conversationId: personaConversationId })
          writePersonaByConversation(personaConversationId, res.uuid)
        } catch (error) {
          console.error('新创建人设切换为当前会话失败:', error)
        }
      }

      // 编辑成功后：把最新角色信息同步到本地会话，聊天页才能显示改完的内容
      if (isEdit.value && curClone.value?.uuid) {
        await syncEditedCharacterToChat(curClone.value.uuid)
      }

      const result = action({
        title: t('common.success'),
        // 人设和 OC 的措辞分开：建/改人设时说的是「人设创建成功」，不该冒出 character
        message: isPersona.value
          ? t(isEdit.value ? 'create.personaEditSuccess' : 'create.personaCreateSuccess')
          : t(isEdit.value ? 'create.editSuccess' : 'create.createSuccess'),
        type: 'success',
        confirmText: t('common.ok')
      })
      // 编辑完成后的去向 = 进入编辑前的那一页。所有编辑入口都会带 returnTo：
      // 创作中心列表（我的创作 / 我的人设）、角色主页、聊天页右侧栏。
      // 以前只特判了聊天页，其余一律跳角色详情页，于是从创作中心点「编辑」进来、
      // 改完点更新，人会被丢到角色页而不是回到创作中心。
      const returnTo = typeof route.query.returnTo === 'string' ? route.query.returnTo : ''

      // 1. 采用同事的安全校验：returnTo 来自路由 query（外部可控）
      // 只接受站内相对路径（'/' 开头且不是 '//'），避免被拼出站外地址（开放重定向漏洞）。
      const isInternalPath = returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')
      const returnRoute = isInternalPath ? router.resolve(returnTo) : null

      // 2. 保留你的返回逻辑：判断是否是 chat
      const backToChat = returnRoute?.name === 'chat'

      // 3. 保留你的白名单和参数缺失兜底逻辑（用户按返回键回不到表单的防御）
      // story-scene：从剧场设置里点「创建人设」进来，创建完要回到原来的剧场会话。
      const RETURNABLE_ROUTE_NAMES = ['create', 'chat', 'character', 'story-scene']
      const canReturnToOrigin =
        Boolean(returnRoute?.matched?.length) &&
        RETURNABLE_ROUTE_NAMES.includes(String(returnRoute?.name || '')) &&
        // character 页必须有角色 id，缺了就是无效目标
        (returnRoute.name !== 'character' || Boolean(returnRoute.params?.characterId))

      if (result) {
        if (backToChat) {
          // 回聊天页并把右侧栏重新打开：用户刚在这个面板里改完，应该回到面板里看到结果
          setStore.showChatRight = true
          router.replace(returnTo)
        } else if (editingId && canReturnToOrigin) {
          // replace 而不是 push：不把编辑表单留在历史里，否则从来源页再点返回会回到表单。
          // 只作用于「更新」分支，新建流程仍走下面的列表插入逻辑。
          router.replace(returnTo)
        } else if (editingId) {
          // 更新成功后不再跳角色主页：回到用户进来的那一页
          //（个人中心 / 创作中心 / 角色主页），口径和同页的「取消」一致，
          // returnTo 缺失或不是站内路径时才回落到创作中心。
          safeBackNavigate({ router, route, defaultBasePath: 'create' })
        } else {
          const creationCenterTarget = {
            path: '/create',
            query: {
              action: 'create'
            }
          }
          // 创建完成后停在哪，取决于从哪进来的：
          // - 创作中心自己的入口（returnTo 就是创作中心，或没带来源信息）：留在创作中心，
          //   把刚建好的角色插进列表（走 localStorage 那条既有链路）；
          // - 个人中心等其它入口：回到进来的那一页（那一页自己会重新拉列表），
          //   创建页这一层不留在历史里，返回按钮也就不会再退回这张已经提交过的空表单。
          const cameFromCreationCenter = !isInternalPath
            || returnRoute?.name === 'create'
          if (cameFromCreationCenter) {
            // 新建的角色通过这个 key 交给创作中心列表（creation.vue 读到后 insert 进列表），
            // 只在真的跳 /create 时才写：否则这份数据会一直留在本地，
            // 被下一次进入创作中心当成「刚创建的角色」重复插进列表。
            // 人设不属于「我的创作」，不写：回到创作中心后由「我的人设」列表重新拉取展示。
            if (!isPersona.value) localStorage.setItem('character', JSON.stringify(res))
            router.push(creationCenterTarget)
          } else if (canReturnToOrigin) {
            router.replace(returnTo)
          } else {
            // returnTo 不存在、不是有效站内路由，或缺少角色必填参数时，
            // 回到创作中心，避免创建成功后进入空白页。
            if (!isPersona.value) localStorage.setItem('character', JSON.stringify(res))
            router.push(creationCenterTarget)
          }
        }
      }
    } else {
      action({
        title: t('common.error'),
        message: editingId ? t('create.updateFailedTryAgain') : t('create.createFailedTryAgain'),
        type: 'fail',
        confirmText: t('common.ok')
      })
    }
    closeLoading()
  } catch (error) {
    // 额度不足时 action 可能在错误响应体中返回，优先按后端路由处理。
    // 同样先关 loading：否则遮罩会挡住跳转前的提示弹窗。
    if (error?.response?.data?.action) {
      closeLoading()
      if (await handleCreateCharacterAction(error.response.data.action)) return
    }
    action({
      title: t('common.error'),
      message: t('create.createFailedTryAgain'),
      type: 'fail',
      confirmText: t('common.ok')
    })
    console.log('get 错误:', error)
    closeLoading()
  }
}

// 取消创建
const cancle = async() => {
  // 表单和进来时一样（没改过）：没有什么可丢弃的，不必问「取消将丢弃」，直接走。
  // 判断口径和路由守卫用的同一个指纹，两处不要各写一套。
  if (formSignature() !== initialFormSignature) {
    const res = await action({
      title: t('create.tips'),
      message: t('create.cancelWillDiscard'),
      type: 'confuse',
      confirmText: t('common.yes')
    })
    if (!res) return
  }
  // 已确认过「取消将丢弃」（或本来就没改过）：跳过路由守卫的二次确认。
  // 不用额外清理表单：本页不缓存未提交内容，离开即丢。
  skipLeaveConfirm = true
  // 回「用户来的地方」，口径和返回按钮 safeBack 完全一致：
  // 从创作中心进来的（creation.vue 带了 returnTo）回创作中心，从聊天侧边栏
  // 编辑人设进来的回聊天页；没有来源信息时才回落到创作中心。
  // 原来这里写死跳 name: 'home'，等于取消创建就把人扔到探索页去了。
  safeBackNavigate({ router, route, defaultBasePath: 'create' })
}
</script>

<style lang="scss" scoped>
  @function px2rem($px) {
    @return calc($px / 16) * 1rem;
  }


  .create-photo-group{
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .create-center {
    display: flex;
    min-height: 100vh;
    background-color: #20182e;

    .top-message {
      position: fixed;
      top: 0;
      right: 0;
      left: 200px;
      &:dir(rtl) {
        left: 0;
        right: 200px;
      }
      z-index: 10;
      width: 100%;
      height: px2rem(70);
      background-color: #20182e;
      display: flex;
      align-items: center;
      justify-content: flex-start;

      .back-arrow {
        margin-left: 20px;
      }

      img {
        width: 20px;
        height: 20px;
      }
    }

    .create-center-container {
      .create-center-box {
        width: 100%;
        margin-top: px2rem(70);
        // 底部留出固定操作栏的高度，保证最后一个字段能滚到操作栏上方
        padding-bottom: 120px;

        .create-style-skeleton-list {
          display: flex;
          gap: 12px;
          padding: 4px 2px 6px;
          overflow: hidden;
        }

        .create-style-skeleton-item {
          flex: none;
          width: 118px;
          overflow: hidden;
          border-radius: 16px;
          background: #362d42;
        }

        .create-style-skeleton-image,
        .create-style-skeleton-name {
          display: block;
          background: linear-gradient(90deg, #3b3048 25%, #564568 50%, #3b3048 75%);
          background-size: 200% 100%;
          animation: create-style-skeleton-shimmer 1.4s ease-in-out infinite;
        }

        .create-style-skeleton-image {
          height: 150px;
        }

        .create-style-skeleton-name {
          height: 34px;
          margin-top: 1px;
        }

        @keyframes create-style-skeleton-shimmer {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }

        // 图片风格：横向滚动的示例图卡片（App 建立角色页样式）
        .create-style-list {
          display: flex;
          gap: 12px;
          padding: 4px 2px 6px;
          overflow-x: auto;
          overflow-y: hidden;
          scrollbar-width: none;
          overscroll-behavior-x: contain;
          cursor: grab;

          &:active {
            cursor: grabbing;
          }

          &::-webkit-scrollbar {
            display: none;
          }

          .create-style-item {
            position: relative;
            flex: none;
            width: 118px;
            padding: 0;
            border: 2px solid transparent;
            border-radius: 16px;
            background: #362d42;
            overflow: hidden;
            cursor: pointer;
            transition: border-color 0.2s ease, transform 0.2s ease;

            @media (hover: hover) {
              &:hover {
                transform: translateY(-2px);
              }
            }

            &.active {
              border-color: #826efe;
              box-shadow: 0 0 0 2px rgba(130, 110, 254, 0.22);
            }

            .create-style-image {
              display: block;
              width: 100%;
              height: 150px;
              object-fit: cover;
            }

            .create-style-image-fallback {
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 34px;
              font-weight: 700;
              color: #c9b8ff;
              background: linear-gradient(160deg, #4a3b67, #2f2740);
            }

            .create-style-name {
              display: block;
              padding: 8px 6px;
              background: rgba(16, 12, 24, 0.82);
              color: #fff;
              font-size: 13px;
              line-height: 1.2;
              text-align: center;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
        }

        .create-title {
          display: flex;
          margin: 20px 0 10px;

          .create-text {
            color: #fff;
            margin-right: 10px;
            font-size: 1.3vw;
          }

          // 必填项标记：与 iOS「建立角色」页一致，红色 * 紧贴标题
          .required-mark {
            color: #ff4a4a;
            margin-left: 4px;
            font-size: 0.95em;
            line-height: 1;
          }

          img {
            width: 20px;
            height: 20px;
          }
        }

        .create-input {
          width: 100%;
          height: 50px;
          background-color: #463e52;
          border-radius: 12px;
          margin: 20px 0;
          padding: 0 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border: 1px solid transparent;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;

          // 悬浮：边框变紫、底色微亮
          @media (hover: hover) {
            &:hover {
              border-color: rgba(157, 116, 254, 0.65);
              background-color: #4c4360;
            }
          }

          // 聚焦：更明显的紫色边框 + 外发光
          &:focus-within {
            border-color: #9d74fe;
            background-color: #4c4360;
            box-shadow: 0 0 0 3px rgba(157, 116, 254, 0.2);
          }

          .age-field & {
            &.has-error {
              border-color: #ff5f6d;
              box-shadow: 0 0 0 3px rgba(255, 95, 109, 0.16);
            }
          }

          input {
            width: 85%;
            height: 100%;
            border: none;
            background: transparent;
            color: #fff;

            &::placeholder {
              transition: color 0.2s ease;
            }
          }

          &:hover input::placeholder,
          &:focus-within input::placeholder {
            color: #c9b8ff;
          }

          .random-name-btn {
            flex: none;
            width: 32px;
            height: 32px;
            padding: 5px;
            border: 0;
            border-radius: 8px;
            background: transparent;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.2s ease, transform 0.2s ease;

            img {
              width: 22px;
              height: 22px;
              object-fit: contain;
            }

            @media (hover: hover) {
              &:hover {
                background-color: rgba(130, 110, 254, 0.2);
                // transform: rotate(18deg);
              }
            }

            &:active {
              transform: scale(0.92);
            }
          }

          .input-count {
            margin-right: 10px;
            color: #b3a6bf;
            transition: color 0.2s ease;
          }

          &:hover .input-count,
          &:focus-within .input-count {
            color: #c9b8ff;
          }
        }

        .create-gender {
          display: flex;
          align-items: center;
          margin: 20px 0;

          .create-gender-item {
            height: 36px;
            border-radius: 18px;
            background-color: #463e52;
            padding: 5px 20px;
            display: flex;
            align-items: center;
            margin-inline-end: 20px;
            border: 1px solid transparent;
            transition: border-color 0.2s ease, background-color 0.2s ease;

            &:last-child {
              margin-inline-end: 0;
            }

            // 悬浮：边框变紫、文字变浅紫
            @media (hover: hover) {
              &:hover {
                border-color: rgba(157, 116, 254, 0.8);
                background-color: #4c4360;

                .gender-item-name {
                  color: #c9b8ff;
                }
              }
            }

            .gender-item-name {
              transition: color 0.2s ease;
            }

            .doat {
              width: 12px;
              height: 12px;
              border-radius: 50%;
              border: 1px solid #d9d9d9;
              // 逻辑属性：LTR 在文字左侧、RTL 在文字右侧，圆圈和文字之间始终有间距
              margin-inline-end: 5px;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .active {
              background-color: #fff;
            }
          }
        }

        .create-info {
          color: #b3a6bf;
          margin-top: 10px;

          span {
            color: #826efe;
          }
        }

        .create-tips {
          // 颜色和字号都跟 create-info 保持一致
          color: #b3a6bf;
          margin-top: 3px;

          // 风格说明紧跟「图片风格」标题、位于图片卡片上方
          &.create-style-tips {
            margin: 0 0 14px;
          }
        }

        .create-photo {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 24px;
          margin-top: 30px;

          .create-select-item {
            width: 200px;
            height: 200px;
            background-color: #463e52;
            border-radius: 20px;
            border: 1px dashed #826efe;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            // margin-right: 26px;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;

            // 悬浮：虚线边框变亮 + 外发光
            @media (hover: hover) {
              &:hover {
                border-color: #b99cff;
                box-shadow: 0 0 0 4px rgba(157, 116, 254, 0.16);
              }
            }

            .cover-img {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;

              img {
                max-width: 100%;
                max-height: 100%;
                object-fit: cover;
                border-radius: 20px;
              }
            }

            .avatar-img {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;

              img {
                max-width: 100%;
                max-height: 100%;
                border-radius: 20px;
              }
            }

            .default-photo {
              display: flex;
              flex-direction: column;
              align-items: center;

              .upload-icon {
                img {
                  width: 50px;
                  height: 50px;
                }
              }

              .default-photo-text {
                color: #b3a6bf;
                margin-top: 20px;
                text-align: center;
              }
            }

            .photo-generating {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              border-radius: 20px;
              background: rgba(0, 0, 0, 0.6);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 12px;
              z-index: 5;

              img {
                width: 40px;
                height: 40px;
              }

              span {
                color: #fff;
                font-size: 14px;
              }

              // 进度数字放在「生成中…」上面，字号更大更醒目
              .generating-progress {
                font-size: 22px;
                font-weight: 700;
                line-height: 1;
                color: #ffef63;
              }
            }

            // 生图失败：显示重试入口（不透明底，避免与下层文字重叠）
            .photo-retry {
              background: rgba(0, 0, 0, 0.85);

              .retry-icon {
                font-size: 40px;
                line-height: 1;
                color: #826efe;
                transition: color 0.2s ease;
              }

              span {
                color: #c9b8ff;
                font-weight: 600;
                transition: color 0.2s ease;
              }

              // 可点的只有图标和文字这两个重试入口（整块覆盖层不再吞点击，
              // 点框里别处是「自己上传」），所以悬浮反馈也只给它们，
              // 不给整块 —— 否则会误导成「点哪都能重试」。
              @media (hover: hover) {
                .retry-icon:hover,
                span:hover {
                  color: #ffef63;
                }
              }
            }
          }

          .create-photo-bleow {
            width: 48%;
            margin-right: 0;
          }

          .generate-with-ai {
            flex-direction: column;
            gap: 10px;
            margin-right: 0;
            border-style: solid;
            border-color: rgba(183, 143, 255, 0.7);
            background:
              radial-gradient(circle at 25% 20%, rgba(244, 198, 128, 0.2), transparent 44%),
              linear-gradient(145deg, #4f337b, #291d48 72%);
            color: #ffffff;
            font: inherit;
            text-align: center;

            .generate-with-ai-icon {
              color: #f4c680;
              font-size: 42px;
              line-height: 1;
              text-shadow: 0 0 24px rgba(194, 147, 255, 0.65);
            }

            strong {
              font-size: 17px;
              transition: color 0.2s ease;
            }

            small {
              color: #cdbfe2;
              font-size: 13px;
            }

            // 悬浮：主标题变高亮黄
            @media (hover: hover) {
              &:hover strong {
                color: #ffef63;
              }
            }
          }
        }

        .create-photo-mobel {
          justify-content: space-between;
        }

        .image-to-text-btn {
          width: 100%;
          height: 72px;
          margin-top: 20px;
          border-radius: 16px;
          border-style: solid;
          border-color: rgba(183, 143, 255, 0.7);
          background:
            radial-gradient(circle at 25% 20%, rgba(244, 198, 128, 0.2), transparent 44%),
            linear-gradient(145deg, #4f337b, #291d48 72%);
          color: #ffffff;
          font: inherit;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;

          .generate-with-ai-icon {
            color: #f4c680;
            font-size: 28px;
            line-height: 1;
            text-shadow: 0 0 24px rgba(194, 147, 255, 0.65);
          }

          strong {
            font-size: 17px;
            transition: color 0.2s ease;
          }

          small {
            color: #cdbfe2;
            font-size: 13px;
          }

          // 悬浮：主标题变高亮黄
          @media (hover: hover) {
            &:hover strong {
              color: #ffef63;
            }
          }
        }

        // 标签说明：放在标签卡片外，和上面的「角色標籤」标题保持同一列
        .create-tags-title {
          color: #b3a6bf;
          margin: 0 0 12px;
        }

        .create-tags {
          width: 100%;
          height: auto;
          padding: 20px 40px;
          background-color: #463e52;
          border-radius: 20px;

          .create-tags-group {
            width: 100%;
            display: flex;
            flex-wrap: wrap;

            .tags-group-item {
              display: inline-block;
              padding: 3px 15px;
              border-radius: 18px;
              background-color: #665096;
              margin-right: 15px;
              margin-bottom: 10px;
              display: flex;
              align-items: center;

              img {
                max-width: 16px;
                max-height: 16px;
                margin-left: 5px;
              }
            }

            .tags-group-item:hover {
              background-color: #826efe;
            }
          }

          .create-tags-input {
            width: 100%;
            height: 50px;
            background-color: #362d42;
            border-radius: 10px;
            display: flex;
            align-items: center;
            margin-bottom: 10px;
            overflow: hidden;
            border: 1px solid transparent;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;

            // 聚焦输入框时整条变色，和上面的输入框保持一致
            &:focus-within {
              border-color: #9d74fe;
              box-shadow: 0 0 0 3px rgba(157, 116, 254, 0.2);
            }

            .tags-manual-input {
              flex: 1;
              height: 100%;
              border: none;
              background: transparent;
              color: #fff;
              padding: 0 15px;
              font-size: 14px;

              &::placeholder {
                color: #b3a6bf;
              }
            }

            .tags-manual-add {
              height: 100%;
              display: flex;
              align-items: center;
              padding: 0 20px;
              color: #fff;
              background-color: #665096;
              font-size: 14px;
              transition: background-color 0.2s ease, color 0.2s ease;

              &:hover {
                background-color: #826efe;
                color: #ffef63;
              }
            }
          }

          .create-tags-container {
            width: 100%;
            margin-top: 20px;

            // 分组标签页（种族/身份/…）：横向可滚动，选中项有白色文字 + 下划线
            .tag-category-tabs {
              display: flex;
              align-items: center;
              gap: 22px;
              margin-bottom: 18px;
              overflow-x: auto;
              border-bottom: 1px solid rgba(255, 255, 255, 0.06);
              scrollbar-width: none;

              &::-webkit-scrollbar {
                display: none;
              }

              .tag-category-tab {
                position: relative;
                flex: none;
                padding: 0 2px 10px;
                border: 0;
                background: transparent;
                color: #9c93a9;
                font-size: 15px;
                font-weight: 500;
                cursor: pointer;
                transition: color 0.2s ease;

                &:hover {
                  color: #d8d0e4;
                }

                &.active {
                  color: #fff;

                  &::after {
                    content: '';
                    position: absolute;
                    left: 50%;
                    bottom: -1px;
                    width: 18px;
                    height: 2px;
                    border-radius: 2px;
                    background: #826efe;
                    transform: translateX(-50%);
                  }
                }
              }
            }

            // 标签胶囊：多行自动换行
            .tag-chip-grid {
              display: flex;
              flex-wrap: wrap;
              gap: 10px;

              &.tag-chip-grid-measure {
                width: 100%;
                height: 0;
                visibility: hidden;
                pointer-events: none;
                overflow: hidden;
              }

              .tag-chip {
                padding: 10px 16px;
                border: 1px solid transparent;
                border-radius: 12px;
                background-color: #362d42;
                color: #e6e1ee;
                font-size: 14px;
                line-height: 1;
                cursor: pointer;
                transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;

                &:hover {
                  background-color: #453a55;
                }

                &.active {
                  border-color: #826efe;
                  background-color: rgba(130, 110, 254, 0.16);
                  color: #c9b8ff;
                }
              }
            }

            // 「更多 / 收起」：两侧细线夹住文字
            .tag-group-more {
              width: 100%;
              margin-top: 16px;
              padding: 0;
              border: 0;
              background: transparent;
              display: flex;
              align-items: center;
              gap: 12px;
              color: #b3a6bf;
              font-size: 14px;
              cursor: pointer;

              .tag-group-more-line {
                flex: 1;
                height: 1px;
                background: rgba(255, 255, 255, 0.08);
              }

              .tag-group-more-text {
                display: inline-flex;
                align-items: center;
                gap: 6px;
              }

              .tag-group-more-icon {
                transition: transform 0.2s ease;
                transform: rotate(90deg); // 收起时指向下

                &.expanded {
                  transform: rotate(-90deg);
                }
              }
            }
          }
        }

        .advanced-settings-toggle {
          width: 100%;
          margin: 28px 0 8px;
          padding: 0;
          border: 0;
          background: transparent;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #b3a6bf;
          font: inherit;
          font-size: 18px;
          cursor: pointer;

          .advanced-settings-line {
            flex: 1;
            height: 1px;
            background: rgba(255, 255, 255, 0.28);
          }

          .advanced-settings-label {
            color: #c9b8ff;
            white-space: nowrap;
            transition: color 0.2s ease;
          }

          .advanced-settings-icon {
            flex: none;
            transition: transform 0.2s ease;
            transform: rotate(90deg);

            &.expanded {
              transform: rotate(-90deg);
            }
          }

          @media (hover: hover) {
            &:hover {
              .advanced-settings-label {
                color: #ffef63;
              }

              .advanced-settings-line {
                background: rgba(201, 184, 255, 0.65);
              }
            }
          }
        }

        .write-from-settings-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin: 20px 0;

          .write-from-settings-heading {
            min-width: 0;
            flex: 1;
          }

          .write-from-settings-title {
            display: flex;
            align-items: center;
            gap: 10px;

            .create-text {
              color: #fff;
              font-size: 1.3vw;
            }

            img {
              width: 20px;
              height: 20px;
            }
          }

          p {
            margin: 8px 0 0;
            // 和 create-info 同一颜色与字号
            color: #b3a6bf;
            font-size: clamp(11px, 0.68vw, 14px);
            line-height: 1.4;
          }
        }

        .write-from-settings-btn {
          flex: none;
          width: auto;
          min-height: 56px;
          margin: 0;
          padding: 0 20px;
          border: 0;
          border-radius: 10px;
          background-color: #665096;
          color: #fff;
          font: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          white-space: nowrap;
          transition: background-color 0.2s ease, color 0.2s ease;

          .write-from-settings-icon {
            color: #fff;
            font-size: 18px;
            line-height: 1;
          }

          strong {
            font-size: 14px;
            font-weight: 400;
            transition: color 0.2s ease;
          }

          @media (hover: hover) {
            &:hover {
              background-color: #826efe;
              color: #ffef63;

              strong {
                color: #ffef63;
              }
            }
          }

          &:active {
            transform: translateY(0);
          }
        }

        // 人设：「簡介」标题行右侧的 AI 撰写按钮
        .intro-title-row {
          align-items: center;
          flex-wrap: wrap;
          row-gap: 8px;

          .intro-inline-write-btn {
            margin-inline-start: auto;
            min-height: 40px;
            padding: 0 14px;
            border-radius: 9px;
            gap: 6px;

            .write-from-settings-icon {
              font-size: 15px;
            }

            strong {
              font-size: 13px;
            }
          }
        }

        .create-visibility {
          width: 100%;
          height: auto;
          padding: 20px 40px;
          background-color: #463e52;
          border-radius: 20px;

          .create-visibility-item {
            display: flex;
            align-items: center;
            margin-bottom: 12px;

            @media (hover: hover) {
              &:hover .visibility-name {
                color: #c9b8ff;
              }
            }

            .visibility-name {
              transition: color 0.2s ease;
            }

            .visibility-doat {
              width: 16px;
              height: 16px;
              border-radius: 50%;
              border: 1px solid #d9d9d9;
              margin-right: 15px;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: border-color 0.2s ease, box-shadow 0.2s ease;

              // 悬浮：圆点边框变紫
              @media (hover: hover) {
                &:hover {
                  border-color: #9d74fe;
                  box-shadow: 0 0 0 3px rgba(157, 116, 254, 0.2);
                }
              }
            }

            .active {
              background-color: #9367fe;
              border: none;
            }
          }

          .create-visibility-info {
            background-color: #362d42;
            border-radius: 10px;
            padding: 20px;
            font-size: 14px;
            color: #b3a6bf;
            margin-top: 30px;
          }
        }

        .create-default-switch {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 10px;

          .switch-box {
            width: 46px;
            height: 26px;
            border-radius: 13px;
            background: #5f576b;
            position: relative;
            transition: background 0.2s ease, box-shadow 0.2s ease;

            // 悬浮：外发光（锁定时不给反馈，因为点了也没用）
            @media (hover: hover) {
              &:not(.locked):not(.checking):hover {
                box-shadow: 0 0 0 3px rgba(157, 116, 254, 0.25);
              }
            }

            .switch-dot {
              position: absolute;
              top: 3px;
              left: 3px;
              width: 20px;
              height: 20px;
              border-radius: 50%;
              background: #fff;
              transition: transform 0.2s ease;
            }

            &.active {
              background: linear-gradient(to right, #9d74fe, #814fff);

              .switch-dot {
                transform: translateX(20px);
              }
            }

            // 首次创建人设：强制为默认人设，开关不可关闭
            &.locked {
              cursor: not-allowed;
              opacity: 0.7;
            }

            // 正在查询是否已有人设：结果未知，暂不响应点击
            &.checking {
              cursor: progress;
              opacity: 0.7;
            }
          }

          .switch-label {
            color: #fff;
            font-size: 14px;
          }
        }

        .create-aiwrite {
          width: 100%;
          min-height: 150px;
          display: flex;
          flex-direction: column;

          padding:20px 10px;
          background-color: #463e52;
          border-radius: 20px;

          :deep(.el-textarea) {
            border: none !important;
            box-shadow: none !important;
          }

          :deep(.el-textarea__inner) {
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            background: transparent;
            font-size: 16px;
            color: #fff;
            resize: none;
          }

          textarea {
            width: 100%;
            min-height: 80px;
            border: none;
            border-radius: 10px;
            background: transparent;
            font-size: 16px;
            color: #fff;
            resize: none;
          }

          textarea::placeholder {
            color: #b3a6bf;
          }

          .ai-write-btn {
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            align-self: flex-end;
            margin-top: auto;
            z-index: 10;
            padding: 0 16px;
            background: linear-gradient(to right, #9d74fe, #814fff);
            border-radius: 18px;
            transition: transform 0.2s ease, box-shadow 0.2s ease;

            // 悬浮：上浮 + 发光，文字变高亮黄
            @media (hover: hover) {
              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 18px rgba(129, 79, 255, 0.45);

                span {
                  color: #ffef63;
                }
              }
            }

            span {
              color: #fff;
              font-size: 14px;
              font-weight: 600;
              white-space: nowrap;
              transition: color 0.2s ease;
            }
          }
        }

        .info-textarea {
          position: relative;

          // .ai-writer {
          //   position: absolute;
          //   bottom: 20px;
          //   right: 20px;
          // }
        }
        // 底部操作栏固定在视口底部：「建立 / 取消」始终可见，不随表单滚动。
        // left 让开固定侧边栏，内边距与表单容器的 20px 对齐，按钮宽度和表单一致。
        .create-bottom-btn {
          position: fixed;
          left: 200px;
          right: 0;
          bottom: 0;
          z-index: 20;
          min-height: 96px;
          margin-top: 0;
          padding: 16px 1.5% calc(16px + env(safe-area-inset-bottom));
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          background: #141427;
          border-top: 1px solid rgba(255, 255, 255, 0.12);

          &:dir(rtl) {
            left: 0;
            right: 200px;
          }

          .create-bottom-hint {
            flex: 0 1 auto;
            min-width: 0;
            color: #9e93ac;
            font-size: 14px;
            line-height: 1.5;
          }

          .create-bottom-visibility {
            display: flex;
            align-items: center;
            gap: 18px;
            flex: 1;
            min-width: 0;

            .create-visibility-item {
              display: flex;
              align-items: center;
              color: #d8d0e0;
              font-size: 13px;
              white-space: nowrap;

              .visibility-doat {
                width: 16px;
                height: 16px;
                margin-right: 8px;
                border: 1px solid #d9d9d9;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: border-color 0.2s ease, box-shadow 0.2s ease;

                &.active {
                  border: none;
                  background-color: #9367fe;
                }
              }

              @media (hover: hover) {
                &:hover {
                  color: #c9b8ff;

                  .visibility-doat {
                    border-color: #9d74fe;
                    box-shadow: 0 0 0 3px rgba(157, 116, 254, 0.2);
                  }
                }
              }
            }
          }
          .create-bottom-actions {
            display: flex;
            align-items: center;
            gap: 20px;
            flex: none;
          }

          .create-submit-btn,
          .create-cancle-btn {
            width: 142px;
            height: 44px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            font-size: 16px;
            font-weight: bold;
            box-sizing: border-box;
          }

          .create-submit-btn {
            order: 2;
            color: #fff;
            background: linear-gradient(to right, #9d74fe, #814fff);
            transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;

            span {
              margin-left: 8px;
              font-size: 22px;
              line-height: 1;
            }

            @media (hover: hover) {
              &:hover {
                transform: translateY(-2px);
                filter: brightness(1.1);
                box-shadow: 0 8px 22px rgba(129, 79, 255, 0.5);
              }
            }

            &:active {
              transform: translateY(0);
            }
          }

          .create-cancle-btn {
            order: 1;
            border: 1px solid rgba(255, 255, 255, 0.12);
            background: #2b2635;
            color: #e8e1ef;
            transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;

            @media (hover: hover) {
              &:hover {
                border-color: rgba(157, 116, 254, 0.75);
                background-color: #403650;
                color: #fff;
              }
            }
          }
        }
      }
    }
  }

  @media (max-width: 767px) {
    .create-center {
      .create-center-container {
        margin-left: 0;
        &:dir(rtl) {
          margin-right: 0;
        }

            .create-center-box {
              // 移动端没有常驻侧边栏，操作栏铺满宽度；底部再让出安全区
              padding-bottom: calc(120px + env(safe-area-inset-bottom));

              .create-bottom-btn {
                min-height: 126px;
                padding: 16px 20px calc(16px + env(safe-area-inset-bottom));
                flex-direction: column;
                align-items: stretch;
                gap: 12px;

              .create-bottom-hint {
                font-size: 12px;
              }

              .create-bottom-visibility {
                width: 100%;
                flex: none;
                gap: 12px;
                order: 2;
                overflow-x: auto;
              }

              .create-bottom-actions {
                width: 100%;
                order: 3;
                gap: 10px;
              }

              .create-submit-btn,
              .create-cancle-btn {
                flex: 1;
                width: auto;
                height: 46px;
                font-size: 15px;
              }
              }

              .create-style-skeleton-list {
                gap: 10px;
              }

              .create-style-skeleton-item {
                width: 100px;
              }

              .create-style-skeleton-image {
                height: 128px;
              }

              .create-style-skeleton-name {
                height: 30px;
              }

              .create-style-list {
                gap: 10px;

                .create-style-item {
                  width: 100px;

                  .create-style-image {
                    height: 128px;
                  }

                  .create-style-name {
                    font-size: 12px;
                  }
                }
              }

              .create-photo {
                justify-content: space-between;
                gap: 12px;

                // 宽度基准放在 group 上：之前写在 create-select-item 上，
                // 而 group 是 auto 宽度，百分比无参照导致被挤成细条
                .create-photo-group {
                  flex: 1 1 calc(50% - 6px);
                  min-width: 0;
                }

                .create-select-item,
                .create-select-item.create-photo-bleow {
                  width: 100%;
                  flex-basis: auto;
                  height: auto;
                  aspect-ratio: 1 / 1; // 移动端保持正方形
                  margin-right: 0;
                  padding: 8px;
                }

                // 「使用AI生成」按钮文字较多，移动端整体缩小，避免竖排换行
                .generate-with-ai {
                  gap: 6px;

                  .generate-with-ai-icon {
                    font-size: 30px;
                  }

                  strong {
                    font-size: 14px;
                  }

                  small {
                    font-size: 11px;
                  }
                }

                .default-photo {
                  .upload-icon img {
                    width: 36px;
                    height: 36px;
                  }

                  .default-photo-text {
                    margin-top: 10px;
                    font-size: 12px;
                  }
                }
              }

              .create-gender {
                flex-wrap: nowrap;
                gap: 8px;
                width: 100%;
                max-width: 100%;
                margin: 20px 0;
                overflow-x: auto;
                scrollbar-width: none;

                &::-webkit-scrollbar {
                  display: none;
                }

                .create-gender-item {
                  flex: 0 0 auto;
                  width: max-content;
                  min-width: max-content;
                  margin-inline-end: 0;
                  padding: 5px 12px;
                  justify-content: center;
                  font-size: 14px;
                  white-space: nowrap;

                  .gender-item-name {
                    overflow: visible;
                    text-overflow: clip;
                  }
                }
              }
        }
      }

      .top-message {
        left: 0;
        &:dir(rtl) {
          right: 0;
        }
      }
    }
  }

  // 更换图片选择弹窗
  .photo-action-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 4px;
  }

  .photo-action-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    border-radius: 10px;
    background-color: #f5f4f7;
    color: #333;
    font-size: 16px;
    transition: background-color 0.2s;

    &:hover {
      background-color: #e9e5f7;
    }

    .el-icon {
      font-size: 20px;
      color: #826efe;
    }
  }

  // 建立角色頁桌面版視覺：內容寬度、卡片分段與固定底部操作列對齊設計稿。
  .create-center {
    background:
      radial-gradient(900px 500px at 85% -15%, rgba(137, 82, 202, 0.14), transparent 65%),
      #1d1528;

    .create-center-container {
      width: 100%;
      // max-width: 1160px;
      margin-left: calc(200px + max(0px, (100vw - 200px - 100vw) / 2));
      max-width: 100vw;
      padding: 28px 34px 120px;

      .top-message {
        position: static;
        width: 100%;
        height: auto;
        margin-bottom: 24px;
        background: transparent;

        .top-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: transparent;
          color: #b8aabd;
          font: inherit;

          img {
            width: 20px;
            height: 20px;
          }
        }

        .top-crumb {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-left: 10px;
          color: #b8aabd;
          font-size: 13px;

          strong { color: #f7f1ff; font-size: 15px; }
        }

        .draft-status {
          float: right;
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 9px;
          color: #8e809a;
          font-size: 12px;

          .draft-dot { width: 6px; height: 6px; border-radius: 50%; background: #78d6b0; }
        }
      }

      .top-message {
        position: static;
        width: 100%;
        height: auto;
        margin-bottom: 24px;
        background: transparent;

        .top-back {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: transparent;
          color: #b8aabd;
          font: inherit;

          img {
            width: 20px;
            height: 20px;
          }
        }
      }

      .create-hero {
        margin-top: 0;
        margin-bottom: 0;

        h1 { margin: 0 0 5px; color: #f7f1ff; font-size: 25px; font-weight: 750; letter-spacing: 0.02em; }
        p { margin: 0; color: #b8aabd; font-size: 13px; }
      }

      // 进度条吸顶容器：整个页面滚动时贴在顶部，回到顶部后自然回到标题下方。
      .create-progress-wrap {
        position: sticky;
        top: 0;
        z-index: 18;
        margin-top: 9px;
        margin-bottom: 24px;
        padding: 10px 0;
        background: transparent;
        transition: background-color 0.2s ease, box-shadow 0.2s ease;

        // 吸顶后加底色，避免表单内容从进度条下面穿过去
        &.is-stuck {
          background: #1d1528;
          box-shadow: 0 8px 16px rgba(8, 4, 15, 0.35);
        }
      }

      .create-progress {
        display: flex;
        gap: 7px;
        max-width: 640px;
        margin: 0;

        span { flex: 1; height: 4px; border-radius: 10px; background: rgba(255, 255, 255, 0.09); }
        span.active { background: linear-gradient(90deg, #8f5bea, #b18aff); }
      }

      .create-center-box {
        width: 100%;
        margin-top: 0;

        .form-card {
          margin-bottom: 17px;
          padding: 22px 24px;
          border: 1px solid rgba(220, 204, 239, 0.12);
          border-radius: 17px;
          // 比原来更透一点，让背景图能从卡片里透出来
          background: linear-gradient(145deg, rgba(53, 41, 67, 0.58), rgba(42, 32, 55, 0.65));
          box-shadow: 0 18px 50px rgba(8, 4, 15, 0.22);
        }

        .form-section-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;

          .section-number {
            width: 27px;
            height: 27px;
            display: grid;
            place-items: center;
            border-radius: 9px;
            background: rgba(149, 96, 246, 0.16);
            color: #c9aaff;
            font-size: 12px;
            font-weight: 700;
          }

          h2 { margin: 0; color: #f7f1ff; font-size: 1.5vw; font-weight: 700; }
          p { margin: 2px 0 0; color: #8e809a; font-size: 12px; }
        }

        // 图生文入口：放在角色照片下方
        // 图生文入口紧跟在「角色照片」标题后面，标题行允许换行避免按钮溢出
        .photo-title-row {
          flex-wrap: wrap;
          align-items: center;
          row-gap: 8px;
        }

        .image-to-text-action {
          flex: 0 0 auto;
          margin-inline-start: 8px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border: 1px solid rgba(164, 122, 239, 0.38);
          border-radius: 999px;
          background: rgba(164, 122, 239, 0.12);
          color: #d9c3ff;
          font: inherit;
          font-size: clamp(11px, 0.7vw, 13px);
          line-height: 1.2;
          white-space: nowrap;
          transition: background-color 0.2s ease, color 0.2s ease;

          .generate-with-ai-icon {
            color: #f4c680;
            font-size: 14px;
            line-height: 1;
          }

          @media (hover: hover) {
            &:hover {
              background-color: #826efe;
              color: #ffef63;
            }
          }
        }

        .basic-fields {
          // 中等宽度下三列并排会把名字 / 年龄挤到只剩很窄一截（性别列按内容宽度
          // 不收缩）。这里默认改成两行：名字独占一行，年龄和性别并排；
          // 只有 ≥1550px 的宽屏才恢复三列。
          display: grid;
          width: 100%;
          max-width: 1320px;
          grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
          column-gap: 18px;
          row-gap: 18px;
          align-items: start;

          .name-field {
            grid-column: 1 / -1;
            min-width: 0;
          }

          .age-field,
          .gender-field {
            min-width: 0;
            width: 100%;
          }

          .age-field .age-error {
            margin: -12px 0 12px;
            color: #ff7b86;
            font-size: 12px;
            line-height: 1.4;
          }

          // 年龄是原生 number 输入框：让它占满整行宽度并预留右侧内边距，
          // 上下调节箭头才会落在输入框最右侧，而不是压在提示文字上。
          .age-field {
            .create-input input {
              width: 100%;
              padding-right: 22px;
              box-sizing: border-box;
            }
          }
        }

        .name-input-tools {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
        }

          .gender-heading-text {
            display: flex;
            align-items: baseline;
            gap: 5px;
            white-space: nowrap;

            small {
              color: inherit;
              font-size: 0.62em;
              font-weight: inherit;
            }
          }

          .gender-field .create-title > img {
            display: inline-block;
            width: 20px;
            height: 20px;
          }
          .gender-field,
          .age-field {
            min-width: 0;
          }

          .gender-field .create-gender {
            margin-top: 20px;
          }

        .create-photo {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          flex-wrap: wrap;
          gap: 24px;
          // margin-top: 0;

          .create-photo-group {
            flex: 0 0 auto;
            min-width: 0;
          }

          .create-select-item {
            width: 200px;
            height: 200px;
          }

          .avatar-img,
          .cover-img {
            width: 100%;
            height: 100%;

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
          }
        }
      }
    }
  }

  @media (min-width: 1550px) {
    .create-center .create-center-container .create-center-box .basic-fields {
      display: flex;
      width: fit-content;
      max-width: 100%;
      gap: 18px;
      justify-content: flex-start;

      .name-field {
        flex: 0 0 400px;
      }

      .gender-field {
        flex: 0 0 auto;
        width: max-content;
      }

      .age-field {
        flex: 0 0 300px;
      }
    }
  }

  @media (max-width: 900px) {
    .create-center .create-center-container .create-center-box .basic-fields {
      display: grid;
      width: 100%;
      max-width: none;
      grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
      gap: 12px;

      .name-field {
        grid-column: 1 / -1;
      }

      .age-field,
      .gender-field {
        min-width: 0;
        width: 100%;
      }

      .age-field .age-error {
        margin: -12px 0 12px;
        color: #ff7b86;
        font-size: 12px;
        line-height: 1.4;
      }

      .age-field .create-input {
        width: 100%;
      }
    }
  }

  @media (max-width: 620px) {
    .create-center .create-center-container .create-center-box .basic-fields {
      grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
      gap: 8px;

      .name-field {
        grid-column: 1 / -1;
      }

      .age-field,
      .gender-field {
        min-width: 0;
      }
    }
  }

  @media (max-width: 991px) {
    .create-center .create-center-container {
      margin-left: 65px;
      padding: 22px 20px 110px;
    }
  }

  @media (max-width: 767px) {
    .create-center .create-center-container {
      margin-left: 0;
      padding: 16px 13px 110px;

      .top-message {
        .draft-status { display: none; }
      }

      .create-hero h1 { font-size: 21px; }

      .create-center-box .form-card {
        padding: 17px 15px;
        border-radius: 14px;
      }
    }
  }
  // 流式字号：根据视口宽度平滑缩放，同时设置上下限避免大屏过大、小屏过小。
  .create-center {
    font-size: clamp(13px, 0.72vw, 16px);

    .create-title .create-text {
      font-size: clamp(15px, 0.95vw, 18px);
    }

    .create-info,
    .create-tips,
    .create-tags-title,
    .create-visibility-info,
    .switch-label {
      font-size: clamp(11px, 0.68vw, 14px);
    }

    .create-input input,
    .tags-manual-input,
    .create-aiwrite textarea,
    :deep(.el-textarea__inner) {
      font-size: clamp(13px, 0.78vw, 16px);
    }

    .input-count,
    .required-mark {
      font-size: clamp(11px, 0.62vw, 13px);
    }

    .create-gender-item,
    .gender-item-name,
    .visibility-name {
      font-size: clamp(12px, 0.72vw, 15px);
    }

    .create-style-name,
    .tag-category-tab,
    .tag-chip,
    .tag-group-more,
    .tags-manual-add {
      font-size: clamp(11px, 0.68vw, 14px);
    }

    .default-photo-text,
    .generate-with-ai small,
    .ai-write-btn span {
      font-size: clamp(10px, 0.6vw, 13px);
    }

    .generate-with-ai strong,
    .write-from-settings-btn strong {
      font-size: clamp(14px, 0.9vw, 17px);
    }

    .generate-with-ai-icon,
    .write-from-settings-icon {
      font-size: clamp(26px, 1.8vw, 42px);
    }

    .create-gender {
      min-height: 50px;
      align-items: stretch;
    }

    .create-gender .create-gender-item {
      height: 50px;
      min-height: 50px;
      border-radius: 25px;
      align-items: center;
    }

    .create-gender .doat {
      flex: 0 0 auto;
    }

    .create-submit-btn,
    .create-cancle-btn {
      font-size: clamp(14px, 0.95vw, 18px);
    }
  }
  @media (max-width: 767px) {
    .create-center {
      .create-center-container {
        width: 100%;
        max-width: 100%;
        padding: 16px 13px calc(190px + env(safe-area-inset-bottom));
        // 先写 hidden 兜底；支持 clip 时用 clip 覆盖：hidden 会建立滚动容器，
        // 顶部进度条（position: sticky）就无法相对视口吸顶了。
        overflow-x: hidden;
        overflow-x: clip;

        .create-center-box {
          width: 100%;
          min-width: 0;

          .form-card {
            width: 100%;
            min-width: 0;
          }

          .create-photo {
            display: flex;
            width: 100%;
            flex-wrap: nowrap;
            align-items: stretch;
            justify-content: flex-start;
            gap: 12px;
            overflow: hidden;

            .create-photo-group {
              flex: 1 1 0;
              width: 0;
              min-width: 0;
            }

            .create-select-item,
            .create-select-item.create-photo-bleow {
              width: 100%;
              height: auto;
              min-height: 0;
              aspect-ratio: 1 / 1;
              margin: 0;
              padding: 8px;
            }

            .default-photo-text,
            .generate-with-ai small {
              max-width: 100%;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }

          .create-bottom-btn {
            left: 0;
            right: 0;
            width: 100%;
            min-width: 0;
            min-height: 150px;
            padding: 12px 13px calc(12px + env(safe-area-inset-bottom));
            gap: 10px;

            .create-bottom-visibility {
              width: 100%;
              min-height: 24px;
              overflow: hidden;
              gap: 8px;

              .create-visibility-item {
                min-width: 0;
                overflow: hidden;
                font-size: clamp(11px, 3.2vw, 14px);
                text-overflow: ellipsis;
              }
            }

            .create-bottom-actions {
              width: 100%;
              gap: 10px;
            }

            .create-submit-btn,
            .create-cancle-btn {
              min-width: 0;
              width: 0;
              flex: 1 1 0;
              height: 46px;
              font-size: clamp(14px, 4vw, 16px);
            }
          }
        }
      }
    }
  }
  @media (max-width: 767px) {
    .create-center {
      .create-center-container {
        padding-bottom: calc(158px + env(safe-area-inset-bottom));

        .create-center-box {
          .form-section-heading {
            // 序号方框和标题文字垂直居中对齐（顶对齐时方框看起来会偏下）
            align-items: center;
            gap: 8px;
            margin-bottom: 14px;

            .section-number {
              flex: 0 0 30px;
              width: 30px;
              height: 30px;
              border-radius: 9px;
              // 和同一行的分区标题保持同一档字号，避免序号比标题还大
              font-size: clamp(13px, 3.8vw, 17px);
            }

            h2 {
              font-size: clamp(13px, 3.8vw, 17px);
              line-height: 1.35;
            }

            p {
              font-size: clamp(11px, 3.1vw, 14px);
              line-height: 1.45;
            }
          }

          // 手机端：图生文按钮跟在照片标题后面，放不下时自动换到下一行
          .photo-title-row {
            row-gap: 6px;
          }

          .photo-title-row .image-to-text-action {
            max-width: 100%;
            margin-inline-start: 4px;
            padding: 7px 10px;
            font-size: clamp(10px, 3vw, 12px);
            white-space: normal;
            text-align: left;
          }

          .create-title {
            margin: 14px 0;

            .create-text {
              font-size: clamp(14px, 4vw, 18px);
              line-height: 1.35;
            }

            img {
              width: 16px;
              height: 16px;
            }
          }

          .age-field,
          .gender-field {
            display: flex;
            min-height: 0;
            flex-direction: column;
          }

          .age-field {
            .create-input {
              width: min(100%, 180px);
              height: 42px;
              min-height: 42px;
              box-sizing: border-box;
              margin: 12px 0;
              padding: 0 8px;
              border-radius: 10px;
            }
          }

          .gender-field {
            .create-title {
              gap: 3px;
              white-space: nowrap;

              // 标题字号和年龄保持一致；只把括号里的补充说明缩小，
              // 避免长语种（如俄语）的提示把这一列撑宽。
              .create-text {
                font-size: clamp(14px, 4vw, 18px);
              }

              .create-text small {
                font-size: 0.5em;
              }

              // 基础样式里单独把性别栏的星星放大过，手机端要跟年龄栏一致
              img {
                width: 16px;
                height: 16px;
              }
            }

            .create-gender {
              width: 100%;
              min-height: 42px;
              height: 42px;
              gap: 5px;
              margin: 12px 0;
            }

            .create-gender-item {
              height: 42px;
              min-height: 42px;
              padding: 4px 8px;
              border-radius: 21px;
              font-size: clamp(11px, 2.8vw, 13px);
            }

            .create-gender-item .doat {
              width: 10px;
              height: 10px;
              margin-inline-end: 4px;
            }
          }

          .create-tags-title {
            margin-bottom: 12px;
            // 和 create-info 同一档字号与颜色
            color: #b3a6bf;
            font-size: clamp(11px, 0.68vw, 14px);
            line-height: 1.45;
          }

          .create-tags {
            padding: 14px 12px;
            border-radius: 16px;

            .create-tags-input {
              height: 46px;

              .tags-manual-input {
                min-width: 0;
                padding: 0 10px;
                font-size: clamp(12px, 3.4vw, 15px);
              }

              .tags-manual-add {
                flex: 0 0 auto;
                padding: 0 10px;
                font-size: clamp(11px, 3vw, 14px);
              }
            }

            .create-tags-container {
              margin-top: 14px;

              .tag-category-tabs {
                gap: 18px;
                margin-bottom: 12px;

                .tag-category-tab {
                  padding-bottom: 8px;
                  font-size: clamp(13px, 3.8vw, 17px);
                }
              }

              .tag-chip-grid {
                gap: 8px;

                .tag-chip {
                  padding: 9px 13px;
                  border-radius: 10px;
                  font-size: clamp(12px, 3.5vw, 15px);
                }
              }

              .tag-group-more {
                margin-top: 12px;
                gap: 8px;
                font-size: clamp(12px, 3.5vw, 15px);
              }
            }
          }

          .write-from-settings-header {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            margin: 16px 0;

            .write-from-settings-title .create-text {
              font-size: clamp(15px, 4vw, 18px);
            }

            p {
              margin-top: 6px;
              // 和 create-info 同一档字号，避免手机端比 create-info 大
              font-size: clamp(11px, 0.68vw, 14px);
            }
          }

          .write-from-settings-btn {
            width: 100%;
            min-height: 46px;
            margin: 16px 0;
            padding: 0 10px;
            border-radius: 8px;

            strong {
              font-size: clamp(12px, 3vw, 14px);
              text-align: center;
            }
          }

          .create-bottom-btn {
            width: 100%;
            min-height: 126px;
            padding: 10px 13px calc(10px + env(safe-area-inset-bottom));
            flex-direction: column;
            align-items: stretch;
            justify-content: flex-start;
            gap: 8px;

            .create-bottom-visibility {
              width: 100%;
              max-width: 100%;
              min-height: 22px;
              flex: 0 0 auto;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 8px;
              align-self: center;
              overflow: hidden;
              direction: ltr;

              .create-visibility-item {
                flex: 0 1 auto;
                min-width: 0;
                max-width: 48%;
                margin: 0;
                overflow: hidden;
                justify-content: flex-start;
                flex-direction: row !important;
                direction: ltr !important;
                font-size: clamp(10px, 2.8vw, 13px);
                text-overflow: ellipsis;
                white-space: nowrap;

                .visibility-doat {
                  order: 0 !important;
                  flex: 0 0 auto;
                  margin: 0 6px 0 0 !important;
                }

                .visibility-name {
                  order: 1 !important;
                  direction: rtl;
                  min-width: 0;
                  overflow: hidden;
                  text-overflow: ellipsis;
                }
              }
            }

            .create-bottom-actions {
              width: 100%;
              display: flex;
              gap: 8px;
            }

            .create-submit-btn,
            .create-cancle-btn {
              height: 44px;
              min-width: 0;
              flex: 1 1 0;
              font-size: clamp(13px, 3.8vw, 16px);
            }
          }
        }
      }
    }
  }
  .create-bottom-persona-default-slot {
    flex: 1;
    min-width: 0;
  }

  .create-bottom-persona-default {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .create-bottom-persona-default .switch-box {
    position: relative;
    flex: 0 0 auto;
    width: 46px;
    height: 26px;
    border-radius: 13px;
    background: #5f576b;
  }

  .create-bottom-persona-default .switch-dot {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s ease;
  }

  .create-bottom-persona-default .switch-box.active {
    background: linear-gradient(to right, #9d74fe, #814fff);
  }

  .create-bottom-persona-default .switch-box.active .switch-dot {
    transform: translateX(20px);
  }

  .create-bottom-persona-default .switch-box.locked,
  .create-bottom-persona-default .switch-box.checking {
    cursor: not-allowed;
    opacity: 0.7;
  }

  .create-bottom-persona-copy {
    min-width: 0;
  }

  .create-bottom-persona-copy .visibility-name,
  .create-bottom-persona-copy small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .create-bottom-persona-copy .visibility-name {
    color: #d8d0e0;
    font-size: clamp(12px, 0.72vw, 15px);
    font-weight: 600;
  }

  .create-bottom-persona-copy small {
    display: block;
    color: #9e93ac;
    font-size: clamp(10px, 0.6vw, 12px);
    line-height: 1.35;
  }

  @media (max-width: 767px) {
    .create-bottom-persona-default-slot {
      width: 100%;
      flex: none;
    }

    .create-bottom-persona-default {
      gap: 8px;
    }

    .create-bottom-persona-copy .visibility-name {
      font-size: clamp(12px, 3.4vw, 15px);
    }

    .create-bottom-persona-copy small {
      font-size: clamp(10px, 2.8vw, 12px);
    }
  }
  // RTL：侧边栏位于右侧，内容区必须为侧边栏让出右侧空间，避免表单被导航遮挡。
  @media (min-width: 768px) {
    .create-center .create-center-container {
      width: calc(100% - 200px);
      max-width: none;
      margin-left: 200px;
      margin-right: 0;
    }

    .create-center:dir(rtl) .create-center-container {
      margin-left: 0;
      margin-right: 200px;
    }
  }

  @media (max-width: 767px) {
    .create-center .create-center-container,
    .create-center:dir(rtl) .create-center-container {
      width: 100%;
      max-width: 100%;
      margin-left: 0;
      margin-right: 0;
    }

    // RTL 桌面规则的 :dir(rtl) 选择器优先级更高，必须显式覆盖固定操作栏的 right: 200px；
    // 否则阿拉伯语移动端操作栏会被侧栏预留空间截掉右半部分。
    .create-center:dir(rtl) .create-center-container .create-center-box .create-bottom-btn {
      left: 0;
      right: 0;
    }
  }
</style>
