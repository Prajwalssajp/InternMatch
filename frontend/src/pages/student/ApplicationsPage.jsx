import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import CompatibilityGauge from '../../components/CompatibilityGauge';
import { Briefcase, Building, Clock, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/applications').then(res => {
      setApplications(res.data.applications || []);
      setLoading(false);
    });
  }, []);

  const stages = ['Applied', 'Under Review', 'Shortlisted', 'Selected'];

  const getStageIndex = (status) => {
    if (status === 'Rejected') return -1;
    return stages.indexOf(status);
  };

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Loading your applications...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Application Status Tracker</h1>
        <p className="text-xs text-slate-500 mt-1">
          Monitor your 5-stage application pipeline in real time as recruiters evaluate your profile.
        </p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-800">No applications yet</h2>
          <p className="text-xs text-slate-500 mt-1">Explore our recommended internships and apply with one click.</p>
          <Link
            to="/student/recommendations"
            className="mt-4 inline-block px-5 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl"
          >
            Browse Recommendations
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const currentStageIdx = getStageIndex(app.status);
            const isRejected = app.status === 'Rejected';

            return (
              <div key={app.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                      {app.Internship?.domain}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{app.Internship?.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center space-x-1">
                      <Building className="w-3.5 h-3.5" />
                      <span>{app.Internship?.CompanyProfile?.company_name}</span>
                      <span>•</span>
                      <Clock className="w-3.5 h-3.5" />
                      <span>Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Match Score</div>
                      <div className="text-base font-black text-indigo-600">{app.compatibility_score}%</div>
                    </div>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      app.status === 'Selected' ? 'bg-emerald-100 text-emerald-800' :
                      app.status === 'Shortlisted' ? 'bg-teal-100 text-teal-800' :
                      app.status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                      'bg-indigo-50 text-indigo-800'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                </div>

                {/* 5-Stage Stepper Tracker */}
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    {stages.map((stage, idx) => {
                      const isComplete = !isRejected && currentStageIdx >= idx;
                      const isCurrent = !isRejected && currentStageIdx === idx;

                      return (
                        <div key={stage} className="flex-1 flex flex-col items-center relative">
                          {idx > 0 && (
                            <div className={`absolute top-3.5 right-1/2 left-[-50%] h-1 -z-0 ${
                              !isRejected && currentStageIdx >= idx ? 'bg-indigo-600' : 'bg-slate-200'
                            }`} />
                          )}
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold z-10 ${
                            isComplete ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
                          }`}>
                            {isComplete ? '✓' : idx + 1}
                          </div>
                          <span className={`text-[10px] mt-1 font-semibold ${isCurrent ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}>
                            {stage}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
