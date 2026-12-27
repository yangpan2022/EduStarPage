import type { Metadata } from "next";
import meta from "./meta.json";
import UsFinder from "./UsFinder";

export const metadata: Metadata = {
  title: "US University Course Finder: Rounds, Deadlines and Acceptance Rates",
  description: `Search ${meta.total.toLocaleString("en")} undergraduate courses at ${meta.u.length} US universities for Fall 2027. See application rounds, deadlines, acceptance rates and entry requirements.`,
};

export default function UsCoursesPage() {
  return <UsFinder />;
}
