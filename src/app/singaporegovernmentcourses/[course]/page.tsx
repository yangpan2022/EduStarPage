import CoursePage, { courseMetadata, courseParams } from "@/components/CoursePage";

const hub = "singaporegovernmentcourses";
type Props = { params: Promise<{ course: string }> };

export function generateStaticParams() {
  return courseParams(hub);
}

export async function generateMetadata({ params }: Props) {
  return courseMetadata(hub, (await params).course);
}

export default async function Page({ params }: Props) {
  return <CoursePage hub={hub} slug={(await params).course} />;
}
