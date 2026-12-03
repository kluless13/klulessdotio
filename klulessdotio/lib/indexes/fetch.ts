import { withTimeout } from "@/lib/timeout"

// Each try is bounded; a busy answer or a dropped connection is tried again after a growing pause.
const ATTEMPT_MS = 8000
const RETRY_DELAYS_MS = [500, 1500, 4000] as const

/** The longest `fetchText` can take: every try timing out, plus the pauses between them. Routes that wait on it need a longer maxDuration. */
export const WORST_CASE_MS = ATTEMPT_MS * (RETRY_DELAYS_MS.length + 1) + RETRY_DELAYS_MS.reduce((a, b) => a + b, 0)

export class SourceStatus extends Error {
  constructor(
    url: string,
    readonly status: number,
  ) {
    super(`${new URL(url).hostname} returned ${status}`)
  }
}

// Only a busy or failing server is worth asking again; any other status means the data isn't there.
const retryable = (error: unknown) => !(error instanceof SourceStatus) || error.status === 429 || error.status >= 500
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function once(url: string, init: RequestInit, fetcher: typeof fetch): Promise<string> {
  const read = async () => {
    const res = await fetcher(url, { signal: AbortSignal.timeout(ATTEMPT_MS), ...init })
    if (!res.ok) throw new SourceStatus(url, res.status)
    return res.text()
  }
  return withTimeout(read(), ATTEMPT_MS)
}

/** The body of `url`, with up to four bounded tries for a busy or unreachable source. */
export async function fetchText(url: string, init: RequestInit, fetcher: typeof fetch): Promise<string> {
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await once(url, init, fetcher)
    } catch (error) {
      if (!retryable(error)) throw error
      await pause(delay)
    }
  }
  return once(url, init, fetcher)
}
