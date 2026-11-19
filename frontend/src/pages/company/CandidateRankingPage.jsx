import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import CompatibilityGauge from '../../components/CompatibilityGauge';
import SkillBadge from '../../components/SkillBadge';
import { Users, FileText, CheckCircle2, XCircle, AlertCircle, Sparkles } from 'lucide-react';

export default function CandidateRankingPage() {
  const [searchParams] = useSearchParams();
  const [internships, setInternships] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('internship') || '');
  const [rankingData, setRankingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    api.get('/company/internships').then(res => {
      const list = res.data.internships || [];
      setInternships(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id.toString());
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (selectedId) {
      setLoading(true);
      api.get(`/company/internships/${selectedId}/candidates`).then(res => {
        setRankingData(res.data);
        setLoading(false);
      });
    }
  }, [selectedId]);

  const updateStatus = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      await api.put(`/company/applications/${appId}/status`, { status: newStatus });
      // Update local state
      if (rankingData && rankingData.rankedCandidates) {
        const updated = rankingData.rankedCandidates.map(rc => {
          if (rc.candidate.application_id === appId) {
            return {
              ...rc,
              candidate: { ...rc.candidate, current_status: newStatus }
            };
          }
          return rc;
        });
        setRankingData({ ...rankingData, rankedCandidates: updated });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Ranked Candidate Pool</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Applicant Compatibility Ranking</h1>
          <p className="text-xs text-slate-500 mt-1">
            Candidates ranked strictly by 4-factor compatibility equation (Skills 50%, Domain 20%, Projects 20%, Cutoff 10%).
          </p>
        </div>

        {/* Internship Selector */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-600">Select Role:</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
          >
            {internships.map(i => (
              <option key={i.id} value={i.id}>{i.title}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-xs text-slate-500">Evaluating and ranking candidate pool...</div>
      ) : (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
            <div className="font-bold text-slate-800">
              Total Applicants: <span className="text-indigo-600">{rankingData?.total_applicants || 0}</span>
            </div>
            <div className="text-slate-500">
              Cutoff CGPA: <span className="font-bold text-slate-800">{rankingData?.internship?.min_cgpa}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-y border-slate-100">
                <tr>
                  <th className="py-3 px-3">AI Rank</th>
                  <th className="py-3 px-3">Candidate</th>
                  <th className="py-3 px-3">Academic Record</th>
                  <th className="py-3 px-3">Match Score</th>
                  <th className="py-3 px-3">Skills Overlap</th>
                  <th className="py-3 px-3">Review Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {(rankingData?.rankedCandidates || []).map(({ candidate, match }, idx) => (
                  <tr key={candidate.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-bold text-indigo-700">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{candidate.name}</div>
                      <div className="text-[10px] text-slate-400">{candidate.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div>{candidate.branch}</div>
                      <div className="text-[10px] text-slate-500 font-bold">CGPA: {candidate.cgpa} • Sem {candidate.semester}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${
                        match.compatibility_score >= 80 ? 'bg-emerald-50 text-emerald-700' :
                        match.compatibility_score >= 60 ? 'bg-indigo-50 text-indigo-700' :
                        'bg-amber-50 text-amber-700'
                      }`}>
                        {match.compatibility_score}%
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-[10px] text-slate-600">
                        {match.matched_skills.length} matched / {match.missing_skills.length} missing
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={candidate.current_status}
                        onChange={(e) => updateStatus(candidate.application_id, e.target.value)}
                        disabled={updatingId === candidate.application_id}
                        className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white font-semibold"
                      >
                        <option value="Applied">Applied</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {candidate.resume_url ? (
                        <a
                          href={`http://localhost:5000${candidate.resume_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold inline-flex items-center space-x-1"
                        >
                          <FileText className="w-3 h-3" />
                          <span>PDF</span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-400">Profile Resume</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
