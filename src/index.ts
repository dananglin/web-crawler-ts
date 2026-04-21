import { crawlSiteAsync } from "./crawl"
import { writeJSONReport } from "./report"

async function main() {
  const { argv } = require('node:process');

  if (argv.length !== 5) {
    console.log("ERROR: Unexpected number of command line arguments received.");
    process.exit(1);
  }

  const baseURL = argv[2];
  const maxConcurrency = Number(argv[3]);
  const maxPages = Number(argv[4]);

  const report = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);

  console.log("Finished crawling.");

  const reportFilename: string = "report.json";
  try {
    writeJSONReport(report, reportFilename);
  } catch (err) {
    throw new Error(`Error writing the JSON report: ${(err as Error)}`)
  }

  console.log(`Successfully wrote the report to ${reportFilename}.`);

  process.exit(0);
}

main();
