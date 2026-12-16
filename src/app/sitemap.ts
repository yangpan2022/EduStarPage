import { editions, origin } from "@/lib/articles";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    ...[
      "/",
      "/resources/",
      "/resources/ielts-vocab/",
      "/singapore-international-school/",
      "/articles/",
      "/university-admission/",
      "/university-admission/major-exploration/",
      "/contact/",
    ].map((path) => ({ url: origin + path })),
    ...editions.map(({ url, updated }) => ({ url, lastModified: updated })),
  ];
}
