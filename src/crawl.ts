import * as html from "./html"

export function normalizeURL(url: string): string {
  let parsedURL;
  try {
    parsedURL = new URL(url);
  } catch (err) {
    throw new Error(`Error parsing the URL from ${url}: ${(err as Error).message}`)
  }

  let path: string = parsedURL.pathname;

  while (path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  return `${parsedURL.hostname}${path}`;
};

export async function crawlPage(
  baseURL: string,
  currentURL: string = baseURL,
  pages: Record<string, number> = {},
): Promise<Record<string, number>> {
  console.log(`Crawling ${currentURL}...`);

  // Immediately return if the current URL is external.
  if (!isInternalURL(baseURL, currentURL)) {
    return pages;
  }

  // Normalise the current URL.
  let normalizedCurrentURL: string = ""
  try {
    normalizedCurrentURL = normalizeURL(currentURL)
  } catch (err) {
    throw new Error(`Error normalizing ${currentURL}: ${(err as Error).message}`)
  }

  // Increment the current URL's counter by 1 in the pages record
  // if it exists there, then return the pages to prevent infinite recursion.
  // Create a new record if the URL is not present.
  const count = pages[normalizedCurrentURL]
  if (!count) {
    pages[normalizedCurrentURL] = 1;
  } else {
    pages[normalizedCurrentURL] = count + 1;
    return pages;
  }

  // Retrieve the HTML page from the current URL.
  console.log(`Retrieving the HTML page from ${currentURL}...`)

  let htmlPage: string = ""
  try {
    htmlPage = await getHTML(currentURL);
  } catch (err) {
    throw new Error(`Error retrieving the HTML page from ${currentURL}: ${(err as Error).message}`);
  }

  // Get all URLs from the HTML page
  let pageURLs: string[] = [];
  try {
    pageURLs = html.getURLsFromHTML(htmlPage, baseURL);
  } catch (err) {
    throw new Error(`Error getting the URLs from the HTML page: ${(err as Error).message}`)
  }

  if (pageURLs.length === 0) {
    return pages
  }

  //console.log(`[DEBUG]: ${pageURLs}`)

  // Call crawlPage for all the URLs that you have received.
  for (let url of pageURLs) {
    await crawlPage(baseURL, url, pages);
  }

  // Return the final record of pages.
  return pages;
};

async function getHTML(url: string): Promise<string> {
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

function isInternalURL(baseURL: string, currentURL: string): boolean {
  let parsedBaseURL
  let parsedCurrentURL

  try {
    parsedBaseURL = new URL(baseURL);
  } catch (err) {
    throw new Error(`Error parsing the URL from ${baseURL}: ${(err as Error).message}`)
  }

  try {
    parsedCurrentURL = new URL(currentURL);
  } catch (err) {
    throw new Error(`Error parsing the URL from ${currentURL}: ${(err as Error).message}`)
  }

  return parsedBaseURL.host === parsedCurrentURL.host;
}
