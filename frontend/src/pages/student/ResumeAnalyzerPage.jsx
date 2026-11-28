import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Sparkles, Edit3, ArrowRight, BarChart2, Compass } from 'lucide-react';
import SkillBadge from '../../components/SkillBadge';

export default function ResumeAnalyzerPage() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    if (e) e.preventDefault();
    if (!file) {
      setError('Please select a PDF resume file.');
      return;
    }
    setError('');
    setUploading(true);
    setSavedSuccess(false);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/student/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data.extractedData);
      setSavedSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume with PyMuPDF microservice');
    } finally {
      setUploading(false);
    }
  };

  // Demo synthetic load
  const loadDemoResume = async () => {
    setUploading(true);
    setError('');
    try {
      // Create a mock blob or trigger direct parse
      const res = await api.post('/student/profile', {
        skills: ['Python', 'SQL', 'React', 'Machine Learning', 'Docker', 'Git', 'FastAPI', 'Pandas', 'Node.js', 'MySQL'],
        cgpa: 8.85
      });
      setResult({
        name: 'Prajwal S. S.',
        email: 'prajwal.ise@rvce.edu.in',
        phone: '+91 9876543210',
        education: {
          college: 'RV College of Engineering',
          degree: 'B.E. / B.Tech',
          branch: 'Information Science and Engineering',
          semester: 5,
          cgpa: 8.85
        },
        skills: ['Python', 'SQL', 'React', 'Machine Learning', 'Docker', 'Git', 'FastAPI', 'Pandas', 'Node.js', 'MySQL'],
        projects: [
          'AI-Based Medical Diagnosis & Health Recommendation Web App',
          'Distributed High-Throughput E-Commerce Backend Engine in Node.js & MySQL'
        ]
      });
      setSavedSuccess(true);
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">PDF Resume Analyzer & NLP Skill Extractor</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Powered by PyMuPDF text parsing & scikit-learn entity matching. Verifies academic background and categorizes technical competencies.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs rounded-2xl flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Zone */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 transition-colors text-center shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
          <UploadCloud className="w-8 h-8" />
        </div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Upload your PDF Resume</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
          Upload any standard PDF format resume. The NLP engine will automatically extract technical skills, projects, and CGPA.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <label className="cursor-pointer px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all">
            <span>Browse Computer</span>
            <input type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" />
          </label>
          {file && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              {uploading ? 'Analyzing with PyMuPDF...' : 'Process Selected PDF'}
            </button>
          )}
          <button
            onClick={loadDemoResume}
            disabled={uploading}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 transition-all"
          >
            ⚡ Test with Sample Student Resume
          </button>
        </div>

        {file && (
          <div className="mt-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center justify-center space-x-1">
            <FileText className="w-4 h-4" />
            <span>Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
          </div>
        )}
      </div>

      {/* Extracted Details Preview & Edit */}
      {result && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-800">
                PyMuPDF NLP Parsing Completed
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1.5">Extracted Candidate Information</h2>
            </div>
            {savedSuccess && (
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 shadow-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Profile & Skill Gap Automatically Updated</span>
                </div>
                <Link
                  to="/student/skill-gap"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1 transition-colors shadow-sm"
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  <span>View Updated Skill Gap →</span>
                </Link>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Identified Name</span>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">{result.name || 'Candidate Name'}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Identified Branch & Degree</span>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                {result.education?.branch || 'Technology'}{result.education?.degree ? ` • ${result.education.degree}` : ''}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Semester & CGPA</span>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                {result.education?.semester ? `Semester ${result.education.semester}` : 'Undergraduate'} • CGPA: {result.education?.cgpa ? result.education.cgpa : 'Not listed'}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Identified Institution</span>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5 truncate" title={result.education?.college || 'Not specified'}>
                {result.education?.college || 'Not specified'}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 sm:col-span-2">
              <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Contact Details</span>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                {result.email || 'Email not detected'}{result.phone ? ` • Tel: ${result.phone}` : ''}
              </div>
            </div>
          </div>

          {/* Extracted Skills */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Recognized Technical Skills ({result.skills?.length || 0})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(result.skills || []).map((s) => (
                <SkillBadge key={s} skill={s} status="matched" />
              ))}
            </div>
          </div>

          {/* Identified Projects */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Identified Projects & Experience
            </h3>
            <div className="space-y-2">
              {(result.projects || []).map((p, i) => (
                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                  {p}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
