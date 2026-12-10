export type RichSectionVariant =
  | "steps"
  | "why"
  | "compare"
  | "case"
  | "notice"
  | "editorial"
  | "cards";

/**
 * Deterministic section layout mapping per tool slug & section index,
 * verified directly against the original English classifySection() output so
 * all 10 English tool pages render with 0% DOM/SEO drift and all 14 localized
 * editions inherit identical visual layouts regardless of translated headings.
 */
export const TOOL_SECTION_VARIANTS: Record<string, RichSectionVariant[]> = {
  "anonymous-instagram-story-viewer": [
    "editorial",
    "steps",
    "editorial",
    "cards",
    "why",
    "cards",
    "compare",
    "editorial",
    "notice",
  ],
  "instagram-recent-follower-tracker": [
    "steps",
    "cards",
    "steps",
    "case",
    "compare",
    "cards",
    "why",
    "editorial",
    "editorial",
  ],
  "instagram-unfollowers-tracker": [
    "steps",
    "cards",
    "steps",
    "case",
    "compare",
    "cards",
    "why",
    "editorial",
    "notice",
  ],
  "instagram-engagement-calculator": [
    "steps",
    "case",
    "case",
    "editorial",
    "cards",
    "compare",
    "cards",
    "why",
    "steps",
  ],
  "instagram-hashtag-generator": [
    "editorial",
    "cards",
    "cards",
    "steps",
    "steps",
    "compare",
    "cards",
    "why",
    "notice",
  ],
  "instagram-shadowban-checker": [
    "steps",
    "editorial",
    "editorial",
    "why",
    "steps",
    "cards",
    "steps",
    "editorial",
    "cards",
  ],
  "instagram-likes-viewer": [
    "steps",
    "cards",
    "editorial",
    "steps",
    "case",
    "cards",
    "compare",
    "why",
    "notice",
  ],
  "instagram-following-viewer": [
    "steps",
    "editorial",
    "steps",
    "cards",
    "compare",
    "cards",
    "why",
    "editorial",
    "notice",
  ],
  "instagram-comment-viewer": [
    "steps",
    "why",
    "cards",
    "steps",
    "case",
    "cards",
    "compare",
    "why",
    "notice",
  ],
  "instagram-profile-viewer": [
    "steps",
    "editorial",
    "steps",
    "compare",
    "steps",
    "cards",
    "why",
    "editorial",
    "editorial",
  ],
  "instagram-highlight-viewer": [
    "editorial",
    "steps",
    "cards",
    "why",
    "compare",
    "case",
    "notice",
  ],
  "instagram-fake-follower-checker": [
    "editorial",
    "steps",
    "why",
    "cards",
    "compare",
    "case",
    "notice",
  ],
  "last30days-social-search": [
    "steps",
    "editorial",
    "why",
    "case",
    "compare",
    "cards",
    "notice",
  ],
};

export function resolveSectionVariant(
  slug: string,
  index: number,
  sec: { heading: string; items?: { title: string; body: string }[] },
): RichSectionVariant {
  const mapped = TOOL_SECTION_VARIANTS[slug]?.[index];
  if (mapped) {
    const hasItems = Boolean(sec.items && sec.items.length > 0);
    if ((mapped === "steps" || mapped === "why" || mapped === "cards") && !hasItems) {
      return "editorial";
    }
    return mapped;
  }
  const hasItems = Boolean(sec.items && sec.items.length > 0);
  return hasItems ? "cards" : "editorial";
}
