/**
 * How a good post reads on each channel, told to the model beside the length
 * limit. Short on purpose: norms, not a style guide. Nothing here invents
 * facts; it shapes form only.
 */
const CRAFT: Record<string, string> = {
  instagram: "Instagram: the first line is the hook (only it shows before 'more'). Short lines with breaks. A clear call to action. Links in captions do not click: say 'link in bio' and, if there is a link, put it alone on the last line. End with 3 to 8 relevant hashtags, never more than 30.",
  tiktok: "TikTok: the caption supports a video. One or two short lines that make someone watch or comment, then 3 to 5 hashtags. Links do not click: say 'link in bio'.",
  facebook: "Facebook: conversational, like talking to regulars. Two or three short paragraphs at most. A question or a clear next step works. Links click here; 0 to 2 hashtags.",
  linkedin: "LinkedIn: the first two lines must earn the click on 'see more'. Short paragraphs with white space. Practical and specific, no hype. At most 3 hashtags, at the end.",
  x: "X: one idea, said sharply. No hashtag clutter (0 to 1).",
  threads: "Threads: casual and conversational; invite a reply. Hashtags are rarely used (0 to 1).",
  telegram: "Telegram: a channel post people read in full. A bold-feeling first line, short paragraphs, the link near the end.",
  bluesky: "Bluesky: plain, human and brief. No hashtag clutter.",
  mastodon: "Mastodon: plain and community-minded; 1 to 3 CamelCase hashtags help discovery.",
  discord: "Discord: an announcement to a community: friendly, direct, what is happening and what to do.",
  slack: "Slack: an internal-style update: the point first, then detail.",
  whatsapp: "WhatsApp: a message to customers who saved your number: personal and short, one offer, one clear next step. Links click here. At most one or two emoji; no hashtags.",
};

export function platformCraft(platform: string): string | null {
  return CRAFT[platform] ?? null;
}
