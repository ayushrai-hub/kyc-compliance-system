import React, { useState, useRef } from "react";
import { UploadCloud, CheckCircle, FileUp, AlertCircle, RefreshCw } from "lucide-react";
import { api, endpoints } from "../api";
import { useNavigate } from "react-router-dom";

export function UploadCenter() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"IDLE" | "UPLOADING" | "SUCCESS" | "ERROR">("IDLE");
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setStatus("IDLE");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setStatus("UPLOADING");
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post(endpoints.upload, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setStatus("SUCCESS");
      setTimeout(() => {
        navigate(`/review/${response.data.id}`);
      }, 1500);
    } catch (err: any) {
      setStatus("ERROR");
      setErrorMsg(err.response?.data?.detail || err.message || "Failed to upload document.");
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto h-full flex flex-col justify-center animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r gap-2 flex items-center justify-center from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          <UploadCloud className="w-10 h-10 text-blue-400" /> Secure Ingestion
        </h1>
        <p className="text-white/50 mt-4 text-lg max-w-xl mx-auto">Upload KYC documents containing PII data for real-time compliance checks via Presidio rules engine.</p>
      </div>

      <div className="bg-white/[0.02] border border-white/[0.08] backdrop-blur-2xl p-10 rounded-[2rem] shadow-2xl relative overflow-hidden">
        {/* Glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

        <div className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${file ? 'border-primary/50 bg-primary/5' : 'border-white/10 hover:border-white/20 hover:bg-white/5'}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              setFile(e.dataTransfer.files[0]);
              setStatus("IDLE");
            }
          }}
        >
          <input type="file" ref={inputRef} onChange={handleFileChange} className="hidden" accept="image/jpeg,image/png,application/pdf" />
          
          <div className="flex flex-col items-center gap-4">
            <div className={`p-4 rounded-full transition-all duration-500 ${file ? 'bg-primary/20 text-primary shadow-[0_0_20px_rgba(59,130,246,0.5)]' : 'bg-white/5 text-white/50'}`}>
              <FileUp className="w-10 h-10" />
            </div>
            
            {file ? (
              <div className="animate-in zoom-in duration-300">
                <p className="text-xl font-medium text-white mb-2">{file.name}</p>
                <p className="text-sm text-white/50">{(file.size / 1024 / 1024).toFixed(2)} MB • {file.type || 'Unknown Type'}</p>
              </div>
            ) : (
              <div>
                <p className="text-lg text-white mb-2 font-medium">Drag & drop your document</p>
                <p className="text-sm text-white/40 mb-6 max-w-xs mx-auto">Requires standard formats (PDF, JPG, PNG). Sensitive data will be redacted securely.</p>
                <button onClick={() => inputRef.current?.click()} className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/5 font-medium">
                  Browse Files
                </button>
              </div>
            )}
          </div>
        </div>

        {file && status !== "SUCCESS" && (
          <div className="mt-8 flex justify-center animate-in slide-in-from-bottom-4 duration-500">
            <button
              onClick={handleUpload}
              disabled={status === "UPLOADING"}
              className="flex items-center gap-2 px-8 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground rounded-xl font-bold shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"
            >
              {status === "UPLOADING" ? (
                <><RefreshCw className="w-5 h-5 animate-spin" /> Ingesting to Vault...</>
              ) : (
                <>Initiate Inspection Engine</>
              )}
            </button>
          </div>
        )}

        {status === "SUCCESS" && (
          <div className="mt-8 flex items-center justify-center text-emerald-400 gap-2 animate-in slide-in-from-bottom-4 bg-emerald-500/10 px-6 py-3 rounded-xl border border-emerald-500/20 w-max mx-auto">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">Ingestion Complete! Diverting to Audit...</span>
          </div>
        )}

        {status === "ERROR" && (
          <div className="mt-8 flex items-center justify-center text-red-400 gap-2 animate-in slide-in-from-bottom-4 bg-red-500/10 px-6 py-3 rounded-xl border border-red-500/20 w-max mx-auto">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}
