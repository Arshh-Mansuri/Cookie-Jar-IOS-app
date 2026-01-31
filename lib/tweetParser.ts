// lib/tweetParser.ts

export interface TweetData {
  text: string;
  authorName: string;
  authorUrl: string;
  url: string;
}

/**
 * Validates if a URL is a valid Twitter/X tweet URL
 */
export function isValidTweetUrl(url: string): boolean {
  const tweetRegex = /^https?:\/\/(twitter\.com|x\.com)\/\w+\/status\/\d+/i;
  return tweetRegex.test(url);
}

/**
 * Fetches tweet content using Twitter oEmbed API (free, no auth required)
 */
export async function fetchTweetContent(tweetUrl: string): Promise<TweetData | null> {
  try {
    // Normalize URL (x.com -> twitter.com for oEmbed compatibility)
    const normalizedUrl = tweetUrl.replace('x.com', 'twitter.com');
    
    const response = await fetch(
      `https://publish.twitter.com/oembed?url=${encodeURIComponent(normalizedUrl)}`
    );
    
    if (!response.ok) {
      console.error('oEmbed request failed:', response.status);
      return null;
    }
    
    const data = await response.json();
    
    // Parse the HTML to extract clean text
    const parsed = parseTweetEmbed(data.html);
    if (!parsed) return null;
    
    return {
      text: parsed.text,
      authorName: data.author_name || parsed.author,
      authorUrl: data.author_url || '',
      url: tweetUrl,
    };
  } catch (error) {
    console.error('Error fetching tweet:', error);
    return null;
  }
}

/**
 * Parses tweet HTML from oEmbed response
 */
function parseTweetEmbed(embedCode: string): { text: string; author: string } | null {
  try {
    // Extract tweet text (inside <p> tag)
    const textMatch = embedCode.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    if (!textMatch) return null;

    // Clean the text - remove HTML tags, decode entities
    let text = textMatch[1]
      .replace(/<br\s*\/?>/gi, "\n") // Convert <br> to newlines
      .replace(/<a[^>]*>@\w+<\/a>/gi, "") // Remove @mentions links
      .replace(/<[^>]+>/g, "") // Remove remaining HTML tags
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&mdash;/g, "—")
      .replace(/&ndash;/g, "–")
      .replace(/&hellip;/g, "…")
      .trim();

    // Extract author (before the date link)
    const authorMatch = embedCode.match(/&mdash;\s*([^<]+)\s*\(/);
    const author = authorMatch ? authorMatch[1].trim() : "Unknown";

    if (!text) return null;

    return { text, author };
  } catch (e) {
    console.error("Error parsing tweet embed:", e);
    return null;
  }
}