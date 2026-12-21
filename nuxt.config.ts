export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  telemetry: false,
  runtimeConfig: { lunivoMode: "", lunivoOrigin: "" },
  modules: ["@nuxt/eslint"],
  css: [
    "@fontsource-variable/inter",
    "@fontsource-variable/sofia-sans",
    "@fontsource-variable/sofia-sans-extra-condensed",
    "~/style.css",
    "~/community.css",
  ],
  app: {
    head: {
      title: "Lunivo • Story chats",
      link: [{ rel: "icon", href: "/icon.png" }],
      meta: [
        {
          name: "viewport",
          content:
            "width=device-width, initial-scale=1, interactive-widget=resizes-content",
        },
      ],
    },
  },
  typescript: { strict: true },
});
