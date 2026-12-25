import { NextResponse } from "next/server";

export const revalidate = 1800; // Revalidate every 30 minutes

export interface YouTubeVideo {
  id: string;
  title: string;
  publishedAt?: string;
  publishedText?: string;
}

const DEFAULT_HANDLE = "@HCEC-lnt";
const DEFAULT_CHANNEL_ID = "UCQdw1fGjnglqcmXuL75oE2A";

const FALLBACK_VIDEOS: YouTubeVideo[] = [
  {
    id: "y9kqOzgNhVU",
    title: "5 Ways to Praise God & Break Every Chain (Full Exhortation)",
  },
  {
    id: "-u_1GWjouDw",
    title: "FROM MANGER TO MISSION",
  },
  {
    id: "_ie8JX7a72Y",
    title: "A Timely Word of Peace & Strength - Prophetic Honey for the New Week",
  },
];

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function getHandle(): string {
  const raw = (process.env.YOUTUBE_CHANNEL_HANDLE || DEFAULT_HANDLE).trim();
  return raw.startsWith("@") ? raw : `@${raw}`;
}

function getChannelId(): string {
  return (process.env.YOUTUBE_CHANNEL_ID || DEFAULT_CHANNEL_ID).trim();
}

async function fetchViaDataApi(
  channelId: string,
  apiKey: string,
  limit: number
): Promise<YouTubeVideo[]> {
  // Channel uploads playlist ID is the channel ID with "UC" replaced by "UU"
  const uploadsPlaylistId = channelId.startsWith("UC")
    ? `UU${channelId.slice(2)}`
    : channelId;

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${encodeURIComponent(
      uploadsPlaylistId
    )}&maxResults=${limit}&key=${encodeURIComponent(apiKey)}`,
    { next: { revalidate: 1800 } }
  );

  if (!res.ok) return [];

  const data = await res.json();
  const items = Array.isArray(data?.items) ? data.items : [];

  return items
    .map((item: any) => ({
      id: item?.snippet?.resourceId?.videoId,
      title: item?.snippet?.title,
      publishedAt: item?.snippet?.publishedAt,
    }))
    .filter((v: any) => typeof v.id === "string" && typeof v.title === "string")
    .slice(0, limit);
}

async function fetchViaChannelVideosPage(
  handle: string,
  limit: number
): Promise<YouTubeVideo[]> {
  const res = await fetch(`https://www.youtube.com/${handle}/videos`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
      Cookie: "CONSENT=YES+1",
    },
    next: { revalidate: 1800 },
  });

  if (!res.ok) return [];

  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!match?.[1]) return [];

  const data = JSON.parse(match[1]);
  const tabs: any[] =
    data?.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
  const selectedTab =
    tabs.find((t) => t?.tabRenderer?.selected) ||
    tabs.find((t) => t?.tabRenderer?.title === "Videos");

  const gridItems: any[] =
    selectedTab?.tabRenderer?.content?.richGridRenderer?.contents || [];

  const videos: YouTubeVideo[] = [];

  for (const item of gridItems) {
    const content = item?.richItemRenderer?.content;
    if (!content) continue;

    // Newer YouTube DOM: lockupViewModel
    if (content.lockupViewModel?.contentId) {
      const lv = content.lockupViewModel;
      const id: string = lv.contentId;
      const title: string | undefined =
        lv?.metadata?.lockupMetadataViewModel?.title?.content;

      const metaRows: any[] =
        lv?.metadata?.lockupMetadataViewModel?.metadata
          ?.contentMetadataViewModel?.metadataRows || [];
      const parts: any[] = metaRows.flatMap((r) => r?.metadataParts || []);
      // Prefer the date/time part (e.g. "17h ago", "4 days ago", "Premieres ...") over view count
      const timePart =
        parts.find((p) => {
          const text = p?.accessibilityLabel || p?.text?.content || "";
          return /ago|premier|streamed|live|scheduled/i.test(text);
        }) || parts[parts.length - 1];

      const publishedText: string | undefined =
        timePart?.accessibilityLabel && !/views/i.test(timePart.accessibilityLabel)
          ? timePart.accessibilityLabel
          : timePart?.text?.content && !/^\d+$/.test(timePart.text.content.trim())
          ? timePart.text.content
          : undefined;

      if (id && title) {
        videos.push({ id, title, publishedText });
      }
    }
    // Classic YouTube DOM: videoRenderer
    else if (content.videoRenderer?.videoId) {
      const vr = content.videoRenderer;
      const id: string = vr.videoId;
      const title: string | undefined =
        vr?.title?.runs?.[0]?.text || vr?.title?.simpleText;
      const publishedText: string | undefined = vr?.publishedTimeText?.simpleText;

      if (id && title) {
        videos.push({ id, title, publishedText });
      }
    }

    if (videos.length >= limit) break;
  }

  return videos;
}

async function fetchViaRssFeed(
  channelId: string,
  limit: number
): Promise<YouTubeVideo[]> {
  const res = await fetch(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(
      channelId
    )}`,
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; HCECWebsite/1.0; +https://hiscomingevangelicalchurch.org)",
      },
      next: { revalidate: 1800 },
    }
  );

  if (!res.ok) return [];

  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  const videos: YouTubeVideo[] = [];

  for (const entry of entries) {
    const idMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);

    if (idMatch?.[1] && titleMatch?.[1]) {
      videos.push({
        id: idMatch[1].trim(),
        title: decodeXmlEntities(titleMatch[1].trim()),
        publishedAt: publishedMatch?.[1]?.trim(),
      });
    }

    if (videos.length >= limit) break;
  }

  return videos;
}

export async function GET() {
  const limit = 3;
  const channelId = getChannelId();
  const handle = getHandle();

  try {
    // 1. Official YouTube Data API v3 (if API key is configured)
    if (process.env.YOUTUBE_API_KEY) {
      const apiVideos = await fetchViaDataApi(
        channelId,
        process.env.YOUTUBE_API_KEY,
        limit
      );
      if (apiVideos.length > 0) {
        return NextResponse.json({
          videos: apiVideos,
          channelId,
          source: "api",
        });
      }
    }

    // 2. Public channel /videos page (works without an API key)
    const pageVideos = await fetchViaChannelVideosPage(handle, limit);
    if (pageVideos.length > 0) {
      return NextResponse.json({
        videos: pageVideos,
        channelId,
        source: "channel-page",
      });
    }

    // 3. Public YouTube Atom RSS feed fallback
    const rssVideos = await fetchViaRssFeed(channelId, limit);
    if (rssVideos.length > 0) {
      return NextResponse.json({
        videos: rssVideos,
        channelId,
        source: "rss",
      });
    }
  } catch (error) {
    console.error("Failed to fetch recent YouTube uploads:", error);
  }

  return NextResponse.json({
    videos: FALLBACK_VIDEOS,
    channelId,
    source: "fallback",
  });
}
