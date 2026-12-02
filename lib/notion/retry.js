const RETRY_DELAY_MS = 500;

// Runs a read once more after a dropped connection, so one network blip doesn't fail a build or reload
export async function retryOnce(read) {
  try {
    return await read();
  } catch (error) {
    // fetch reports network failures, including ones mid-download, as TypeError
    if (!(error instanceof TypeError)) throw error;
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return read();
  }
}

// For the Notion client, which retries error responses itself but not dropped connections
export function fetchWithRetry(url, options) {
  return retryOnce(() => fetch(url, options));
}
