import { Lesson, lessonMetadata } from "./Lesson";

export const generateMetadata = () => lessonMetadata(false);
export default function MarketPage() {
  return <Lesson charts={false} />;
}
