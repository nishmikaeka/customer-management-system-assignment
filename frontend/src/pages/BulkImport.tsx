import { useState, useRef } from 'react';
import { Upload, Download, XCircle, FileSpreadsheet, Activity, CheckCircle2, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { customerApi } from '../services/api';
import type { BulkImportResult } from '../types/customer';

export default function BulkImport() {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<BulkImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    if (!f) return;
    const valid = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                   'application/vnd.ms-excel'];
    if (!valid.includes(f.type) && !f.name.endsWith('.xlsx') && !f.name.endsWith('.xls')) {
      toast.error('Please upload an Excel file (.xlsx or .xls)');
      return;
    }
    setFile(f);
    setResult(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await customerApi.bulkImport(file);
      setResult(res.data);
      if (res.data.failedCount === 0) {
        toast.success(`Successfully processed ${res.data.totalRows} rows!`);
      } else {
        toast.error(`${res.data.failedCount} rows failed. Check logs for details.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const res = await customerApi.downloadTemplate();
      const url = window.URL.createObjectURL(new Blob([res.data as any]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'customer_import_template.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (_) {}
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="page-header shrink-0 flex-col sm:flex-row items-start sm:items-center gap-4">
        <div>
          <h1>Bulk Data Import</h1>
          <p>Sync thousands of customers instantly via Excel</p>
        </div>
        <button className="btn btn-secondary w-full sm:w-auto justify-center" onClick={downloadTemplate}>
          <Download size={16} /> Download Template
        </button>
      </div>

      <div className="page-body flex flex-col lg:flex-row flex-1 gap-10 overflow-hidden pt-2">
        {/* Main Panel */}
        <div className="flex-1 space-y-8 overflow-y-auto pr-4">
          <div className="card bg-orange-50/30 border-orange-100">
            <div className="section-title text-orange-600">How it works</div>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex gap-3"><CheckCircle2 size={16} className="text-orange-500 shrink-0 mt-0.5" /> <span>Download the official template and fill in data.</span></li>
              <li className="flex gap-3"><CheckCircle2 size={16} className="text-orange-500 shrink-0 mt-0.5" /> <span><b>NIC-based Sync:</b> If a NIC exists, the record is updated; otherwise created.</span></li>
              <li className="flex gap-3"><CheckCircle2 size={16} className="text-orange-500 shrink-0 mt-0.5" /> <span>Upload files up to 50MB (approximately 100,000+ rows).</span></li>
            </ul>
          </div>

          <div
            className={`upload-zone ${dragging ? 'dragging' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls"
              style={{ display: 'none' }}
              onChange={(e) => e.target.files && handleFile(e.target.files[0])}
            />
            {file ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileSpreadsheet size={32} />
                </div>
                <div className="font-bold text-lg">{file.name}</div>
                <div className="text-muted text-sm">
                  {(file.size / 1024).toFixed(1)} KB · Ready to sync
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Upload size={32} />
                </div>
                <div className="font-bold text-lg">Drop Excel file here</div>
                <div className="text-muted text-sm mt-1">or click to browse your files</div>
              </div>
            )}
          </div>

          {file && !result && (
            <button className="btn btn-primary w-full h-14 text-lg shadow-xl shadow-orange-100" disabled={loading} onClick={handleImport}>
              {loading ? (
                <>
                  <div className="spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full mr-2" />
                  Syncing Database...
                </>
              ) : (
                <>
                  <Activity size={20} className="mr-2" />
                  Commence Bulk Import
                </>
              )}
            </button>
          )}

          {result && (
            <div className="card border-gray-100 shadow-sm">
              <div className="section-title">Summary Statistics</div>
              <div className="grid-3 mb-10">
                <div className="bg-gray-50 p-6 rounded-2xl text-center border border-gray-100">
                  <div className="text-3xl font-black text-gray-900">{result.totalRows}</div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Total Processed</div>
                </div>
                <div className="bg-green-50/50 p-6 rounded-2xl text-center border border-green-100">
                  <div className="text-3xl font-black text-green-600">{result.successCount}</div>
                  <div className="text-xs font-bold text-green-400 uppercase tracking-widest mt-1">Successful</div>
                </div>
                <div className="bg-red-50/50 p-6 rounded-2xl text-center border border-red-100">
                  <div className="text-3xl font-black text-red-600">{result.failedCount}</div>
                  <div className="text-xs font-bold text-red-400 uppercase tracking-widest mt-1">Failed Rows</div>
                </div>
              </div>

              {result.errors && result.errors.length > 0 && (
                <div className="space-y-4">
                  <div className="section-title text-red-600 flex items-center gap-2">
                    <XCircle size={14} /> Validation Errors
                  </div>
                  <div className="log-window max-h-60 overflow-y-auto bg-gray-900 text-red-400 p-6 rounded-2xl font-mono text-xs leading-relaxed border border-gray-800">
                    {result.errors.map((err, i) => (
                      <div key={i} className="mb-2">
                        <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span>
                        {err}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Side Panel: Activity Logs */}
        <div className="hidden lg:flex flex-col w-[380px] bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History size={18} className="text-orange-600" />
              <h3 className="font-bold text-sm uppercase tracking-wider">Exception & Change Log</h3>
            </div>
            {result?.logs && (
              <span className="badge badge-orange">{result.logs.length} Warnings/Updates</span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white custom-scrollbar">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                <History size={48} className="mb-4 text-gray-300" strokeWidth={1} />
                <p className="text-sm font-medium">Significant events will appear here <br/> (Updates & Merges)</p>
              </div>
            ) : result.logs.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 size={32} className="text-green-500 mx-auto mb-3" />
                <p className="text-sm font-bold text-gray-800">Clean Import</p>
                <p className="text-[11px] text-muted">All rows were processed as unique new entries.</p>
              </div>
            ) : (
              <>
                <div className="bg-orange-50 p-4 rounded-xl mb-4">
                  <p className="text-[11px] text-orange-800 leading-relaxed font-medium">
                    <b>Attention:</b> Review the rows below. Some data was merged or overwritten. Please manually find and update those if needed to ensure accuracy.
                  </p>
                </div>
                {result.logs.map((log, i) => (
                  <div key={i} className="text-[12px] flex gap-3 group animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-200 mt-1.5 shrink-0 group-hover:bg-orange-500 transition-colors" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-600">
                        {log}
                      </p>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
