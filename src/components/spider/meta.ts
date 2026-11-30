export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} · Spider Web` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} · Spider Web` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
