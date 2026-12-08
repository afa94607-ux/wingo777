import type { AppLanguage } from './i18n';

export interface WithdrawalUiStrings {
  sandboxModeBadge: string;
  sandboxCompactNotice: string;
  sandboxLearnMore: string;
  sandboxHideDetails: string;
  sandboxExpandedText: string;
  selectMethodLabel: string;
  methodUsdtTitle: string;
  methodUsdtDesc: string;
  methodBankTitle: string;
  methodBankDesc: string;
  usdtInfoTitle: string;
  updateWalletBtn: string;
  cancelEditBtn: string;
  cryptocurrencyLabel: string;
  networkLabel: string;
  savedWalletLabel: string;
  recipientAddressLabel: string;
  recipientAddressPlaceholder: string;
  confirmAddressLabel: string;
  confirmAddressPlaceholder: string;
  neverShareKeysNote: string;
  saveWithdrawalInfoBtn: string;
  manageBankAccountsBtn: string;
  availableBalanceLabel: string;
  reservedWagersLabel: string;
  pendingWithdrawalsLabel: string;
  selectedMethodLabel: string;
  selectedDestLabel: string;
  applicableFeeLabel: string;
  estimatedReceivingLabel: string;
  reviewConfirmBtn: string;
  confirmModalTitle: string;
  requestedAmountLabel: string;
  confirmSubmitBtn: string;
  submittingBtn: string;
  cancelBtn: string;
  notSetLabel: string;
  notSelectedLabel: string;
  statusLabel: string;
  netLabel: string;
  currencyLabel: string;
  additionalBankInfoLabel: string;
  additionalBankInfoPlaceholder: string;
  errEnterConfirmAddress: string;
  errAddressMismatch: string;
  errPositiveAmount: string;
  errInsufficientBalance: string;
  errSaveUsdtFirst: string;
  errMinUsdtAmount: string;
  errBankAmountRange: string;
  usdtSavedSuccess: string;
}

const EN: WithdrawalUiStrings = {
  sandboxModeBadge: 'Sandbox Mode',
  sandboxCompactNotice: 'Sandbox Mode: Real-money withdrawals are currently unavailable.',
  sandboxLearnMore: 'Learn more',
  sandboxHideDetails: 'Hide details',
  sandboxExpandedText:
    'Real-money payout execution remains disabled until an authorized payout provider, credentials, and compliance checks are verified. You can test USDT (TRC20) and Bank Transfer requests using virtual sandbox balances.',
  selectMethodLabel: 'Select Withdrawal Method',
  methodUsdtTitle: 'USDT (TRC20)',
  methodUsdtDesc: 'TRON Network · No bank required',
  methodBankTitle: 'Bank Transfer',
  methodBankDesc: 'Encrypted Bank · No USDT required',
  usdtInfoTitle: 'USDT Wallet Information',
  updateWalletBtn: 'Update Wallet',
  cancelEditBtn: 'Cancel Edit',
  cryptocurrencyLabel: 'Cryptocurrency',
  networkLabel: 'Network',
  savedWalletLabel: 'Saved Recipient Wallet Address',
  recipientAddressLabel: 'Recipient Wallet Address',
  recipientAddressPlaceholder: 'T... (34-character TRON TRC20 address)',
  confirmAddressLabel: 'Confirm Wallet Address',
  confirmAddressPlaceholder: 'Re-enter TRON TRC20 wallet address',
  neverShareKeysNote: 'Never enter wallet passwords, private keys, or recovery phrases.',
  saveWithdrawalInfoBtn: 'Save Withdrawal Information',
  manageBankAccountsBtn: 'Manage Bank Accounts',
  availableBalanceLabel: 'Available Balance',
  reservedWagersLabel: 'Reserved Wagers',
  pendingWithdrawalsLabel: 'Pending Withdrawals',
  selectedMethodLabel: 'Withdrawal Method',
  selectedDestLabel: 'Selected Destination',
  applicableFeeLabel: 'Applicable Fee',
  estimatedReceivingLabel: 'Estimated Receiving Amount',
  reviewConfirmBtn: 'Review & Confirm Withdrawal',
  confirmModalTitle: 'Confirm Sandbox Withdrawal',
  requestedAmountLabel: 'Withdrawal Amount',
  confirmSubmitBtn: 'Confirm & Submit',
  submittingBtn: 'Submitting...',
  cancelBtn: 'Cancel',
  notSetLabel: 'Not set',
  notSelectedLabel: 'Not selected',
  statusLabel: 'Status',
  netLabel: 'Net',
  currencyLabel: 'Currency',
  additionalBankInfoLabel: 'Additional Bank Info (Optional)',
  additionalBankInfoPlaceholder: 'Branch name or intermediary note (if required)',
  errEnterConfirmAddress: 'Please enter and confirm your TRON (TRC20) wallet address.',
  errAddressMismatch: 'Wallet address and confirmation address do not match.',
  errPositiveAmount: 'Please enter a valid positive withdrawal amount.',
  errInsufficientBalance: 'Insufficient available balance for withdrawal.',
  errSaveUsdtFirst: 'Please enter and save a valid USDT (TRC20) wallet address.',
  errMinUsdtAmount: 'Minimum USDT (TRC20) sandbox withdrawal amount is 2.00.',
  errBankAmountRange: 'Withdrawal amount must be within the allowed limits.',
  usdtSavedSuccess: 'USDT (TRC20) withdrawal information saved securely.',
};

const KM: WithdrawalUiStrings = {
  sandboxModeBadge: 'មុខងារសាកល្បង',
  sandboxCompactNotice: 'មុខងារសាកល្បង៖ ការដកប្រាក់ពិតប្រាកដមិនទាន់អាចប្រើបានទេ។',
  sandboxLearnMore: 'ស្វែងយល់បន្ថែម',
  sandboxHideDetails: 'លាក់ព័ត៌មានលម្អិត',
  sandboxExpandedText:
    'ការដកប្រាក់ពិតប្រាកដត្រូវបានបិទ រហូតដល់មានអ្នកផ្តល់សេវាទូទាត់ដែលមានការអនុញ្ញាត និងការត្រួតពិនិត្យអនុលោមភាពត្រឹមត្រូវ។ អ្នកអាចសាកល្បងដកប្រាក់ USDT (TRC20) និងផ្ទេរតាមធនាគារដោយប្រើសមតុល្យសាកល្បង។',
  selectMethodLabel: 'ជ្រើសរើសវិធីសាស្ត្រដកប្រាក់',
  methodUsdtTitle: 'USDT (TRC20)',
  methodUsdtDesc: 'បណ្តាញ TRON · មិនចាំបាច់មានគណនីធនាគារ',
  methodBankTitle: 'ផ្ទេរតាមធនាគារ',
  methodBankDesc: 'ធនាគារអ៊ិនគ្រីប · មិនចាំបាច់មានអាសយដ្ឋាន USDT',
  usdtInfoTitle: 'ព័ត៌មានកាបូប USDT',
  updateWalletBtn: 'កែប្រែកាបូប',
  cancelEditBtn: 'បោះបង់ការកែ',
  cryptocurrencyLabel: 'រូបិយប័ណ្ណគ្រីបតូ',
  networkLabel: 'បណ្តាញ',
  savedWalletLabel: 'អាសយដ្ឋានកាបូបទទួលដែលបានរក្សាទុក',
  recipientAddressLabel: 'អាសយដ្ឋានកាបូបអ្នកទទួល',
  recipientAddressPlaceholder: 'T... (អាសយដ្ឋាន TRON TRC20 ៣៤ តួអក្សរ)',
  confirmAddressLabel: 'បញ្ជាក់អាសយដ្ឋានកាបូប',
  confirmAddressPlaceholder: 'បញ្ចូលអាសយដ្ឋាន TRON TRC20 ម្តងទៀត',
  neverShareKeysNote: 'កុំបញ្ចូលពាក្យសម្ងាត់កាបូប សោឯកជន ឬឃ្លាសង្គ្រោះ។',
  saveWithdrawalInfoBtn: 'រក្សាទុកព័ត៌មានដកប្រាក់',
  manageBankAccountsBtn: 'គ្រប់គ្រងគណនីធនាគារ',
  availableBalanceLabel: 'សមតុល្យដែលអាចប្រើបាន',
  reservedWagersLabel: 'ប្រាក់ភ្នាល់ដែលបានកក់',
  pendingWithdrawalsLabel: 'ការដកប្រាក់កំពុងរង់ចាំ',
  selectedMethodLabel: 'វិធីសាស្ត្រដកប្រាក់',
  selectedDestLabel: 'គោលដៅដែលបានជ្រើសរើស',
  applicableFeeLabel: 'ថ្លៃសេវា',
  estimatedReceivingLabel: 'ចំនួនទឹកប្រាក់ប៉ាន់ស្មានដែលនឹងទទួល',
  reviewConfirmBtn: 'ពិនិត្យ និងបញ្ជាក់ការដកប្រាក់',
  confirmModalTitle: 'បញ្ជាក់ការដកប្រាក់សាកល្បង',
  requestedAmountLabel: 'ចំនួនទឹកប្រាក់ដក',
  confirmSubmitBtn: 'បញ្ជាក់ និងដាក់ស្នើ',
  submittingBtn: 'កំពុងដាក់ស្នើ...',
  cancelBtn: 'បោះបង់',
  notSetLabel: 'មិនទាន់កំណត់',
  notSelectedLabel: 'មិនទាន់ជ្រើសរើស',
  statusLabel: 'ស្ថានភាព',
  netLabel: 'សុទ្ធ',
  currencyLabel: 'រូបិយប័ណ្ណ',
  additionalBankInfoLabel: 'ព័ត៌មានធនាគារបន្ថែម (ស្រេចចិត្ត)',
  additionalBankInfoPlaceholder: 'ឈ្មោះសាខា ឬកំណត់ចំណាំ (ប្រសិនបើត្រូវការ)',
  errEnterConfirmAddress: 'សូមបញ្ចូល និងបញ្ជាក់អាសយដ្ឋានកាបូប TRON (TRC20) របស់អ្នក។',
  errAddressMismatch: 'អាសយដ្ឋានកាបូប និងការបញ្ជាក់អាសយដ្ឋានមិនដូចគ្នាទេ។',
  errPositiveAmount: 'សូមបញ្ចូលចំនួនទឹកប្រាក់ដកវិជ្ជមានត្រឹមត្រូវ។',
  errInsufficientBalance: 'សមតុល្យដែលអាចប្រើបានមិនគ្រប់គ្រាន់សម្រាប់ការដកប្រាក់ទេ។',
  errSaveUsdtFirst: 'សូមបញ្ចូល និងរក្សាទុកអាសយដ្ឋានកាបូប USDT (TRC20) ត្រឹមត្រូវ។',
  errMinUsdtAmount: 'ចំនួនទឹកប្រាក់ដកសាកល្បង USDT (TRC20) អប្បបរមាគឺ 2.00។',
  errBankAmountRange: 'ចំនួនទឹកប្រាក់ដកត្រូវតែស្ថិតក្នុងដែនកំណត់ដែលអនុញ្ញាត។',
  usdtSavedSuccess: 'បានរក្សាទុកព័ត៌មានដកប្រាក់ USDT (TRC20) ដោយសុវត្ថិភាព។',
};

const ZH_CN: WithdrawalUiStrings = {
  sandboxModeBadge: '沙盒模式',
  sandboxCompactNotice: '沙盒模式：真钱提现当前暂不可用。',
  sandboxLearnMore: '了解更多',
  sandboxHideDetails: '收起详情',
  sandboxExpandedText:
    '在授权支付服务商、凭证及合规检查完成验证前，真钱提现保持禁用状态。您可以使用虚拟沙盒余额测试 USDT (TRC20) 和银行转账提现请求。',
  selectMethodLabel: '选择提现方式',
  methodUsdtTitle: 'USDT (TRC20)',
  methodUsdtDesc: 'TRON 网络 · 无需绑定银行卡',
  methodBankTitle: '银行转账',
  methodBankDesc: '加密银行账户 · 无需 USDT 地址',
  usdtInfoTitle: 'USDT 钱包信息',
  updateWalletBtn: '更新钱包',
  cancelEditBtn: '取消编辑',
  cryptocurrencyLabel: '加密货币',
  networkLabel: '网络',
  savedWalletLabel: '已保存的接收钱包地址',
  recipientAddressLabel: '接收钱包地址',
  recipientAddressPlaceholder: 'T... (34位 TRON TRC20 地址)',
  confirmAddressLabel: '确认钱包地址',
  confirmAddressPlaceholder: '再次输入 TRON TRC20 钱包地址',
  neverShareKeysNote: '切勿输入钱包密码、私钥或助记词。',
  saveWithdrawalInfoBtn: '保存提现信息',
  manageBankAccountsBtn: '管理银行账户',
  availableBalanceLabel: '可用余额',
  reservedWagersLabel: '冻结投注金额',
  pendingWithdrawalsLabel: '待处理提现',
  selectedMethodLabel: '提现方式',
  selectedDestLabel: '已选收款账户',
  applicableFeeLabel: '手续费',
  estimatedReceivingLabel: '预计到账金额',
  reviewConfirmBtn: '核对并确认提现',
  confirmModalTitle: '确认沙盒提现',
  requestedAmountLabel: '提现金额',
  confirmSubmitBtn: '确认并提交',
  submittingBtn: '提交中...',
  cancelBtn: '取消',
  notSetLabel: '未设置',
  notSelectedLabel: '未选择',
  statusLabel: '状态',
  netLabel: '实付',
  currencyLabel: '货币',
  additionalBankInfoLabel: '附加银行信息（可选）',
  additionalBankInfoPlaceholder: '支行名称或中转行备注（如需要）',
  errEnterConfirmAddress: '请输入并确认您的 TRON (TRC20) 钱包地址。',
  errAddressMismatch: '两次输入的钱包地址不一致。',
  errPositiveAmount: '请输入有效的正数提现金额。',
  errInsufficientBalance: '可用余额不足，无法提现。',
  errSaveUsdtFirst: '请先输入并保存有效的 USDT (TRC20) 钱包地址。',
  errMinUsdtAmount: 'USDT (TRC20) 沙盒提现最低金额为 2.00。',
  errBankAmountRange: '提现金额必须在允许范围内。',
  usdtSavedSuccess: 'USDT (TRC20) 提现信息已安全保存。',
};

const ZH_TW: WithdrawalUiStrings = {
  ...ZH_CN,
  sandboxModeBadge: '沙盒模式',
  sandboxCompactNotice: '沙盒模式：真錢提領目前暫時無法使用。',
  sandboxLearnMore: '了解更多',
  sandboxHideDetails: '收起詳情',
  selectMethodLabel: '選擇提領方式',
  methodBankTitle: '銀行轉帳',
  usdtInfoTitle: 'USDT 錢包資訊',
  updateWalletBtn: '更新錢包',
  cancelEditBtn: '取消編輯',
  cryptocurrencyLabel: '加密貨幣',
  networkLabel: '網路',
  savedWalletLabel: '已儲存的接收錢包地址',
  recipientAddressLabel: '接收錢包地址',
  confirmAddressLabel: '確認錢包地址',
  saveWithdrawalInfoBtn: '儲存提領資訊',
  manageBankAccountsBtn: '管理銀行帳戶',
  availableBalanceLabel: '可用餘額',
  reservedWagersLabel: '凍結投注金額',
  pendingWithdrawalsLabel: '待處理提領',
  selectedMethodLabel: '提領方式',
  selectedDestLabel: '已選收款帳戶',
  applicableFeeLabel: '手續費',
  estimatedReceivingLabel: '預計到帳金額',
  reviewConfirmBtn: '核對並確認提領',
  confirmModalTitle: '確認沙盒提領',
  requestedAmountLabel: '提領金額',
  confirmSubmitBtn: '確認並提交',
  statusLabel: '狀態',
  currencyLabel: '貨幣',
  usdtSavedSuccess: 'USDT (TRC20) 提領資訊已安全儲存。',
};

const WITHDRAWAL_I18N: Partial<Record<AppLanguage, WithdrawalUiStrings>> = {
  en: EN,
  km: KM,
  'zh-CN': ZH_CN,
  'zh-TW': ZH_TW,
};

export function getWithdrawalUi(lang: AppLanguage | string): WithdrawalUiStrings {
  return WITHDRAWAL_I18N[lang as AppLanguage] ?? EN;
}
