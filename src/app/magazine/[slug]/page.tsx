import { Story, storyMeta } from "@/components/editorial/Story";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return storyMeta("magazine", (await params).slug);
}
export default async function Page({ params }: Props) {
  return <Story channel="magazine" slug={(await params).slug} />;
}
