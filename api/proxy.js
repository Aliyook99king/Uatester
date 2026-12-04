const MOBILE_USER_AGENTS = [
  // iPhone (iOS Safari)
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  // Android (Chrome Mobile)
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  "Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  // Android (Samsung Internet)
  "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36"
];

function getRandomUserAgent() {
  const index = Math.floor(Math.random() * MOBILE_USER_AGENTS.length);
  return MOBILE_USER_AGENTS[index];
}

export default async function handler(req, res) {
  const targetUrl = req.query.url;

  if (!targetUrl) {
    return res.status(400).send("Missing 'url' query parameter.");
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).send("Only HTTP and HTTPS URLs are supported.");
    }
  } catch {
    return res.status(400).send("Invalid URL format.");
  }

  const userAgent = getRandomUserAgent();

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: "GET",
      headers: {
        "User-Agent": userAgent,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
      },
      redirect: "follow"
    });

    const bodyText = await response.text();

    res.setHeader("X-Used-User-Agent", userAgent);
    res.setHeader("Content-Type", response.headers.get("content-type") || "text/html; charset=utf-8");
    return res.status(response.status).send(bodyText);
  } catch (error) {
    return res.status(502).send(`Failed to fetch target URL: ${error.message}`);
  }
}
