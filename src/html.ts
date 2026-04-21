import { JSDOM } from 'jsdom'

export function getHeadingFromHTML(html: string): string {
  const dom = new JSDOM(html)
  const heading = dom.window.document.querySelector("h1");

  if (!heading) {
    return ""
  }

  return heading?.textContent;
};

export function getFirstParagraphFromHTML(html: string): string {
  const dom = new JSDOM(html)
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
  const dom = new JSDOM(html)
  const urls: string[] = [];

  const aTags = dom.window.document.querySelectorAll("a");
  if (aTags.length === 0) {
    return [];
  }

  aTags.forEach((aTag) => {
    const href = aTag.getAttribute("href")
    if (!href) {
      // TODO: return an error
      return;
    }
    if (href.startsWith("/")) {
      urls.push(baseURL + href);
    } else {
      urls.push(href);
    }
  });

  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html)
  const imageURLs: string[] = [];

  const images = dom.window.document.querySelectorAll("img");
  if (images.length === 0) {
    return [];
  }

  images.forEach((image) => {
    const src = image.getAttribute("src")
    if (!src) {
      // TODO: return an error
      return;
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
  const heading = getHeadingFromHTML(html);
  const firstParagraph = getFirstParagraphFromHTML(html);
  const outgoingLinks = getURLsFromHTML(html, pageURL);
  const imageURLs = getImagesFromHTML(html, pageURL);

  return {
    url: pageURL,
    heading: heading,
    firstParagraph: firstParagraph,
    outgoingLinks: outgoingLinks,
    imageURLs: imageURLs,
  };
};
