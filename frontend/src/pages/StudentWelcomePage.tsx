import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Flame,
  Sparkles,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface TodayTaskItem {
  id: string;
  title: string;
  subtitle?: string;
  completed?: boolean;
  path: string;
}

export const StudentWelcomePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isGu = i18n.language === 'gu';
  const tr = (gu: string, en: string) => (isGu ? gu : en);

  const [tasks, setTasks] = useState<TodayTaskItem[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  const pointsAwardedToday = Number(sessionStorage.getItem('vsa_login_points_awarded') || '0');
  const totalPoints = user?.profile?.points ?? 0;
  const streakCount = user?.profile?.streakCount ?? 1;

  useEffect(() => {
    const loadTodayTasks = async () => {
      setLoadingTasks(true);
      const collected: TodayTaskItem[] = [];

      try {
        const [planRes, hwRes] = await Promise.all([
          api.get('/study-plan').catch(() => null),
          api.get('/homework').catch(() => null),
        ]);

        const planTasks = planRes?.data?.tasks || planRes?.data?.studyPlan?.tasks || [];
        if (Array.isArray(planTasks)) {
          const todayStr = new Date().toISOString().slice(0, 10);
          planTasks
            .filter((t: any) => !t.scheduledDate || String(t.scheduledDate).slice(0, 10) === todayStr || !t.completed)
            .slice(0, 3)
            .forEach((t: any, idx: number) => {
              collected.push({
                id: t.id || `plan-${idx}`,
                title: t.title || t.topicName || tr('આજનો અભ્યાસ ટાસ્ક', "Today's Study Task"),
                subtitle: t.subjectName || tr('અભ્યાસ યોજના', 'Study Plan'),
                completed: Boolean(t.completed),
                path: '/study-plan',
              });
            });
        }

        const homeworks = hwRes?.data?.homeworks || hwRes?.data || [];
        if (Array.isArray(homeworks)) {
          homeworks
            .filter((h: any) => !h.submission && h.status !== 'SUBMITTED' && h.status !== 'APPROVED')
            .slice(0, 2)
            .forEach((h: any, idx: number) => {
              collected.push({
                id: h.id || `hw-${idx}`,
                title: h.title || tr('ગૃહકાર્ય પૂર્ણ કરો', 'Complete Homework'),
                subtitle: h.subject?.name || tr('ગૃહકાર્ય', 'Homework'),
                completed: false,
                path: '/homework',
              });
            });
        }
      } catch {
        // fallback handled below
      }

      if (collected.length === 0) {
        collected.push(
          {
            id: 'default-fln',
            title: tr('FLN 10-પ્રશ્નોનો ટેસ્ટ પૂર્ણ કરો', 'Complete a 10-Question FLN Test'),
            subtitle: tr('પાયાની સાક્ષરતા અને સંખ્યાજ્ઞાન', 'Foundational Literacy & Numeracy'),
            path: '/fln',
          },
          {
            id: 'default-test',
            title: tr('વિષયવાર ટેસ્ટ આપીને +2 થી +5 પોઈન્ટ્સ મેળવો', 'Take a Subject Exam to earn +2 to +5 points'),
            subtitle: tr('પરીક્ષાઓ / ટેસ્ટ', 'Tests & Exams'),
            path: '/tests',
          },
          {
            id: 'default-plan',
            title: tr('આજની અભ્યાસ યોજના તપાસો', "Review Today's Study Plan"),
            subtitle: tr('અભ્યાસ યોજના', 'Study Plan'),
            path: '/study-plan',
          }
        );
      }

      setTasks(collected);
      setLoadingTasks(false);
    };

    loadTodayTasks();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-emerald-950/70 border border-indigo-500/30 rounded-3xl p-7 shadow-xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          {tr('દૈનિક લોગિન સ્વાગત', 'Daily Login Welcome')}
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold text-white">
              {tr(`સ્વાગત છે, ${user?.name || 'વિદ્યાર્થી'}! 👋`, `Welcome back, ${user?.name || 'Student'}! 👋`)}
            </h1>
            <p className="text-slate-300 text-sm max-w-xl">
              {tr(
                'આજનો દિવસ સફળ બનાવવા માટે તૈયાર છો? તમારી આજની સ્ટ્રીક, પોઈન્ટ્સ અને આજના કાર્યો અહીં છે.',
                "Ready to make today count? Here is your daily streak, points earned, and today's tasks."
              )}
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 transition-all shrink-0 cursor-pointer"
          >
            {tr('ડેશબોર્ડ પર જાઓ', 'Go to Dashboard')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Daily Streak + Points Earned Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Daily Streak */}
        <div className="bg-slate-900/85 border border-amber-500/30 rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
              {tr('દૈનિક નિયમિતતા (Daily Streak)', 'Daily Streak')}
            </div>
            <div className="text-3xl font-black text-white">
              {streakCount} {tr('દિવસ', streakCount === 1 ? 'Day' : 'Days')} 🔥
            </div>
            <p className="text-xs text-slate-400">
              {tr(
                'નિયમિત દરરોજ લોગિન કરીને તમારી સ્ટ્રીક જાળવી રાખો!',
                'Strict daily tracking: log in every day to keep your streak growing!'
              )}
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Flame className="w-8 h-8 text-amber-400 fill-amber-400" />
          </div>
        </div>

        {/* Points Earned */}
        <div className="bg-slate-900/85 border border-emerald-500/30 rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {tr('મળેલા પોઈન્ટ્સ (Points Earned)', 'Points Earned')}
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-black text-white">⭐ {totalPoints}</span>
              {pointsAwardedToday > 0 ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                  +{pointsAwardedToday} {tr('આજે મળ્યા!', 'earned today!')}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium">
                  {tr('આજના +2 પહેલેથી જમા છે', 'Today +2 already claimed')}
                </span>
              )}
            </div>
            <button
              onClick={() => navigate('/point-history')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              {tr('પોઈન્ટ ઇતિહાસ જુઓ', 'View Point History')}
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Star className="w-8 h-8 text-emerald-400 fill-emerald-400" />
          </div>
        </div>
      </div>

      {/* Today's Tasks */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-400" />
            {tr('આજના કાર્યો (Today’s Tasks)', "Today's Tasks")}
          </h2>
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <CalendarCheck className="w-4 h-4 text-indigo-400" />
            {new Date().toLocaleDateString()}
          </span>
        </div>

        <div className="divide-y divide-slate-800/70">
          {loadingTasks ? (
            <div className="py-10 text-center text-sm text-slate-400">
              {tr('આજના કાર્યો લોડ થઈ રહ્યા છે...', "Loading today's tasks...")}
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => navigate(task.path)}
                className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      task.completed
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30'
                    }`}
                  >
                    {task.completed ? <CheckCircle2 className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{task.title}</div>
                    {task.subtitle && <div className="text-xs text-slate-400 mt-0.5">{task.subtitle}</div>}
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 shrink-0">
                  {task.completed ? tr('પૂર્ણ', 'Done') : tr('ખોલો', 'Open')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Quick Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          onClick={() => navigate('/point-history')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
        >
          <Award className="w-4 h-4 text-emerald-400" />
          {tr('પોઈન્ટ ઇતિહાસ', 'Point History')}
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {tr('ડેશબોર્ડ પર આગળ વધો', 'Continue to Dashboard')}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      </div>
    </div>
  );
};
