// Only fetch the fixed BrajSoul channel. No client-provided URLs or keys.
export default async function handler(req, res) {
  try {
    const read = async url => {
      const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (!response.ok) throw new Error("YouTube unavailable");
      return response.text();
    };
    const page = await read("https://www.youtube.com/@brajsoul108");
    const id = page.match(/feeds\/videos\.xml\?channel_id=(UC[\w-]{22})/)?.[1]
      ?? page.match(/"externalId":"(UC[\w-]{22})"/)?.[1];
    if (!id) throw new Error("Channel unavailable");
    const xml = await read("https://www.youtube.com/feeds/videos.xml?channel_id=" + id);
    if (!xml.includes("<entry>")) throw new Error("Feed unavailable");
    res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json({ xml });
  } catch {
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.status(200).json({ xml: null });
  }
}
