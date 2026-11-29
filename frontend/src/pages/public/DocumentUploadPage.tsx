import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Upload, FileText, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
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
      sessionStorage.setItem(
        'kaval_ocr_result',
        JSON.stringify({
          fileName: file ? file.name : 'sample_ration_card.jpg',
          fileType: file ? file.type : 'image/jpeg',
          previewUrl,
          extracted: res.extracted,
        })
      );
      navigate('/register/verify');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Extraction failed');
      setProgress(0);
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/register" className="flex items-center gap-2 text-navy-900 font-bold text-lg">
            <Shield className="w-6 h-6 text-teal-deep" />
            <span>KAVAL Document OCR</span>
          </Link>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-navy-900 text-white">
            Step 2 of 4: Ration / Family Card Upload
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <h1 className="text-xl font-bold text-navy-900">Upload Ration Card or Family Card</h1>
            <p className="text-sm text-slate-600 mt-1">
              Upload an image (JPG, PNG) or PDF of your family card. Our extraction engine will identify household members for you to review and edit on the next step.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Drag and drop zone */}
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
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
              dragActive ? 'border-teal-deep bg-teal-light/30' : 'border-slate-300 bg-slate-50'
            }`}
          >
            <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <div className="text-sm font-semibold text-navy-900">
              Drag and drop your ration/family card here
            </div>
            <div className="text-xs text-slate-500 mt-1">Supports JPG, PNG, or PDF up to 8 MB</div>
            <label className="mt-4 inline-block px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer">
              Select File from Device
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
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <FileText className="w-4 h-4 text-teal-deep" />
                  <span>{file.name}</span>
                </div>
                <span className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
              {previewUrl ? (
                <img src={previewUrl} alt="Uploaded card preview" className="max-h-56 rounded-lg border border-slate-200 mx-auto" />
              ) : (
                <div className="p-4 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 text-center">
                  PDF Document Ready for Extraction ({file.name})
                </div>
              )}
            </div>
          )}

          {extracting && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-navy-900">
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-deep" />
                  Running OCR extraction...
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-teal-deep transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold flex items-center gap-1.5 hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={extracting}
                onClick={() => runExtraction(true)}
                className="px-4 py-2.5 rounded-xl border border-teal-deep text-teal-deep hover:bg-teal-light/40 text-sm font-semibold"
              >
                Use Sample Ration Card
              </button>
              <button
                type="button"
                disabled={!file || extracting}
                onClick={() => runExtraction(false)}
                className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
              >
                <span>Extract &amp; Verify Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
