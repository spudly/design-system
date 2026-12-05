/**
 * Border-radius scale in px. Every value is a plain serializable number.
 *
 * The `image` steps are the radii content imagery keeps in every
 * theme: a theme that squares its component chrome (Eciperay) still
 * rounds its images, so image-bearing surfaces reference these steps
 * instead of the component steps they used to share with chrome.
 */
export const radii = {
  zero: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
  image: 12,
  imageSm: 8,
} as const;

