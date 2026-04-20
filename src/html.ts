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
