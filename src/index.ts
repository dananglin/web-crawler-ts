import { crawlSiteAsync } from "./crawl"

async function main() {
  const { argv } = require('node:process');

  if (argv.length !== 5) {
    console.log("ERROR: Unexpected number of command line arguments received.");
    process.exit(1);
  }

  const baseURL = argv[2];
  const maxConcurrency = Number(argv[3]);
  const maxPages = Number(argv[4]);

  const record = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);
  console.log(record);

  process.exit(0);
}

main();
