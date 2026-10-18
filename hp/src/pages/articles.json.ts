import { getCollection } from 'astro:content';

export async function GET() {
  const allPosts = await getCollection('blog');
  const sortedPosts = allPosts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const articles = sortedPosts.map((post) => ({
    slug: post.id,
    title: post.data.title,
    pubDate: post.data.pubDate.toISOString().split('T')[0],
    url: `/blog/${post.id}`,
  }));

  return new Response(JSON.stringify(articles), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
