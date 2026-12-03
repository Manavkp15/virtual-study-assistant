import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Award,
  BarChart3,
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import api from '../services/api';

const FLN_PDF_URL = '/fln/STD-6-To-8-FLN-Book.pdf';

interface TeacherFlnResult {
  id: string;
  testNumber: number;
  score: number;
  total: number;
  completedAt: string;
  student: {
    id: string;
    name: string;
    email: string;
    profile?: {
      standard?: string;
      division?: string;
      rollNumber?: string;
    } | null;
  };
}

export const TeacherFlnPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isGu = i18n.language === 'gu';
  const tr = (gu: string, en: string) => (isGu ? gu : en);

  const [results, setResults] = useState<TeacherFlnResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [standardFilter, setStandardFilter] = useState('ALL');
  const [showPdf, setShowPdf] = useState(false);

  const fetchResults = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/fln/teacher-results');
      setResults(res.data?.results || []);
    } catch (err: any) {
      setError(err?.response?.data?.error || tr('FLN માર્ક્સ લોડ કરવામાં નિષ્ફળ.', 'Failed to load FLN test marks.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      const std = r.student?.profile?.standard || '';
      if (standardFilter !== 'ALL' && std !== standardFilter) return false;
      if (!q) return true;
      const name = r.student?.name?.toLowerCase() || '';
      const roll = r.student?.profile?.rollNumber?.toLowerCase() || '';
      const email = r.student?.email?.toLowerCase() || '';
      return name.includes(q) || roll.includes(q) || email.includes(q);
    });
  }, [results, search, standardFilter]);

  const summary = useMemo(() => {
    const totalTests = filtered.length;
    const uniqueStudents = new Set(filtered.map((r) => r.student.id)).size;
    const avgMarks =
      totalTests > 0
        ? (filtered.reduce((sum, r) => sum + (r.score / Math.max(1, r.total)) * 10, 0) / totalTests).toFixed(1)
        : '0.0';
    const goodCount = filtered.filter((r) => r.score / Math.max(1, r.total) >= 0.7).length;
    const goodRate = totalTests > 0 ? Math.round((goodCount / totalTests) * 100) : 0;
    return { totalTests, uniqueStudents, avgMarks, goodRate };
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-emerald-950/60 border border-indigo-500/25 rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            {tr('શિક્ષક પેનલ • FLN મૂલ્યાંકન', 'Teacher Panel • FLN Assessment')}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {tr('FLN વિદ્યાર્થી ટેસ્ટ માર્ક્સ', 'Foundational Literacy & Numeracy (FLN) — Student Marks')}
          </h1>
          <p className="text-sm text-slate-300">
            {tr(
              'વિદ્યાર્થીઓ દ્વારા આપવામાં આવેલા 10-પ્રશ્નોના FLN ટેસ્ટના ગુણ અહીં જુઓ.',
              'View marks scored by students in the 10-question FLN tests.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={fetchResults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {tr('રિફ્રેશ', 'Refresh')}
          </button>

          <button
            onClick={() => setShowPdf((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            {showPdf ? tr('PDF છુપાવો', 'Hide PDF') : tr('FLN PDF જુઓ', 'View FLN PDF')}
          </button>

          <a
            href={FLN_PDF_URL}
            download="STD-6-To-8-FLN-Book.pdf"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-200 text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            PDF
          </a>
        </div>
      </div>

      {/* Collapsible FLN PDF */}
      {showPdf && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <span className="text-sm font-semibold text-white">
              {tr('FLN વિદ્યાર્થી કાર્યપોથી (ધોરણ 6 થી 8)', 'FLN Student Workbook (Std 6 to 8)')}
            </span>
            <a
              href={FLN_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {tr('નવી ટેબમાં ખોલો', 'Open in New Tab')}
            </a>
          </div>
          <iframe src={FLN_PDF_URL} title="FLN Workbook PDF" className="w-full h-[65vh] border-0" />
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
            <FileText className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{summary.totalTests}</div>
            <div className="text-xs text-slate-400">{tr('કુલ આપેલ ટેસ્ટ', 'Tests Submitted')}</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{summary.uniqueStudents}</div>
            <div className="text-xs text-slate-400">{tr('વિદ્યાર્થીઓ', 'Students')}</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{summary.avgMarks} / 10</div>
            <div className="text-xs text-slate-400">{tr('સરેરાશ ગુણ', 'Average Marks')}</div>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
            <Award className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{summary.goodRate}%</div>
            <div className="text-xs text-slate-400">{tr('70%+ સ્કોર દર', '70%+ Score Rate')}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr('વિદ્યાર્થીનું નામ અથવા રોલ નંબર શોધો...', 'Search by student name or roll number...')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={standardFilter}
          onChange={(e) => setStandardFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="ALL">{tr('બધા ધોરણ', 'All Standards')}</option>
          <option value="Standard 6">{tr('ધોરણ 6', 'Standard 6')}</option>
          <option value="Standard 7">{tr('ધોરણ 7', 'Standard 7')}</option>
          <option value="Standard 8">{tr('ધોરણ 8', 'Standard 8')}</option>
        </select>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}

      {/* Results Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">{tr('વિદ્યાર્થીનું નામ', 'Student Name')}</th>
                <th className="py-3.5 px-4">{tr('ધોરણ / વર્ગ', 'Std / Div')}</th>
                <th className="py-3.5 px-4">{tr('રોલ નં.', 'Roll No')}</th>
                <th className="py-3.5 px-4">{tr('FLN ટેસ્ટ', 'FLN Test')}</th>
                <th className="py-3.5 px-4">{tr('ગુણ (Marks)', 'Marks')}</th>
                <th className="py-3.5 px-4">{tr('ટકાવારી', 'Percentage')}</th>
                <th className="py-3.5 px-4">{tr('તારીખ / સમય', 'Submitted At')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {tr('માર્ક્સ લોડ થઈ રહ્યા છે...', 'Loading student FLN marks...')}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {tr('હજી સુધી કોઈ વિદ્યાર્થીએ FLN ટેસ્ટ આપ્યો નથી.', 'No student FLN test marks recorded yet.')}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const pct = Math.round((item.score / Math.max(1, item.total)) * 100);
                  const badgeColor =
                    pct >= 70
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : pct >= 40
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-white">
                        <div>{item.student.name}</div>
                        <div className="text-xs text-slate-500">{item.student.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {item.student.profile?.standard || '—'}
                        {item.student.profile?.division ? ` • ${item.student.profile.division}` : ''}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        {item.student.profile?.rollNumber || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-indigo-300 font-medium">
                        {tr(`ટેસ્ટ #${item.testNumber}`, `Test #${item.testNumber}`)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">
                        {item.score} / {item.total}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeColor}`}>
                          {pct}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400">
                        {new Date(item.completedAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
