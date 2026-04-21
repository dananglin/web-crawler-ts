import { expect, describe, test } from 'vitest'
import * as html from "./html.ts"

describe("Get the heading and first paragraph from HTML documents", () => {
  test("A very simple HTML document", () => {
    const inputBody = `<html><body><h1>Test Heading</h1><p>Test Paragraph</p></body></html>`;

    expect(html.getHeadingFromHTML(inputBody)).toBe("Test Heading");
    expect(html.getFirstParagraphFromHTML(inputBody)).toBe("Test Paragraph");
  });

  test("A HTML document with two paragraphs", () => {
    const inputBody = `
      <html>
        <body>
          <h1>Welcome to Boot.dev</h1>
          <main>
            <p>Learn to code by building real projects.</p>
            <p>This is the second paragraph.</p>
          </main>
        </body>
      </html>
    `;

    expect(html.getFirstParagraphFromHTML(inputBody)).toBe("Learn to code by building real projects.");
  });

  test("A HTML document where the first paragraph inside main takes priority", () => {
    const inputBody = `
      <html>
        <body>
          <h1>A Heading.</h1>
            <p>Outside paragraph.</p>
            <main>
              <p>Main paragraph.</p>
            </main>
        </body>
      </html>
    `;

    expect(html.getFirstParagraphFromHTML(inputBody)).toBe("Main paragraph.");
  });

  test("A HTML document with a main element without a paragraph", () => {
    const inputBody = `
      <html>
        <body>
          <h1>A Heading.</h1>
            <p>Outside paragraph.</p>
            <main>
              <h2>Another Heading.</h2>
            </main>
        </body>
      </html>
    `;

    expect(html.getFirstParagraphFromHTML(inputBody)).toBe("Outside paragraph.");
  });

  test("A HTML document with no paragraphs", () => {
    const inputBody = `
      <html>
        <body>
          <h1>A Heading.</h1>
        </body>
      </html>
    `;

    expect(html.getFirstParagraphFromHTML(inputBody)).toBe("");
  });
})

describe("Get URLs from HTML documents", () => {
  test("Relative URL", () => {
    const inputBody = `
      <html>
        <body>
          <a href="/path/one"><span>Boot.dev</span></a>
        </body>
      </html>
    `;

    const testURL = "https://crawler.example.com";
    const expected: string[] = ["https://crawler.example.com/path/one"];
    const actual = html.getURLsFromHTML(inputBody, testURL);
    expect(actual).toEqual(expected);
  });

  test("Absolute URL", () => {
    const inputBody = `
      <html>
        <body>
          <a href="https://go.dev/play/">The Go Playground</a>
        </body>
      </html>
    `;

    const testURL = "https://crawler.example.com";
    const expected: string[] = ["https://go.dev/play/"];
    const actual = html.getURLsFromHTML(inputBody, testURL);
    expect(actual).toEqual(expected);
  });

  test("Multiple URLs", () => {
    const inputBody = `
    <!DOCTYPE html>
    <html xmlns="http://www.w3.org/1999/xhtml" lang="" xml:lang="">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes" />
      <title>My simple cooking website</title>
      <style>
        code{white-space: pre-wrap;}
        span.smallcaps{font-variant: small-caps;}
        span.underline{text-decoration: underline;}
        div.column{display: inline-block; vertical-align: top; width: 50%;}
        div.hanging-indent{margin-left: 1.5em; text-indent: -1.5em;}
        ul.task-list{list-style: none;}
      </style>
    </head>
    <body>
    <header id="title-block-header">
    <h1 class="title">My simple cooking website</h1>
    </header>
    <p>Find my favourite recipes here.</p>
    <h2 id="recipes">Recipes</h2>
    <ul>
    <li><a href="/recipes/sweet-n-sour-kung-pao-style-chicken">Sweet 'n' Sour Kung Pao-Style Chicken</a></li>
    <li><a href="/recipes/beef-and-broccoli">Beef and Broccoli</a></li>
    <li><a href="/recipes/asian-glazed-salmon">Asian Glazed Salmon</a></li>
    <li><a href="/recipes/caesar-salad">Caesar Salad</a></li>
    <li><a href="/recipes/simple-tuna-salad">Simple Tuna Salad</a></li>
    <li><a href="/recipes/wholemeal-pizza">Wholemeal Pizza</a></li>
    </ul>
    <h2 id="links">Links</h2>
    <ul>
    <li><a href="/news">News</a></li>
    <li><a href="/about/contact">Contact</a></li>
    <li><a href="https://the-other-site.example.new/home">The other site</a></li>
    </ul>
    </body>
    </html>
    `

    const testURL = "https://simple.cooking";
    const expected: string[] = [
      "https://simple.cooking/recipes/sweet-n-sour-kung-pao-style-chicken",
      "https://simple.cooking/recipes/beef-and-broccoli",
      "https://simple.cooking/recipes/asian-glazed-salmon",
      "https://simple.cooking/recipes/caesar-salad",
      "https://simple.cooking/recipes/simple-tuna-salad",
      "https://simple.cooking/recipes/wholemeal-pizza",
      "https://simple.cooking/news",
      "https://simple.cooking/about/contact",
      "https://the-other-site.example.new/home",
    ];
    const actual = html.getURLsFromHTML(inputBody, testURL);
    expect(actual).toEqual(expected);
  });
});

describe("Get images from HTML documents", () => {
  test("Relative image URL", () => {
    const inputBody = `
      <html>
        <body>
          <img src="/logo.png" alt="Logo">
        </body>
      </html>
    `;

    const testURL = "https://crawler.example.com";
    const expected: string[] = ["https://crawler.example.com/logo.png"];
    const actual = html.getImagesFromHTML(inputBody, testURL);
    expect(actual).toEqual(expected);
  });

  test("Absolute image URL", () => {
    const inputBody = `
      <html>
        <body>
          <img src="https://example.com/logo.png" alt="Logo">
        </body>
      </html>
    `;

    const testURL = "https://crawler.example.com";
    const expected: string[] = ["https://example.com/logo.png"];
    const actual = html.getImagesFromHTML(inputBody, testURL);
    expect(actual).toEqual(expected);
  });

  test("Multiple image sources", () => {
    const inputBody = `
      <html>
        <body>
          <img src="/cat.jpg" alt="Cat">
          <img src="/dog.jpg" alt="Dog">
          <img src="https://gallery.example.com/animals/bird.png" alt="Bird">
          <img src="https://gallery.example.com/household/table.png" alt="Table">
        </body>
      </html>
    `;

    const testURL = "https://crawler.example.com";
    const expected: string[] = [
      "https://crawler.example.com/cat.jpg",
      "https://crawler.example.com/dog.jpg",
      "https://gallery.example.com/animals/bird.png",
      "https://gallery.example.com/household/table.png",
    ];
    const actual = html.getImagesFromHTML(inputBody, testURL);
    expect(actual).toEqual(expected);
  });
});

describe("Get page data from from HTML documents", () => {
  test("Simple HTML document", () => {
    const inputBody = `
      <html>
        <body>
          <h1>Test Title</h1>
          <p>This is the first paragraph.</p>
          <a href="/link1">Link 1</a>
          <img src="/image1.jpg" alt="Image 1">
        </body>
      </html>
    `;
    const testURL = "https://crawler.example.com";

    const actual = html.extractPageData(inputBody, testURL);
    const expected = {
      url: "https://crawler.example.com",
      heading: "Test Title",
      firstParagraph: "This is the first paragraph.",
      outgoingLinks: ["https://crawler.example.com/link1"],
      imageURLs: ["https://crawler.example.com/image1.jpg"],
    };

    expect(actual).toEqual(expected);
  });
});
