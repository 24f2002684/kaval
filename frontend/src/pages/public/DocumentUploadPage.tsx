import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Upload, FileText, ArrowRight, ArrowLeft, Loader2, Sparkles, Cpu } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { api } from '../../services/api';

export const DocumentUploadPage: React.FC = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');

  const handleFile = (selected: File) => {
    setFile(selected);
    setError('');
    if (selected.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(String(reader.result || ''));
      reader.readAsDataURL(selected);
    } else {
      setPreviewUrl('');
    }
  };

  const runExtraction = async (useSample = false) => {
    setExtracting(true);
    setError('');
    setProgress(25);

    try {
      const formData = new FormData();
      if (file && !useSample) {
        formData.append('document', file);
      } else {
        formData.append(
          'rawHintText',
          'TN Ration Card TN-CHN-0428-9914. Head: Meenakshi Sundaram (48F). Members: Sundaram Natarajan (52M, Spouse), Lakshmi Natarajan (75F, Mother), Karthik Sundaram (19M, Son). Address: No. 14 Gandhi Salai, Ram Nagar, Velachery, Chennai 600042.'
        );
      }

      setProgress(65);
      const res = await api.post<{
        fileName: string;
        mimeType: string;
        extracted: {
          provider: string;
          confidence: number;
          cardNumber: string;
          headName: string;
          addressText: string;
          members: Array<{ name: string; age: number; gender: 'Male' | 'Female' | 'Other'; relationship: string }>;
          note?: string;
        };
      }>('/households/ocr-extract', formData);

      setProgress(100);
      const ocrPayload = JSON.stringify({
        fileName: file ? file.name : 'sample_ration_card.jpg',
        fileType: file ? file.type : 'image/jpeg',
        previewUrl,
        extracted: res.extracted,
      });
      sessionStorage.setItem('octus_ocr_result', ocrPayload);
      sessionStorage.setItem('kaval_ocr_result', ocrPayload);
      navigate('/register/verify');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Extraction failed');
      setProgress(0);
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040914] bg-telemetry-grid bg-radial-telemetry py-10 px-4 sm:px-6 lg:px-8 selection:bg-[#0070FF] selection:text-white">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/register/onboarding" className="transition-transform hover:scale-105 duration-200">
            <BrandLogo subtitle="Document OCR" size="sm" />
          </Link>
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#0070FF]/15 text-[#38BDF8] border border-sky-400/30">
            Step 2 of 4: Family Card Ingestion
          </span>
        </div>

        <div className="telemetry-card rounded-2xl p-6 sm:p-8 shadow-glass-md space-y-6 animate-page-switch">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5D4]/80 to-transparent" />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Upload Ration Card or Family Smart Card</h1>
            <p className="text-xs sm:text-sm font-mono text-slate-300 mt-1">
              Neural OCR extracts member names, ages, and relationships automatically for verification in the next step.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/35 text-xs font-mono text-red-300">
              {error}
            </div>
          )}

          {/* Drag and drop zone with Specular Glow */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
            }}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all ${
              dragActive
                ? 'border-[#00E5D4] bg-[#00E5D4]/10 shadow-[0_0_24px_rgba(0,229,212,0.2)]'
                : 'border-sky-400/25 bg-[#060E1C]/80 hover:border-sky-400/50'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mx-auto mb-3.5 shadow-glass-sm">
              <Upload className="w-6 h-6 text-[#00E5D4]" />
            </div>
            <div className="text-sm font-bold text-white">
              Drag and drop your Ration / Family Smart Card here
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1">Accepts JPG, PNG, or PDF up to 8 MB</div>
            <label className="btn-telemetry mt-4 inline-block px-5 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold cursor-pointer shadow-[0_0_14px_rgba(0,112,255,0.4)]">
              Browse Device Storage
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFile(e.target.files[0]);
                }}
              />
            </label>
          </div>

          {/* Preview */}
          {file && (
            <div className="p-4 rounded-xl border border-sky-400/20 bg-[#060E1C] space-y-3 font-mono">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <FileText className="w-4 h-4 text-[#00E5D4]" />
                  <span>{file.name}</span>
                </div>
                <span className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
              {previewUrl ? (
                <img src={previewUrl} alt="Uploaded card preview" className="max-h-56 rounded-xl border border-sky-400/20 mx-auto" />
              ) : (
                <div className="p-4 rounded-xl bg-[#091526] border border-sky-400/15 text-xs text-slate-300 text-center">
                  PDF Staged for Neural Ingestion ({file.name})
                </div>
              )}
            </div>
          )}

          {extracting && (
            <div className="space-y-2.5 font-mono">
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span className="flex items-center gap-2 text-[#00E5D4]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#00E5D4]" />
                  Executing OCR Token Extraction...
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#060E1C] rounded-full overflow-hidden border border-sky-400/20 p-0.5">
                <div className="h-full rounded-full bg-gradient-to-r from-[#0070FF] to-[#00E5D4] transition-all duration-300 shadow-[0_0_12px_rgba(0,229,212,0.6)]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/register/onboarding')}
              className="btn-telemetry px-4 py-2.5 rounded-xl border border-sky-400/20 text-slate-300 text-xs font-mono font-semibold flex items-center gap-1.5 hover:bg-[#060E1C] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={extracting}
                onClick={() => runExtraction(true)}
                className="btn-telemetry px-4 py-2.5 rounded-xl border border-sky-400/30 text-[#38BDF8] hover:bg-[#091526] text-xs font-mono font-bold cursor-pointer"
              >
                Use Sample Demo Card
              </button>
              <button
                type="button"
                disabled={!file || extracting}
                onClick={() => runExtraction(false)}
                className="btn-telemetry px-6 py-2.5 rounded-xl bg-[#0070FF] hover:bg-[#0EA5E9] text-white text-xs font-mono font-bold flex items-center gap-2 disabled:opacity-50 shadow-[0_0_16px_rgba(0,112,255,0.4)] cursor-pointer"
              >
                <span>Extract &amp; Verify</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
