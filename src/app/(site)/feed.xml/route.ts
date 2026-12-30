import { entries } from "@/lib/posts";
import { site } from "@/lib/site";
const escapeXML = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function GET(req: Request) {
  const origin = escapeXML(
    process.env.BETTER_AUTH_URL || new URL(req.url).origin,
  );
  const items = (await entries())
    .slice(0, 20)
    .map(
      (p) =>
        "<item><title>" +
        escapeXML(p.title) +
        "</title><link>" +
        origin +
        "/posts/" +
        p.slug +
        "</link><description>" +
        escapeXML(p.summary) +
        "</description></item>",
    )
    .join("");
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>' +
      escapeXML(site.name) +
      "</title><link>" +
      origin +
      "</link><description>" +
      escapeXML(site.description) +
      "</description>" +
      items +
      "</channel></rss>",
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
