import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { tr, trSubject, trItem, getLocalizedStandardLabel } from '../utils/tr';
import { useAuth } from '../context/AuthContext';
import * as XLSX from 'xlsx';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  FileCheck2,
  Award,
  BarChart3,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  User,
  GraduationCap,
  TrendingUp,
  X,
  BookOpen,
  Sparkles,
  HelpCircle,
  Check,
  ChevronDown,
  Layers,
  ArrowUpDown
} from 'lucide-react';

interface TeacherTestResultsProps {
  initialTestId?: string;
  onNavigateToCreateTest?: () => void;
}

export const TeacherTestResults: React.FC<TeacherTestResultsProps> = ({
  initialTestId,
  onNavigateToCreateTest
}) => {
  const { user } = useAuth();
  const { t, i18n } = useTranslation(['admin', 'tests', 'common']);

  // Data states
  const [attempts, setAttempts] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalAttempts: 0,
    avgPercentage: 0,
    passedCount: 0,
    remedialCount: 0,
    passRate: 0
  });
  const [testsList, setTestsList] = useState<any[]>([]);
  const [subjectsList, setSubjectsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Filters
  const [selectedStandard, setSelectedStandard] = useState<string>('ALL');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('ALL');
  const [selectedTestId, setSelectedTestId] = useState<string>(initialTestId || 'ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'PASSED' | 'REMEDIAL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'DATE_DESC' | 'DATE_ASC' | 'PCT_DESC' | 'PCT_ASC' | 'TIME'>('DATE_DESC');

  // Detailed Modal View State
  const [detailAttemptId, setDetailAttemptId] = useState<string | null>(null);
  const [detailAttempt, setDetailAttempt] = useState<any | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  // Delete Attempt Confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Notifications
  const [msg, setMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchResults();
  }, [selectedStandard, selectedSubjectId, selectedTestId, selectedStatus, i18n.language]);

  const fetchMetadata = async () => {
    try {
      const [testsRes, subRes] = await Promise.all([
        api.get('/admin/tests').catch(() => ({ data: { tests: [] } })),
        api.get('/student/subjects').catch(() => ({ data: [] }))
      ]);
      setTestsList(testsRes.data?.tests || []);
      setSubjectsList(subRes.data?.subjects || subRes.data || []);
    } catch (err) {
      console.error('Failed to load metadata for test results:', err);
    }
  };

  const fetchResults = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedStandard !== 'ALL') params.standard = selectedStandard;
      if (selectedSubjectId !== 'ALL') params.subjectId = selectedSubjectId;
      if (selectedTestId !== 'ALL') params.testId = selectedTestId;
      if (selectedStatus !== 'ALL') params.status = selectedStatus;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/admin/test-results', { params });
      setAttempts(res.data?.attempts || []);
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err: any) {
      console.error('Failed to fetch test results:', err);
      setErrorMsg(tr('પરીક્ષા પરિણામો લોડ કરવામાં ક્ષતિ આવી.', 'Failed to fetch test results.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults();
  };

  // Open detailed answer review modal
  const handleOpenDetail = async (attemptId: string) => {
    setDetailAttemptId(attemptId);
    setLoadingDetail(true);
    try {
      const res = await api.get(`/admin/test-results/${attemptId}`);
      setDetailAttempt(res.data?.attempt);
    } catch (err: any) {
      console.error('Failed to fetch attempt detail:', err);
      setErrorMsg(tr('વિગતવાર ઉત્તરો મેળવવામાં ક્ષતિ આવી.', 'Failed to fetch detailed answers.'));
      setDetailAttemptId(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Delete / Reset student test attempt
  const handleDeleteAttempt = async (attemptId: string) => {
    try {
      await api.delete(`/admin/test-results/${attemptId}`);
      setAttempts(prev => prev.filter(a => a.id !== attemptId));
      setDeleteConfirmId(null);
      setMsg(tr('વિદ્યાર્થીનો આ ટેસ્ટ પ્રયાસ સફળતાપૂર્વક રદ/હટાવ્યો છે.', 'Student test attempt deleted/reset successfully.'));
      setTimeout(() => setMsg(''), 4000);
      fetchResults();
    } catch (err) {
      console.error('Failed to delete attempt:', err);
      setErrorMsg(tr('પ્રયાસ હટાવવામાં ક્ષતિ આવી.', 'Failed to delete attempt.'));
    }
  };

  // Export to Excel (XLSX)
  const handleExportExcel = () => {
    if (attempts.length === 0) return;

    const rows = attempts.map(a => ({
      [tr('રોલ નંબર', 'Roll Number')]: a.studentRollNo || '-',
      [tr('વિદ્યાર્થીનું નામ', 'Student Name')]: a.studentName,
      [tr('ઈમેલ', 'Email')]: a.studentEmail,
      [tr('ધોરણ', 'Standard')]: a.studentStandard,
      [tr('વર્ગ (Division)', 'Division')]: a.studentDivision || 'A',
      [tr('કસોટીનું નામ', 'Test Title')]: trItem(a.testTitleGu, a.testTitle),
      [tr('વિષય', 'Subject')]: trSubject({ name: a.subjectName, nameGu: a.subjectNameGu }),
      [tr('મેળવેલ ગુણ', 'Score')]: a.score,
      [tr('કુલ ગુણ', 'Max Score')]: a.maxScore,
      [tr('ટકાવારી (%)', 'Percentage (%)')]: a.percentage,
      [tr('ચોકસાઈ (%)', 'Accuracy (%)')]: a.accuracy,
      [tr('સાચા જવાબો', 'Correct')]: a.correctCount,
      [tr('ખોટા જવાબો', 'Wrong')]: a.wrongCount,
      [tr('અનુત્તરિત', 'Unanswered')]: a.unansweredCount,
      [tr('સમય (સેકન્ડ)', 'Time (Seconds)')]: a.timeTakenSeconds,
      [tr('પરિણામ સ્થિતિ', 'Result Status')]: a.isPassed ? tr('પાસ (Passed)', 'Passed') : tr('નાપાસ / વિશેષ સહાય (Remedial)', 'Remedial Required'),
      [tr('સબમિશન તારીખ', 'Date')]: new Date(a.completedAt).toLocaleString()
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Test_Results');
    XLSX.writeFile(wb, `Student_Test_Results_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Filter & Sort Attempts
  const processedAttempts = [...attempts].sort((a, b) => {
    if (sortBy === 'DATE_DESC') {
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    }
    if (sortBy === 'DATE_ASC') {
      return new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime();
    }
    if (sortBy === 'PCT_DESC') {
      return b.percentage - a.percentage;
    }
    if (sortBy === 'PCT_ASC') {
      return a.percentage - b.percentage;
    }
    if (sortBy === 'TIME') {
      return a.timeTakenSeconds - b.timeTakenSeconds;
    }
    return 0;
  });

  // Aggregate chart data per student from current filtered attempts
  const studentMap = new Map<string, { fullName: string; totalPct: number; totalAcc: number; count: number; latestTest: string }>();
  processedAttempts.forEach(a => {
    const key = a.studentId || a.studentName;
    const existing = studentMap.get(key);
    if (existing) {
      existing.totalPct += Number(a.percentage) || 0;
      existing.totalAcc += Number(a.accuracy) || 0;
      existing.count += 1;
    } else {
      studentMap.set(key, {
        fullName: a.studentName,
        totalPct: Number(a.percentage) || 0,
        totalAcc: Number(a.accuracy) || 0,
        count: 1,
        latestTest: trItem(a.testTitleGu, a.testTitle)
      });
    }
  });

  const studentChartData = Array.from(studentMap.values())
    .slice(0, 15)
    .map(s => ({
      name: s.fullName.length > 14 ? `${s.fullName.slice(0, 12)}…` : s.fullName,
      fullName: s.fullName,
      testTitle: s.count > 1 ? `${s.count} ${tr('ટેસ્ટ', 'Tests')}` : s.latestTest,
      scorePct: Math.round((s.totalPct / s.count) * 10) / 10,
      accuracyPct: Math.round((s.totalAcc / s.count) * 10) / 10,
      testsCount: s.count
    }));

  const bandDistributionData = [
    {
      name: tr('ઉત્કૃષ્ટ (75%+)', 'Excellent (75%+)'),
      value: processedAttempts.filter(a => a.percentage >= 75).length,
      color: '#10b981'
    },
    {
      name: tr('સારું (60-74%)', 'Good (60-74%)'),
      value: processedAttempts.filter(a => a.percentage >= 60 && a.percentage < 75).length,
      color: '#3b82f6'
    },
    {
      name: tr('સામાન્ય (50-59%)', 'Average (50-59%)'),
      value: processedAttempts.filter(a => a.percentage >= 50 && a.percentage < 60).length,
      color: '#f59e0b'
    },
    {
      name: tr('સહાય જરૂરી (<50%)', 'Remedial (<50%)'),
      value: processedAttempts.filter(a => a.percentage < 50).length,
      color: '#f43f5e'
    }
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
              <span>{tr('પરીક્ષા પરિણામો અને વિદ્યાર્થી પ્રગતિ', 'Test Results & Student Progress')}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {tr(
                'વિદ્યાર્થીઓ દ્વારા આપેલ એકમ કસોટીઓના પરિણામો, ગુણ, ટકાવારી અને પ્રશ્ન-વાર ઉત્તરોનું વિશ્લેષણ',
                'Comprehensive view of student test attempts, scores, accuracy, and detailed answers'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              fetchResults();
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
            title={tr('રીફ્રેશ કરો', 'Refresh')}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={attempts.length === 0}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
              attempts.length === 0
                ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600/20 hover:bg-emerald-600 hover:text-white text-emerald-300 border-emerald-500/30 shadow-sm'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{tr('એક્સેલ ડાઉનલોડ', 'Export Excel')}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {msg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Submissions */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{tr('કુલ પરીક્ષા સબમિશન', 'Total Attempts')}</span>
            <FileCheck2 className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">
            {stats.totalAttempts}
          </p>
          <span className="text-[11px] text-slate-400 block">
            {tr('કસોટી આપેલ વિદ્યાર્થીઓ', 'Students who submitted')}
          </span>
        </div>

        {/* Average Class Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{tr('સરેરાશ વર્ગ પરિણામ', 'Average Score')}</span>
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-indigo-400">
            {stats.avgPercentage}%
          </p>
          <span className="text-[11px] text-slate-400 block">
            {tr('વર્ગની સરેરાશ ટકાવારી', 'Overall average')}
          </span>
        </div>

        {/* Pass Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{tr('પાસ થનાર વિદ્યાર્થીઓ', 'Pass Rate')}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
            {stats.passRate}%
          </p>
          <span className="text-[11px] text-slate-400 block">
            {stats.passedCount} {tr('વિદ્યાર્થીઓ પાસ', 'Students Passed')}
          </span>
        </div>

        {/* Remedial Support Required */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{tr('વિશેષ માર્ગદર્શન જરૂરી', 'Remedial Support')}</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-400">
            {stats.remedialCount}
          </p>
          <span className="text-[11px] text-slate-400 block">
            {tr('સ્કોર < ૫૦% ધરાવતા', 'Score below 50%')}
          </span>
        </div>
      </div>

      {/* Student Test Performance Charts */}
      {processedAttempts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bar Chart: Student Score % vs Accuracy % */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-blue-400" />
                  <span>{tr('વિદ્યાર્થી ટેસ્ટ પ્રદર્શન ચાર્ટ', 'Student Test Performance Chart')}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {tr('વિદ્યાર્થી-વાર મેળવેલ ટકાવારી (%) અને ચોકસાઈ (%)', 'Score percentage (%) and accuracy (%) across student attempts')}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                {tr('ટોચના', 'Showing')} {studentChartData.length}
              </span>
            </div>

            <div className="w-full min-w-0" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height={280} minWidth={0}>
                <BarChart data={studentChartData} margin={{ top: 12, right: 16, left: 4, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    interval={studentChartData.length <= 10 ? 0 : 'preserveStartEnd'}
                    angle={-15}
                    textAnchor="end"
                    height={48}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#94a3b8"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px'
                    }}
                    formatter={(value: any, name: string) => [
                      `${value}%`,
                      name === 'scorePct' ? tr('સ્કોર %', 'Score %') : tr('ચોકસાઈ %', 'Accuracy %')
                    ]}
                    labelFormatter={(_, payload) => {
                      const item = payload?.[0]?.payload;
                      return item ? `${item.fullName} — ${item.testTitle}` : '';
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }}
                    formatter={(value) =>
                      value === 'scorePct' ? tr('સ્કોર (%)', 'Score (%)') : tr('ચોકસાઈ (%)', 'Accuracy (%)')
                    }
                  />
                  <Bar dataKey="scorePct" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  <Bar dataKey="accuracyPct" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart: Performance Band Distribution */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>{tr('પ્રદર્શન વર્ગીકરણ', 'Performance Breakdown')}</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {tr('સ્કોર સ્તર મુજબ વિદ્યાર્થીઓની સંખ્યા', 'Distribution by score tier')}
              </p>
            </div>

            <div className="w-full min-w-0" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height={220} minWidth={0}>
                <PieChart>
                  <Pie
                    data={bandDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {bandDistributionData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px'
                    }}
                    formatter={(value: any) => [`${value} ${tr('પ્રયાસ', 'attempts')}`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {bandDistributionData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between bg-slate-950/60 border border-slate-800 rounded-xl px-2.5 py-1.5"
                >
                  <span className="flex items-center space-x-1.5 truncate text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="font-bold text-white ml-1">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        {/* Standard Selector Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center space-x-1">
            <GraduationCap className="w-4 h-4 text-blue-400" />
            <span>{tr('ધોરણ પસંદ કરો:', 'Select Standard:')}</span>
          </span>
          {['ALL', 'Standard 6', 'Standard 7', 'Standard 8'].map(std => (
            <button
              key={std}
              type="button"
              onClick={() => setSelectedStandard(std)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                selectedStandard === std
                  ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
              }`}
            >
              {std === 'ALL' ? tr('તમામ ધોરણ', 'All Standards') : getLocalizedStandardLabel(std)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {/* Subject Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              {tr('વિષય (Subject)', 'Subject')}
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">{tr('તમામ વિષયો (All Subjects)', 'All Subjects')}</option>
              {subjectsList.map(s => (
                <option key={s.id} value={s.id}>
                  {trSubject(s)}
                </option>
              ))}
            </select>
          </div>

          {/* Test Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              {tr('કસોટી (Test)', 'Test')}
            </label>
            <select
              value={selectedTestId}
              onChange={(e) => setSelectedTestId(e.target.value)}
              className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">{tr('તમામ કસોટીઓ (All Tests)', 'All Tests')}</option>
              {testsList.map(t => (
                <option key={t.id} value={t.id}>
                  {trItem(t.titleGu, t.title)}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              {tr('પરિણામ સ્થિતિ (Status)', 'Result Status')}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">{tr('તમામ પરિણામો (All)', 'All Results')}</option>
              <option value="PASSED">{tr('પાસ (Passed >= 50%)', 'Passed (>= 50%)')}</option>
              <option value="REMEDIAL">{tr('વિશેષ સહાય જરૂરી (Remedial < 50%)', 'Remedial Required (< 50%)')}</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              {tr('ક્રમ ગોઠવો (Sort By)', 'Sort By')}
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="DATE_DESC">{tr('તાજેતરનું પ્રથમ (Newest First)', 'Newest First')}</option>
              <option value="DATE_ASC">{tr('જૂનું પ્રથમ (Oldest First)', 'Oldest First')}</option>
              <option value="PCT_DESC">{tr('ઉચ્ચ સ્કોર પ્રથમ (Highest %)', 'Highest %')}</option>
              <option value="PCT_ASC">{tr('ઓછો સ્કોર પ્રથમ (Lowest %)', 'Lowest %')}</option>
              <option value="TIME">{tr('ઓછો સમય (Fastest Time)', 'Fastest Time')}</option>
            </select>
          </div>
        </div>

        {/* Search Input Bar */}
        <form onSubmit={handleManualSearch} className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('વિદ્યાર્થીનું નામ, રોલ નંબર અથવા કસોટી શોધો...', 'Search by student name, roll number, or test title...')}
              className="w-full py-2 pl-9 pr-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-all shadow-sm"
          >
            {tr('શોધો', 'Search')}
          </button>
          {(searchQuery || selectedStandard !== 'ALL' || selectedSubjectId !== 'ALL' || selectedTestId !== 'ALL' || selectedStatus !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedStandard('ALL');
                setSelectedSubjectId('ALL');
                setSelectedTestId('ALL');
                setSelectedStatus('ALL');
              }}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
            >
              {tr('ફિલ્ટર્સ સાફ કરો', 'Clear')}
            </button>
          )}
        </form>
      </div>

      {/* Results Table / Cards View */}
      {loading ? (
        <div className="p-16 text-center text-xs text-slate-400">
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          {tr('પરિણામો લોડ થઈ રહ્યા છે...', 'Loading test results...')}
        </div>
      ) : processedAttempts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <FileCheck2 className="w-12 h-12 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-white">
            {tr('કોઈ પરીક્ષા પરિણામો મળ્યા નથી.', 'No test results found.')}
          </p>
          <p className="text-xs text-slate-400">
            {tr('પસંદ કરેલ ફિલ્ટર્સ સાથે મેળ ખાતા કોઈ સબમિશન નથી.', 'No student attempts match the selected filters.')}
          </p>
          {onNavigateToCreateTest && (
            <button
              type="button"
              onClick={onNavigateToCreateTest}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold inline-flex items-center space-x-1.5"
            >
              <Award className="w-4 h-4" />
              <span>{tr('નવો ટેસ્ટ બનાવો', 'Create New Test')}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/70 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">{tr('વિદ્યાર્થી & રોલ નં.', 'Student & Roll')}</th>
                  <th className="py-3.5 px-4">{tr('ધોરણ & વર્ગ', 'Class')}</th>
                  <th className="py-3.5 px-4">{tr('કસોટી & વિષય', 'Test & Subject')}</th>
                  <th className="py-3.5 px-4">{tr('ગુણ (Score)', 'Score')}</th>
                  <th className="py-3.5 px-4">{tr('ટકાવારી & સ્થિતિ', 'Percentage & Status')}</th>
                  <th className="py-3.5 px-4">{tr('ચોકસાઈ & સમય', 'Accuracy & Time')}</th>
                  <th className="py-3.5 px-4">{tr('તારીખ', 'Date')}</th>
                  <th className="py-3.5 px-4 text-right">{tr('ક્રિયાઓ', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {processedAttempts.map((a, idx) => {
                  const mins = Math.floor(a.timeTakenSeconds / 60);
                  const secs = a.timeTakenSeconds % 60;

                  return (
                    <tr
                      key={a.id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Student info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                            {a.studentName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white leading-tight">
                              {a.studentName}
                            </p>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {tr('રોલ:', 'Roll:')} {a.studentRollNo || '-'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Standard & Division */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-300">
                          {getLocalizedStandardLabel(a.studentStandard)}
                        </span>
                        <span className="text-[11px] text-slate-500 block">
                          {tr('વર્ગ:', 'Div:')} {a.studentDivision || 'A'}
                        </span>
                      </td>

                      {/* Test title & Subject */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-white line-clamp-1">
                          {trItem(a.testTitleGu, a.testTitle)}
                        </p>
                        <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 inline-block mt-0.5">
                          {trSubject({ name: a.subjectName, nameGu: a.subjectNameGu })}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-extrabold text-white text-sm">
                          {a.score} <span className="text-slate-400 text-xs font-normal">/ {a.maxScore}</span>
                        </p>
                        <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 mt-0.5">
                          <span className="text-emerald-400">{a.correctCount}✔</span>
                          <span className="text-rose-400">{a.wrongCount}✖</span>
                          {a.unansweredCount > 0 && <span className="text-slate-500">{a.unansweredCount}⭕</span>}
                        </div>
                      </td>

                      {/* Percentage & Status badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border ${
                            a.percentage >= 75
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                              : a.percentage >= 60
                              ? 'bg-blue-500/15 border-blue-500/40 text-blue-400'
                              : a.percentage >= 50
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                              : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                          }`}>
                            {a.percentage}%
                          </span>

                          <span className="text-[11px] font-semibold text-slate-400">
                            {a.isPassed ? tr('પાસ', 'Pass') : tr('સહાય જરૂરી', 'Remedial')}
                          </span>
                        </div>
                      </td>

                      {/* Accuracy & Time */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-slate-200">
                          {a.accuracy}% {tr('ચોકસાઈ', 'Acc')}
                        </p>
                        <span className="text-[11px] text-slate-400 flex items-center space-x-1 mt-0.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{mins}m {secs}s</span>
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-400 text-[11px]">
                        {new Date(a.completedAt).toLocaleDateString()}
                        <span className="block text-[10px] text-slate-500">
                          {new Date(a.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(a.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-[11px] font-semibold flex items-center space-x-1 transition-all"
                            title={tr('વિગતવાર ઉત્તરો જુઓ', 'View Detailed Answers')}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{tr('વિગત', 'View')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(a.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                            title={tr('આ પ્રયાસ રદ/હટાવો', 'Delete / Reset Attempt')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: DETAILED STUDENT TEST ATTEMPT REVIEW */}
      {detailAttemptId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-scaleUp">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-blue-600/20 text-blue-400 rounded-lg">
                    <FileCheck2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {tr('વિદ્યાર્થી મૂલ્યાંકન પત્રક (Test Evaluation Sheet)', 'Student Test Evaluation Sheet')}
                  </h3>
                </div>
                {detailAttempt && (
                  <p className="text-xs text-slate-400">
                    <strong>{detailAttempt.studentName}</strong> (Roll: {detailAttempt.studentRollNo}) • {getLocalizedStandardLabel(detailAttempt.studentStandard)} ({tr('વર્ગ', 'Div')} {detailAttempt.studentDivision}) • {trItem(detailAttempt.testTitleGu, detailAttempt.testTitle)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailAttemptId(null);
                  setDetailAttempt(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="p-16 text-center text-xs text-slate-400">
                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                {tr('વિગતવાર મૂલ્યાંકન લોડ થઈ રહ્યું છે...', 'Loading evaluation sheet...')}
              </div>
            ) : detailAttempt ? (
              <div className="flex-1 overflow-y-auto py-4 space-y-6 pr-1">
                {/* Score Summary Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
                  <div className="text-center">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">{tr('મેળવેલ ગુણ', 'Score')}</span>
                    <p className="text-xl font-extrabold text-blue-400 mt-0.5">{detailAttempt.score} / {detailAttempt.maxScore}</p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">{tr('ટકાવારી', 'Percentage')}</span>
                    <p className="text-xl font-extrabold text-indigo-400 mt-0.5">{detailAttempt.percentage}%</p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">{tr('ચોકસાઈ', 'Accuracy')}</span>
                    <p className="text-xl font-extrabold text-emerald-400 mt-0.5">{detailAttempt.accuracy}%</p>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">{tr('લીધેલ સમય', 'Time Taken')}</span>
                    <p className="text-xl font-extrabold text-amber-400 mt-0.5">
                      {Math.floor(detailAttempt.timeTakenSeconds / 60)}m {detailAttempt.timeTakenSeconds % 60}s
                    </p>
                  </div>
                </div>

                {/* Remedial Alert if < 50% */}
                {detailAttempt.requiresRemedial && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                    <div>
                      <p className="font-bold">{tr('વિશેષ માર્ગદર્શનની જરૂર (Remedial Support Recommended)', 'Remedial Support Recommended')}</p>
                      <p className="text-[11px] text-amber-200/80 mt-0.5">
                        {tr(
                          'આ વિદ્યાર્થીનો સ્કોર ૫૦% થી ઓછો છે. સંબંધિત પ્રકરણના સિદ્ધાંતોનું પુનરાવર્તન કરાવવાની ભલામણ છે.',
                          'This student achieved below 50%. It is recommended to revise fundamental concepts of this unit.'
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {/* Question by Question Review */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <span>{tr('પ્રશ્ન-વાર વિગતવાર ઉત્તરો (Question-by-Question Evaluation)', 'Question-by-Question Answers')}</span>
                  </h4>

                  {detailAttempt.detailedAnswers?.map((ans: any, qIdx: number) => {
                    return (
                      <div
                        key={ans.questionId || qIdx}
                        className={`p-4 rounded-2xl border transition-all ${
                          ans.isCorrect
                            ? 'bg-emerald-950/15 border-emerald-500/30'
                            : 'bg-rose-950/15 border-rose-500/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center space-x-2">
                            <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center ${
                              ans.isCorrect ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
                            }`}>
                              {qIdx + 1}
                            </span>
                            {ans.topicName && (
                              <span className="text-[10px] font-semibold text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                                {trItem(ans.topicNameGu, ans.topicName)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            {ans.isCorrect ? (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{tr('સાચો ઉત્તર', 'Correct')}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[11px] font-bold">
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{tr('ખોટો ઉત્તર', 'Incorrect')}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Question Text */}
                        <p className="text-xs sm:text-sm font-semibold text-white mt-2.5 leading-relaxed">
                          {trItem(ans.questionTextGu, ans.questionText)}
                        </p>

                        {/* Options with student pick highlighted */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                          {ans.options?.map((opt: any, oIdx: number) => {
                            const isChosen = opt.id === ans.selectedOptionId;
                            const isRight = opt.isCorrect;

                            return (
                              <div
                                key={opt.id || oIdx}
                                className={`p-2.5 rounded-xl text-xs flex items-center space-x-2 border transition-all ${
                                  isRight
                                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-bold'
                                    : isChosen
                                    ? 'bg-rose-500/20 border-rose-500/50 text-rose-200 font-bold'
                                    : 'bg-slate-900 border-slate-800 text-slate-300'
                                }`}
                              >
                                <span className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                  isRight
                                    ? 'bg-emerald-500 text-slate-950'
                                    : isChosen
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-slate-800 text-slate-400'
                                }`}>
                                  {String.fromCharCode(65 + oIdx)}
                                </span>
                                <span className="flex-1 truncate">{trItem(opt.optionTextGu, opt.optionText)}</span>
                                {isChosen && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/80 text-white font-semibold">
                                    {tr('વિદ્યાર્થી ઉત્તર', 'Student Pick')}
                                  </span>
                                )}
                                {isRight && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation */}
                        {ans.explanation && (
                          <div className="mt-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 space-y-1">
                            <span className="font-bold text-amber-400 flex items-center space-x-1">
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{tr('વિગતવાર સમજૂતી:', 'Pedagogical Explanation:')}</span>
                            </span>
                            <p className="leading-relaxed">
                              {trItem(ans.explanationGu, ans.explanation)}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {tr('વર્ચ્યુઅલ સ્ટડી આસિસ્ટન્ટ - મૂલ્યાંકન અહેવાલ', 'Virtual Study Assistant - Evaluation Record')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setDetailAttemptId(null);
                  setDetailAttempt(null);
                }}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
              >
                {tr('બંધ કરો', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 mx-auto flex items-center justify-center border border-rose-500/30">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">
                {tr('ટેસ્ટ પ્રયાસ રદ કરવાની ખાતરી કરો', 'Confirm Reset Attempt')}
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                {tr(
                  'આ વિદ્યાર્થીનો આ કસોટી પ્રયાસ અને તમામ ઉત્તરો કાયમ માટે હટાવી દેવામાં આવશે, જેથી તે ફરીથી કસોટી આપી શકશે.',
                  'This attempt will be permanently deleted, allowing the student to retake the test.'
                )}
              </p>
            </div>
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                {tr('રદ કરો', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAttempt(deleteConfirmId)}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30"
              >
                {tr('હા, રદ કરો', 'Yes, Delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
