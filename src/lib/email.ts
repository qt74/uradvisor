/** Opens a draft only. The visitor reviews and sends it in their own email app. */
export function emailDraft(to: string, subject: string, body: string): string {
  if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(to)) {
    throw new Error("Enter a valid email address.");
  }
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject.replace(/[\r\n]/g, " "))}&body=${encodeURIComponent(body)}`;
}

export const CONTACT_EMAIL = "abouzoora@gmail.com";
