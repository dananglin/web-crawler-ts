export function normalizeURL(url: string): string {
  const parsedURL = new URL(url);
  let path: string = parsedURL.pathname;

  while (path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  return `${parsedURL.hostname}${path}`;
};

export async function getHTML(url: string): Promise<string> {
  const headers = new Headers();
  headers.set("User-Agent", "BootCrawler/v0.1.0");

  const response = await fetch(url, {
    method: "GET",
    headers: headers,
  })

  if (response.status > 399) {
    throw new Error(`Error getting the response from ${url}: (${response.status}) ${response.statusText}`)
  }

  const responseContentType = response.headers.get("content-type");
  if (!responseContentType) {
    throw new Error(`The response "Content-Type" header was not set`)
  }

  if (!responseContentType.startsWith("text/html")) {
    throw new Error(`Unsupported content type ${responseContentType}`)
  }

  const html = await response.text();

  return html;
};
