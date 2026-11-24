<template>
	<div v-if="modelValue" class="invite-dialog-overlay" @click.self="closeInviteDialog">
		<section class="invite-dialog" role="dialog" aria-modal="true" aria-labelledby="invite-dialog-title">
			<button class="invite-dialog-close" type="button" :aria-label="t('common.close')" @click="closeInviteDialog">×</button>
			<div class="invite-dialog-eyebrow">{{ t('benefits.invite.eyebrow') }}</div>
			<h2 id="invite-dialog-title" class="invite-dialog-title">{{ t('benefits.invite.title') }}</h2>
			<p class="invite-dialog-description">{{ t('benefits.invite.description') }}</p>

			<div class="invite-reward-panel">
				<img src="@/assets/pic/coinsIcn.png" alt="" />
				<div>
					<div class="invite-reward-title">
						{{ t('benefits.invite.rewardTitle', { count: INVITE_REWARD_GEMS }) }}
					</div>
					<div class="invite-reward-description">{{ t('benefits.invite.rewardDescription') }}</div>
				</div>
			</div>

			<div class="invite-code-panel">
				<div class="invite-code-label">{{ t('benefits.invite.codeLabel') }}</div>
				<div class="invite-code-value">
					{{ inviteLoading ? t('benefits.invite.loading') : (inviteInfo.code || '--') }}
				</div>
				<div class="invite-code-actions">
					<button
						class="invite-copy-button"
						type="button"
						:disabled="inviteLoading || !inviteInfo.code"
						@click="copyInviteCode"
					>
						{{ t('benefits.invite.copyCode') }}
					</button>
					<button
						class="invite-share-button"
						type="button"
						:disabled="inviteLoading || !inviteInfo.code"
						@click="shareInvite"
					>
						{{ t('benefits.invite.inviteFriend') }}
					</button>
				</div>
				<div class="invite-count">
					{{ t('benefits.invite.invitedCount', { count: inviteInfo.invited_count, max: inviteInfo.max_invites }) }}
				</div>
			</div>

			<div class="invite-divider"><span></span><div>{{ t('benefits.invite.divider') }}</div><span></span></div>
			<div class="invite-redeem-label">{{ t('benefits.invite.redeemLabel') }}</div>
			<div class="invite-redeem-input">
				<svg class="invite-ticket-icon" viewBox="0 0 1109 1024" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
					<path d="M128 85.333333a42.666667 42.666667 0 0 0-42.666667 42.666667v768a42.666667 42.666667 0 0 0 42.666667 42.666667h853.333333a42.666667 42.666667 0 0 0 42.666667-42.666667v-768a42.666667 42.666667 0 0 0-42.666667-42.666667h-853.333333z m0-85.333333h853.333333A128 128 0 0 1 1109.333333 128v768a128 128 0 0 1-128 128h-853.333333A128 128 0 0 1 0 896v-768A128 128 0 0 1 128 0z" fill="#cdcdcd" />
					<path d="M722.688 426.666667C700.586667 426.666667 682.666667 407.552 682.666667 384s17.92-42.666667 40.021333-42.666667h175.957333c22.101333 0 40.021333 19.114667 40.021334 42.666667s-17.92 42.666667-40.021334 42.666667H722.688zM210.688 682.666667C188.586667 682.666667 170.666667 663.552 170.666667 640s17.92-42.666667 40.021333-42.666667h175.957333C408.746667 597.333333 426.666667 616.448 426.666667 640s-17.92 42.666667-40.021334 42.666667H210.688zM212.224 426.666667A42.069333 42.069333 0 0 1 170.666667 384c0-23.552 18.602667-42.666667 41.557333-42.666667h342.784c22.869333 0 41.472 19.114667 41.472 42.666667s-18.602667 42.666667-41.472 42.666667H212.224z m341.333333 256A42.069333 42.069333 0 0 1 512 640c0-23.552 18.602667-42.666667 41.557333-42.666667h342.784c22.869333 0 41.472 19.114667 41.472 42.666667s-18.602667 42.666667-41.472 42.666667H553.557333z" fill="#cdcdcd" />
				</svg>
				<input
					v-model="inviteCode"
					type="text"
					maxlength="5"
					:placeholder="t('benefits.invite.placeholder')"
					autocomplete="off"
					autocapitalize="characters"
					spellcheck="false"
					:disabled="inviteInfo.redeemed"
					@input="handleInviteCodeInput"
				/>
				<button
					v-if="inviteCode && !inviteInfo.redeemed"
					class="invite-input-clear"
					type="button"
					:aria-label="t('benefits.invite.clearCodeAria')"
					@click="clearInviteCode"
				>
					×
				</button>
			</div>
			<button
				class="invite-redeem-button"
				:class="{ 'is-active': canRedeemInviteCode }"
				:disabled="!canRedeemInviteCode || inviteInfo.redeemed || redeemingInviteCode"
				type="button"
				@click="redeemInviteCode"
			>
				{{ inviteInfo.redeemed ? t('benefits.invite.redeemedButton') : t('benefits.invite.useCode') }}
			</button>
			<p v-if="inviteInfo.redeemed" class="invite-redeem-note">{{ t('benefits.invite.redeemedNote') }}</p>
			<p class="invite-redeem-note">{{ t('benefits.invite.note') }}</p>
		</section>
	</div>
</template>

<script setup>
import { claimInviteReward, getInviteReward } from '@/utils/api'
import { useMainStore } from '@/store/main'
import { ElMessage } from 'element-plus'
import { computed, inject, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  userId: {
    type: [String, Number],
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])
const action = inject('actionDialog')
const mainStore = useMainStore()
const { t } = useI18n()
const INVITE_REWARD_GEMS = 100
const inviteLoading = ref(false)
const inviteCode = ref('')
const redeemingInviteCode = ref(false)
const inviteInfo = ref({
  code: '',
  invited_count: 0,
  max_invites: 0,
  inviter_reward_gems: 0,
  redeemed: false
})
const canRedeemInviteCode = computed(() => inviteCode.value.length === 5 && !inviteInfo.value.redeemed)

watch(() => props.modelValue, (visible) => {
  if (visible) fetchInviteInfo()
})

const fetchInviteInfo = async() => {
  inviteLoading.value = true

  try {
    const response = await getInviteReward({ userId: props.userId })
    inviteInfo.value = {
      code: response?.code || '',
      invited_count: response?.invited_count || 0,
      max_invites: response?.max_invites || 0,
      inviter_reward_gems: response?.inviter_reward_gems || 0,
      redeemed: Boolean(response?.redeemed)
    }
    await mainStore.updateUser()
  } catch (error) {
    console.error('获取邀请信息失败:', error)
  } finally {
    inviteLoading.value = false
  }
}

const closeInviteDialog = () => {
  emit('update:modelValue', false)
}

const handleInviteCodeInput = (event) => {
  inviteCode.value = event.target.value.toUpperCase().slice(0, 5)
}

const clearInviteCode = () => {
  inviteCode.value = ''
}

const copyInviteCode = async() => {
  const code = inviteInfo.value.code
  if (!code) return

  try {
    let copied = false
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(code)
        copied = true
      } catch {
        copied = false
      }
    }

    if (!copied) {
      const textarea = document.createElement('textarea')
      textarea.value = code
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      copied = document.execCommand('copy')
      textarea.remove()
    }

    if (!copied) throw new Error('Clipboard copy failed')
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    console.error('复制邀请码失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  }
}

const copyText = async(text) => {
  let copied = false

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      copied = true
    } catch {
      copied = false
    }
  }

  if (!copied) {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    copied = document.execCommand('copy')
    textarea.remove()
  }

  if (!copied) throw new Error('Clipboard copy failed')
}

const shareInvite = async() => {
  const code = inviteInfo.value.code
  if (!code) return

  const inviteUrl = new URL(window.location.href)
  inviteUrl.searchParams.set('inviteCode', code)
  const shareText = t('benefits.invite.shareMessage', {
    code,
    url: inviteUrl.toString()
  })

  try {
    if (navigator.share) {
      await navigator.share({
        title: t('benefits.invite.title'),
        text: shareText,
        url: inviteUrl.toString()
      })
      return
    }

    await copyText(shareText)
    ElMessage.success(t('chat.copySuccess'))
  } catch (error) {
    // 用户主动关闭系统分享面板不提示错误。
    if (error?.name === 'AbortError') return
    console.error('分享邀请链接失败:', error)
    ElMessage.error(t('common.unexpectedErrorTryLater'))
  }
}

const redeemInviteCode = async() => {
  if (!canRedeemInviteCode.value || redeemingInviteCode.value) return

  redeemingInviteCode.value = true
  try {
    await claimInviteReward({
      userId: props.userId,
      code: inviteCode.value.trim().toUpperCase()
    }, { silent: true })
    inviteInfo.value.redeemed = true
    await mainStore.updateUser()
    ElMessage.success(t('benefits.invite.success'))
  } catch (error) {
    console.error('使用邀请码失败:', error)
    action({
      title: t('network.somethingWrong'),
      message: error.response?.data?.error || error.response?.data?.message || error.message || t('network.errorRefreshTry'),
      type: 'fail',
      confirmText: t('common.ok')
    })
  } finally {
    redeemingInviteCode.value = false
  }
}
</script>

<style lang="scss" scoped>
.invite-dialog-overlay {
	position: fixed;
	inset: 0;
	z-index: 1001;
	display: flex;
	align-items: flex-end;
	justify-content: center;
	padding-top: 20px;
	box-sizing: border-box;
	background: rgba(0, 0, 0, 0.78);

	.invite-dialog {
		--invite-accent: #b9a7ff;
		--invite-accent-strong: #8070f5;
		--invite-accent-border: rgba(153, 135, 255, 0.42);
		position: relative;
		width: 100%;
		max-width: 560px;
		max-height: calc(100dvh - 12px);
		overflow-y: auto;
		box-sizing: border-box;
		padding: 42px 22px calc(16px + env(safe-area-inset-bottom));
		border: 1px solid var(--invite-accent-border);
		border-bottom: 0;
		border-radius: 36px 36px 0 0;
		color: #f5f3ff;
		text-align: center;
		background: radial-gradient(ellipse at 50% 5%, #29264f 0%, #19182f 42%, #101018 100%);

		.invite-dialog-close {
			position: absolute;
			top: 22px;
			right: 20px;
			width: 40px;
			height: 40px;
			border: 0;
			border-radius: 50%;
			color: #f5f5f5;
			background: #2b2942;
			font-size: 28px;
			font-weight: 300;
			line-height: 1;
			cursor: pointer;
		}

		.invite-dialog-eyebrow {
			color: var(--invite-accent);
			font-size: 15px;
			font-weight: 700;
		}

		.invite-dialog-title {
			margin: 6px 0 0;
			color: #fff;
			font-size: 24px;
			font-weight: 700;
			line-height: 1.25;
		}

		.invite-dialog-description {
			max-width: 460px;
			margin: 6px auto 0;
			color: #aaa;
			font-size: 13px;
			line-height: 1.4;
		}

		.invite-reward-panel {
			display: flex;
			align-items: center;
			gap: 12px;
			margin-top: 14px;
			padding: 10px 14px;
			border: 1px solid var(--invite-accent-border);
			border-radius: 20px;
			text-align: left;
			background: rgba(128, 112, 245, 0.1);

			img {
				flex: 0 0 34px;
				width: 34px;
				height: 34px;
				object-fit: contain;
			}

			.invite-reward-title {
				color: var(--invite-accent);
				font-size: 13px;
				font-weight: 700;
				line-height: 1.45;
			}

			.invite-reward-description {
				margin-top: 2px;
				color: #aaa;
				font-size: 12px;
				line-height: 1.35;
			}
		}

		.invite-code-panel {
			margin-top: 12px;
			padding: 12px 14px 10px;
			border-radius: 20px;
			background: #1c1b2a;

			.invite-code-label {
				color: #aaa;
				font-size: 13px;
				text-align: left;
			}

			.invite-code-value {
				margin-top: 8px;
				color: var(--invite-accent);
				font-size: 30px;
				font-weight: 700;
				line-height: 1.2;
				overflow-wrap: anywhere;
			}

			.invite-code-actions {
				display: flex;
				justify-content: center;
				gap: 8px;
				margin-top: 10px;

				button {
					min-height: 38px;
					padding: 0 13px;
					border-radius: 24px;
					font-size: 13px;
					font-weight: 600;
					white-space: nowrap;
				}

				.invite-copy-button {
					border: 1px solid var(--invite-accent-border);
					color: #e8e3ff;
					background: rgba(128, 112, 245, 0.08);
				}

				.invite-share-button {
					border: 1px solid var(--invite-accent-strong);
					color: #fff;
					background: linear-gradient(110deg, #5e61e8 0%, #9a67ec 100%);
				}
			}

			.invite-count {
				margin-top: 8px;
				color: #888;
				font-size: 12px;
			}
		}

		.invite-divider {
			display: flex;
			align-items: center;
			gap: 12px;
			margin: 14px 0;
			color: #eee;
			font-size: 13px;
			white-space: nowrap;

			span {
				flex: 1;
				height: 1px;
				background: #3b3953;
			}
		}

		.invite-redeem-label {
			margin-bottom: 6px;
			color: #aaa;
			font-size: 13px;
			text-align: left;
		}

		.invite-redeem-input {
			min-height: 46px;
			display: flex;
			align-items: center;
			gap: 12px;
			padding: 0 14px;
			border: 1px solid #3a3850;
			border-radius: 18px;
			color: #888;
			text-align: left;
			background: #1c1b2a;

			.invite-ticket-icon {
				flex: 0 0 24px;
				width: 24px;
				height: 22px;
				color: #aaa;
			}

			&:focus-within {
				border-color: var(--invite-accent-strong);
				box-shadow: 0 0 0 2px rgba(128, 112, 245, 0.16);
			}

			input {
				min-width: 0;
				flex: 1;
				border: 0;
				outline: 0;
				color: #f5f5f5;
				background: transparent;
				font: inherit;
				font-size: 15px;
				letter-spacing: 2px;
				text-transform: uppercase;

				&::placeholder {
					color: #888;
					letter-spacing: 0;
					text-transform: none;
				}

				&:disabled {
					color: #888;
				}
			}

			.invite-input-clear {
				flex: 0 0 28px;
				width: 28px;
				height: 28px;
				margin-left: auto;
				padding: 0;
				border: 0;
				color: var(--invite-accent);
				background: transparent;
				font-size: 25px;
				line-height: 1;
				cursor: pointer;
			}
		}

		.invite-redeem-button {
			width: 100%;
			min-height: 48px;
			margin-top: 10px;
			border: 0;
			border-radius: 32px;
			color: #fff;
			background: #49465d;
			font-size: 16px;
			font-weight: 700;
			opacity: 0.55;

			&.is-active {
				cursor: pointer;
				opacity: 1;
				background: linear-gradient(110deg, #5e61e8 0%, #a26ae9 100%);
			}

			&:disabled {
				background: #49465d;
			}
		}

		.invite-redeem-note {
			margin: 10px 0 0;
			color: #89879e;
			font-size: 11px;
			line-height: 1.5;
		}
	}
}

@media (min-width: 640px) {
	.invite-dialog-overlay {
		align-items: center;
		padding: 24px;

		.invite-dialog {
			max-height: 90dvh;
			border-bottom: 1px solid var(--invite-accent-border);
			border-radius: 30px;
		}
	}
}

@media (max-height: 700px) {
	.invite-dialog-overlay .invite-dialog {
		padding-top: 38px;

		.invite-dialog-close {
			top: 12px;
			right: 14px;
		}

		.invite-reward-panel {
			margin-top: 10px;
			padding-top: 8px;
			padding-bottom: 8px;
		}

		.invite-code-panel {
			margin-top: 8px;
			padding-top: 8px;
			padding-bottom: 8px;
		}

		.invite-divider {
			margin: 10px 0;
		}
	}
}
</style>
