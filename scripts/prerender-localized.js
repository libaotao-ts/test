const fs = require('fs')
const path = require('path')

const DIST_DIR = path.resolve(__dirname, '../dist')
const INDEX_FILE = path.join(DIST_DIR, 'index.html')
const APP_FILE = path.join(DIST_DIR, 'app.html')
const SITE_ORIGIN = 'https://www.soultalk.cc'

const LANGUAGES = ['en', 'ar', 'de', 'fr', 'hi', 'ja', 'zh-Hant', 'es', 'pt-BR', 'it', 'ru']
const ABOUT_US_PAGES = ['aboutus/privacy', 'aboutus/terms', 'aboutus/safety']
const TARGET_PAGES = ['', 'home', 'market', ...ABOUT_US_PAGES]
const DEFAULT_LANGUAGE = 'en'

// 首页 LCP 封面预加载：占位符写在 public/index.html 的内联脚本里，构建期在这里替换成真实图片 URL。
// 选图逻辑与运行期 HomeBanner 保持一致（同一个 explore 接口 + 同样的去重顺序），
// 让 /home、/{lang}/home 在 HTML 阶段就能发起图片请求，省掉「JS 下载执行 + 接口返回」这段发现延迟。
const HOME_HERO_PLACEHOLDER = '__HOME_HERO_PRELOAD__'
const HOME_HERO_EXPLORE_PATH = '/v3/ai/explore?page=1'

const ROOT_APP_REDIRECT_SCRIPT = `<script>
(function () {
  if (typeof window === 'undefined') return;

  const skip = new URLSearchParams(window.location.search).get('no_redirect') === '1';
  if (skip) return;

  const supported = ['en', 'ar', 'de', 'fr', 'hi', 'ja', 'zh-Hant', 'es', 'pt-BR', 'it', 'ru'];
  const alias = {
    'zh-tw': 'zh-Hant',
    'zh-hk': 'zh-Hant',
    'pt-br': 'pt-BR'
  };

  const candidates = [];
  if (Array.isArray(window.navigator.languages)) {
    candidates.push(...window.navigator.languages);
  }
  if (window.navigator.language) {
    candidates.push(window.navigator.language);
  }

  const normalized = candidates
    .filter(Boolean)
    .map(item => item.toLowerCase());

  let resolved = null;
  for (const lang of normalized) {
    if (alias[lang]) {
      resolved = alias[lang];
      break;
    }

    const exact = supported.find(code => code.toLowerCase() === lang);
    if (exact) {
      resolved = exact;
      break;
    }

    const base = lang.split('-')[0];
    const baseMatch = supported.find(code => code.toLowerCase() === base);
    if (baseMatch) {
      resolved = baseMatch;
      break;
    }
  }

  if (!resolved) {
    resolved = 'en';
  }

  const targetPath = '/' + resolved + '/app';
  if (window.location.pathname === targetPath) {
    return;
  }

  const target = targetPath + window.location.search + window.location.hash;
  window.location.replace(target);
})();
</script>`

const APP_SEO_TEXT = {
  en: {
    title: 'SoulTalk AI | Your Private Roleplay Companion',
    description: 'Download SoulTalk AI for immersive roleplay, anime-inspired companionship, and a polished mobile-first experience.',
    keywords: 'SoulTalk AI, AI roleplay app, anime AI companion, AI chat app'
  },
  ar: {
    title: 'SoulTalk AI | رفيقك الخاص للتمثيل بالذكاء الاصطناعي',
    description: 'حمّل SoulTalk AI لتجربة لعب أدوار غامرة ورفقة مستوحاة من الأنمي وتجربة مميزة على الهاتف.',
    keywords: 'SoulTalk AI, تطبيق دردشة AI, لعب أدوار AI, رفيق افتراضي'
  },
  de: {
    title: 'SoulTalk AI | Dein privater Roleplay-Begleiter',
    description: 'Lade SoulTalk AI herunter und erlebe immersives Roleplay, anime-inspirierte Begleiter und ein mobiles Erlebnis.',
    keywords: 'SoulTalk AI, KI Roleplay App, KI Chat App, virtueller Begleiter'
  },
  fr: {
    title: 'SoulTalk AI | Votre compagnon roleplay privé',
    description: 'Téléchargez SoulTalk AI pour un roleplay immersif, des compagnons inspirés de l’anime et une expérience mobile soignée.',
    keywords: 'SoulTalk AI, application chat IA, roleplay IA, compagnon virtuel'
  },
  hi: {
    title: 'SoulTalk AI | आपका निजी AI रोलप्ले साथी',
    description: 'SoulTalk AI डाउनलोड करें और इमर्सिव रोलप्ले, एनीमे-प्रेरित साथियों और शानदार मोबाइल अनुभव का आनंद लें।',
    keywords: 'SoulTalk AI, AI चैट ऐप, AI रोलप्ले, वर्चुअल साथी'
  },
  ja: {
    title: 'SoulTalk AI | あなたのためのロールプレイAIコンパニオン',
    description: 'SoulTalk AI をダウンロードして、没入感のあるロールプレイとモバイル最適化されたAIチャットを体験。',
    keywords: 'SoulTalk AI, AIロールプレイ, AIチャットアプリ, AIコンパニオン'
  },
  es: {
    title: 'SoulTalk AI | Tu compañero privado de roleplay',
    description: 'Descarga SoulTalk AI para disfrutar de roleplay inmersivo, compañeros inspirados en anime y una experiencia móvil cuidada.',
    keywords: 'SoulTalk AI, app de chat IA, roleplay IA, compañero virtual'
  },
  'pt-BR': {
    title: 'SoulTalk AI | Seu companheiro privado de roleplay',
    description: 'Baixe o SoulTalk AI para roleplay imersivo, companheiros inspirados em anime e uma experiência mobile refinada.',
    keywords: 'SoulTalk AI, app de chat IA, roleplay IA, companheiro virtual'
  },
  it: {
    title: 'SoulTalk AI | Il tuo compagno privato di roleplay',
    description: 'Scarica SoulTalk AI per vivere roleplay immersivo, compagni ispirati agli anime e un’esperienza mobile curata.',
    keywords: 'SoulTalk AI, app chat IA, roleplay IA, compagno virtuale'
  },
  ru: {
    title: 'SoulTalk AI | Ваш приватный AI-компаньон для roleplay',
    description: 'Скачайте SoulTalk AI для иммерсивного roleplay, аниме-вдохновлённых компаньонов и удобного мобильного опыта.',
    keywords: 'SoulTalk AI, AI чат приложение, roleplay AI, виртуальный компаньон'
  },
  'zh-Hant': {
    title: 'SoulTalk AI | 你的專屬 AI 角色扮演夥伴',
    description: '下載 SoulTalk AI，體驗沉浸式角色扮演與行動優先的 AI 聊天。',
    keywords: 'SoulTalk AI, AI 角色扮演, AI 聊天 App, AI 夥伴'
  }
}

const APP_TEXT = {
  en: {
    eyebrow: 'SoulTalk AI Companion',
    title: 'Your AI soulmate, stories, and late-night chats in one app.',
    statusFinding: 'Finding the best store for your device...',
    statusRedirectPrefix: 'Redirecting you to ',
    statusRedirectSuffix: '...',
    statusManual: 'Choose your store to download the app.',
    backHome: 'Back to SoulTalk Home',
    faqTitle: 'Frequently Asked Questions'
  },
  ar: {
    eyebrow: 'رفيق SoulTalk AI',
    title: 'رفيقك بالذكاء الاصطناعي والقصص والمحادثات الليلية في تطبيق واحد.',
    statusFinding: 'جارٍ العثور على أفضل متجر لجهازك...',
    statusRedirectPrefix: 'جارٍ تحويلك إلى ',
    statusRedirectSuffix: '...',
    statusManual: 'اختر المتجر لتحميل التطبيق.',
    backHome: 'العودة إلى الصفحة الرئيسية لـ SoulTalk',
    faqTitle: 'الأسئلة الشائعة'
  },
  de: {
    eyebrow: 'SoulTalk AI Begleiter',
    title: 'Dein AI-Seelenpartner, Geschichten und Late-Night-Chats in einer App.',
    statusFinding: 'Wir suchen den besten Store für dein Gerät...',
    statusRedirectPrefix: 'Weiterleitung zu ',
    statusRedirectSuffix: '...',
    statusManual: 'Wähle deinen Store zum Download der App.',
    backHome: 'Zurück zur SoulTalk Startseite',
    faqTitle: 'Häufig gestellte Fragen'
  },
  fr: {
    eyebrow: 'Compagnon SoulTalk AI',
    title: 'Votre âme sœur IA, vos histoires et vos discussions nocturnes dans une seule app.',
    statusFinding: 'Recherche du meilleur store pour votre appareil...',
    statusRedirectPrefix: 'Redirection vers ',
    statusRedirectSuffix: '...',
    statusManual: 'Choisissez votre store pour télécharger l’application.',
    backHome: 'Retour à l’accueil SoulTalk',
    faqTitle: 'Questions fréquentes'
  },
  hi: {
    eyebrow: 'SoulTalk AI साथी',
    title: 'आपका AI साथी, कहानियां और लेट-नाइट चैट एक ही ऐप में।',
    statusFinding: 'आपके डिवाइस के लिए सबसे अच्छा स्टोर ढूंढा जा रहा है...',
    statusRedirectPrefix: 'आपको यहाँ भेजा जा रहा है: ',
    statusRedirectSuffix: '...',
    statusManual: 'ऐप डाउनलोड करने के लिए अपना स्टोर चुनें।',
    backHome: 'SoulTalk होम पर वापस जाएं',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न'
  },
  ja: {
    eyebrow: 'SoulTalk AI コンパニオン',
    title: 'AIソウルメイト、物語、深夜チャットを1つのアプリで。',
    statusFinding: 'あなたの端末に最適なストアを探しています...',
    statusRedirectPrefix: '',
    statusRedirectSuffix: ' に移動しています...',
    statusManual: 'ダウンロードするストアを選択してください。',
    backHome: 'SoulTalk ホームへ戻る',
    faqTitle: 'よくある質問'
  },
  es: {
    eyebrow: 'Compañero SoulTalk AI',
    title: 'Tu alma gemela de IA, historias y chats nocturnos en una sola app.',
    statusFinding: 'Buscando la mejor tienda para tu dispositivo...',
    statusRedirectPrefix: 'Redirigiéndote a ',
    statusRedirectSuffix: '...',
    statusManual: 'Elige tu tienda para descargar la app.',
    backHome: 'Volver al inicio de SoulTalk',
    faqTitle: 'Preguntas frecuentes'
  },
  'pt-BR': {
    eyebrow: 'Companheiro SoulTalk AI',
    title: 'Seu parceiro de IA, histórias e chats da madrugada em um só app.',
    statusFinding: 'Buscando a melhor loja para o seu dispositivo...',
    statusRedirectPrefix: 'Redirecionando você para ',
    statusRedirectSuffix: '...',
    statusManual: 'Escolha sua loja para baixar o app.',
    backHome: 'Voltar para a página inicial do SoulTalk',
    faqTitle: 'Perguntas frequentes'
  },
  it: {
    eyebrow: 'Compagno SoulTalk AI',
    title: 'La tua anima gemella AI, storie e chat notturne in un’unica app.',
    statusFinding: 'Cerchiamo il miglior store per il tuo dispositivo...',
    statusRedirectPrefix: 'Reindirizzamento a ',
    statusRedirectSuffix: '...',
    statusManual: 'Scegli il tuo store per scaricare l’app.',
    backHome: 'Torna alla home di SoulTalk',
    faqTitle: 'Domande frequenti'
  },
  ru: {
    eyebrow: 'AI-компаньон SoulTalk',
    title: 'Ваш AI-соулмейт, истории и ночные чаты в одном приложении.',
    statusFinding: 'Подбираем лучший магазин для вашего устройства...',
    statusRedirectPrefix: 'Перенаправляем вас в ',
    statusRedirectSuffix: '...',
    statusManual: 'Выберите магазин для загрузки приложения.',
    backHome: 'Вернуться на главную SoulTalk',
    faqTitle: 'Часто задаваемые вопросы'
  },
  'zh-Hant': {
    eyebrow: 'SoulTalk AI 夥伴',
    title: '你的 AI 靈魂伴侶、故事與深夜聊天都在同一個 App。',
    statusFinding: '正在為你的裝置尋找最佳下載商店...',
    statusRedirectPrefix: '正在將你導向',
    statusRedirectSuffix: '...',
    statusManual: '請選擇商店下載 App。',
    backHome: '返回 SoulTalk 首頁',
    faqTitle: '常見問題'
  }
}

const APP_COPY_REPLACEMENTS = {
  en: {},
  ja: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'アニメ風コンパニオン、恋愛ロールプレイ、没入型チャットの世界を、最初のタップからモバイルで心地よく体験。',
    'Companion, romance, fantasy, and anime storylines': 'コンパニオン、恋愛、ファンタジー、アニメ系ストーリー',
    'Official App Store and Google Play access': 'App Store と Google Play で公式配信',
    'Optimized local imagery for faster loading': '最適化済みローカル画像で高速表示',
    'Download on the': 'App Store で',
    'Get it on': 'Google Play で',
    'Privacy Policy': 'プライバシーポリシー',
    'Terms of Use': '利用規約',
    'Safety': '安全性',
    'If you are not redirected automatically, choose your store above. This version uses compressed local campaign visuals so the page feels richer without paying a heavy mobile loading cost.': '自動で移動しない場合は、上のストアを選択してください。このページは軽量化したローカル画像を使用し、モバイルでも快適に表示されます。',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript が無効です。ストアを手動で選択してください。',
    'A more emotional first impression built around companionship, chemistry, and a polished mobile fantasy-chat vibe.': 'コンパニオン体験と心地よい世界観を中心に、モバイル向けに洗練した第一印象を設計。',
    '4.9-style premium vibe': '4.9評価級のプレミアム感',
    'Romance and companion energy': '恋愛とコンパニオン体験',
    'Mobile-first layout': 'モバイルファースト設計',
    'Stronger fantasy-roleplay positioning without slowing the page down.': 'ページ速度を落とさず、ファンタジー・ロールプレイ訴求を強化。',
    'This secondary visual keeps the landing page from feeling like a redirect utility. It shows the app fantasy more clearly while staying on optimized local assets instead of heavyweight remote media.': '2枚目のビジュアルで、単なるリダイレクトページではなくアプリの世界観を明確に伝えます。重い外部メディアではなく最適化済みローカル素材を使用しています。',
    'Still reads well on mobile.': 'モバイルでも読みやすい設計。',
    'The portrait preview reinforces that this is a phone-first experience, while the responsive layout keeps content stacked, readable, and easy to tap on small screens.': '縦長プレビューでスマホ中心の体験を強調。レスポンシブ構成により小画面でも読みやすく、タップしやすくなっています。',
    'Immersion': '没入感',
    'Now anchored by real campaign visuals instead of a generic placeholder.': '汎用プレースホルダーではなく、実際のキャンペーン素材で訴求。',
    'The hero and secondary showcase make the AI companionship angle obvious immediately, which is more persuasive than a plain card with download links alone.': 'ヒーロー画像と追加ビジュアルにより、AIコンパニオンの魅力を初見で伝えられます。リンクだけのシンプルなカードより説得力があります。',
    'Trust': '信頼性',
    'Privacy, safety, and support are visible above the fold.': 'プライバシー・安全性・サポートをファーストビューで提示。',
    'Visitors can jump directly to the': 'ユーザーはこのページから直接',
    'privacy policy': 'プライバシーポリシー',
    'terms of use': '利用規約',
    'safety': '安全性',
    'details without hunting through the app first.': 'を確認できます。アプリ内を探し回る必要はありません。',
    'Performance': 'パフォーマンス',
    'Built to stay light on mobile.': 'モバイルでも軽快に動作。',
    'The layout now uses three compressed local images sized for web delivery, with one preloaded hero and lazy-loaded secondary visuals to keep the first screen fast.': 'Web向けに圧縮したローカル画像3枚を使用し、ヒーロー画像は先読み、他は遅延読み込みで初期表示を高速化しています。',
    'Fast path:': '高速表示:',
    'static HTML with no heavy frontend runtime on this page': 'このページは重いフロントエンド実行を必要としない静的HTML',
    'Mobile UX:': 'モバイルUX:',
    'stacked layout and readable spacing below 640px': '640px以下でも縦積みレイアウトと十分な可読性を確保',
    'Asset budget:': 'アセット容量:',
    'optimized images around 224 KB, 306 KB, and 92 KB': '約224KB・306KB・92KBの最適化画像',
    'Quick answers for common download and trust questions before you install SoulTalk AI.': 'インストール前によくあるダウンロード・信頼性の質問へ素早く回答します。',
    'Is SoulTalk AI available on iOS and Android?': 'SoulTalk AI は iOS と Android の両方で利用できますか？',
    'Yes. SoulTalk AI is available on both iOS via the App Store and Android via Google Play.': 'はい。SoulTalk AI は iOS（App Store）と Android（Google Play）の両方で利用できます。',
    'Do I need to pay to start using SoulTalk AI?': 'SoulTalk AI を使い始めるのに料金は必要ですか？',
    'You can download SoulTalk AI for free and start exploring core chat experiences before deciding on any premium options.': 'SoulTalk AI は無料でダウンロードでき、プレミアムを選ぶ前に主要機能を試せます。',
    'Where can I review privacy and safety details?': 'プライバシーや安全性の情報はどこで確認できますか？',
    'You can access Privacy Policy, Terms of Use, and Safety pages directly from links on this page.': 'このページ内リンクからプライバシーポリシー、利用規約、安全性情報へ直接アクセスできます。',
    'Go to SoulTalk homepage': 'SoulTalk ホームへ移動',
    'Download App on the App Store': 'App Store からアプリをダウンロード',
    'Get App on Google Play': 'Google Play からアプリを入手',
    'SoulTalk landing hero': 'SoulTalk ランディングヒーロー',
    'SoulTalk preview': 'SoulTalk プレビュー',
    'Landing page strengths': 'ランディングページの強み',
    'Visual campaign highlights': 'ビジュアル訴求ハイライト',
    'SoulTalk highlights': 'SoulTalk の特長',
    'Frequently asked questions': 'よくある質問'
  },
  'zh-Hant': {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': '探索動漫風格夥伴、戀愛導向角色扮演與沉浸式聊天世界，從第一下點擊就感受行動端的貼近體驗。',
    'Companion, romance, fantasy, and anime storylines': '夥伴互動、戀愛、奇幻與動漫劇情',
    'Official App Store and Google Play access': 'App Store 與 Google Play 官方下載',
    'Optimized local imagery for faster loading': '本地最佳化圖片，載入更快',
    'Download on the': '於 App Store',
    'Get it on': '於 Google Play',
    'Privacy Policy': '隱私政策',
    'Terms of Use': '使用條款',
    'Safety': '安全',
    'If you are not redirected automatically, choose your store above. This version uses compressed local campaign visuals so the page feels richer without paying a heavy mobile loading cost.': '若未自動跳轉，請在上方選擇商店。此版本使用壓縮後本地素材，在不增加行動裝置負擔下提供更完整視覺體驗。',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript 已停用，請手動選擇下載商店。',
    'A more emotional first impression built around companionship, chemistry, and a polished mobile fantasy-chat vibe.': '以陪伴感、互動張力與行動端質感為核心，建立更有情緒張力的第一印象。',
    '4.9-style premium vibe': '4.9 評分級的高級感',
    'Romance and companion energy': '戀愛與陪伴氛圍',
    'Mobile-first layout': '行動優先版型',
    'Stronger fantasy-roleplay positioning without slowing the page down.': '在不拖慢頁面的前提下，強化奇幻角色扮演定位。',
    'This secondary visual keeps the landing page from feeling like a redirect utility. It shows the app fantasy more clearly while staying on optimized local assets instead of heavyweight remote media.': '次要視覺讓頁面不只是轉址工具，同時更清楚傳達 App 世界觀，並以本地最佳化素材取代重量級遠端媒體。',
    'Still reads well on mobile.': '在手機上依然清晰易讀。',
    'The portrait preview reinforces that this is a phone-first experience, while the responsive layout keeps content stacked, readable, and easy to tap on small screens.': '直式預覽強化手機優先體驗；響應式排版讓小螢幕內容更好讀、更好點擊。',
    'Immersion': '沉浸感',
    'Now anchored by real campaign visuals instead of a generic placeholder.': '以真實活動視覺取代通用占位圖。',
    'The hero and secondary showcase make the AI companionship angle obvious immediately, which is more persuasive than a plain card with download links alone.': '主視覺與次要展示可立即傳達 AI 陪伴特色，比只有下載連結的卡片更有說服力。',
    'Trust': '信任',
    'Privacy, safety, and support are visible above the fold.': '隱私、安全與支援資訊在首屏即可看到。',
    'Visitors can jump directly to the': '訪客可直接前往',
    'privacy policy': '隱私政策',
    'terms of use': '使用條款',
    'safety': '安全',
    'details without hunting through the app first.': '相關內容，無需先進入 App 再尋找。',
    'Performance': '效能',
    'Built to stay light on mobile.': '為行動裝置打造的輕量體驗。',
    'The layout now uses three compressed local images sized for web delivery, with one preloaded hero and lazy-loaded secondary visuals to keep the first screen fast.': '版面採用三張壓縮本地圖片，其中主視覺預載、次要圖片延遲載入，以維持首屏速度。',
    'Fast path:': '快速路徑：',
    'static HTML with no heavy frontend runtime on this page': '此頁為靜態 HTML，無需執行沉重前端運行邏輯',
    'Mobile UX:': '行動 UX：',
    'stacked layout and readable spacing below 640px': '640px 以下採用堆疊版型與可讀間距',
    'Asset budget:': '資產預算：',
    'optimized images around 224 KB, 306 KB, and 92 KB': '最佳化圖片約 224KB、306KB、92KB',
    'Quick answers for common download and trust questions before you install SoulTalk AI.': '安裝 SoulTalk AI 前，快速了解常見下載與信任問題。',
    'Is SoulTalk AI available on iOS and Android?': 'SoulTalk AI 支援 iOS 與 Android 嗎？',
    'Yes. SoulTalk AI is available on both iOS via the App Store and Android via Google Play.': '是的。SoulTalk AI 可於 iOS（App Store）與 Android（Google Play）使用。',
    'Do I need to pay to start using SoulTalk AI?': '開始使用 SoulTalk AI 需要付費嗎？',
    'You can download SoulTalk AI for free and start exploring core chat experiences before deciding on any premium options.': '你可以免費下載 SoulTalk AI，先體驗核心聊天功能，再決定是否升級。',
    'Where can I review privacy and safety details?': '哪裡可以查看隱私與安全資訊？',
    'You can access Privacy Policy, Terms of Use, and Safety pages directly from links on this page.': '你可直接透過本頁連結查看隱私政策、使用條款與安全頁面。',
    'Go to SoulTalk homepage': '前往 SoulTalk 首頁',
    'Download App on the App Store': '在 App Store 下載 App',
    'Get App on Google Play': '在 Google Play 取得 App',
    'SoulTalk landing hero': 'SoulTalk 首屏區塊',
    'SoulTalk preview': 'SoulTalk 預覽',
    'Landing page strengths': '著陸頁亮點',
    'Visual campaign highlights': '視覺活動重點',
    'SoulTalk highlights': 'SoulTalk 重點',
    'Frequently asked questions': '常見問題'
  },
  ar: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'اكتشف رفقاء مستلهمين من الأنمي، وتمثيل أدوار رومانسي، وعوالم دردشة غامرة مصممة لتجربة حميمة على الجوال من أول لمسة.',
    'Companion, romance, fantasy, and anime storylines': 'قصص الرفقة والرومانسية والفانتازيا والأنمي',
    'Official App Store and Google Play access': 'متاح رسميًا على App Store وGoogle Play',
    'Optimized local imagery for faster loading': 'صور محلية محسّنة لتحميل أسرع',
    'Privacy Policy': 'سياسة الخصوصية',
    'Terms of Use': 'شروط الاستخدام',
    'Safety': 'الأمان',
    'Frequently asked questions': 'الأسئلة الشائعة',
    'Go to SoulTalk homepage': 'الانتقال إلى الصفحة الرئيسية لـ SoulTalk',
    'Download App on the App Store': 'حمّل التطبيق من App Store',
    'Get App on Google Play': 'احصل على التطبيق من Google Play',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript معطّل. يرجى اختيار متجر التطبيق يدويًا.'
  },
  de: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'Entdecke anime-inspirierte Begleiter, romance-getriebenes Rollenspiel und immersive Chat-Welten, die sich auf dem Handy von der ersten Berührung an nah anfühlen.',
    'Companion, romance, fantasy, and anime storylines': 'Begleiter-, Romance-, Fantasy- und Anime-Storylines',
    'Official App Store and Google Play access': 'Offiziell im App Store und bei Google Play verfügbar',
    'Optimized local imagery for faster loading': 'Optimierte lokale Bilder für schnelleres Laden',
    'Privacy Policy': 'Datenschutzerklärung',
    'Terms of Use': 'Nutzungsbedingungen',
    'Safety': 'Sicherheit',
    'Frequently asked questions': 'Häufig gestellte Fragen',
    'Go to SoulTalk homepage': 'Zur SoulTalk-Startseite',
    'Download App on the App Store': 'App im App Store herunterladen',
    'Get App on Google Play': 'App bei Google Play holen',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript ist deaktiviert. Bitte wähle deinen App-Store manuell aus.'
  },
  fr: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'Découvrez des compagnons inspirés de l’anime, des roleplays romantiques et des univers de chat immersifs pensés pour le mobile dès le premier tap.',
    'Companion, romance, fantasy, and anime storylines': 'Compagnon, romance, fantasy et scénarios anime',
    'Official App Store and Google Play access': 'Disponible officiellement sur App Store et Google Play',
    'Optimized local imagery for faster loading': 'Visuels locaux optimisés pour un chargement plus rapide',
    'Privacy Policy': 'Politique de confidentialité',
    'Terms of Use': 'Conditions d’utilisation',
    'Safety': 'Sécurité',
    'Frequently asked questions': 'Questions fréquentes',
    'Go to SoulTalk homepage': 'Aller à l’accueil SoulTalk',
    'Download App on the App Store': 'Télécharger l’app sur l’App Store',
    'Get App on Google Play': 'Obtenir l’app sur Google Play',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript est désactivé. Veuillez sélectionner votre store manuellement.'
  },
  hi: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'एनीमे-प्रेरित साथी, रोमांस-आधारित रोलप्ले और इमर्सिव चैट दुनियाओं का अनुभव करें, जो मोबाइल पर पहली टैप से ही निजी महसूस हों।',
    'Companion, romance, fantasy, and anime storylines': 'साथी, रोमांस, फैंटेसी और एनीमे स्टोरीलाइन',
    'Official App Store and Google Play access': 'App Store और Google Play पर आधिकारिक उपलब्धता',
    'Optimized local imagery for faster loading': 'तेज़ लोडिंग के लिए ऑप्टिमाइज़्ड लोकल इमेजेस',
    'Privacy Policy': 'गोपनीयता नीति',
    'Terms of Use': 'उपयोग की शर्तें',
    'Safety': 'सुरक्षा',
    'Frequently asked questions': 'अक्सर पूछे जाने वाले प्रश्न',
    'Go to SoulTalk homepage': 'SoulTalk होमपेज पर जाएं',
    'Download App on the App Store': 'App Store से ऐप डाउनलोड करें',
    'Get App on Google Play': 'Google Play से ऐप प्राप्त करें',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript बंद है। कृपया अपना ऐप स्टोर मैन्युअली चुनें।'
  },
  es: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'Descubre compañeros inspirados en el anime, roleplay romántico y mundos de chat inmersivos diseñados para sentirse cercanos en móvil desde el primer toque.',
    'Companion, romance, fantasy, and anime storylines': 'Compañeros, romance, fantasía e historias anime',
    'Official App Store and Google Play access': 'Acceso oficial en App Store y Google Play',
    'Optimized local imagery for faster loading': 'Imágenes locales optimizadas para una carga más rápida',
    'Privacy Policy': 'Política de privacidad',
    'Terms of Use': 'Términos de uso',
    'Safety': 'Seguridad',
    'Frequently asked questions': 'Preguntas frecuentes',
    'Go to SoulTalk homepage': 'Ir a la página de inicio de SoulTalk',
    'Download App on the App Store': 'Descargar app en App Store',
    'Get App on Google Play': 'Obtener app en Google Play',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript está deshabilitado. Selecciona tu tienda manualmente.'
  },
  'pt-BR': {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'Descubra companheiros inspirados em anime, roleplay romântico e mundos de chat imersivos pensados para o mobile desde o primeiro toque.',
    'Companion, romance, fantasy, and anime storylines': 'Companheiro, romance, fantasia e histórias de anime',
    'Official App Store and Google Play access': 'Disponível oficialmente na App Store e Google Play',
    'Optimized local imagery for faster loading': 'Imagens locais otimizadas para carregamento mais rápido',
    'Privacy Policy': 'Política de privacidade',
    'Terms of Use': 'Termos de uso',
    'Safety': 'Segurança',
    'Frequently asked questions': 'Perguntas frequentes',
    'Go to SoulTalk homepage': 'Ir para a página inicial do SoulTalk',
    'Download App on the App Store': 'Baixar app na App Store',
    'Get App on Google Play': 'Obter app no Google Play',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript está desativado. Selecione sua loja manualmente.'
  },
  it: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'Scopri compagni ispirati agli anime, roleplay romantico e mondi chat immersivi progettati per il mobile fin dal primo tocco.',
    'Companion, romance, fantasy, and anime storylines': 'Compagno, romance, fantasy e storie anime',
    'Official App Store and Google Play access': 'Disponibile ufficialmente su App Store e Google Play',
    'Optimized local imagery for faster loading': 'Immagini locali ottimizzate per caricamenti più rapidi',
    'Privacy Policy': 'Informativa sulla privacy',
    'Terms of Use': 'Termini di utilizzo',
    'Safety': 'Sicurezza',
    'Frequently asked questions': 'Domande frequenti',
    'Go to SoulTalk homepage': 'Vai alla home di SoulTalk',
    'Download App on the App Store': 'Scarica l’app su App Store',
    'Get App on Google Play': 'Ottieni l’app su Google Play',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript è disattivato. Seleziona manualmente il tuo store.'
  },
  ru: {
    'Discover anime-inspired companions, romance-driven roleplay, and immersive chat worlds designed to feel intimate on mobile from the very first tap.': 'Откройте аниме-вдохновлённых компаньонов, романтический ролевой формат и иммерсивные чат-миры, которые ощущаются близко с первого касания на мобильном.',
    'Companion, romance, fantasy, and anime storylines': 'Компаньоны, романтика, фэнтези и аниме-сюжеты',
    'Official App Store and Google Play access': 'Официально доступно в App Store и Google Play',
    'Optimized local imagery for faster loading': 'Оптимизированные локальные изображения для быстрой загрузки',
    'Privacy Policy': 'Политика конфиденциальности',
    'Terms of Use': 'Условия использования',
    'Safety': 'Безопасность',
    'Frequently asked questions': 'Часто задаваемые вопросы',
    'Go to SoulTalk homepage': 'Перейти на главную SoulTalk',
    'Download App on the App Store': 'Скачать приложение в App Store',
    'Get App on Google Play': 'Получить приложение в Google Play',
    'JavaScript is disabled. Please select your app store manually.': 'JavaScript отключён. Пожалуйста, выберите магазин вручную.'
  }
}

const SEO_TEXT = {
  en: {
    home: {
      title: 'SoulTalk | Unlimited Talk with AI Characters',
      description: 'AI-powered roleplay chat platform where you can interact with custom virtual characters and enjoy immersive conversations.',
      keywords: 'AI roleplay, roleplay chat, virtual character chat, AI companion'
    },
    market: {
      title: 'SoulTalk Market | Discover AI Characters',
      description: 'Browse popular AI characters, discover new personas, and start immersive roleplay conversations.',
      keywords: 'AI character market, roleplay characters, AI chat characters, discover personas'
    }
  },
  ja: {
    home: {
      title: 'SoulTalk | AIキャラクターと無限に会話',
      description: 'カスタムAIキャラクターと交流し、没入感のあるロールプレイ会話を楽しめるチャットプラットフォーム。',
      keywords: 'AIロールプレイ, AIチャット, バーチャルキャラクター, 会話アプリ'
    },
    market: {
      title: 'SoulTalk マーケット | AIキャラクターを探す',
      description: '人気のAIキャラクターを見つけて、新しいペルソナとのロールプレイを始めましょう。',
      keywords: 'AIキャラクターマーケット, ロールプレイ, AIキャラクター, ペルソナ探索'
    }
  },
  'zh-Hant': {
    home: {
      title: 'SoulTalk | 與 AI 角色無限暢聊',
      description: '與自訂 AI 角色互動，展開沉浸式角色扮演對話，享受更真實的聊天體驗。',
      keywords: 'AI 角色扮演, AI 聊天, 虛擬角色, AI 伴侶'
    },
    market: {
      title: 'SoulTalk 市集 | 探索 AI 角色',
      description: '瀏覽熱門 AI 角色，發現全新人設，立即開始沉浸式對話。',
      keywords: 'AI 角色市集, 角色扮演聊天, AI 角色, 人設探索'
    }
  },
  ar: {
    home: {
      title: 'SoulTalk | محادثات غير محدودة مع شخصيات الذكاء الاصطناعي',
      description: 'منصة دردشة لعب أدوار مدعومة بالذكاء الاصطناعي للتفاعل مع شخصيات افتراضية مخصصة.',
      keywords: 'دردشة ذكاء اصطناعي, لعب أدوار, شخصيات افتراضية, رفيق ذكي'
    },
    market: {
      title: 'سوق SoulTalk | اكتشف شخصيات الذكاء الاصطناعي',
      description: 'تصفح الشخصيات الشائعة واكتشف شخصيات جديدة وابدأ محادثات غامرة.',
      keywords: 'سوق شخصيات الذكاء الاصطناعي, شخصيات دردشة, لعب أدوار'
    }
  },
  de: {
    home: {
      title: 'SoulTalk | Unbegrenzt mit KI-Charakteren chatten',
      description: 'KI-gestuetzte Roleplay-Chatplattform fuer immersive Gespraeche mit virtuellen Charakteren.',
      keywords: 'KI Roleplay, KI Chat, virtuelle Charaktere, KI Begleiter'
    },
    market: {
      title: 'SoulTalk Markt | KI-Charaktere entdecken',
      description: 'Beliebte KI-Charaktere durchsuchen, neue Personas finden und direkt loschatten.',
      keywords: 'KI Charakter Markt, Roleplay Charaktere, KI Personas'
    }
  },
  fr: {
    home: {
      title: 'SoulTalk | Discutez sans limite avec des personnages IA',
      description: 'Plateforme de chat roleplay alimentee par l IA pour des conversations immersives avec des personnages virtuels.',
      keywords: 'chat IA, roleplay IA, personnages virtuels, compagnon IA'
    },
    market: {
      title: 'Marche SoulTalk | Decouvrir des personnages IA',
      description: 'Parcourez les personnages populaires, trouvez de nouvelles personas et commencez a discuter.',
      keywords: 'marche personnages IA, roleplay, personnages de chat'
    }
  },
  hi: {
    home: {
      title: 'SoulTalk | AI characters ke saath unlimited chat',
      description: 'AI roleplay chat platform jahan aap custom virtual characters ke saath immersive conversations kar sakte hain.',
      keywords: 'AI roleplay, AI chat, virtual character, AI companion'
    },
    market: {
      title: 'SoulTalk Market | AI characters discover karein',
      description: 'Popular AI characters browse karein, naye personas discover karein aur roleplay shuru karein.',
      keywords: 'AI character market, roleplay characters, AI personas'
    }
  },
  es: {
    home: {
      title: 'SoulTalk | Habla sin limites con personajes de IA',
      description: 'Plataforma de chat roleplay con IA para conversar con personajes virtuales y vivir historias inmersivas.',
      keywords: 'chat IA, roleplay IA, personajes virtuales, companero IA'
    },
    market: {
      title: 'Mercado SoulTalk | Descubre personajes de IA',
      description: 'Explora personajes populares, descubre nuevas personalidades y empieza a chatear.',
      keywords: 'mercado de personajes IA, roleplay, personajes de chat'
    }
  },
  'pt-BR': {
    home: {
      title: 'SoulTalk | Conversas ilimitadas com personagens de IA',
      description: 'Plataforma de chat e roleplay com IA para conversar com personagens virtuais de forma imersiva.',
      keywords: 'chat IA, roleplay IA, personagens virtuais, companheiro IA'
    },
    market: {
      title: 'Mercado SoulTalk | Descubra personagens de IA',
      description: 'Navegue por personagens populares, descubra novas personas e comece a conversar.',
      keywords: 'mercado de personagens IA, roleplay, personagens de chat'
    }
  },
  it: {
    home: {
      title: 'SoulTalk | Chat illimitata con personaggi IA',
      description: 'Piattaforma di chat roleplay con IA per conversazioni immersive con personaggi virtuali personalizzati.',
      keywords: 'chat IA, roleplay IA, personaggi virtuali, compagno IA'
    },
    market: {
      title: 'Mercato SoulTalk | Scopri personaggi IA',
      description: 'Esplora personaggi popolari, scopri nuove personas e avvia conversazioni immersive.',
      keywords: 'mercato personaggi IA, roleplay, personaggi chat'
    }
  },
  ru: {
    home: {
      title: 'SoulTalk | Bezgranichnoe obshchenie s AI-personazhami',
      description: 'Platforma AI roleplay-chata dlya pogruzheniya v besedy s virtualnymi personazhami.',
      keywords: 'AI chat, roleplay, virtualnye personazhi, AI kompanion'
    },
    market: {
      title: 'SoulTalk Market | Otkroyte AI-personazhey',
      description: 'Smotrite populyarnyh AI-personazhey, nahodite novye persony i nachinayte obshchenie.',
      keywords: 'market AI personazhey, roleplay, AI persony'
    }
  }
}

const escapeHtml = (value) => {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const upsertTitle = (html, value) => {
  const titleTag = `<title>${escapeHtml(value)}</title>`
  if (/<title>[\s\S]*?<\/title>/i.test(html)) {
    return html.replace(/<title>[\s\S]*?<\/title>/i, titleTag)
  }
  return html.replace('</head>', `    ${titleTag}\n</head>`)
}

const upsertMeta = (html, attrName, attrValue, content) => {
  const escapedContent = escapeHtml(content)
  const tag = `<meta ${attrName}="${attrValue}" content="${escapedContent}">`
  const regex = new RegExp(`<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`, 'i')
  if (regex.test(html)) {
    return html.replace(regex, tag)
  }
  return html.replace('</head>', `    ${tag}\n</head>`)
}

const upsertLink = (html, rel, href, hreflang) => {
  const attributes = [`rel="${rel}"`, `href="${href}"`]
  if (hreflang) {
    attributes.push(`hreflang="${hreflang}"`)
  }
  const tag = `<link ${attributes.join(' ')}>`

  let regex
  if (hreflang) {
    regex = new RegExp(`<link\\s+[^>]*rel=["']${rel}["'][^>]*hreflang=["']${hreflang}["'][^>]*>`, 'i')
  } else {
    regex = new RegExp(`<link\\s+[^>]*rel=["']${rel}["'][^>]*>`, 'i')
  }

  if (regex.test(html)) {
    return html.replace(regex, tag)
  }
  return html.replace('</head>', `    ${tag}\n</head>`)
}

const ensureTrailingSlash = (url) => {
  if (!url) return url
  return url.endsWith('/') ? url : `${url}/`
}

const pageToCanonicalPath = (page) => {
  if (!page || page === 'home') {
    return '/home/'
  }

  return `/${page}/`
}

const createLocalizedUrl = (lang, page) => {
  const canonicalPath = pageToCanonicalPath(page)
  return `${SITE_ORIGIN}/${lang}${canonicalPath}`
}

const createAlternateUrl = (lang, page) => {
  const canonicalPath = pageToCanonicalPath(page)
  return `${SITE_ORIGIN}/${lang}${canonicalPath}`
}

const addAlternateLinks = (html, page) => {
  let nextHtml = html

  LANGUAGES.forEach((lang) => {
    nextHtml = upsertLink(nextHtml, 'alternate', createAlternateUrl(lang, page), lang)
  })

  nextHtml = upsertLink(nextHtml, 'alternate', createAlternateUrl(DEFAULT_LANGUAGE, page), 'x-default')

  return nextHtml
}

const upsertHtmlLang = (html, lang) => {
  if (/<html[^>]*lang=/.test(html)) {
    return html.replace(/<html([^>]*)lang=["'][^"']*["']([^>]*)>/i, `<html$1lang="${lang}"$2>`)
  }
  return html.replace(/<html(.*?)>/i, `<html$1 lang="${lang}">`)
}

// 取首页轮播第一张封面：复刻 HomeBanner 的 Map 去重 + 取首个角色的顺序。
const pickFirstBannerCover = (res) => {
  const categories = Array.isArray(res?.data) ? res.data : []
  const picked = new Map()
  categories.forEach((cat) => {
    const list = Array.isArray(cat?.character) ? cat.character : []
    list.forEach((c) => { if (c?._id) picked.set(c._id, c) })
  })
  const first = picked.values().next().value
  const src = first?.webp_cover || first?.cover || ''
  // 只接受干净的 http(s) 绝对地址，避免把异常值写进 HTML/JS 字符串。
  return typeof src === 'string' && src.startsWith('http') && !/["'<>\s]/.test(src) ? src : ''
}

const applyHomeHeroPreload = (html, heroSrc) => {
  const value = heroSrc || ''
  if (html.includes(HOME_HERO_PLACEHOLDER)) {
    return html.split(HOME_HERO_PLACEHOLDER).join(value)
  }
  // 占位符已被替换过（例如只重跑 postbuild 没重新 build）时，直接刷新脚本里的 URL。
  return html.replace(/(var heroSrc = ')[^']*(')/, `$1${value}$2`)
}

// 构建期取不到接口（无网络/被封）时退回上次构建快照；再取不到就清空占位符，内联脚本会自行跳过。
const fetchHomeHeroImage = async() => {
  const snapshot = readSnapshot()
  const fromApi = await fetchFromApiCandidates(
    HOME_HERO_EXPLORE_PATH,
    parsed => Boolean(pickFirstBannerCover(parsed))
  )
  if (fromApi) {
    const heroSrc = pickFirstBannerCover(fromApi)
    console.log(`[prerender] home hero preload -> ${heroSrc}`)
    return heroSrc
  }

  const fromSnapshot = snapshot?.homeHeroImage
  if (typeof fromSnapshot === 'string' && fromSnapshot) {
    console.warn('[prerender] explore API unavailable, fallback to snapshot home hero image')
    return fromSnapshot
  }

  console.warn('[prerender] home hero image unavailable, skip LCP preload')
  return ''
}

const ensureDistExists = () => {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist directory not found. Run npm run build first.')
  }
  if (!fs.existsSync(INDEX_FILE)) {
    throw new Error('dist/index.html not found. Build output looks incomplete.')
  }

  if (!fs.existsSync(APP_FILE)) {
    throw new Error('dist/app.html not found. Build output looks incomplete.')
  }
}

const getSeoPayload = (lang, page) => {
  const langSeo = SEO_TEXT[lang] || SEO_TEXT.en
  const pageSeo = langSeo[page] || langSeo.home
  return {
    title: pageSeo.title,
    description: pageSeo.description,
    keywords: pageSeo.keywords
  }
}

const createLocalizedHtml = (baseHtml, lang, page) => {
  const pageKey = page === 'market' ? 'market' : 'home'
  const canonicalUrl = createLocalizedUrl(lang, page)

  const seo = getSeoPayload(lang, pageKey)
  let html = baseHtml

  html = upsertHtmlLang(html, lang)
  html = upsertTitle(html, seo.title)
  html = upsertMeta(html, 'name', 'description', seo.description)
  html = upsertMeta(html, 'name', 'keywords', seo.keywords)
  html = upsertMeta(html, 'property', 'og:title', seo.title)
  html = upsertMeta(html, 'property', 'og:description', seo.description)
  html = upsertMeta(html, 'property', 'og:url', canonicalUrl)
  html = upsertMeta(html, 'name', 'twitter:title', seo.title)
  html = upsertMeta(html, 'name', 'twitter:description', seo.description)
  html = upsertLink(html, 'canonical', canonicalUrl)
  html = addAlternateLinks(html, page)

  return html
}

const writePage = (lang, page, content) => {
  const outputDir = page
    ? path.join(DIST_DIR, lang, page)
    : path.join(DIST_DIR, lang)

  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(path.join(outputDir, 'index.html'), content, 'utf8')
}

const replaceAll = (html, before, after) => {
  return html.split(before).join(after)
}

const createLocalizedAppHtml = (baseHtml, lang) => {
  const text = APP_TEXT[lang] || APP_TEXT.en
  const seo = APP_SEO_TEXT[lang] || APP_SEO_TEXT.en
  const canonicalUrl = ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/app`)
  const ogLocale = lang === 'ja' ? 'ja_JP' : lang === 'zh-Hant' ? 'zh_TW' : 'en_US'

  let html = baseHtml
  html = upsertHtmlLang(html, lang)
  html = upsertTitle(html, seo.title)
  html = upsertMeta(html, 'name', 'description', seo.description)
  html = upsertMeta(html, 'name', 'keywords', seo.keywords)
  html = upsertMeta(html, 'property', 'og:title', seo.title)
  html = upsertMeta(html, 'property', 'og:description', seo.description)
  html = upsertMeta(html, 'property', 'og:url', canonicalUrl)
  html = upsertMeta(html, 'property', 'og:locale', ogLocale)
  html = upsertMeta(html, 'name', 'twitter:title', seo.title)
  html = upsertMeta(html, 'name', 'twitter:description', seo.description)
  html = upsertLink(html, 'canonical', canonicalUrl)
  html = addAlternateLinks(html, 'app')

  html = replaceAll(html, 'SoulTalk AI Companion', text.eyebrow)
  html = replaceAll(html, 'Your AI soulmate, stories, and late-night chats in one app.', text.title)
  html = replaceAll(html, 'Finding the best store for your device...', text.statusFinding)
  html = replaceAll(html, 'Back to SoulTalk Home', text.backHome)
  html = replaceAll(html, 'Frequently Asked Questions', text.faqTitle)

  html = replaceAll(
    html,
    "'<span>Redirecting you to ' + storeName + '...</span>';",
    "'<span>" + text.statusRedirectPrefix + "' + storeName + '" + text.statusRedirectSuffix + "</span>';"
  )
  html = replaceAll(
    html,
    "'<span>Choose your store to download the app.</span>';",
    "'<span>" + text.statusManual + "</span>';"
  )

  const replacements = APP_COPY_REPLACEMENTS[lang] || {}
  Object.entries(replacements).forEach(([before, after]) => {
    html = replaceAll(html, before, after)
  })

  // Apply link localization after text replacement to avoid translated words corrupting URL paths.
  html = replaceAll(html, 'class="home-link" href="/en/home"', `class="home-link" href="/${lang}/home/"`)
  html = replaceAll(html, 'class="home-link" href="/"', `class="home-link" href="/${lang}/home/"`)
  html = replaceAll(html, 'href="/en/aboutus/privacy#privacy"', `href="/${lang}/aboutus/privacy#privacy"`)
  html = replaceAll(html, 'href="/en/aboutus/terms#terms"', `href="/${lang}/aboutus/terms#terms"`)
  html = replaceAll(html, 'href="/en/aboutus/safety#safety"', `href="/${lang}/aboutus/safety#safety"`)
  html = replaceAll(html, 'href="/aboutus/privacy#privacy"', `href="/${lang}/aboutus/privacy#privacy"`)
  html = replaceAll(html, 'href="/aboutus/terms#terms"', `href="/${lang}/aboutus/terms#terms"`)
  html = replaceAll(html, 'href="/aboutus/safety#safety"', `href="/${lang}/aboutus/safety#safety"`)
  html = replaceAll(html, 'href="/aboutus/安全性#安全性"', `href="/${lang}/aboutus/safety#safety"`)
  html = replaceAll(html, 'href="/aboutus/安全#安全"', `href="/${lang}/aboutus/safety#safety"`)
  html = replaceAll(html, 'href="/en/aboutus/安全性#安全性"', `href="/${lang}/aboutus/safety#safety"`)
  html = replaceAll(html, 'href="/en/aboutus/安全#安全"', `href="/${lang}/aboutus/safety#safety"`)

  return html
}

const createRootAppHtml = (baseHtml) => {
  const seo = APP_SEO_TEXT.en
  const canonicalUrl = `${SITE_ORIGIN}/app.html`

  let html = baseHtml
  html = upsertHtmlLang(html, 'en')
  html = upsertTitle(html, seo.title)
  html = upsertMeta(html, 'name', 'description', seo.description)
  html = upsertMeta(html, 'name', 'keywords', seo.keywords)
  html = upsertMeta(html, 'property', 'og:title', seo.title)
  html = upsertMeta(html, 'property', 'og:description', seo.description)
  html = upsertMeta(html, 'property', 'og:url', canonicalUrl)
  html = upsertMeta(html, 'name', 'twitter:title', seo.title)
  html = upsertMeta(html, 'name', 'twitter:description', seo.description)
  html = upsertLink(html, 'canonical', canonicalUrl)

  LANGUAGES.forEach((lang) => {
    html = upsertLink(html, 'alternate', ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/app`), lang)
  })
  html = upsertLink(html, 'alternate', canonicalUrl, 'x-default')

  if (!html.includes('no_redirect') && !html.includes('ROOT_APP_REDIRECT_MARKER')) {
    html = html.replace('</head>', `    <!-- ROOT_APP_REDIRECT_MARKER -->\n    ${ROOT_APP_REDIRECT_SCRIPT}\n</head>`)
  }

  return html
}

const createSitemapUrls = (categories = []) => {
  const urls = new Set()

  LANGUAGES.forEach((lang) => {
    urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/home`))
    urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/market`))
    urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/aboutus/privacy`))
    urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/aboutus/terms`))
    urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/aboutus/safety`))
    urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/app`))

    // 加入分类页面 URL
    categories.forEach((cat) => {
      urls.add(ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/category/${encodeURIComponent(cat)}`))
    })
  })

  // Keep sitemap focused on canonical indexable URLs only.
  // Legacy entries like /home and /app.html are redirect-only migration paths.

  return Array.from(urls).sort()
}

const writeSitemapFiles = (categories = [], extraUrls = []) => {
  const urls = createSitemapUrls(categories).concat(extraUrls)
  const textSitemap = `${urls.join('\n')}\n`
  const xmlEntries = urls
    .map(url => `  <url><loc>${escapeHtml(url)}</loc></url>`)
    .join('\n')
  const xmlSitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    xmlEntries,
    '</urlset>',
    ''
  ].join('\n')

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.txt'), textSitemap, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xmlSitemap, 'utf8')
}

const writeRobotsFile = () => {
  const robotsContent = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.txt`,
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    `Sitemap: ${SITE_ORIGIN}/sitemap-characters.xml`,
    ''
  ].join('\n')

  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsContent, 'utf8')
}

const API_BASE_CANDIDATES = Array.from(new Set([
  process.env.PRERENDER_API_BASE_URL,
  process.env.VUE_APP_PRODUCTION_BASE_URL,
  process.env.VUE_APP_DEV_BASE_URL,
  'https://talk.aichat100.com'
].filter(Boolean)))

const SNAPSHOT_FILE = path.resolve(__dirname, './cache/prerender-api-snapshot.json')
const HOT_CHARACTERS_FILE = path.resolve(__dirname, '../src/config/json/hotCharacters.json')
// 当 API 全部失败时，至少保证分类页不会归零。
const FALLBACK_CATEGORY_NAMES = [
  'Popular', 'Charm', 'Story', 'Realistic', 'Anime', 'Lover',
  'School', 'Family', 'Sugar & Spice', 'Non-human', 'Femboy', 'Enemies to Lovers',
  'Assistant', 'Joy', 'RPG', 'Dead Dove', 'Monster Girl', 'Ex-Lovers',
  'Divination', 'Creepypasta', 'Villain', 'Cartoon', 'Play & Fun', 'Games',
  'Icon', 'VTuber', 'Urban elite', 'Movies&TV', 'Novel', 'Detective'
]

let ACTIVE_API_BASE = ''

// 通用的构建时 GET 请求（返回解析后的 JSON，失败返回 null）
const fetchJson = (fullUrl) => {
  const http = require('http')
  const https = require('https')
  return new Promise((resolve) => {
    let req
    try {
      const urlObj = new URL(fullUrl)
      const client = urlObj.protocol === 'http:' ? http : https

      req = client.get(urlObj, {
        timeout: 10000,
        headers: {
          Accept: 'application/json'
        }
      }, (res) => {
        let data = ''
        res.on('data', chunk => data += chunk)
        res.on('end', () => {
          if (res.statusCode < 200 || res.statusCode >= 300) {
            console.warn(`[prerender] fetch failed (${res.statusCode}) ${fullUrl}`)
            resolve(null)
            return
          }

          try {
            resolve(JSON.parse(data))
          } catch (e) {
            console.warn(`[prerender] invalid JSON from ${fullUrl}: ${e?.message || e}`)
            resolve(null)
          }
        })
      })
    } catch {
      resolve(null)
      return
    }
    req.on('error', () => resolve(null))
    req.on('timeout', () => { req.destroy(); resolve(null) })
  })
}

const getApiBaseOrder = () => {
  if (!ACTIVE_API_BASE) return API_BASE_CANDIDATES
  return [ACTIVE_API_BASE, ...API_BASE_CANDIDATES.filter(base => base !== ACTIVE_API_BASE)]
}

const fetchFromApiCandidates = async(apiPath, isValid = () => true) => {
  const candidates = getApiBaseOrder()

  for (const base of candidates) {
    const parsed = await fetchJson(`${base}${apiPath}`)
    if (parsed && isValid(parsed)) {
      if (ACTIVE_API_BASE !== base) {
        ACTIVE_API_BASE = base
        console.log(`[prerender] using API base: ${base}`)
      }
      return parsed
    }
  }

  return null
}

const readSnapshot = () => {
  try {
    if (!fs.existsSync(SNAPSHOT_FILE)) return null
    const parsed = JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const writeSnapshot = (data) => {
  try {
    const dir = path.dirname(SNAPSHOT_FILE)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(data, null, 2), 'utf8')
  } catch (e) {
    console.warn(`[prerender] failed to write snapshot: ${e?.message || e}`)
  }
}

const readHotCharactersFallback = () => {
  try {
    const parsed = JSON.parse(fs.readFileSync(HOT_CHARACTERS_FILE, 'utf8'))
    return Object.values(parsed).filter(item => item && item.uuid && item.name)
  } catch {
    return []
  }
}

// 从响应体中稳健地提取 characters 数组（兼容 data 包裹与非包裹两种结构）
const extractCharacters = (parsed) => {
  const list = parsed?.data?.characters || parsed?.characters || []
  return Array.isArray(list) ? list : []
}

const extractCategoryNames = (parsed) => {
  const list = parsed?.data?.category || parsed?.category || []
  return Array.isArray(list) ? list.map(c => c?.name).filter(Boolean) : []
}

const normalizeCategoryResult = (name, characters) => ({
  name,
  characters: Array.isArray(characters) ? characters.slice(0, 12) : []
})

// 从 API 获取所有分类及其代表角色（构建时调用）
// 返回结构：[{ name, characters: [{ name, bio, cover }] }, ...]
const fetchCategories = async() => {
  const snapshot = readSnapshot()

  const home = await fetchFromApiCandidates(
    '/v3/ai/characters?page=1',
    parsed => extractCategoryNames(parsed).length > 0
  )

  const categoryNames = home ? extractCategoryNames(home) : []
  const homeCharacters = extractCharacters(home)
  const homeName = home?.data?.name || home?.name

  // API 不可用时，优先使用上次构建快照。
  if (!categoryNames.length && Array.isArray(snapshot?.categories) && snapshot.categories.length) {
    console.warn('[prerender] category API unavailable, fallback to snapshot categories')
    return snapshot.categories.map(item => normalizeCategoryResult(item.name, item.characters))
  }

  // API 与快照都不可用时，使用内置分类名兜底，避免生成 0 分类页。
  if (!categoryNames.length) {
    console.warn('[prerender] category API unavailable and no snapshot, fallback to built-in category names')
    const hotChars = readHotCharactersFallback().slice(0, 12)
    return FALLBACK_CATEGORY_NAMES.map(name => normalizeCategoryResult(name, name === 'Popular' ? hotChars : []))
  }

  const snapshotMap = new Map((snapshot?.categories || []).map(item => [item.name, item.characters || []]))
  const results = []

  for (const name of categoryNames) {
    if (homeName && name === homeName && homeCharacters.length) {
      results.push(normalizeCategoryResult(name, homeCharacters))
      continue
    }

    const catRes = await fetchFromApiCandidates(`/v3/ai/category?page=1&type=${encodeURIComponent(name)}`)
    const chars = extractCharacters(catRes)
    if (chars.length) {
      results.push(normalizeCategoryResult(name, chars))
      continue
    }

    // 单分类接口失败时退回快照，保证页面有内容。
    results.push(normalizeCategoryResult(name, snapshotMap.get(name) || []))
  }

  return results
}

// 需要为其生成独立英文详情页的角色数量（Popular 分类，按热度排序）。
const CHARACTER_PAGE_LIMIT = 200
// 只有内容足够充实的角色才值得单独建页，避免 thin content。
const CHARACTER_MIN_BIO_LENGTH = 40

// 抓取 Popular 分类前 N 个角色（来自首页接口 /v3/ai/characters，按热度排序）。
// 用于生成英文角色详情页。返回完整角色对象数组。
const fetchPopularCharacters = async(limit = CHARACTER_PAGE_LIMIT) => {
  const collected = []
  const seen = new Set()
  let page = 1
  const MAX_PAGES = Math.ceil(limit / 12) + 3 // 留少量冗余，防止个别页去重后不足

  while (collected.length < limit && page <= MAX_PAGES) {
    const res = await fetchFromApiCandidates(`/v3/ai/characters?page=${page}`)
    const chars = extractCharacters(res)
    if (!chars.length) break

    for (const c of chars) {
      if (!c || !c.uuid || seen.has(c.uuid)) continue
      seen.add(c.uuid)
      collected.push(c)
    }

    const hasMore = res?.data?.has_more ?? res?.has_more
    if (!hasMore) break
    page += 1
  }

  if (collected.length) {
    return collected.slice(0, limit)
  }

  const snapshot = readSnapshot()
  if (Array.isArray(snapshot?.popularCharacters) && snapshot.popularCharacters.length) {
    console.warn('[prerender] popular API unavailable, fallback to snapshot popularCharacters')
    return snapshot.popularCharacters.slice(0, limit)
  }

  const hot = readHotCharactersFallback()
  if (hot.length) {
    console.warn('[prerender] popular API unavailable and no snapshot, fallback to hotCharacters.json')
    return hot.slice(0, limit)
  }

  return []
}

// 判断某角色是否值得生成独立详情页（内容质量门槛）。
const isCharacterIndexable = (c) => {
  if (!c || !c.uuid || !c.name) return false
  const bio = (c.bio || c.description || '').trim()
  return bio.length >= CHARACTER_MIN_BIO_LENGTH
}

// 分类页面各语言的文案模板（{cat} 会被替换为分类名）。
// 用于生成独一无二的可见正文，避免 thin/duplicate content。
const CATEGORY_COPY = {
  en: {
    heading: '{cat} AI Characters',
    intro: 'Explore {cat} AI characters on SoulTalk. Start immersive roleplay chats with virtual companions in the {cat} category and enjoy unlimited conversations.',
    charactersLabel: 'Popular {cat} characters',
    chatCta: 'Chat now'
  },
  ja: {
    heading: '{cat} のAIキャラクター',
    intro: 'SoulTalk で {cat} のAIキャラクターを探そう。{cat} カテゴリーのバーチャルコンパニオンと没入感のあるロールプレイを無制限に楽しめます。',
    charactersLabel: '人気の {cat} キャラクター',
    chatCta: '今すぐチャット'
  },
  'zh-Hant': {
    heading: '{cat} AI 角色',
    intro: '在 SoulTalk 探索 {cat} AI 角色，與 {cat} 分類的虛擬夥伴展開沉浸式角色扮演對話，享受無限暢聊。',
    charactersLabel: '熱門 {cat} 角色',
    chatCta: '立即聊天'
  },
  ar: {
    heading: 'شخصيات {cat} بالذكاء الاصطناعي',
    intro: 'اكتشف شخصيات {cat} بالذكاء الاصطناعي على SoulTalk وابدأ محادثات لعب أدوار غامرة مع رفقاء افتراضيين في فئة {cat}.',
    charactersLabel: 'أشهر شخصيات {cat}',
    chatCta: 'ابدأ الدردشة'
  },
  de: {
    heading: '{cat} KI-Charaktere',
    intro: 'Entdecke {cat} KI-Charaktere auf SoulTalk. Starte immersive Roleplay-Chats mit virtuellen Begleitern der Kategorie {cat} und genieße unbegrenzte Gespräche.',
    charactersLabel: 'Beliebte {cat} Charaktere',
    chatCta: 'Jetzt chatten'
  },
  fr: {
    heading: 'Personnages IA {cat}',
    intro: 'Découvrez les personnages IA {cat} sur SoulTalk. Lancez des conversations roleplay immersives avec des compagnons virtuels de la catégorie {cat}.',
    charactersLabel: 'Personnages {cat} populaires',
    chatCta: 'Discuter maintenant'
  },
  hi: {
    heading: '{cat} AI characters',
    intro: 'SoulTalk par {cat} AI characters explore karein. {cat} category ke virtual companions ke saath immersive roleplay chats shuru karein.',
    charactersLabel: 'Popular {cat} characters',
    chatCta: 'Abhi chat karein'
  },
  es: {
    heading: 'Personajes de IA {cat}',
    intro: 'Explora personajes de IA {cat} en SoulTalk. Inicia chats de roleplay inmersivos con compañeros virtuales de la categoría {cat} y disfruta de conversaciones ilimitadas.',
    charactersLabel: 'Personajes {cat} populares',
    chatCta: 'Chatear ahora'
  },
  'pt-BR': {
    heading: 'Personagens de IA {cat}',
    intro: 'Explore personagens de IA {cat} no SoulTalk. Inicie conversas de roleplay imersivas com companheiros virtuais da categoria {cat} e aproveite conversas ilimitadas.',
    charactersLabel: 'Personagens {cat} populares',
    chatCta: 'Conversar agora'
  },
  it: {
    heading: 'Personaggi IA {cat}',
    intro: 'Scopri i personaggi IA {cat} su SoulTalk. Avvia chat di roleplay immersive con compagni virtuali della categoria {cat} e goditi conversazioni illimitate.',
    charactersLabel: 'Personaggi {cat} popolari',
    chatCta: 'Chatta ora'
  },
  ru: {
    heading: 'AI-персонажи {cat}',
    intro: 'Откройте AI-персонажей {cat} на SoulTalk. Начните иммерсивные ролевые чаты с виртуальными компаньонами категории {cat} и наслаждайтесь безграничным общением.',
    charactersLabel: 'Популярные персонажи {cat}',
    chatCta: 'Начать чат'
  }
}

const getCategoryCopy = (lang, categoryName) => {
  const tpl = CATEGORY_COPY[lang] || CATEGORY_COPY.en
  const fill = (s) => s.split('{cat}').join(categoryName)
  return {
    heading: fill(tpl.heading),
    intro: fill(tpl.intro),
    charactersLabel: fill(tpl.charactersLabel),
    chatCta: tpl.chatCta
  }
}

// 为分类页面生成 SEO 文本（使用本地化的分类文案）
const getCategorySeoPayload = (lang, categoryName) => {
  const baseSeo = getSeoPayload(lang, 'home')
  const copy = getCategoryCopy(lang, categoryName)
  return {
    title: `${copy.heading} | ${baseSeo.title}`,
    description: copy.intro,
    keywords: `${categoryName}, ${baseSeo.keywords}`
  }
}

// 构建可被爬虫直接读取的静态正文（角色卡片列表）。
// 该内容注入到 #app 之前，Vue 挂载后会接管 #app，不影响 SPA 体验。
const buildCategoryContentHtml = (lang, categoryName, characters = [], indexableUuids = new Set()) => {
  const copy = getCategoryCopy(lang, categoryName)

  const characterItems = (characters || [])
    .filter(c => c && c.name)
    .slice(0, 12)
    .map((c) => {
      const name = escapeHtml(c.name)
      const bio = escapeHtml(c.bio || c.description || '')
      const img = c.cover || c.avatar || ''
      const imgTag = img
        ? `<img src="${escapeHtml(img)}" alt="${name}" width="120" height="160" loading="lazy" />`
        : ''
      const inner = `${imgTag}
        <h3>${name}</h3>
        ${bio ? `<p>${bio}</p>` : ''}`

      // 仅当该角色已生成英文详情页时才加内链，避免指向 404。
      const hasPage = c.uuid && indexableUuids.has(c.uuid)
      const body = hasPage
        ? `<a href="/en/character/${encodeURIComponent(c.uuid)}">
        ${inner}
        </a>`
        : inner

      return `      <li class="seo-character-card">
        ${body}
      </li>`
    })
    .join('\n')

  const charactersSection = characterItems
    ? `    <h2>${escapeHtml(copy.charactersLabel)}</h2>
    <ul class="seo-character-list">
${characterItems}
    </ul>`
    : ''

  return `<div id="seo-category-content" data-seo-prerender="true">
    <h1>${escapeHtml(copy.heading)}</h1>
    <p>${escapeHtml(copy.intro)}</p>
${charactersSection}
  </div>`
}

// 转义可安全嵌入 <script type="application/ld+json"> 的字符串，
// 防止 JSON 中的 "</script>" 提前闭合脚本标签，或 HTML 注释注入。
const escapeJsonLd = (jsonString) => {
  return jsonString
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

// 生成分类页面的结构化数据（JSON-LD）。
// 使用 CollectionPage + ItemList，帮助搜索引擎理解这是一个角色合集页，
// 并把每个角色作为列表项，提升富结果与理解度。
const buildCategoryJsonLd = (lang, categoryName, characters = []) => {
  const copy = getCategoryCopy(lang, categoryName)
  const canonicalUrl = ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/category/${encodeURIComponent(categoryName)}`)

  const itemListElements = (characters || [])
    .filter(c => c && c.name)
    .slice(0, 12)
    .map((c, index) => {
      const item = {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Person',
          name: c.name
        }
      }
      const desc = c.bio || c.description
      if (desc) item.item.description = desc
      const img = c.cover || c.avatar
      if (img) item.item.image = img
      return item
    })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: copy.heading,
    description: copy.intro,
    url: canonicalUrl,
    inLanguage: lang,
    isPartOf: {
      '@type': 'WebSite',
      name: 'SoulTalk',
      url: SITE_ORIGIN
    },
    mainEntity: {
      '@type': 'ItemList',
      name: copy.charactersLabel,
      numberOfItems: itemListElements.length,
      itemListElement: itemListElements
    }
  }

  return `<script type="application/ld+json">${escapeJsonLd(JSON.stringify(jsonLd))}</script>`
}

const createCategoryHtml = (baseHtml, lang, categoryName, characters = [], indexableUuids = new Set()) => {
  const canonicalUrl = ensureTrailingSlash(`${SITE_ORIGIN}/${lang}/category/${encodeURIComponent(categoryName)}`)
  const seo = getCategorySeoPayload(lang, categoryName)

  let html = baseHtml
  html = upsertHtmlLang(html, lang)
  html = upsertTitle(html, seo.title)
  html = upsertMeta(html, 'name', 'description', seo.description)
  html = upsertMeta(html, 'name', 'keywords', seo.keywords)
  html = upsertMeta(html, 'property', 'og:title', seo.title)
  html = upsertMeta(html, 'property', 'og:description', seo.description)
  html = upsertMeta(html, 'property', 'og:url', canonicalUrl)
  html = upsertMeta(html, 'name', 'twitter:title', seo.title)
  html = upsertMeta(html, 'name', 'twitter:description', seo.description)
  html = upsertLink(html, 'canonical', canonicalUrl)

  // 若分类有代表角色，使用其封面作为社交分享图，提高点击率
  const firstCover = (characters || []).find(c => c && (c.cover || c.avatar))
  if (firstCover) {
    const cover = firstCover.cover || firstCover.avatar
    html = upsertMeta(html, 'property', 'og:image', cover)
  }

  // 为分类页面添加 hreflang 链接
  LANGUAGES.forEach((altLang) => {
    html = upsertLink(html, 'alternate', ensureTrailingSlash(`${SITE_ORIGIN}/${altLang}/category/${encodeURIComponent(categoryName)}`), altLang)
  })
  html = upsertLink(html, 'alternate', ensureTrailingSlash(`${SITE_ORIGIN}/${DEFAULT_LANGUAGE}/category/${encodeURIComponent(categoryName)}`), 'x-default')

  // 注入 JSON-LD 结构化数据（CollectionPage + ItemList），置于 </head> 前
  const jsonLd = buildCategoryJsonLd(lang, categoryName, characters)
  html = html.replace('</head>', `    ${jsonLd}\n</head>`)

  // 注入静态可索引正文（放在 #app 内部之前，Vue 挂载后会自然替换）
  const contentHtml = buildCategoryContentHtml(lang, categoryName, characters, indexableUuids)
  if (/<div id="app">\s*<\/div>/i.test(html)) {
    html = html.replace(/<div id="app">\s*<\/div>/i, `<div id="app">${contentHtml}</div>`)
  } else if (/<div id="app"[^>]*>/i.test(html)) {
    html = html.replace(/(<div id="app"[^>]*>)/i, `$1${contentHtml}`)
  }

  return html
}

const writeCategoryPage = (lang, categoryName, content) => {
  const outputDir = path.join(DIST_DIR, lang, 'category', encodeURIComponent(categoryName))
  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(path.join(outputDir, 'index.html'), content, 'utf8')
}

// ============================================================
// 角色详情页预渲染（英文，Popular 前 N 个高质量角色）
// URL: /en/character/{uuid}
// ============================================================

// 截断长文本，保证 meta description 长度合适（约 155 字符）
const truncate = (text, max = 155) => {
  const s = String(text || '').replace(/\s+/g, ' ').trim()
  if (s.length <= max) return s
  return `${s.slice(0, max - 1).trim()}…`
}

// 生成角色详情页 SEO 文本（英文）
const getCharacterSeoPayload = (character) => {
  const name = character.name || 'AI Character'
  const bio = character.bio || character.description || ''
  const personality = Array.isArray(character.personality) ? character.personality.filter(Boolean) : []

  const title = `${name} - AI Character Chat & Roleplay | SoulTalk`
  const description = truncate(
    bio
      ? `Chat and roleplay with ${name} on SoulTalk. ${bio}`
      : `Chat and roleplay with ${name}, an AI character on SoulTalk. Start immersive, unlimited conversations now.`
  )
  const keywords = [
    name,
    `${name} AI`,
    `${name} chat`,
    `${name} roleplay`,
    ...personality.slice(0, 4),
    'AI character', 'AI roleplay', 'SoulTalk'
  ].filter(Boolean).join(', ')

  return { title, description, keywords, name }
}

// 构建角色详情页可索引正文（注入 #app），Vue 挂载后自然接管。
const buildCharacterContentHtml = (character) => {
  const name = escapeHtml(character.name || '')
  const bio = escapeHtml(character.bio || character.description || '')
  const greeting = escapeHtml(character.greeting || '')
  const cover = character.cover || character.avatar || ''
  const personality = Array.isArray(character.personality) ? character.personality.filter(Boolean) : []
  const gender = escapeHtml(character.gender || '')

  const coverTag = cover
    ? `    <img src="${escapeHtml(cover)}" alt="${name}" width="240" height="320" />`
    : ''

  const personalityTags = personality.length
    ? `    <ul class="seo-character-traits">
${personality.slice(0, 8).map(p => `      <li>${escapeHtml(p)}</li>`).join('\n')}
    </ul>`
    : ''

  const bioSection = bio ? `    <h2>About ${name}</h2>\n    <p>${bio}</p>` : ''
  const greetingSection = greeting ? `    <h2>How ${name} greets you</h2>\n    <blockquote>${greeting}</blockquote>` : ''
  const genderLine = gender ? `    <p class="seo-character-meta">Gender: ${gender}</p>` : ''

  return `<div id="seo-character-content" data-seo-prerender="true">
    <h1>${name}</h1>
${coverTag}
${genderLine}
${bioSection}
${personalityTags}
${greetingSection}
    <p><a href="/en/character/${encodeURIComponent(character.uuid)}/" rel="nofollow">Chat with ${name} now</a></p>
  </div>`
}

// 生成角色详情页 JSON-LD（Person 类型）
const buildCharacterJsonLd = (character) => {
  const canonicalUrl = ensureTrailingSlash(`${SITE_ORIGIN}/en/character/${encodeURIComponent(character.uuid)}`)
  const bio = character.bio || character.description || ''
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: character.name,
    url: canonicalUrl,
    inLanguage: 'en'
  }
  if (bio) jsonLd.description = bio
  const img = character.cover || character.avatar
  if (img) jsonLd.image = img
  if (character.gender) jsonLd.gender = character.gender
  if (Array.isArray(character.personality) && character.personality.length) {
    jsonLd.knowsAbout = character.personality.filter(Boolean).slice(0, 8)
  }
  jsonLd.subjectOf = {
    '@type': 'WebPage',
    url: canonicalUrl,
    isPartOf: { '@type': 'WebSite', name: 'SoulTalk', url: SITE_ORIGIN }
  }

  return `<script type="application/ld+json">${escapeJsonLd(JSON.stringify(jsonLd))}</script>`
}

// 生成英文角色详情页完整 HTML
const createCharacterHtml = (baseHtml, character) => {
  const canonicalUrl = ensureTrailingSlash(`${SITE_ORIGIN}/en/character/${encodeURIComponent(character.uuid)}`)
  const seo = getCharacterSeoPayload(character)

  let html = baseHtml
  html = upsertHtmlLang(html, 'en')
  html = upsertTitle(html, seo.title)
  html = upsertMeta(html, 'name', 'description', seo.description)
  html = upsertMeta(html, 'name', 'keywords', seo.keywords)
  html = upsertMeta(html, 'property', 'og:title', seo.title)
  html = upsertMeta(html, 'property', 'og:description', seo.description)
  html = upsertMeta(html, 'property', 'og:type', 'profile')
  html = upsertMeta(html, 'property', 'og:url', canonicalUrl)
  html = upsertMeta(html, 'name', 'twitter:title', seo.title)
  html = upsertMeta(html, 'name', 'twitter:description', seo.description)
  html = upsertLink(html, 'canonical', canonicalUrl)

  // 角色页目前仅有英文版本：自指 hreflang + x-default 指向英文，
  // 明确告知搜索引擎该页规范语言为英文，也为将来扩语言预留结构。
  html = upsertLink(html, 'alternate', canonicalUrl, 'en')
  html = upsertLink(html, 'alternate', canonicalUrl, 'x-default')

  const cover = character.cover || character.avatar
  if (cover) {
    html = upsertMeta(html, 'property', 'og:image', cover)
  }

  // JSON-LD (Person)
  const jsonLd = buildCharacterJsonLd(character)
  html = html.replace('</head>', `    ${jsonLd}\n</head>`)

  // 注入静态可索引正文
  const contentHtml = buildCharacterContentHtml(character)
  if (/<div id="app">\s*<\/div>/i.test(html)) {
    html = html.replace(/<div id="app">\s*<\/div>/i, `<div id="app">${contentHtml}</div>`)
  } else if (/<div id="app"[^>]*>/i.test(html)) {
    html = html.replace(/(<div id="app"[^>]*>)/i, `$1${contentHtml}`)
  }

  return html
}

const writeCharacterPage = (character, content) => {
  const outputDir = path.join(DIST_DIR, 'en', 'character', encodeURIComponent(character.uuid))
  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(path.join(outputDir, 'index.html'), content, 'utf8')
}

// 生成角色 sitemap（仅英文角色页），并返回 URL 数组供合并。
const writeCharacterSitemap = (characters) => {
  const urls = characters.map(c => ensureTrailingSlash(`${SITE_ORIGIN}/en/character/${encodeURIComponent(c.uuid)}`))
  const xmlEntries = urls.map(url => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')
  const xmlSitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    xmlEntries,
    '</urlset>',
    ''
  ].join('\n')
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap-characters.xml'), xmlSitemap, 'utf8')
  return urls
}

const run = async() => {
  ensureDistExists()
  const rawBaseHtml = fs.readFileSync(INDEX_FILE, 'utf8')
  const appHtml = fs.readFileSync(APP_FILE, 'utf8')

  // 首页 LCP 封面：替换 index.html 里的占位符，并回写 dist/index.html。
  // 所有以 index.html 为模板生成的预渲染页（/{lang}/home 等）都会带上这条「只对首页路径生效」的 preload。
  const homeHeroImage = await fetchHomeHeroImage()
  const baseHtml = applyHomeHeroPreload(rawBaseHtml, homeHeroImage)
  if (baseHtml !== rawBaseHtml) {
    fs.writeFileSync(INDEX_FILE, baseHtml, 'utf8')
  }

  // 获取分类列表及代表角色（用于生成带真实内容的独立分类页面）
  const categories = await fetchCategories()
  const categoryNames = categories.map(c => c.name)
  console.log(`[prerender] found ${categories.length} categories: ${categoryNames.join(', ')}`)

  // 拉取 Popular 前 N 个角色，用于生成英文角色详情页
  const popularCharacters = await fetchPopularCharacters(CHARACTER_PAGE_LIMIT)
  const indexableCharacters = popularCharacters.filter(isCharacterIndexable)
  // 已生成详情页的角色 uuid 集合，供分类页内链判断（只链接存在的页面）
  const indexableUuids = new Set(indexableCharacters.map(c => c.uuid))
  console.log(`[prerender] fetched ${popularCharacters.length} popular characters, ${indexableCharacters.length} pass quality gate (bio >= ${CHARACTER_MIN_BIO_LENGTH} chars)`)

  // 当本次拿到有效数据时刷新本地快照，供后续 API 故障/地区封禁时兜底。
  if (categories.length && popularCharacters.length) {
    writeSnapshot({
      updatedAt: new Date().toISOString(),
      apiBase: ACTIVE_API_BASE,
      categories,
      popularCharacters,
      homeHeroImage
    })
  }

  LANGUAGES.forEach(lang => {
    TARGET_PAGES.forEach(page => {
      const localized = createLocalizedHtml(baseHtml, lang, page)
      writePage(lang, page, localized)
    })

    const localizedApp = createLocalizedAppHtml(appHtml, lang)
    writePage(lang, 'app', localizedApp)

    // 为每个分类生成带真实内容的独立页面
    categories.forEach(cat => {
      const categoryHtml = createCategoryHtml(baseHtml, lang, cat.name, cat.characters, indexableUuids)
      writeCategoryPage(lang, cat.name, categoryHtml)
    })
  })

  // 生成英文角色详情页
  indexableCharacters.forEach(character => {
    const characterHtml = createCharacterHtml(baseHtml, character)
    writeCharacterPage(character, characterHtml)
  })

  const localizedRootApp = createRootAppHtml(appHtml)
  fs.writeFileSync(APP_FILE, localizedRootApp, 'utf8')

  // 角色 sitemap（单独文件），并把角色 URL 合并进主 sitemap
  const characterUrls = writeCharacterSitemap(indexableCharacters)
  writeSitemapFiles(categoryNames, characterUrls)
  writeRobotsFile()

  const categoryCount = categories.length * LANGUAGES.length
  console.log(`[prerender] generated localized html for ${LANGUAGES.length} languages and ${TARGET_PAGES.length + 1} route variants, plus ${categoryCount} category pages and ${indexableCharacters.length} English character pages, and refreshed sitemap/robots files.`)
}

run()
