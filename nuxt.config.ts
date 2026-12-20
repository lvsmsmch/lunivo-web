export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  telemetry: false,
  modules: ["@nuxt/eslint"],
  css: ["@fontsource-variable/manrope", "~/style.css"],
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
