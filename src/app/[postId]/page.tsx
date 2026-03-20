import { PostDetailScreen } from "@/screens/post-detail-screen";

export default async function PostPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const { postId } = await params;

  return <PostDetailScreen postId={postId} />;
}
