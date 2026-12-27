import type { Metadata } from "next";
import CourseFinder from "./CourseFinder";
import summary from "./summary.json";

export const metadata: Metadata = {
  title: "University Course Finder: Singapore, Hong Kong, UK and Australia",
  description: `Compare ${summary.total.toLocaleString("en")} undergraduate courses for 2027 entry. Check IB, A-Level and HKDSE subject requirements, English scores, interviews and rankings.`,
};

export default function CoursesPage() {
  return <CourseFinder />;
}
