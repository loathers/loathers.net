// What the /analysis/ and /scripting/ archive pages show about each post: its
// type (from the `tag` frontmatter), and for IOTM reviews, the tier and
// Standard status of the IOTM(s) it covers, from the tier sheet.

import type { CollectionEntry } from "astro:content";
import { findIotm, isStandard, type Iotm } from "./iotms";

type Post = CollectionEntry<"posts">;

export interface PostType {
  /** Used in the page address, like /analysis/?type=retro */
  key: string;
  /** One post, as shown in the table: "IOTM review" */
  label: string;
  /** The filter chip: "IOTM reviews" */
  plural: string;
}

// Short names for the tags. The tags themselves stay as they are in the posts
// ("Old Man Yells At Paths" is a series name, not a typo). In chip order.
const TYPES: Record<string, PostType> = {
  "IOTM Overview": { key: "iotm", label: "IOTM review", plural: "IOTM reviews" },
  "IOTM Retro Review": { key: "retro", label: "Retro review", plural: "Retro reviews" },
  "Old Man Yells At Paths": { key: "path", label: "Path review", plural: "Path reviews" },
  "Strategy Helpers": { key: "strategy", label: "Strategy guide", plural: "Strategy guides" },
  "Scripting Resources": { key: "scripting", label: "Scripting", plural: "Scripting" },
};

export function postType(post: Post): PostType {
  const tag = post.data.tag;
  return (
    TYPES[tag] ?? {
      key: tag.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      label: tag,
      plural: tag,
    }
  );
}

/** The types the given posts use, in the order above */
export function typesIn(posts: Post[]): PostType[] {
  const used = new Map(posts.map((post) => [postType(post).key, postType(post)]));
  const known = Object.values(TYPES).filter((t) => used.has(t.key));
  const other = [...used.values()].filter((t) => !known.some((k) => k.key === t.key));
  return [...known, ...other];
}

export { postUrl } from "./iotmReviews";

/** "Bat wings: Overview" as just "Bat wings", for lists that already say it's a review */
export const shortTitle = (post: Post) => post.data.title.replace(/:\s*(IOTM\s+)?Overview$/i, "");

function iotmsIn(post: Post): Iotm[] {
  const names = post.data["boxed-iotm"];
  if (!names) return [];
  return (Array.isArray(names) ? names : [names]).map((name) => findIotm(name)!);
}

/**
 * The tier to show for a post: a number for one IOTM (or several that share a
 * tier), "several" for a post rating IOTMs in different tiers, null otherwise
 */
export function postTier(post: Post): number | "several" | null {
  const tiers = new Set(iotmsIn(post).map((iotm) => iotm.tier));
  if (tiers.size === 0) return null;
  return tiers.size === 1 ? [...tiers][0] : "several";
}

/** Whether any IOTM the post covers is in Standard */
export const postIsStandard = (post: Post) => iotmsIn(post).some(isStandard);

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
