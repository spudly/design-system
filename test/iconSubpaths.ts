/**
 * The per-icon subpaths (#1270 tranche 4): every module the
 * deleted icons barrel carried, as its own subpath mirroring
 * the on-disk src/icons layout. Kept in its own module so
 * test/packageExports.test.ts stays under the test-file line
 * cap; the contract test pins package.json against this
 * list exactly.
 */
export const iconSubpaths: [string, string][] = [
  ["./icons/Icon", "icons/Icon"],
  ["./icons/iconRegistry", "icons/iconRegistry"],
  ["./icons/AddIcon", "icons/AddIcon"],
  ["./icons/AdminIcon", "icons/AdminIcon"],
  ["./icons/BackIcon", "icons/BackIcon"],
  ["./icons/CollapsedIcon", "icons/CollapsedIcon"],
  ["./icons/CollapsibleIcon", "icons/CollapsibleIcon"],
  ["./icons/ExpandedIcon", "icons/ExpandedIcon"],
  ["./icons/EyeIcon", "icons/EyeIcon"],
  ["./icons/EyeOffIcon", "icons/EyeOffIcon"],
  ["./icons/ErrorIcon", "icons/ErrorIcon"],
  ["./icons/FeedbackIcon", "icons/FeedbackIcon"],
  ["./icons/CloseIcon", "icons/CloseIcon"],
  ["./icons/HelpIcon", "icons/HelpIcon"],
  ["./icons/HomeIcon", "icons/HomeIcon"],
  ["./icons/InfoIcon", "icons/InfoIcon"],
  ["./icons/ListIcon", "icons/ListIcon"],
  ["./icons/MealsIcon", "icons/MealsIcon"],
  ["./icons/PrintIcon", "icons/PrintIcon"],
  ["./icons/ProfileIcon", "icons/ProfileIcon"],
  ["./icons/RecipesIcon", "icons/RecipesIcon"],
  ["./icons/ReviewIcon", "icons/ReviewIcon"],
  ["./icons/SettingsIcon", "icons/SettingsIcon"],
  ["./icons/VersesIcon", "icons/VersesIcon"],
  ["./icons/ShareIcon", "icons/ShareIcon"],
  ["./icons/SharedIcon", "icons/SharedIcon"],
  ["./icons/SuccessIcon", "icons/SuccessIcon"],
  ["./icons/TagsIcon", "icons/TagsIcon"],
  ["./icons/WarningIcon", "icons/WarningIcon"],
  ["./icons/SocialFacebookIcon", "icons/SocialFacebookIcon"],
  ["./icons/SocialInstagramIcon", "icons/SocialInstagramIcon"],
  ["./icons/SocialTwitterIcon", "icons/SocialTwitterIcon"],
  ["./icons/SocialYoutubeIcon", "icons/SocialYoutubeIcon"],
  ["./icons/SocialGithubIcon", "icons/SocialGithubIcon"],
  ["./icons/SocialLinkedinIcon", "icons/SocialLinkedinIcon"],
  ["./icons/BrandMark", "icons/BrandMark"],
  ["./icons/AppStoreBadge", "icons/AppStoreBadge"],
  ["./icons/GooglePlayBadge", "icons/GooglePlayBadge"],
];
