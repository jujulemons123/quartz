import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

const config: QuartzConfig = {
  configuration: {
    pageTitle: "JGW's Archive",
    enableSPA: false,
    analytics: null,
    locale: "en-GB",
    defaultDateType: "created",
    baseUrl: "jgw-archive.com",
    ignorePatterns: ["CNAME.md"],
    enablePopovers: true, // Turns on popovers
    theme: {
      fontOrigin: "local", // font files are in quartz/static/fonts
      cdnCaching: false,
      typography: {
        header: "Lora",
        body: "Lora",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: "#FAF7F1",
          lightgray: "#e1ded9",
          gray: "#848481",
          darkgray: "#363737",
          dark: "#363737",
          secondary: "#b4351e",
          tertiary: "#9e2f1a",
          highlight: "rgba(180, 53, 30, 0.06)",
          textHighlight: "#fff23688",
        },
        darkMode: {
          light: "#161618",
          lightgray: "#393639",
          gray: "#646464",
          darkgray: "#d4d4d4",
          dark: "#ebebec",
          secondary: "#7b97aa",
          tertiary: "#84a59d",
          highlight: "rgba(143, 159, 169, 0.15)",
          textHighlight: "#b3aa0288",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({ priority: ["frontmatter", "filesystem"] }),
      Plugin.ObsidianFlavoredMarkdown({
        enableInHtmlEmbed: false,
        mermaid: false,
        callouts: false,
      }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.FigureSize(),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage({
        sort: (a, b) =>
          (a.frontmatter?.title ?? "").localeCompare(b.frontmatter?.title ?? "", undefined, {
            numeric: true,
          }),
      }),
      Plugin.TagPage(),
      Plugin.ContentIndex({ enableSiteMap: true, enableRSS: true }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.NotFoundPage(),
    ],
  },
}

// THIS LINE EXPORTS THE CONFIG DEFINED ABOVE
export default config
