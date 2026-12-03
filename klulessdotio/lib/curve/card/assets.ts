import { readFile } from "node:fs/promises"
import path from "node:path"
import { SCENES, type Scene } from "./sky"

const ASSETS = path.join(process.cwd(), "assets")

// The weather photos, one per scene sceneFor can pick. Each is public/weather/{scene}.jpg (1488×816) scaled to 675 high and
// cropped to 1200 wide about the centre (about 15px off each side), saved as a quality 60 JPEG under assets/og/scenes.
export const sceneFile = (scene: Scene) => path.join(ASSETS, "og/scenes", `${scene}.jpg`)

export type Assets = { sans: Buffer; mono: Buffer; scenes: Readonly<Record<Scene, string>> }

const jpeg = (data: Buffer) => `data:image/jpeg;base64,${data.toString("base64")}`

export async function readAssets(): Promise<Assets> {
  const [sans, mono, ...photos] = await Promise.all([
    readFile(path.join(ASSETS, "fonts/InstrumentSans-Medium.ttf")),
    readFile(path.join(ASSETS, "fonts/GeistMono-Medium.ttf")),
    ...SCENES.map((scene) => readFile(sceneFile(scene))),
  ])
  const scenes = Object.fromEntries(SCENES.map((scene, i) => [scene, jpeg(photos[i])])) as Record<Scene, string>
  return { sans, mono, scenes }
}

// Read once per server instance. A failed read is dropped so the next request tries again.
let assetsOnce: Promise<Assets> | null = null
export function assets(): Promise<Assets> {
  assetsOnce ??= readAssets().catch((error: unknown) => {
    assetsOnce = null
    throw error
  })
  return assetsOnce
}
