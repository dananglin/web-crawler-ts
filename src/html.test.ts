import { expect, describe, test } from 'vitest'
import { getHeadingFromHTML, getFirstParagraphFromHTML } from "./html.ts"

describe("Get the heading and first paragraph from HTML documents", () => {
  test("A very simple HTML document", () => {
    const inputBody = `<html><body><h1>Test Heading</h1><p>Test Paragraph</p></body></html>`;

    expect(getHeadingFromHTML(inputBody)).toBe("Test Heading");
    expect(getFirstParagraphFromHTML(inputBody)).toBe("Test Paragraph");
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

    expect(getFirstParagraphFromHTML(inputBody)).toBe("Learn to code by building real projects.");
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

    expect(getFirstParagraphFromHTML(inputBody)).toBe("Main paragraph.");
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

    expect(getFirstParagraphFromHTML(inputBody)).toBe("Outside paragraph.");
  });
})
