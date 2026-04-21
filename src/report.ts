import type { ExtractedPageData } from "./html";
import path from "path";
import fs from "fs";

export function writeJSONReport(
  pageData: Record<string, ExtractedPageData>,
  filename: string = "report.json",
): void {
  const sorted = Object.values(pageData).sort((a, b) => a.url.localeCompare(b.url));

  let data: string = "";
  try {
    data = JSON.stringify(sorted, null, 2);
  } catch (err) {
    throw new Error(`error marshalling the page data into JSON string: ${(err as Error)}`)
  }

  let absPath: string = "";
  try {
    absPath = path.resolve(process.cwd(), filename);
  } catch (err) {
    throw new Error(`error calculating the absolute path of the report file: ${(err as Error)}`)
  }

  try {
    fs.writeFileSync(absPath, data);
  } catch (err) {
    throw new Error(`error saving the JSON report to file: ${(err as Error)}`)
  }
};
