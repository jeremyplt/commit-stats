import { NextRequest, NextResponse } from "next/server";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

export async function GET(req: NextRequest) {
  const owner = req.nextUrl.searchParams.get("owner") || "jeremyplt";
  const repo = req.nextUrl.searchParams.get("repo") || "shinobiapp";

  try {
    const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" };
    if (GITHUB_TOKEN) headers.Authorization = `token ${GITHUB_TOKEN}`;

    // Get commit activity (last 52 weeks)
    const activityRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/stats/commit_activity`, { headers, next: { revalidate: 3600 } });
    const activity = activityRes.ok ? await activityRes.json() : [];

    // Get contributors
    const contribRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/stats/contributors`, { headers, next: { revalidate: 3600 } });
    const contributors = contribRes.ok ? await contribRes.json() : [];

    // Recent commits
    const commitsRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=20`, { headers, next: { revalidate: 300 } });
    const commits = commitsRes.ok ? await commitsRes.json() : [];

    const recentCommits = Array.isArray(commits) ? commits.map((c: any) => ({
      sha: c.sha?.slice(0, 7),
      message: c.commit?.message?.split("\n")[0] || "",
      author: c.commit?.author?.name || "",
      date: c.commit?.author?.date || "",
    })) : [];

    const totalCommits = Array.isArray(activity) ? activity.reduce((s: number, w: any) => s + (w.total || 0), 0) : 0;
    const weeklyData = Array.isArray(activity) ? activity.slice(-12).map((w: any) => ({ week: w.week, total: w.total })) : [];

    const topContributors = Array.isArray(contributors) ? contributors
      .sort((a: any, b: any) => b.total - a.total)
      .slice(0, 5)
      .map((c: any) => ({ name: c.author?.login || "", commits: c.total })) : [];

    return NextResponse.json({ totalCommits, weeklyData, topContributors, recentCommits, owner, repo });
  } catch {
    return NextResponse.json({ totalCommits: 0, weeklyData: [], topContributors: [], recentCommits: [], owner, repo });
  }
}
