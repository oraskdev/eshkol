import { editorialProgress } from "@/lib/editorial/progress";
export const dynamic = "force-dynamic";
export async function GET() {
  const p = await editorialProgress();
  // Only publication information can enter the public HTTP cache.
  const {asOf,release,targets,counts,acceptanceCounts,remaining,distinctPublicCanonicals,
    reviewedEditionsLive,mappedIntents,registeredNewsSources,educationAndAcademicFeeds,
    independentlyCheckedLearning,independentlyModelReviewedGuides,countBasis} = p;
  return Response.json({asOf,release,targets,counts,acceptanceCounts,remaining,distinctPublicCanonicals,
    reviewedEditionsLive,mappedIntents,registeredNewsSources,educationAndAcademicFeeds,
    independentlyCheckedLearning,independentlyModelReviewedGuides,countBasis},
    {headers:{"X-Robots-Tag":"noindex","Cache-Control":"public, max-age=30"}});
}
