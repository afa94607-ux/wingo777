import type { AppLanguage } from './i18n';

export interface WelcomeCopy {
  badge: string;
  headingPrefix: string;
  headingBrand: string;
  subtitle: string;
  discoverTitle: string;
  cardRoundsTitle: string;
  cardRoundsDesc: string;
  cardAccountTitle: string;
  cardAccountDesc: string;
  cardWalletTitle: string;
  cardWalletDesc: string;
  cardReferralTitle: string;
  cardReferralDesc: string;
  footerPlatform: string;
}

const EN_WELCOME: WelcomeCopy = {
  badge: 'WinGo777 Official Platform',
  headingPrefix: 'Welcome to',
  headingBrand: 'WinGo777',
  subtitle:
    'Welcome to WinGo777. Register or log in to access your account and explore the platform.',
  discoverTitle: 'Discover WinGo777',
  cardRoundsTitle: 'Server-Controlled Rounds',
  cardRoundsDesc: 'View available game rounds and synchronized countdowns.',
  cardAccountTitle: 'Player Account',
  cardAccountDesc: 'Access your personal account and account settings.',
  cardWalletTitle: 'Wallet Management',
  cardWalletDesc: 'View your balance and available wallet services.',
  cardReferralTitle: 'Referral Information',
  cardReferralDesc: 'View referral program information and applicable terms.',
  footerPlatform: 'WinGo777 Player Platform',
};

const WELCOME_LOCALES: Partial<Record<AppLanguage, WelcomeCopy>> = {
  en: EN_WELCOME,
  'zh-CN': {
    badge: 'WinGo777 官方平台',
    headingPrefix: '欢迎来到',
    headingBrand: 'WinGo777',
    subtitle: '欢迎来到 WinGo777。请注册或登录以访问您的账户并探索平台功能。',
    discoverTitle: '探索 WinGo777',
    cardRoundsTitle: '服务器控制回合',
    cardRoundsDesc: '查看可用的游戏回合与同步倒计时。',
    cardAccountTitle: '玩家账户',
    cardAccountDesc: '访问您的个人账户与账户设置。',
    cardWalletTitle: '钱包管理',
    cardWalletDesc: '查看您的余额与可用的钱包服务。',
    cardReferralTitle: '推荐信息',
    cardReferralDesc: '查看推荐计划信息及适用条款。',
    footerPlatform: 'WinGo777 玩家平台',
  },
  'zh-TW': {
    badge: 'WinGo777 官方平台',
    headingPrefix: '歡迎來到',
    headingBrand: 'WinGo777',
    subtitle: '歡迎來到 WinGo777。請註冊或登入以存取您的帳戶並探索平台功能。',
    discoverTitle: '探索 WinGo777',
    cardRoundsTitle: '伺服器控制回合',
    cardRoundsDesc: '查看可用的遊戲回合與同步倒數計時。',
    cardAccountTitle: '玩家帳戶',
    cardAccountDesc: '存取您的個人帳戶與帳戶設定。',
    cardWalletTitle: '錢包管理',
    cardWalletDesc: '查看您的餘額與可用的錢包服務。',
    cardReferralTitle: '推薦資訊',
    cardReferralDesc: '查看推薦計畫資訊及適用條款。',
    footerPlatform: 'WinGo777 玩家平台',
  },
  km: {
    badge: 'វេទិកាផ្លូវការ WinGo777',
    headingPrefix: 'សូមស្វាគមន៍មកកាន់',
    headingBrand: 'WinGo777',
    subtitle:
      'សូមស្វាគមន៍មកកាន់ WinGo777។ សូមចុះឈ្មោះ ឬចូលគណនី ដើម្បីប្រើប្រាស់គណនីរបស់អ្នក និងស្វែងយល់ពីវេទិកា។',
    discoverTitle: 'ស្វែងយល់ពី WinGo777',
    cardRoundsTitle: 'ជុំហ្គេមគ្រប់គ្រងដោយម៉ាស៊ីនមេ',
    cardRoundsDesc: 'មើលជុំហ្គេមដែលមាន និងម៉ោងរាប់ថយក្រោយសមកាលកម្ម។',
    cardAccountTitle: 'គណនីអ្នកលេង',
    cardAccountDesc: 'ចូលប្រើគណនីផ្ទាល់ខ្លួន និងការកំណត់គណនីរបស់អ្នក។',
    cardWalletTitle: 'ការគ្រប់គ្រងកាបូបប្រាក់',
    cardWalletDesc: 'មើលសមតុល្យ និងសេវាកម្មកាបូបប្រាក់ដែលមាន។',
    cardReferralTitle: 'ព័ត៌មានណែនាំមិត្ត',
    cardReferralDesc: 'មើលព័ត៌មានកម្មវិធីណែនាំមិត្ត និងលក្ខខណ្ឌដែលអនុវត្ត។',
    footerPlatform: 'វេទិកាអ្នកលេង WinGo777',
  },
};

export function getWelcomeCopy(language: AppLanguage | string): WelcomeCopy {
  return WELCOME_LOCALES[language as AppLanguage] ?? EN_WELCOME;
}
