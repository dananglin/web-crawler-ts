import { getHTML } from "./crawl"

async function main() {
  const { argv } = require('node:process');

  if (argv.length !== 3) {
    console.log("ERROR: Unexpected number of command line arguments received.");
    process.exit(1);
  }

  const baseURL = argv[2];

  const html = await getHTML(baseURL);
  console.log(html);

  process.exit(0);
}

main();
