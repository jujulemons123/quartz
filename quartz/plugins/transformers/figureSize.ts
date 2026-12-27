import { createHash } from "crypto"
import { existsSync } from "fs"
import { mkdir, writeFile } from "fs/promises"
import { Element, Root } from "hast"
import path from "path"
import sharp from "sharp"
import { visit } from "unist-util-visit"
import { QuartzTransformerPlugin } from "../types"

const PAINTINGS_DIR = "quartz/static/paintings"
const MAX_WIDTH = 1920

/**
 * Saves a copy of a Wikimedia painting so visitors load it from this site, because
 * Wikimedia limits how often its images can be requested. Returns the original
 * address if the download fails, so a bad connection never breaks the build.
 */
async function hostPainting(src: string): Promise<string> {
  const name = createHash("sha1").update(src).digest("hex").slice(0, 12) + ".webp"
  const file = path.join(PAINTINGS_DIR, name)
  const hosted = `/static/paintings/${name}`
  if (existsSync(file)) return hosted

  let problem = ""
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, attempt * 3000))
    try {
      const response = await fetch(src, {
        headers: { "User-Agent": "jgw-archive.com site build (https://jgw-archive.com)" },
        signal: AbortSignal.timeout(20_000),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const image = await sharp(Buffer.from(await response.arrayBuffer()))
        .resize({ width: MAX_WIDTH, withoutEnlargement: true })
        .keepIccProfile()
        .webp({ quality: 80 })
        .toBuffer()
      await mkdir(PAINTINGS_DIR, { recursive: true })
      await writeFile(file, image)
      return hosted
    } catch (err) {
      problem = String(err)
    }
  }
  console.warn(`Couldn't copy a painting, linking to it instead: ${src} (${problem})`)
  return src
}

/**
 * Makes images load smoothly: reserves space for those that declare a width and
 * height, so the text below doesn't jump, and hosts Wikimedia paintings locally.
 */
export const FigureSize: QuartzTransformerPlugin = () => ({
  name: "FigureSize",
  htmlPlugins() {
    return [
      () => async (tree: Root) => {
        const images: Element[] = []
        visit(tree, "element", (node: Element) => {
          if (node.tagName === "img") images.push(node)
        })

        for (const { properties } of images) {
          properties.fetchPriority = "high"
          const width = Number(properties.width)
          const height = Number(properties.height)
          if (width > 0 && height > 0) {
            properties.style = `--ratio: ${(width / height).toFixed(4)}`
          }
          const src = String(properties.src ?? "")
          if (/^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(src)) {
            properties.src = await hostPainting(src)
          }
        }
      },
    ]
  },
})
