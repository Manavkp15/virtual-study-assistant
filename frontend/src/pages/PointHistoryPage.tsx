import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Award, Calendar, CheckCircle2, Flame, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import api from '../services/api';

interface PointHistoryItem {
  id: string;
  points: number;
  reason: string;
  reasonGu?: string;
  type: 'DAILY_LOGIN' | 'EXAM_SCORE' | string;
  createdAt: string;
}

export const PointHistoryPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isGu = i18n.language === 'gu';
  const tr = (gu: string, en: string) => (isGu ? gu : en);

  const [totalPoints, setTotalPoints] = useState(0);
  const [streakCount, setStreakCount] = useState(1);
  const [history, setHistory] = useState<PointHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/student/point-history');
      setTotalPoints(res.data?.totalPoints ?? 0);
      setStreakCount(res.data?.streakCount ?? 1);
      setHistory(res.data?.history || []);
    } catch (err: any) {
      setError(err?.response?.data?.error || tr('પોઈન્ટ ઇતિહાસ લોડ કરવામાં નિષ્ફળ.', 'Failed to load point history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Summary */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-indigo-950/70 border border-emerald-500/25 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            {tr('વિદ્યાર્થી રિવોર્ડ પોઈન્ટ્સ', 'Student Reward Points')}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {tr('પોઈન્ટ ઇતિહાસ', 'Point History')}
          </h1>
          <p className="text-sm text-slate-300">
            {tr(
              'દૈનિક લોગિન (+2) અને પરીક્ષાના ગુણ (80%+=5, 70%+=4, 60%+=3, 50%+=2) પરથી મળેલા પોઈન્ટ્સ.',
              'Points earned from daily logins (+2) and exam scores (80%+=5, 70%+=4, 60%+=3, 50%+=2).'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-emerald-400">⭐ {totalPoints}</div>
            <div className="text-[11px] text-slate-400">{tr('કુલ પોઈન્ટ્સ', 'Total Points')}</div>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-amber-400 flex items-center justify-center gap-1">
              <Flame className="w-5 h-5 fill-amber-400" />
              {streakCount}
            </div>
            <div className="text-[11px] text-slate-400">{tr('દિવસ સ્ટ્રીક', 'Day Streak')}</div>
          </div>
          <button
            onClick={fetchHistory}
            className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title={tr('રિફ્રેશ', 'Refresh')}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Point Rules Quick Guide */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { labelGu: 'દૈનિક લોગિન', labelEn: 'Daily Login', pts: '+2', color: 'text-indigo-300 border-indigo-500/30 bg-indigo-500/10' },
          { labelGu: 'પરીક્ષા ≥ 80%', labelEn: 'Exam ≥ 80%', pts: '+5', color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
          { labelGu: 'પરીક્ષા 70–79%', labelEn: 'Exam 70–79%', pts: '+4', color: 'text-teal-300 border-teal-500/30 bg-teal-500/10' },
          { labelGu: 'પરીક્ષા 60–69%', labelEn: 'Exam 60–69%', pts: '+3', color: 'text-amber-300 border-amber-500/30 bg-amber-500/10' },
          { labelGu: 'પરીક્ષા 50–59%', labelEn: 'Exam 50–59%', pts: '+2', color: 'text-orange-300 border-orange-500/30 bg-orange-500/10' },
        ].map((rule, idx) => (
          <div key={idx} className={`rounded-xl border px-3 py-2.5 text-center ${rule.color}`}>
            <div className="text-lg font-extrabold">{rule.pts}</div>
            <div className="text-xs font-medium opacity-90">{tr(rule.labelGu, rule.labelEn)}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* History List */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            {tr('મળેલા પોઈન્ટ્સની યાદી', 'Earned Points Log')}
          </h2>
          <span className="text-xs text-slate-400">
            {history.length} {tr('નોંધો', 'entries')}
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">
            {tr('પોઈન્ટ ઇતિહાસ લોડ થઈ રહ્યો છે...', 'Loading point history...')}
          </div>
        ) : history.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            {tr('હજી સુધી કોઈ પોઈન્ટ ઇતિહાસ નોંધાયેલ નથી.', 'No point history recorded yet. Log in daily or score 50%+ in an exam to earn points!')}
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {history.map((item) => {
              const isExam = item.type === 'EXAM_SCORE';
              return (
                <div key={item.id} className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isExam
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                          : 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-400'
                      }`}
                    >
                      {isExam ? <Trophy className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {isGu && item.reasonGu ? item.reasonGu : item.reason}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-extrabold text-sm shrink-0">
                    +{item.points} {tr('પોઈન્ટ્સ', 'Pts')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
