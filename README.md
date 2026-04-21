# Web Crawler (Typescript)

## Overview

This simple web crawler crawls a given website and generates a report for all the internal, external and image
links found on each page in the crawl.

## Repository mirrors

_TBC_

## Requirements

- [Node.js](https://nodejs.org) v24.14.0 or higher.

## Run the application

Run the application specifying the website that you want to crawl.

### Format

```bash
npm run start URL MAX_WORKER MAX_PAGES
```

Given that:

- **URL** is the URL of the site you want to crawl.
- **MAX_WORKERS** is the maximum number of concurrent workers.
- **MAX_PAGES** is the maximum number of pages to crawl.

### Examples

- Crawl the [Crawler Test Site](https://crawler-test.com) using 3 concurrent workers and stop the crawl after discovering a maximum of 25 unique pages.
    ```bash
    npm run start https://crawler-test.com 3 25
    ```

## Run the unit tests

```bash
npm run test
```
