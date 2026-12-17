export function processDisputesPayoutsAndUsers(transformed: any) {
  if (!transformed.components?.schemas) return;
  const schemas = transformed.components.schemas;

  // 1. Rename mapping map
  const renameMap: Record<string, string> = {
    // Disputes
    DisputeResponseDto: 'Dispute',
    DisputeListResponseDto: 'DisputeList',
    UpdateDisputeEvidenceDto: 'DisputeEvidenceUpdate',
    DisputeFileUploadResponseDto: 'DisputeFileUpload',

    // Payouts
    WithdrawalResponseDto: 'Withdrawal',
    WithdrawalListResponseDto: 'WithdrawalList',
    CreateWithdrawalDto: 'WithdrawalCreate',
    PayoutMethodResponseDto: 'PayoutMethod',
    PayoutMethodListResponseDto: 'PayoutMethodList',
    VerificationResponseDto: 'PayoutVerification',
    VerificationListResponseDto: 'PayoutVerificationList',
    PayoutAccountResponseDto: 'PayoutAccount',
    PayoutAccessTokenResponseDto: 'PayoutAccessToken',
    PayoutAccountLinkResponseDto: 'PayoutAccountLink',

    // Brands
    BrandResponseDto: 'Brand',
    CreateBrandDto: 'BrandCreate',
    UpdateBrandDto: 'BrandUpdate',

    // Businesses
    BusinessResponseDto: 'Business',
    CreateBusinessDto: 'BusinessCreate',
    CreateFullBusinessDto: 'BusinessFullCreate',
    CreateFullBusinessResponseDto: 'BusinessFullCreateResponse',

    // User Theme/Settings
    UserThemeResponseDto: 'UserTheme',
    UserPageResponseDto: 'UserPage',
    UserStatsResponseDto: 'UserStats',
    UserSettingsResponseDto: 'UserSettings',
    WhopApiKeysResponseDto: 'WhopApiKeysRotation',
    UpdateThemeDto: 'UserThemeUpdate',
    UpdateUserSettingsDto: 'UserSettingsUpdate',
  };

  // 2. Map references
  const updateRefs = (val: any) => {
    if (!val || typeof val !== 'object') return;
    for (const key of Object.keys(val)) {
      if (key === '$ref' && typeof val[key] === 'string') {
        const refUrl = val[key];
        for (const [oldName, newName] of Object.entries(renameMap)) {
          const regex = new RegExp(`#\\/components\\/schemas\\/${oldName}$`);
          if (regex.test(refUrl)) {
            val[key] = refUrl.replace(regex, `#/components/schemas/${newName}`);
            break;
          }
        }
      } else {
        updateRefs(val[key]);
      }
    }
  };

  updateRefs(transformed.paths);
  updateRefs(transformed.components);

  // 3. Rename schema definitions
  for (const [oldName, newName] of Object.entries(renameMap)) {
    if (schemas[oldName]) {
      schemas[newName] = schemas[oldName];
      delete schemas[oldName];
    }
  }
}
