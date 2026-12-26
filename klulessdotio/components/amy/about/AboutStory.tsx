import Link from "next/link"
import { BASE } from "../data/site"

/** "Where the stars meet the numbers": Amy's story in her own words, with the two ways in. */
export function AboutStory() {
  return (
    <section className="amy-wrap about-story" aria-labelledby="about-story">
      <h2 id="about-story" className="about-story-title">
        Where the stars meet the numbers
      </h2>
      <div className="about-story-body">
        <p>
          I have a statistics degree from the University of Western Ontario, and I use my own analytical style to spread spiritual knowledge
          and astrological wisdom. I combine the forces of intuition and data based insights.
        </p>
        <p>
          Over the years, I&apos;ve built an online community of 2 million followers across my socials, where I share astrological insights.
          My mission is to make astrology easily digestible, empowering, and useful in helping people align with their highest selves.
        </p>
        <div className="about-story-buttons">
          <Link href={`${BASE}/readings`} className="amy-btn amy-btn-nebula">
            Book a reading
          </Link>
          <Link href={`${BASE}/guides`} className="amy-btn amy-btn-ivory">
            Browse her guides
          </Link>
        </div>
      </div>
    </section>
  )
}
