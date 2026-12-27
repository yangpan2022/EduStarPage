import CourseLink from "@/components/CourseLink";
import { T } from "@/components/T";
import { courses, coursesIn, type CourseHub } from "@/lib/courses";

export default function CourseCards({ hub }: { hub: CourseHub }) {
  const items = coursesIn(hub);
  return (
    <ul
      className={`mt-10 grid gap-5 sm:grid-cols-2 ${items.length % 3 === 0 ? "lg:grid-cols-3" : ""}`}
    >
      {items.map((course) => (
        <li
          key={course.slug}
          className="relative rounded-[16px] border border-tertiary/20 bg-white p-6 transition-shadow hover:shadow-[0_14px_35px_rgba(26,29,79,0.12)]"
        >
          <h3 className="text-lg font-bold text-navy">
            <CourseLink
              course={course}
              className="after:absolute after:inset-0 after:rounded-[16px] hover:underline"
            />
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-navy-2/85">
            <T en={course.en.card} zh={course.zh.card} />
          </p>
        </li>
      ))}
    </ul>
  );
}

export function CourseButton({ slug }: { slug: string }) {
  const course = courses.find((item) => item.slug === slug);
  if (!course) throw new Error(`Unknown course: ${slug}`);
  return (
    <p className="mt-6">
      <CourseLink
        course={course}
        en={course.en.h1}
        zh={course.zh.h1}
        className="font-bold text-navy underline decoration-accent decoration-2 underline-offset-4 hover:text-tertiary"
      />
    </p>
  );
}
