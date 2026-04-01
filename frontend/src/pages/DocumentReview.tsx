import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api, endpoints, DocumentData, AuditLog } from "../api";
import { StatusBadge } from "./Dashboard";
import { Database, Eye, ShieldAlert, History, UserCheck, AlertTriangle, Fingerprint, Edit3 } from "lucide-react";

export function DocumentReview() {
  const { id } = useParams<{ id?: string }>();
  return id ? <DocumentDetail id={parseInt(id, 10)} /> : <DocumentList />;
}

function DocumentList() {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDocs = async () => {
    try {
      const { data } = await api.get<DocumentData[]>(endpoints.documents);
      setDocs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
    const intv = setInterval(fetchDocs, 5000);
    return () => clearInterval(intv);
  }, []);

  return (
    <div className="p-8 pb-20 max-w-7xl mx-auto animate-in fade-in duration-500">
      <header className="mb-8 border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold flex items-center gap-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent w-max">
          <Database className="w-8 h-8 text-blue-400" />
          Document Inventory
        </h1>
        <p className="text-white/50 mt-2">Historical archive of ingested KYC artifacts and NLP classifications.</p>
      </header>
      
      <div className="bg-white/[0.02] border border-white/[0.05] rounded-tl-2xl rounded-tr-2xl backdrop-blur-md overflow-hidden ring-1 ring-white/5 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-white/50 uppercase text-xs tracking-wider border-b border-white/10">
                <th className="py-4 px-6 font-medium">Identifier</th>
                <th className="py-4 px-6 font-medium">Prediction</th>
                <th className="py-4 px-6 font-medium">NLP Entities</th>
                <th className="py-4 px-6 font-medium">Current Status</th>
                <th className="py-4 px-6 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {docs.slice().reverse().map((doc) => (
                <tr key={doc.id} className="hover:bg-white/[0.03] transition-colors group">
                  <td className="py-4 px-6">
                    <div className="font-medium text-white/90 group-hover:text-white transition">{doc.filename}</div>
                    <div className="text-xs text-white/40 mt-1">ID: #SYS-{doc.id.toString().padStart(6, '0')}</div>
                  </td>
                  <td className="py-4 px-6">
                    {doc.document_type ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-indigo-500/10 text-indigo-300 rounded-md border border-indigo-500/20">
                        <Fingerprint className="w-3.5 h-3.5" />
                        {doc.document_type}
                      </span>
                    ) : (
                      <span className="text-white/30 text-xs italic">Awaiting AI/OCR</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex -space-x-2">
                      {doc.entities && doc.entities.slice(0,3).map((e, idx) => (
                        <div key={idx} className="w-7 h-7 rounded-full bg-white/10 ring-2 ring-[#050505] flex items-center justify-center text-[10px] font-bold title={e.entity_type} relative group/icon">
                          {e.entity_type.substring(0,2)}
                          <div className="absolute -top-8 bg-black border border-white/10 text-white text-xs px-2 py-1 rounded hidden group-hover/icon:block z-50 whitespace-nowrap">
                            {e.entity_type}
                          </div>
                        </div>
                      ))}
                      {doc.entities && doc.entities.length > 3 && (
                        <div className="w-7 h-7 rounded-full bg-white/5 ring-2 ring-[#050505] flex items-center justify-center text-[10px] font-bold text-white/50 text-wrap whitespace-nowrap overflow-hidden text-clip text-ellipsis cursor-default">
                          +{doc.entities.length - 3}
                        </div>
                      )}
                      {!doc.entities?.length && <span className="text-white/30 text-xs">—</span>}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <StatusBadge status={doc.status} isValid={doc.is_valid} />
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Link to={`/review/${doc.id}`} className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white text-sm font-medium rounded-lg transition-colors border border-white/5 hover:border-white/20 shadow-sm">
                      <Eye className="w-4 h-4" /> Inspect
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {docs.length === 0 && !loading && (
             <div className="text-center py-20 text-white/40">Repository is currently empty.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function DocumentDetail({ id }: { id: number }) {
  const [doc, setDoc] = useState<DocumentData | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [overrideModal, setOverrideModal] = useState(false);
  const [oType, setOType] = useState("");
  const [oStatus, setOStatus] = useState("COMPLETED");

  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      // Find from documents array since there is no GET /document/{id} endpoint
      const { data } = await api.get<DocumentData[]>(endpoints.documents);
      const found = data.find((d: DocumentData) => d.id === id);
      setDoc(found || null);

      if (found) {
        setOType(found.document_type || "");
        setOStatus(found.status || "COMPLETED");
      }

      const logRes = await api.get<AuditLog[]>(endpoints.audit(id));
      setLogs(logRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
    const i = setInterval(fetchDetail, 5000);
    return () => clearInterval(i);
  }, [id]);

  const submitOverride = async () => {
    try {
      await api.post(`${endpoints.override(id)}?new_status=${oStatus}&doc_type=${oType}`);
      setOverrideModal(false);
      fetchDetail();
    } catch (e) {
      console.error(e);
      alert("Override failed");
    }
  }

  if (loading && !doc) return <div className="p-10 animate-pulse text-white/50 text-center">Loading Inspection Data...</div>;
  if (!doc) return <div className="p-10 text-center text-red-400">Target document not found in Vault.</div>;

  return (
    <div className="p-8 pb-32 max-w-7xl mx-auto animate-in slide-in-from-right-8 duration-500">
      <Link to="/review" className="text-white/40 hover:text-white transition-colors text-sm font-medium mb-6 inline-flex items-center gap-2">
        {"←"} Back to Registry
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 pb-6 border-b border-white/10 gap-4">
        <div>
          <h1 className="text-4xl font-black bg-gradient-to-r gap-3 flex items-center from-white to-white/70 bg-clip-text text-transparent">
            Inspector View: {doc.filename}
          </h1>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-white/40 font-mono bg-white/5 px-2 py-0.5 rounded text-xs border border-white/10">SYS_ID: {doc.id}</span>
            <span className="text-white/40 text-xs">Ingested {new Date(doc.created_at).toLocaleString()}</span>
            <StatusBadge status={doc.status} isValid={doc.is_valid} />
          </div>
        </div>
        <button 
          onClick={() => setOverrideModal(true)}
          className="px-4 py-2 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:text-purple-300 transition border border-purple-500/30 rounded-lg flex items-center gap-2 font-semibold text-sm shadow-[0_0_15px_rgba(168,85,247,0.2)]">
          <Edit3 className="w-4 h-4" />
          Operator Override
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main PII display */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white/[0.02] border border-white/[0.05] p-6 rounded-2xl backdrop-blur-md relative overflow-hidden ring-1 ring-white/5">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 blur-[50px] rounded-full pointer-events-none" />
            
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-white/90">
              <ShieldAlert className="text-blue-400" /> Presidio PII Engine Extraction
            </h2>

            {doc.entities && doc.entities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {doc.entities.map(e => (
                  <div key={e.id} className="bg-black/30 border border-white/5 rounded-xl p-4 flex flex-col hover:border-white/10 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-xs font-bold font-mono text-blue-300 bg-blue-500/10 px-2 py-1 rounded shadow-inner tracking-wider">
                         {e.entity_type}
                       </span>
                       {e.confidence && <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono border border-emerald-500/20">CONF: {parseFloat(e.confidence).toFixed(2)}</span>}
                    </div>
                    <div className="mt-2 text-lg text-white font-mono truncate">{e.entity_value_masked || "*****MASKED*****"}</div>
                  </div>
                ))}
              </div>
            ) : (
                <div className="text-center py-10 bg-black/20 rounded-xl border border-white/5 border-dashed">
                  <UserCheck className="w-10 h-10 text-white/20 mx-auto mb-3" />
                  <p className="text-white/40">No Protected Information Identified</p>
                </div>
            )}
          </div>

          {!doc.is_valid && doc.status === 'COMPLETED' && (
             <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl flex items-start gap-4 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
               <AlertTriangle className="text-red-400 w-8 h-8 flex-shrink-0" />
               <div>
                  <h3 className="text-red-400 font-bold text-lg">Compliance Validation Failure</h3>
                  <p className="text-white/70 text-sm mt-1 mb-3">The AI engine determined missing mandatory criteria required for {doc.document_type || "this document"}. Standard operating procedure requires manual operator intervention or document rejection.</p>
               </div>
             </div>
          )}

        </div>

        {/* Audit Trail sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white/[0.015] border border-white/[0.05] p-6 rounded-2xl backdrop-blur-md sticky top-6 shadow-2xl">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
              <History className="text-purple-400" /> Lifecycle Audit Trail
            </h2>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
               {logs.map((log) => (
                 <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                   <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-[#050505] bg-purple-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 -ml-2.5 z-10"></div>
                   <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-white/5 hover:bg-white/10 border border-white/5 p-4 rounded-xl shadow-lg transition ml-4 md:ml-0 font-sans text-sm hover:ring-1 hover:ring-purple-500/30 text-left">
                     <div className="flex items-center justify-between mb-1">
                        <span className={`font-bold text-xs ${log.status === 'SUCCESS' ? 'text-emerald-400' : log.status === 'FAILURE' ? 'text-red-400' : 'text-blue-400'}`}>{log.action}</span>
                     </div>
                     <time className="text-[10px] uppercase tracking-wide text-white/40 bg-black/40 px-1.5 py-0.5 inline-block rounded font-mono mt-1 mb-2">{new Date(log.created_at).toLocaleString()}</time>
                     <p className="text-white/80 text-xs break-words">{log.details || log.status}</p>
                   </div>
                 </div>
               ))}
               {!logs.length && <div className="text-center text-white/30 italic text-sm py-4 relative z-10 w-full">Audit ledger pending initialization...</div>}
            </div>
          </div>
        </div>
      </div>

      {overrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl scale-in-95 duration-200">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-purple-400"><ShieldAlert /> Override Categorization</h2>
            <p className="text-white/50 text-sm mb-6 pb-4 border-b border-white/10">Authorized operators only. Overrides will be inscribed immutably into the compliance ledger.</p>
            
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-xs uppercase font-bold text-white/50 mb-1.5 block">Target Document Type</label>
                <input value={oType} onChange={e => setOType(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition font-mono text-sm" placeholder="e.g. IN_PAN, IN_AADHAAR" />
              </div>
              <div>
                <label className="text-xs uppercase font-bold text-white/50 mb-1.5 block">Force Status Toggle</label>
                <select value={oStatus} onChange={e => setOStatus(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition appearance-none">
                  <option value="COMPLETED" className="bg-[#111]">COMPLETED (Mark Verified)</option>
                  <option value="REJECTED" className="bg-[#111]">REJECTED (Invalid / Fraudulent)</option>
                  <option value="FAILED" className="bg-[#111]">FAILED (OCR Unreadable)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
               <button onClick={() => setOverrideModal(false)} className="px-5 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition text-sm font-semibold">Cancel</button>
               <button onClick={submitOverride} className="px-5 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition text-sm font-bold shadow-[0_0_15px_rgba(168,85,247,0.4)]">Enforce Override</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
