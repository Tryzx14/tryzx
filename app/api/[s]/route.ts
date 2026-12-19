import { links } from "../../../config";

const env = process.env;

async function get(url: string, headers: Record<string, string> = {}, revalidate = 600) {
  const r = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(6000),
    ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }),
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

// Seul endroit à adapter au format réel de B3TA.
// Accepte { username, avatar, status, activity, game } ou la même chose sous "data".
function presence(raw: any) {
  const d = raw?.data ?? raw;
  const text = (v: unknown) => (typeof v === "string" && v ? v : undefined);
  const out = {
    username: text(d?.username),
    avatar: text(d?.avatar),
    status: text(d?.status),
    activity: text(d?.activity),
    game: text(d?.game),
  };
  if (!out.username || !out.status) throw new Error("format inattendu");
  return out;
}

const services: Record<string, () => Promise<object>> = {
  async discord() {
    const invite = env.DISCORD_INVITE_URL || null;
    if (!env.DISCORD_PRESENCE_URL) return { ok: false, reason: "API non configurée", invite };
    try {
      const u = new URL(env.DISCORD_PRESENCE_URL);
      if (env.DISCORD_USER_ID) u.searchParams.set("user_id", env.DISCORD_USER_ID);
      const h: Record<string, string> = env.DISCORD_API_TOKEN
        ? { Authorization: `Bearer ${env.DISCORD_API_TOKEN}` } : {};
      return { ok: true, invite, ...presence(await get(u.href, h, 0)) };
    } catch {
      return { ok: false, reason: "API injoignable ou réponse invalide", invite };
    }
  },
  async youtube() {
    const key = env.YOUTUBE_API_KEY;
    if (!key) return { ok: false, reason: "clé API non configurée" };
    const api = "https://www.googleapis.com/youtube/v3/";
    const c = (await get(`${api}channels?part=snippet,statistics,contentDetails&forHandle=${links.youtubeHandle}&key=${key}`)).items?.[0];
    if (!c) return { ok: false, reason: "chaîne introuvable" };
    const list = await get(`${api}playlistItems?part=snippet,contentDetails&maxResults=6&playlistId=${c.contentDetails.relatedPlaylists.uploads}&key=${key}`);
    return {
      ok: true,
      name: c.snippet.title,
      avatar: c.snippet.thumbnails?.default?.url,
      subscribers: c.statistics.hiddenSubscriberCount ? null : Number(c.statistics.subscriberCount),
      videos: list.items.map((v: any) => ({
        title: v.snippet.title,
        date: v.contentDetails.videoPublishedAt,
        thumb: v.snippet.thumbnails?.medium?.url,
        url: `https://www.youtube.com/watch?v=${v.contentDetails.videoId}`,
      })),
    };
  },
  async github() {
    const h: Record<string, string> = env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {};
    const base = `https://api.github.com/users/${links.githubUser}`;
    const [u, repos] = await Promise.all([get(base, h), get(`${base}/repos?sort=updated&per_page=12`, h)]);
    return {
      ok: true,
      name: u.login,
      avatar: u.avatar_url,
      url: u.html_url,
      repos: repos.map((r: any) => ({ name: r.name, description: r.description, language: r.language, url: r.html_url })),
    };
  },
};

export async function GET(_: Request, { params }: { params: Promise<{ s: string }> }) {
  const { s } = await params;
  if (!Object.hasOwn(services, s)) return Response.json({ ok: false }, { status: 404 });
  try {
    return Response.json(await services[s]());
  } catch {
    return Response.json({ ok: false, reason: "service indisponible" });
  }
}
