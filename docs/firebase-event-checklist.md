# Firebase Event Checklist

## 1) Event Entry Points

- `src/utils/logger.js`
  - `logEvent(eventName, eventParams)`
  - Dual report: backend `/v3/ai/events` + Firebase Analytics
- `src/utils/api.js`
  - `trackEvent(event)` -> `POST /v3/ai/events`
- `src/utils/firebase.js`
  - `fireLogEvent(eventName, eventParams)` -> Firebase `logEvent`

## 2) Existing Event Coverage (Current)

### Auth
- `click_google_sign_in`
- `click_apple_sign_in`

### Download App / Exit Intent
- `show_download_app_popup`
- `click_download_app`
- `detect_exit_intent`
- `show_download_app_banner`
- `close_download_app_banner`

### Chat / Content Interaction
- `send_message`
- `click_inspiration_btn`
- `click_photo`
- `click_unlock_all_photo`
- `click_gift_btn`
- `click_create_center`
- `click_gift_center`
- `click_get_pro`
- Dynamic:
  - `click_character_${character.uuid}`
  - `click_category_${targetCategory}`
  - `click_ai_generate_${type}`

### Commerce (Store)
- `view_store_page` (added)
- `click_buy_subscription`
- `click_buy_gems` (added)
- `begin_checkout` (added)
- `create_payment_success` (added)
- `subscription_error`
- `gems_purchase_error` (added)
- `purchase_success` (added, callback status=2)
- `payment_method_fallback` (added, unknown config fallback)

## 3) Changes Added In This Iteration

- Add store page exposure event:
  - `view_store_page`
- Add gems purchase funnel events:
  - `click_buy_gems`
  - `begin_checkout` (scene=`gems`)
  - `create_payment_success` (scene=`gems`)
  - `gems_purchase_error`
- Add subscription funnel event timing improvement:
  - Move `click_buy_subscription` to before redirect
  - Add `begin_checkout` (scene=`subscription`)
  - Add `create_payment_success` (scene=`subscription`)
- Add callback success event:
  - `purchase_success` when `status=2`
- Add unknown payment method fallback monitoring:
  - `payment_method_fallback`

## 4) Suggested Payload Standard

For payment-related events, keep these keys:

- `scene`: `subscription | gems`
- `product`: sku/product id
- `payment_method`: `legacy | crypto | ...`
- `error_message`: for error events only
- `source`: callback source when applicable

## 5) Next Suggested Gaps

- Add `select_item` when selecting subscription plan or gem package card.
- Add `purchase_failed_callback` when callback returns non-success status (if backend supports).
- Optionally unify dynamic event names to fixed names + params to avoid high-cardinality event names.
