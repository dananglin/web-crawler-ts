import { JSDOM } from 'jsdom'

export function getHeadingFromHTML(html: string): string {
  let dom;
  try {
    dom = new JSDOM(html);
  } catch (err) {
    throw new Error(`Error parsing the HTML document: ${(err as Error).message}`);
  }

  const heading = dom.window.document.querySelector("h1");

  if (!heading) {
    return ""
  }

  return heading?.textContent;
};

export function getFirstParagraphFromHTML(html: string): string {
  let dom;
  try {
    dom = new JSDOM(html);
  } catch (err) {
    throw new Error(`Error parsing the HTML document: ${(err as Error).message}`);
  }

  let firstParagraph: string = "";

  const main = dom.window.document.querySelector("main");
  if (main) {
    const paragraphs = main.querySelectorAll("p");
    paragraphs.forEach((paragraph) => {
      if (firstParagraph !== "") {
        return;
      }

      firstParagraph = paragraph.textContent;
    });
  }

  if (firstParagraph !== "") {
    return firstParagraph
  }

  // At this point there is no main DOM or the main DOM has no paragraphs so
  // get the first paragraph outside the main body.
  let paragraphs = dom.window.document.querySelectorAll("p");

  paragraphs.forEach((paragraph) => {
    if (firstParagraph !== "") {
      return;
    }

    firstParagraph = paragraph.textContent;
  });

  return firstParagraph;
};

export function getURLsFromHTML(html: string, baseURL: string): string[] {
  let dom;
  try {
    dom = new JSDOM(html);
  } catch (err) {
    throw new Error(`Error parsing the HTML document: ${(err as Error).message}`);
  }

  const urls: string[] = [];

  const aTags = dom.window.document.querySelectorAll("a");
  if (aTags.length === 0) {
    return [];
  }

  aTags.forEach((aTag) => {
    const href = aTag.getAttribute("href")
    if (!href) {
      throw new Error(`missing "href" attribute from an "a" tag`);
    }
    try {
      const url = new URL(href, baseURL).toString();
      urls.push(url);
    } catch (err) {
      throw new Error(`invalid href '${href}: ${(err as Error).message}'`);
    }
  });

  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  let dom;
  try {
    dom = new JSDOM(html);
  } catch (err) {
    throw new Error(`Error parsing the HTML document: ${(err as Error).message}`);
  }

  const imageURLs: string[] = [];

  const images = dom.window.document.querySelectorAll("img");
  if (images.length === 0) {
    return [];
  }

  images.forEach((image) => {
    const src = image.getAttribute("src")
    if (!src) {
      throw new Error(`missing "src" attribute from an image element`);
    }
    if (src.startsWith("/")) {
      imageURLs.push(baseURL + src);
    } else {
      imageURLs.push(src);
    }
  });

  return imageURLs;
}

export type ExtractedPageData = {
  url: string,
  heading: string,
  firstParagraph: string,
  outgoingLinks: string[],
  imageURLs: string[],
};

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
  let heading = "";
  let firstParagraph = "";
  let outgoingLinks: string[] = [];
  let imageURLs: string[] = [];

  try {
    heading = getHeadingFromHTML(html);
    firstParagraph = getFirstParagraphFromHTML(html);
    outgoingLinks = getURLsFromHTML(html, pageURL);
    imageURLs = getImagesFromHTML(html, pageURL);
  } catch (err) {
    throw new Error(`Error extracting data from the HTML page: ${(err as Error).message}`);
  }

  return {
    url: pageURL,
    heading: heading,
    firstParagraph: firstParagraph,
    outgoingLinks: outgoingLinks,
    imageURLs: imageURLs,
  };
};
