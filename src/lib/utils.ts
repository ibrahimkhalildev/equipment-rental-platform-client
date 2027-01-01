export { cn } from "cn";

const WHITELISTED_IMAGE_HOSTS = new Set([
  "i.ibb.co",
  "ibb.co",
  "lh3.googleusercontent.com",
  "avatars.githubusercontent.com",
  "images.unsplash.com",
]);

/**
 * Returns true when an image URL is external and not listed in next.config.ts remotePatterns,
 * allowing Next.js <Image unoptimized /> to render owner-submitted direct URLs safely without crashing.
 */
export function isUnwhitelistedImageSrc(src: string | undefined | null): boolean {
  if (!src || src.startsWith("/")) return false;
  try {
    const parsed = new URL(src);
    return !WHITELISTED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return true;
  }
}
