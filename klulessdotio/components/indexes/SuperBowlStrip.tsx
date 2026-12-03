import { GAMES, superBowlTally } from "@/lib/indexes/content"

type Game = (typeof GAMES)[number]

const hit = (g: Game) => g.spReturn > 0 === (g.side === "NFL")
const pct = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(1)}%`

function dotLabel(g: Game): string {
  const year = g.date.slice(0, 4)
  const call = hit(g) ? "the rule was right" : "the rule was wrong"
  const tail = g.provisional ? `${call} so far, provisional` : call
  return `${year}: ${g.winner} (${g.side}), S&P 500 ${pct(g.spReturn)}, ${tail}`
}

/** One dot per Super Bowl: filled when Koppett's rule called the year, hollow when it didn't, coloured by league. */
export function SuperBowlStrip({ games }: { games: readonly Game[] }) {
  const t = superBowlTally(games.filter((g) => !g.provisional))
  const decades = games.filter((g) => g.date.slice(3, 4) === "0" || g.n === 1)
  return (
    <div className="ix-bowl">
      <p className="ix-bowl-tally">{`Right ${t.hits} of ${t.total} by Koppett's rule. The market simply rose ${t.up} of ${t.total}.`}</p>
      <ol className="ix-bowl-dots">
        {games.map((g) => (
          <li
            key={g.n}
            className={`ix-game ${hit(g) ? "ix-game-hit" : "ix-game-miss"} ix-game-${g.side.toLowerCase()}${g.provisional ? " ix-game-provisional" : ""}`}
            role="img"
            aria-label={dotLabel(g)}
            title={dotLabel(g)}
          />
        ))}
      </ol>
      <div className="ix-bowl-years curve-num" aria-hidden="true">
        {decades.map((g) => (
          <span key={g.n} style={{ left: `${((g.n - 1) / games.length) * 100}%` }}>
            {g.date.slice(0, 4)}
          </span>
        ))}
      </div>
      <ul className="ix-bowl-key">
        <li>
          <span className="ix-bowl-swatch ix-bowl-swatch-nfl" aria-hidden="true" />
          old NFL team won
        </li>
        <li>
          <span className="ix-bowl-swatch ix-bowl-swatch-afl" aria-hidden="true" />
          old AFL team won
        </li>
        <li>
          <span className="ix-bowl-swatch ix-bowl-swatch-miss" aria-hidden="true" />
          hollow: the rule got the year wrong
        </li>
        <li>2026 is faded: the year isn&apos;t over</li>
      </ul>
    </div>
  )
}
