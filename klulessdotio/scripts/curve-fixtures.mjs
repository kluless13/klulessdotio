// Downloads the FRED series and the FOMC page into tests/fixtures/curve so tests stay offline and stable.
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

const IDS = ["DGS1MO", "DGS3MO", "DGS6MO", "DGS1", "DGS2", "DGS3", "DGS5", "DGS7", "DGS10", "DGS20", "DGS30", "DFEDTARU", "DFEDTARL", "EFFR", "IORB", "SOFR", "DFII10", "T10YIE", "T5YIFR", "THREEFYTP10"]
const LAST_DAY = "2026-11-25" // rows after this are trimmed so fixtures never drift
const root = path.join(process.cwd(), "tests/fixtures/curve")

async function get(url) {
  const res = await fetch(url, { headers: { "User-Agent": "curve-blocks" } })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res.text()
}

await mkdir(path.join(root, "fred"), { recursive: true })
for (const id of IDS) {
  const csv = await get(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}&cosd=2014-01-01`)
  const lines = csv.trim().split(/\r?\n/)
  const kept = [lines[0], ...lines.slice(1).filter((l) => l.slice(0, 10) <= LAST_DAY)]
  await writeFile(path.join(root, "fred", `${id}.csv`), kept.join("\n") + "\n")
  console.log(id, kept.length - 1, "rows")
}
await writeFile(path.join(root, "fomccalendars.html"), await get("https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"))
console.log("fomccalendars.html saved")
