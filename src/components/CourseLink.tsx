import Link from "next/link";
import type { ReactNode } from "react";
import { coursePath, type Course } from "@/lib/courses";

/** Links to the course page in the language currently shown. */
export default function CourseLink({
  course,
  className,
  en,
  zh,
}: {
  course: Course;
  className?: string;
  en?: ReactNode;
  zh?: ReactNode;
}) {
  return (
    <>
      <span data-lang="en">
        <Link href={coursePath(course, "en")} className={className}>
          {en ?? course.en.name}
        </Link>
      </span>
      <span data-lang="zh">
        <Link href={coursePath(course, "zh")} className={className}>
          {zh ?? course.zh.name}
        </Link>
      </span>
    </>
  );
}
