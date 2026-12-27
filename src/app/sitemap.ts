import { editions, origin } from "@/lib/articles";
import { courseEditions } from "@/lib/courses";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    ...[
      "/",
      "/services/",
      "/internationalcourse/",
      "/singaporegovernmentcourses/",
      "/primary-secondary-school-admission/",
      "/about-us/",
      "/meet-our-team/",
      "/testimonial/",
      "/competitions/",
      "/resources/",
      "/resources/ielts-vocab/",
      "/singapore-international-school/",
      "/articles/",
      "/university-admission/",
      "/university-admission/courses/",
      "/university-admission/us-courses/",
      "/university-admission/major-exploration/",
      "/contact/",
    ].map((path) => ({ url: origin + path })),
    ...courseEditions.map(({ url, course }) => ({ url, lastModified: course.updated })),
    ...editions.map(({ url, updated }) => ({ url, lastModified: updated })),
  ];
}
