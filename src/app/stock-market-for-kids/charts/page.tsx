import { Lesson, lessonMetadata } from "../Lesson";

export const generateMetadata = () => lessonMetadata(true);
export default function ChartPage() {
  return <Lesson charts />;
}
