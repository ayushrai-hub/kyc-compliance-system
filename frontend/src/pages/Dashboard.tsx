import { useState, useEffect } from "react";
import { ShieldCheck, Target, AlertTriangle, FileText, Activity } from "lucide-react";
import { api, endpoints, DocumentData } from "../api";
import { Link } from "react-router-dom";

export function Dashboard() {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get<DocumentData[]>(endpoints.documents);
      setDocs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const processedCount = docs.filter(d => d.status === 'COMPLETED').length;
  const failedCount = docs.filter(d => d.status === 'FAILED' || d.status === 'REJECTED' || !d.is_valid).length;
  const inProgressCount = docs.filter(d => d.status === 'PROCESSING' || d.status === 'UPLOADED').length;
  const totalCount = docs.length;

  return (
    <div className="p-8 pb-20 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-500">
      <header className="mb-10">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">Compliance Overview</h1>
        <p className="text-white/50 mt-1">Real-time surveillance of KYC ingestion logic</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard title="Total Docs Ingested" value={totalCount} icon={<FileText className="text-blue-400" />} />
        <StatCard title="Fully Compliant" value={processedCount} icon={<ShieldCheck className="text-emerald-400" />} trend="+12% this week" />
        <StatCard title="Needs Remediation" value={failedCount} icon={<AlertTriangle className="text-amber-400" />} alert />
        <StatCard title="In Processing queue" value={inProgressCount} icon={<Activity className="text-purple-400" />} />
      </div>

      <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-6 backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Recent Ingestions
          </h2>
          <Link to="/review" className="text-sm text-primary hover:text-primary/80 transition-colors">
            View All Engine Results
          </Link>
        </div>

        {loading ? (
          <div className="animate-pulse flex flex-col gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-white/[0.03] rounded-xl flex items-center px-4">
                <div className="w-10 h-10 bg-white/[0.05] rounded-lg mr-4" />
                <div className="h-4 bg-white/[0.05] rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {docs.slice(-5).reverse().map(doc => (
              <div key={doc.id} className="group overflow-hidden rounded-xl border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04] transition-all p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-2.5 rounded-lg ${doc.is_valid && doc.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : doc.status === 'PROCESSING' || doc.status === 'UPLOADED' ? 'bg-blue-500/10 text-blue-400 animate-pulse' : 'bg-red-500/10 text-red-500'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-medium text-white/90 group-hover:text-white transition-colors">{doc.filename}</div>
                    <div className="text-xs text-white/50">{doc.document_type || 'Unclassified'} • {new Date(doc.created_at).toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={doc.status} isValid={doc.is_valid} />
                  <Link to={`/review/${doc.id}`} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-sm font-medium rounded-lg transition-colors border border-white/5">
                    Inspect
                  </Link>
                </div>
              </div>
            ))}
            {docs.length === 0 && (
              <div className="text-center text-white/50 py-10">No documents processed yet.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, alert }: { title: string, value: number | string, icon: React.ReactNode, trend?: string, alert?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-white/[0.02] border p-6 rounded-2xl backdrop-blur-md transition-colors ${alert ? 'border-amber-500/30 bg-amber-500/5' : 'border-white/[0.05]'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white/[0.05] rounded-xl ring-1 ring-white/10">
          {icon}
        </div>
        {trend && <div className="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">{trend}</div>}
      </div>
      <div>
        <div className="text-3xl font-bold mb-1">{value}</div>
        <div className="text-sm text-white/50">{title}</div>
      </div>
      {/* Decorative gradient */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none" />
    </div>
  );
}

export function StatusBadge({ status, isValid }: { status: string, isValid: boolean }) {
  if (status === 'COMPLETED') {
    if (isValid) return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Compliant</span>;
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">Remediation Req.</span>;
  }
  if (status === 'PROCESSING') return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse">Running OCR</span>;
  if (status === 'FAILED') return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">Failed Extract</span>;
  if (status === 'UPLOADED') return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-white/70 border border-white/20">Enqueued</span>;
  return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-white/70 border border-white/20">{status}</span>;
}
