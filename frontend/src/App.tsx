
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import { ShieldCheck, UploadCloud, LayoutDashboard, Database, Activity } from "lucide-react";
import { Dashboard } from "./pages/Dashboard";
import { DocumentReview } from "./pages/DocumentReview";
import { UploadCenter } from "./pages/UploadCenter";

function Sidebar() {
  return (
    <aside className="w-64 border-r border-white/10 bg-black/40 backdrop-blur-xl hidden md:flex flex-col p-4 shadow-2xl h-full fixed inset-y-0 left-0">
      <div className="flex items-center gap-3 mb-8 mt-2 px-2">
        <div className="bg-primary/20 p-2 rounded-xl text-primary ring-1 ring-primary/50 shadow-[0_0_20px_rgba(59,130,246,0.5)]">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white leading-tight">Presidio KYC</h1>
          <p className="text-xs text-white/50">Enterprise Compliance</p>
        </div>
      </div>
      
      <nav className="flex-1 space-y-2">
        <NavLink to="/" className={({isActive}) => `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </NavLink>
        <NavLink to="/upload" className={({isActive}) => `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
          <UploadCloud className="w-5 h-5" />
          Upload Center
        </NavLink>
        <NavLink to="/review" className={({isActive}) => `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
          <Database className="w-5 h-5" />
          Document Review
        </NavLink>
      </nav>

      <div className="mt-auto p-4 bg-gradient-to-tr from-white/5 to-white/10 rounded-xl border border-white/10 flex items-center gap-3">
        <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
        <div className="text-sm">
          <div className="text-white font-medium">System Online</div>
          <div className="text-white/50 text-xs">All services operational</div>
        </div>
      </div>
    </aside>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#050505] text-white selection:bg-primary/30 flex font-sans overflow-hidden">
        {/* Background Gradients */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-50 mix-blend-screen" />
          <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] opacity-50 mix-blend-screen" />
        </div>

        <Sidebar />

        <main className="flex-1 md:ml-64 relative z-10 h-screen overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<UploadCenter />} />
            <Route path="/review" element={<DocumentReview />} />
            <Route path="/review/:id" element={<DocumentReview />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
