export function normalizeURL(url: string): string {
  const parsedURL = new URL(url);
  let path: string = parsedURL.pathname;

  while (path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  return `${parsedURL.hostname}${path}`;
}
