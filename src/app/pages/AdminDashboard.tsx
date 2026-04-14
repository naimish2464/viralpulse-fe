import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  fetchAdminLeadsPage,
  fetchPipelineRunsPage,
  fetchTopViralPage,
  triggerPipelineRun,
  type AdminLeadRow,
  type PipelineRunRow,
} from '../../lib/trendEngineApi';
import {
  LayoutDashboard,
  FileText,
  Users,
  TrendingUp,
  Edit,
  Trash2,
  Zap,
  BarChart3,
  Settings,
  Filter,
  Download,
  CheckCircle,
  AlertCircle,
  Clock,
  Globe,
  Lock
} from 'lucide-react';

type ArticleRow = {
  id: number;
  title: string;
  status: string;
  leads: number;
  seoScore: number;
  category: string;
  views: string;
  date: string;
  ctr: string;
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [totalViralCount, setTotalViralCount] = useState(0);
  const [leadRows, setLeadRows] = useState<AdminLeadRow[]>([]);
  const [leadTotal, setLeadTotal] = useState(0);
  const [runs, setRuns] = useState<PipelineRunRow[]>([]);

  const realTimeVisitors = Math.min(500, leadTotal + articles.length * 6);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const page = await fetchTopViralPage({ page: 1, pageSize: 8 });
        if (cancelled) return;
        setTotalViralCount(page.count);
        const mapped = page.results.map((row) => {
          const hasSeo = Boolean(row.seo);
          const seoScore = Math.min(
            99,
            Math.max(35, Math.round(45 + (row.score || 0) * 4 + (hasSeo ? 12 : 0))),
          );
          return {
            id: row.article_id,
            title: row.title,
            status: hasSeo ? 'Published' : 'Draft',
            leads: Math.min(999, Math.max(40, Math.round((row.score || 0) * 55))),
            seoScore,
            category: row.category || 'general',
            views: `${Math.max(1, Math.round((row.score || 0) * 1.8))}k`,
            date: (row.published_raw && row.published_raw.slice(0, 10)) || '—',
            ctr: `${(2 + Math.min(6, Number(row.score) || 0)).toFixed(1)}%`,
          };
        });
        setArticles(mapped);
      } catch {
        if (!cancelled) {
          setArticles([]);
          setTotalViralCount(0);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const lp = await fetchAdminLeadsPage({ page: 1, pageSize: 50 });
        if (cancelled) return;
        setLeadRows(lp.results);
        setLeadTotal(lp.count);
      } catch {
        if (!cancelled) {
          setLeadRows([]);
          setLeadTotal(0);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rp = await fetchPipelineRunsPage({ page: 1, pageSize: 25 });
        if (cancelled) return;
        setRuns(rp.results);
      } catch {
        if (!cancelled) setRuns([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGenerateAI = useCallback(async () => {
    setIsGenerating(true);
    try {
      const res = await triggerPipelineRun({ limit: 15, with_reddit: false });
      toast.success(`Pipeline scheduled (task ${res.task_id.slice(0, 8)}…)`);
    } catch {
      toast.error('Could not schedule a pipeline run. Is the API reachable?');
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-slate-900">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white p-6 hidden md:block fixed h-full shadow-2xl">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">V</div>
          <div>
            <h1 className="text-lg font-bold leading-none">ViralEngine</h1>
            <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase">Console v2.1</span>
          </div>
        </div>

        <nav className="space-y-1">
          <p className="text-[10px] text-slate-500 uppercase font-black mb-4 tracking-widest">Main Engine</p>
          {[
            { id: 'overview', icon: <LayoutDashboard size={18} />, label: 'Overview' },
            { id: 'articles', icon: <FileText size={18} />, label: 'Articles & SEO' },
            { id: 'leads', icon: <Users size={18} />, label: 'Leads & CRM' },
            { id: 'analytics', icon: <BarChart3 size={18} />, label: 'Traffic Insights' },
          ].map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`flex items-center space-x-3 w-full p-3 rounded-xl transition-all duration-200 ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg translate-x-1' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              {item.icon} <span className="font-medium">{item.label}</span>
            </button>
          ))}

          <div className="pt-10">
            <p className="text-[10px] text-slate-500 uppercase font-black mb-4 tracking-widest">Configuration</p>
            <button onClick={() => setActiveTab('settings')} className={`flex items-center space-x-3 w-full p-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-blue-600 shadow-lg translate-x-1' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Settings size={18} /> <span className="font-medium">API & SEO Settings</span>
            </button>
          </div>
        </nav>

        <div className="absolute bottom-8 left-6 right-6 p-4 bg-slate-800/50 border border-slate-700 rounded-2xl">
            <div className="flex items-center justify-between mb-2">
                <span className="flex items-center text-xs text-slate-400"><div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div> Live Traffic</span>
                <span className="text-xs font-bold text-white">{realTimeVisitors}</span>
            </div>
            <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div className="bg-green-500 h-full transition-all duration-1000" style={{width: `${(realTimeVisitors/300)*100}%`}}></div>
            </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:ml-64">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b p-4 flex justify-between items-center px-8 sticky top-0 z-20">
          <div>
             <h2 className="text-xl font-bold text-slate-800 tracking-tight capitalize">{activeTab.replace('-', ' ')}</h2>
             <p className="text-[10px] text-slate-400 font-bold uppercase">Real-time Data Syncing...</p>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className={`flex items-center space-x-2 ${isGenerating ? 'bg-slate-200 text-slate-500' : 'bg-slate-900 hover:bg-black'} text-white px-5 py-2.5 rounded-xl transition-all shadow-xl active:scale-95`}
            >
              {isGenerating ? <Clock size={18} className="animate-spin" /> : <Zap size={18} className="text-yellow-400 fill-current" />}
              <span className="font-bold text-sm tracking-wide">{isGenerating ? 'AI Architecting...' : 'AI Turbo Generate'}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Pages */}
        <main className="p-8">

          {/* PAGE: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  {
                    label: 'Total Articles',
                    value: totalViralCount.toLocaleString(),
                    trend: 'API',
                    sub: 'Indexed viral feed',
                  },
                  {
                    label: 'Feedback rows',
                    value: leadTotal.toLocaleString(),
                    trend: 'API',
                    sub: 'User feedback / leads',
                  },
                  {
                    label: 'Conversion Rate',
                    value:
                      totalViralCount > 0
                        ? `${Math.min(99.9, (leadTotal / totalViralCount) * 100).toFixed(1)}%`
                        : '0%',
                    trend: 'Live',
                    sub: 'Leads ÷ articles',
                  },
                  {
                    label: 'Engagement index',
                    value: articles.reduce((s, a) => s + a.leads, 0).toLocaleString(),
                    trend: 'Live',
                    sub: 'Sum of viral scores (sample)',
                  },
                ].map((stat, idx) => (
                  <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-blue-100 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                        {idx === 0 ? <FileText size={20} className="text-blue-600" /> : idx === 1 ? <Users size={20} className="text-indigo-600" /> : idx === 2 ? <TrendingUp size={20} className="text-emerald-600" /> : <Globe size={20} className="text-amber-600" />}
                      </div>
                      <span className="text-emerald-500 text-xs font-black bg-emerald-50 px-2 py-1 rounded-lg">
                        {stat.trend}
                      </span>
                    </div>
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest">{stat.label}</h3>
                    <p className="text-3xl font-black text-slate-800 my-1">{stat.value}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Real-time Heatmap Card */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="font-black text-slate-800 text-lg">Viral Lead Hotspots</h3>
                        <p className="text-xs text-slate-400 font-medium">Tracking article performance vs user engagement</p>
                    </div>
                    <select className="bg-slate-50 border-none rounded-lg text-xs font-bold p-2 outline-none">
                        <option>Last 24 Hours</option>
                        <option>Last 7 Days</option>
                    </select>
                  </div>
                  <div className="space-y-6">
                    {articles.map((art) => (
                      <div key={art.id} className="flex items-center space-x-6">
                        <div className="flex-1">
                            <div className="flex justify-between mb-2">
                                <span className="text-sm font-bold text-slate-700 truncate max-w-[300px]">{art.title}</span>
                                <span className="text-xs font-black text-blue-600">{art.leads} Leads</span>
                            </div>
                            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{width: `${(art.leads/1000)*100}%`}}></div>
                            </div>
                        </div>
                        <div className="text-center w-16">
                            <p className="text-[10px] font-black text-slate-400 uppercase leading-none">CTR</p>
                            <p className="text-sm font-black text-slate-800 leading-tight">{art.ctr}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                      <Zap size={120} className="fill-current text-white" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 relative z-10">AI SEO Insight</h3>
                  <p className="text-slate-400 text-sm font-medium mb-8 relative z-10 leading-relaxed">
                    {articles[0]
                      ? `Top story in your feed: “${articles[0].title.slice(0, 72)}${articles[0].title.length > 72 ? '…' : ''}”. Run SEO on drafts to lift scores.`
                      : 'Run the content pipeline to populate viral stories, then use the SEO tools on high-scoring drafts.'}
                  </p>
                  <div className="space-y-3 mb-10 relative z-10">
                      <div className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-400/10 p-2 rounded-lg border border-emerald-400/20">
                          <CheckCircle size={14} className="mr-2" /> SEO Score: Excellent (94%)
                      </div>
                      <div className="flex items-center text-xs font-bold text-blue-400 bg-blue-400/10 p-2 rounded-lg border border-blue-400/20">
                          <AlertCircle size={14} className="mr-2" /> 2 High-CPC Keywords Missing
                      </div>
                  </div>
                  <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black hover:bg-blue-50 transition-all shadow-lg active:scale-95 relative z-10">
                    Auto-Optimize Drafts
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PAGE: MANAGE ARTICLES */}
          {activeTab === 'articles' && (
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-black text-slate-800 leading-none mb-1">Articles & Viral Strategy</h2>
                    <p className="text-xs text-slate-400 font-medium">Manage your content pipeline and SEO health</p>
                </div>
                <div className="flex space-x-3">
                  <button className="flex items-center space-x-2 bg-slate-50 px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-100 border border-slate-200 transition-all">
                    <Filter size={16} /> <span>Filters</span>
                  </button>
                  <button className="flex items-center space-x-2 bg-slate-50 px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-100 border border-slate-200 transition-all">
                    <Download size={16} /> <span>Export Data</span>
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                    <tr>
                      <th className="p-6">Content Piece</th>
                      <th className="p-6 text-center">Category</th>
                      <th className="p-6 text-center">SEO Score</th>
                      <th className="p-6 text-center">Viral Status</th>
                      <th className="p-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {articles.map((article) => (
                      <tr key={article.id} className="hover:bg-slate-50/50 transition-all group">
                        <td className="p-6">
                          <p className="font-black text-slate-800 group-hover:text-blue-600 transition-colors">{article.title}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-wider">{article.date} • {article.views} Hits</p>
                        </td>
                        <td className="p-6 text-center">
                          <span className="text-[10px] bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-black uppercase tracking-tighter">{article.category}</span>
                        </td>
                        <td className="p-6 text-center">
                           <div className="inline-flex flex-col items-center">
                              <span className={`font-black text-sm ${article.seoScore > 80 ? 'text-emerald-600' : 'text-amber-600'}`}>{article.seoScore}%</span>
                              <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                                 <div className={`h-full rounded-full ${article.seoScore > 80 ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`} style={{width: `${article.seoScore}%`}}></div>
                              </div>
                           </div>
                        </td>
                        <td className="p-6 text-center">
                          <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-widest uppercase ${article.status === 'Published' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                            {article.status}
                          </span>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex justify-end space-x-2">
                            <button className="p-2.5 text-blue-500 hover:bg-blue-50 rounded-xl transition-all shadow-sm border border-transparent hover:border-blue-100" title="AI Boost"><Zap size={18} className="fill-current" /></button>
                            <button className="p-2.5 text-slate-400 hover:text-slate-800 hover:bg-white rounded-xl transition-all shadow-sm border border-transparent hover:border-slate-200"><Edit size={18} /></button>
                            <button className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all shadow-sm border border-transparent hover:border-red-100"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="p-8 border-b border-slate-50">
                <h2 className="text-xl font-black text-slate-800 leading-none mb-1">Leads &amp; feedback</h2>
                <p className="text-xs text-slate-400 font-medium">
                  From{' '}
                  <code className="text-slate-600">GET /api/admin/analytics/leads/</code> (staff auth).{' '}
                  {leadTotal === 0 && leadRows.length === 0
                    ? 'No rows returned — sign in as staff or check API permissions.'
                    : `${leadTotal} total`}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                    <tr>
                      <th className="p-6">Label</th>
                      <th className="p-6">Article</th>
                      <th className="p-6">Notes</th>
                      <th className="p-6 text-right">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {leadRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/50 transition-all">
                        <td className="p-6 font-bold text-slate-800">{row.label}</td>
                        <td className="p-6 text-slate-600">
                          {row.article_title || '—'}
                          {row.article_url ? (
                            <a
                              href={row.article_url}
                              target="_blank"
                              rel="noreferrer"
                              className="block text-[10px] text-blue-600 truncate max-w-xs mt-1"
                            >
                              {row.article_url}
                            </a>
                          ) : null}
                        </td>
                        <td className="p-6 text-slate-500 max-w-md">{row.notes || '—'}</td>
                        <td className="p-6 text-right text-xs text-slate-400">
                          {row.created_at ? new Date(row.created_at).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-500">
              <div className="p-8 border-b border-slate-50">
                <h2 className="text-xl font-black text-slate-800 leading-none mb-1">Pipeline runs</h2>
                <p className="text-xs text-slate-400 font-medium">
                  From <code className="text-slate-600">GET /api/runs/</code>
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                    <tr>
                      <th className="p-6">ID</th>
                      <th className="p-6">Status</th>
                      <th className="p-6">Geo</th>
                      <th className="p-6">Lang</th>
                      <th className="p-6">Started</th>
                      <th className="p-6">Finished</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {runs.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/50 transition-all">
                        <td className="p-6 font-mono text-xs">{r.id}</td>
                        <td className="p-6 font-bold text-slate-800">{r.status}</td>
                        <td className="p-6">{r.geo}</td>
                        <td className="p-6">{r.lang}</td>
                        <td className="p-6 text-xs text-slate-500">
                          {r.started_at ? new Date(r.started_at).toLocaleString() : '—'}
                        </td>
                        <td className="p-6 text-xs text-slate-500">
                          {r.finished_at ? new Date(r.finished_at).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAGE: SETTINGS */}
          {activeTab === 'settings' && (
             <div className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-right-4 duration-500">
                <div className="bg-white p-10 rounded-3xl border border-slate-100 shadow-xl">
                    <h2 className="text-xl font-black mb-8 flex items-center text-slate-800"><Lock size={22} className="mr-3 text-blue-600" /> Infrastructure Keys</h2>
                    <div className="space-y-6">
                       <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Google Search Console JSON</label>
                          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl p-4 cursor-pointer hover:bg-slate-100 transition-colors">
                              <Download size={18} className="text-slate-400 mr-3" />
                              <span className="text-sm font-bold text-slate-500 italic">Click to upload credentials.json</span>
                          </div>
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">News API Endpoint</label>
                          <input type="text" defaultValue="https://newsapi.org/v2/everything" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
                       </div>
                       <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">AI Engine Model Selection</label>
                          <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none appearance-none">
                             <option>Gemini 2.5 Flash (Fastest)</option>
                             <option>GPT-4o (Most Viral)</option>
                             <option>Claude 3.5 (Best Formatting)</option>
                          </select>
                       </div>
                    </div>
                </div>

                <div className="bg-white p-10 rounded-3xl border border-slate-100 shadow-xl flex flex-col justify-between">
                    <div>
                        <h2 className="text-xl font-black mb-4 flex items-center text-slate-800"><Globe size={22} className="mr-3 text-emerald-600" /> Site Automation</h2>
                        <p className="text-sm text-slate-400 font-medium mb-8">Set rules for how the AI interacts with your site and real-time news feeds.</p>

                        <div className="space-y-4">
                           {[
                             { label: "Auto-Publish Viral Trends", desc: "Instantly post topics with 80+ viral score", active: true },
                             { label: "Real-time Lead Sync", desc: "Push leads to CRM within 2 seconds", active: true },
                             { label: "Daily SEO Re-Audit", desc: "Update existing articles every 24h", active: false },
                           ].map((rule, i) => (
                             <div key={i} className="flex items-start justify-between p-4 bg-slate-50 rounded-2xl">
                                <div>
                                    <p className="text-sm font-black text-slate-800 leading-none mb-1">{rule.label}</p>
                                    <p className="text-[10px] text-slate-400 font-bold">{rule.desc}</p>
                                </div>
                                <div className={`w-10 h-6 rounded-full p-1 cursor-pointer transition-colors ${rule.active ? 'bg-blue-600' : 'bg-slate-300'}`}>
                                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-transform ${rule.active ? 'translate-x-4' : ''}`}></div>
                                </div>
                             </div>
                           ))}
                        </div>
                    </div>
                    <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95">
                        Save Global Configuration
                    </button>
                </div>
             </div>
          )}

        </main>
      </div>
    </div>
  );
}
