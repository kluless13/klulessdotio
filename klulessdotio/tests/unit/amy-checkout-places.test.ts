import { describe, expect, it } from "vitest"
import { PLACES, type Place } from "@/components/amy/data/places"
import { findPlace, formatCoords, normalize, placeArea, placeLabel, searchPlaces } from "@/components/amy/checkout/places"

const place = (city: string, country: string, pop: number, extra: Partial<Place> = {}): Place => ({
  city,
  region: "",
  country,
  lat: 0,
  lng: 0,
  pop,
  aliases: [],
  ...extra,
})

describe("the bundled list", () => {
  it("covers every continent with sane coordinates and no duplicates", () => {
    expect(PLACES.length).toBeGreaterThanOrEqual(200)
    PLACES.forEach((p) => {
      expect(Math.abs(p.lat)).toBeLessThanOrEqual(90)
      expect(Math.abs(p.lng)).toBeLessThanOrEqual(180)
    })
    const labels = PLACES.map(placeLabel)
    expect(new Set(labels).size).toBe(labels.length)
    const countries = new Set(PLACES.map((p) => p.country))
    ;[
      "United Kingdom",
      "India",
      "United States",
      "Brazil",
      "Nigeria",
      "Australia",
      "Japan",
      "France",
      "United Arab Emirates",
      "Indonesia",
    ].forEach((c) => expect(countries.has(c)).toBe(true))
  })

  it("has London and Sydney where they are", () => {
    expect(findPlace("London, United Kingdom")).toMatchObject({ lat: 51.51, lng: -0.13 })
    expect(findPlace("sydney, australia")).toMatchObject({ lat: -33.87, lng: 151.21 })
  })
})

describe("searching places", () => {
  it("waits for two letters", () => {
    expect(searchPlaces("")).toEqual([])
    expect(searchPlaces("l")).toEqual([])
    expect(searchPlaces("lo").length).toBeGreaterThan(0)
  })

  it("shows at most six", () => {
    expect(searchPlaces("an").length).toBeLessThanOrEqual(6)
  })

  it("puts the start of the name first, then the start of a word, then anywhere", () => {
    const list = [place("Newark", "X", 1), place("York", "X", 0.2), place("New York", "X", 19), place("Yorkton", "X", 0.1)]
    expect(searchPlaces("york", list).map((p) => p.city)).toEqual(["York", "Yorkton", "New York"])
    expect(searchPlaces("ewa", list).map((p) => p.city)).toEqual(["Newark"])
  })

  it("puts bigger cities first on a tie", () => {
    expect(searchPlaces("sa")[0].city).toBe("São Paulo")
    expect(searchPlaces("san")[0].city).toBe("Santiago")
    expect(searchPlaces("mum")[0].city).toBe("Mumbai")
  })

  it("ignores accents, case and apostrophes", () => {
    expect(searchPlaces("sao p")[0].city).toBe("São Paulo")
    expect(searchPlaces("MONTREAL")[0].city).toBe("Montréal")
    expect(searchPlaces("zurich")[0].city).toBe("Zürich")
    expect(searchPlaces("xian")[0].city).toBe("Xi'an")
    expect(normalize("Bogotá")).toBe("bogota")
  })

  it("finds old and local names", () => {
    expect(searchPlaces("bangalore")[0].city).toBe("Bengaluru")
    expect(searchPlaces("bombay")[0].city).toBe("Mumbai")
    expect(searchPlaces("munchen")[0].city).toBe("Munich")
  })

  it("narrows by country after a comma", () => {
    const hits = searchPlaces("newcastle, aus")
    expect(hits).toHaveLength(1)
    expect(hits[0].country).toBe("Australia")
    expect(searchPlaces("London, United Kingdom")).toHaveLength(1)
  })

  it("finds nothing for a town that isn't listed, so free text stays", () => {
    expect(searchPlaces("Zzyzx")).toEqual([])
    expect(findPlace("Little Snoring, Norfolk")).toBeNull()
  })
})

describe("place words", () => {
  it("fills the field as city and country", () => {
    expect(placeLabel(findPlace("Mumbai, India")!)).toBe("Mumbai, India")
    expect(placeLabel(findPlace("Singapore")!)).toBe("Singapore")
  })

  it("names the region and country on the second line, without repeats", () => {
    expect(placeArea(findPlace("London, United Kingdom")!)).toBe("England, United Kingdom")
    expect(placeArea(findPlace("Berlin, Germany")!)).toBe("Germany")
    expect(placeArea(findPlace("Singapore")!)).toBe("")
  })

  it("writes coordinates with N, S, E and W", () => {
    expect(formatCoords(51.5074, -0.1278)).toBe("51.51° N · 0.13° W")
    expect(formatCoords(-33.87, 151.21)).toBe("33.87° S · 151.21° E")
    expect(formatCoords(0, 0)).toBe("0.00° N · 0.00° E")
  })
})
