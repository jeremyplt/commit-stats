"use client";
import { useState, useEffect } from "react";

interface Stats {
  totalCommits: number;
  weeklyData: { week: number; total: number }[];
  topContributors: { name: string; commits: number }[];
  recentCommits: { sha: string; message: string; author: string; date: string }[];
  owner: string;
  repo: string;
}

export default function Home() {
  const [owner, setOwner] = useState("jeremyplt");
  const [repo, setRepo] = useState("shinobiapp");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => {
    setLoading(true);
    fetch(`/api/stats?owner=${owner}&repo=${repo}`)
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const maxWeek = Math.max(...(stats?.weeklyData?.map((w) => w.total) || [1]));

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">📊 Commit Stats</h1>

      <div className="flex gap-2 mb-8">
        <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="owner" className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm w-32" />
        <span className="text-gray-500 self-center">/</span>
        <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="repo" className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm flex-1" />
        <button onClick={load} disabled={loading} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm">{loading ? "..." : "Load"}</button>
      </div>

      {stats && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <div className="text-gray-400 text-sm">Total Commits (52w)</div>
              <div className="text-3xl font-bold">{stats.totalCommits}</div>
            </div>
            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <div className="text-gray-400 text-sm">Weekly Average</div>
              <div className="text-3xl font-bold">{stats.weeklyData.length > 0 ? Math.round(stats.totalCommits / 52) : 0}</div>
            </div>
            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <div className="text-gray-400 text-sm">Contributors</div>
              <div className="text-3xl font-bold">{stats.topContributors.length}</div>
            </div>
          </div>

          {/* Weekly chart */}
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-6">
            <h2 className="text-sm text-gray-400 mb-3">Weekly Commits (last 12 weeks)</h2>
            <div className="flex items-end gap-2 h-32">
              {stats.weeklyData.map((w, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500">{w.total}</span>
                  <div className="w-full bg-blue-500 rounded-t" style={{ height: `${maxWeek > 0 ? (w.total / maxWeek) * 100 : 0}%` }} />
                </div>
              ))}
            </div>
          </div>

          {/* Contributors */}
          {stats.topContributors.length > 0 && (
            <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-6">
              <h2 className="text-sm text-gray-400 mb-3">Top Contributors</h2>
              {stats.topContributors.map((c) => (
                <div key={c.name} className="flex items-center gap-3 py-2">
                  <span className="w-32 font-medium">{c.name}</span>
                  <div className="flex-1 bg-gray-800 rounded-full h-3">
                    <div className="bg-green-500 rounded-full h-3" style={{ width: `${(c.commits / stats.topContributors[0].commits) * 100}%` }} />
                  </div>
                  <span className="text-sm text-gray-400">{c.commits}</span>
                </div>
              ))}
            </div>
          )}

          {/* Recent commits */}
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <h2 className="text-sm text-gray-400 mb-3">Recent Commits</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {stats.recentCommits.map((c) => (
                <div key={c.sha} className="flex items-center gap-3 text-sm py-1 border-b border-gray-800/50">
                  <code className="text-blue-400 w-16">{c.sha}</code>
                  <span className="flex-1 truncate">{c.message}</span>
                  <span className="text-gray-500">{c.author}</span>
                  <span className="text-gray-600 text-xs">{c.date ? new Date(c.date).toLocaleDateString() : ""}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </main>
  );
}
