import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { CheckSquare, Users, Award, ShieldAlert, CheckCircle2, Sparkles, Send } from 'lucide-react';

export default function AllocationPage() {
  const [searchParams] = useSearchParams();
  const [internships, setInternships] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('internship') || '');
  const [allocation, setAllocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [confirmedSuccess, setConfirmedSuccess] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState([]);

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

  const loadAllocationProposal = async (id) => {
    setLoading(true);
    setConfirmedSuccess(false);
    try {
      const res = await api.get(`/company/internships/${id}/allocation`);
      setAllocation(res.data.allocation);
      setSelectedCandidates((res.data.allocation.suggested_allocations || []).map(a => a.candidate_id));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedId) {
      loadAllocationProposal(selectedId);
    }
  }, [selectedId]);

  const toggleCandidateSelection = (candId) => {
    if (selectedCandidates.includes(candId)) {
      setSelectedCandidates(selectedCandidates.filter(id => id !== candId));
    } else {
      if (allocation && selectedCandidates.length >= allocation.total_seats) {
        alert(`Cannot select more than ${allocation.total_seats} candidates (available quota limit).`);
        return;
      }
      setSelectedCandidates([...selectedCandidates, candId]);
    }
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await api.post(`/company/internships/${selectedId}/allocation/confirm`, {
        allocated_candidates: selectedCandidates
      });
      setConfirmedSuccess(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Allocation failed');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold mb-2">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Quota-Constrained Optimization</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Internship Allocation Engine</h1>
          <p className="text-xs text-slate-500 mt-1">
            Enforces available seat limits ($N$), student preferences, and candidate compatibility with zero double-allocations.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-600">Select Role:</label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-teal-500"
          >
            {internships.map(i => (
              <option key={i.id} value={i.id}>{i.title} ({i.seats} Seats)</option>
            ))}
          </select>
        </div>
      </div>

      {confirmedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Allocation officially confirmed! Selected candidates notified via in-app alert.</span>
        </div>
      )}

      {allocation && (
        <>
          {/* Quota Summary Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Seats Quota</span>
              <div className="text-3xl font-black text-slate-900 mt-1">{allocation.total_seats}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Selected for Allocation</span>
              <div className="text-3xl font-black text-teal-600 mt-1">{selectedCandidates.length} / {allocation.total_seats}</div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Waitlisted Candidates</span>
              <div className="text-3xl font-black text-amber-600 mt-1">{(allocation.waitlist || []).length}</div>
            </div>
          </div>

          {/* Suggested Allocations Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Proposed Allocations (Within Seat Limit)</h2>
                <p className="text-xs text-slate-500">Pre-selected based on candidate ranking and preferences</p>
              </div>
              <button
                onClick={handleConfirm}
                disabled={confirming || selectedCandidates.length === 0}
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{confirming ? 'Confirming...' : 'Confirm Official Allocation'}</span>
              </button>
            </div>

            <div className="space-y-3">
              {(allocation.suggested_allocations || []).map((cand) => {
                const isChecked = selectedCandidates.includes(cand.candidate_id);
                return (
                  <div
                    key={cand.candidate_id}
                    onClick={() => toggleCandidateSelection(cand.candidate_id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      isChecked ? 'border-teal-500 bg-teal-50/30 shadow-sm' : 'border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-4 h-4 text-teal-600 rounded"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{cand.candidate_name}</div>
                        <div className="text-[11px] text-slate-500">{cand.email} • CGPA: {cand.cgpa}</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Score</div>
                        <div className="font-bold text-teal-700">{cand.compatibility_score}%</div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 font-bold text-[10px]">
                        Rank #{cand.allocation_rank}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Waitlist Section */}
          {(allocation.waitlist || []).length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Eligible Waitlist Candidates (Excess Quota)
              </h2>
              <div className="space-y-2">
                {allocation.waitlist.map((w) => (
                  <div key={w.candidate_id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-700">
                    <div>
                      <span className="font-bold text-slate-900">{w.candidate_name}</span>
                      <span className="text-slate-500 ml-2">CGPA: {w.cgpa}</span>
                    </div>
                    <span className="font-bold text-slate-600">{w.compatibility_score}% Match</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
