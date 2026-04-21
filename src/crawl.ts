import * as html from "./html"
import pLimit from 'p-limit';

class ConcurrentCrawler {
  #baseURL: string;
  #pages: Record<string, number>;
  #maxPages: number;
  #limit: <T>(fn: () => Promise<T>) => Promise<T>;
  #shouldStop: boolean;
  #allTasks: Set<Promise<void>>;

  constructor(baseURL: string, maxConcurrency: number = 2, maxPages: number = 20) {
    this.#baseURL = baseURL;
    this.#pages = {};
    this.#limit = pLimit(maxConcurrency);
    this.#maxPages = maxPages;
    this.#shouldStop = false;
    this.#allTasks = new Set<Promise<void>>();
  }

  async crawl(): Promise<Record<string, number>> {
    const task = this.crawlPage(this.#baseURL);
    this.#allTasks.add(task);

    try {
      await task;
    } finally {
      this.#allTasks.delete(task);
    }

    await Promise.allSettled(Array.from(this.#allTasks));

    return this.#pages;
  }

  private async crawlPage(currentURL: string): Promise<void> {
    if (this.#shouldStop) {
      return;
    }

    console.log(`Crawling ${currentURL}...`);

    // Immediately return if the current URL is external.
    if (!isInternalURL(this.#baseURL, currentURL)) {
      return
    }

    // Normalise the current URL.
    let normalizedCurrentURL: string = ""
    try {
      normalizedCurrentURL = normalizeURL(currentURL)
    } catch (err) {
      throw new Error(`Error normalizing ${currentURL}: ${(err as Error).message}`)
    }

    const canContinue = this.addPageVisit(currentURL)
    if (!canContinue) {
      return;
    }

    // Retrieve the HTML page from the current URL.
    console.log(`Retrieving the HTML page from ${currentURL}...`);

    let htmlPage: string = "";
    try {
      htmlPage = await this.getHTML(currentURL);
    } catch (err) {
      throw new Error(`Error retrieving the HTML page from ${currentURL}: ${(err as Error).message}`);
    }

    // Get all URLs from the HTML page
    let pageURLs: string[] = [];
    try {
      pageURLs = html.getURLsFromHTML(htmlPage, this.#baseURL);
    } catch (err) {
      throw new Error(`Error getting the URLs from the HTML page: ${(err as Error).message}`);
    }

    if (pageURLs.length === 0) {
      return;
    }

    const promises: Promise<void>[] = [];
    if (!this.#shouldStop) {
      for (let url of pageURLs) {
        const task = this.crawlPage(url);
        this.#allTasks.add(task);
        task.finally(() => this.#allTasks.delete(task));
        promises.push(task);
      }
    }

    if (promises.length === 0) {
      return
    }

    await Promise.all(promises);

    return;
  };

  // addPageVisit adds a page to the pages record and returns
  // true if the page is visited for the first time.
  private addPageVisit(normalizedURL: string): boolean {
    if (this.#shouldStop) {
      return false;
    }

    if (Object.keys(this.#pages).length >= this.#maxPages) {
      this.#shouldStop = true;
      console.log("Reached maximum number of pages to crawl.");
      return false;
    }

    const count = this.#pages[normalizedURL]
    if (!count) {
      this.#pages[normalizedURL] = 1;
      return true;
    } else {
      this.#pages[normalizedURL] = count + 1;
      return false;
    }
  }

  private async getHTML(url: string): Promise<string> {
    return await this.#limit(async () => {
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
    });
  };
};

export async function crawlSiteAsync(
  baseURL: string,
  maxConcurrency: number = 2,
  maxPages: number = 20,
): Promise<Record<string, number>> {
  const crawler: ConcurrentCrawler = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);

  let pages: Record<string, number> = {};

  try {
    pages = await crawler.crawl();
  } catch (err) {
    throw new Error(`Error crawling ${baseURL}: ${(err as Error).message}`)
  }

  return pages;
}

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
