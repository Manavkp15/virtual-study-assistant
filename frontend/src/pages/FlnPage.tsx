import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Layers,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FLN_ACTIVITIES, FlnActivity } from '../data/flnActivities';

type CategoryFilter = 'ALL' | 'LITERACY' | 'NUMERACY';

interface FlnProgressMap {
  [activityId: string]: {
    bestScore: number;
    total: number;
    completedAt: string;
  };
}

export const FlnPage: React.FC = () => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const isGu = i18n.language === 'gu';

  const tr = (gu: string, en: string) => (isGu ? gu : en);

  const storageKey = `vsa_fln_progress_${user?.id || 'guest'}`;

  const [progress, setProgress] = useState<FlnProgressMap>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress, storageKey]);

  const [filter, setFilter] = useState<CategoryFilter>('ALL');
  const [activeActivity, setActiveActivity] = useState<FlnActivity | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const filteredActivities = useMemo(() => {
    if (filter === 'ALL') return FLN_ACTIVITIES;
    return FLN_ACTIVITIES.filter((a) => a.category === filter);
  }, [filter]);

  const completedCount = useMemo(
    () => FLN_ACTIVITIES.filter((a) => Boolean(progress[a.id])).length,
    [progress]
  );

  const startActivity = (activity: FlnActivity) => {
    setActiveActivity(activity);
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!activeActivity || selectedOption !== null) return;
    setSelectedOption(optionIdx);
    const currentQuestion = activeActivity.questions[questionIndex];
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!activeActivity) return;
    const isLast = questionIndex + 1 >= activeActivity.questions.length;
    if (isLast) {
      setFinished(true);
      setProgress((prev) => {
        const existing = prev[activeActivity.id];
        const bestScore = existing ? Math.max(existing.bestScore, score) : score;
        return {
          ...prev,
          [activeActivity.id]: {
            bestScore,
            total: activeActivity.questions.length,
            completedAt: new Date().toISOString(),
          },
        };
      });
    } else {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  if (activeActivity) {
    const questions = activeActivity.questions;
    const currentQ = questions[questionIndex];
    const passage = isGu ? currentQ.passageGu : currentQ.passageEn;
    const options = isGu ? currentQ.optionsGu : currentQ.optionsEn;

    if (finished) {
      const percentage = Math.round((score / questions.length) * 100);
      return (
        <div className="max-w-3xl mx-auto space-y-6">
          <button
            onClick={() => setActiveActivity(null)}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {tr('બધી FLN પ્રવૃત્તિઓ પર પાછા જાઓ', 'Back to FLN Activities')}
          </button>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
              <Trophy className="w-10 h-10 text-amber-400" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                {tr(`પ્રવૃત્તિ ${activeActivity.number}`, `Activity ${activeActivity.number}`)}
              </p>
              <h2 className="text-2xl font-bold text-white">
                {tr(activeActivity.titleGu, activeActivity.titleEn)}
              </h2>
              <p className="text-slate-400 text-sm">
                {tr(
                  'તમે આ FLN પ્રવૃત્તિના બધા 10 પ્રશ્નો પૂર્ણ કર્યા છે!',
                  'You have completed all 10 questions in this FLN activity!'
                )}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                <div className="text-2xl font-bold text-emerald-400">
                  {score}/{questions.length}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {tr('સાચા જવાબ', 'Correct')}
                </div>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                <div className="text-2xl font-bold text-indigo-400">{percentage}%</div>
                <div className="text-xs text-slate-400 mt-1">
                  {tr('ટકાવારી', 'Accuracy')}
                </div>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
                <div className="text-2xl font-bold text-amber-400">
                  {Math.max(progress[activeActivity.id]?.bestScore ?? score, score)}/{questions.length}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {tr('શ્રેષ્ઠ સ્કોર', 'Best Score')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => startActivity(activeActivity)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                {tr('ફરીથી પ્રયાસ કરો', 'Retry Activity')}
              </button>
              <button
                onClick={() => setActiveActivity(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition-colors"
              >
                {tr('અન્ય પ્રવૃત્તિ પસંદ કરો', 'Choose Another Activity')}
              </button>
            </div>
          </div>
        </div>
      );
    }

    const isAnswered = selectedOption !== null;
    const isCorrect = selectedOption === currentQ.correctIndex;
    const progressPct = Math.round(((questionIndex + (isAnswered ? 1 : 0)) / questions.length) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveActivity(null)}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {tr('પ્રવૃત્તિઓ પર પાછા જાઓ', 'Back to Activities')}
          </button>
          <div className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
            {tr('સ્કોર', 'Score')}: <span className="text-white font-semibold">{score}</span> / {questions.length}
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                {tr(`પ્રવૃત્તિ ${activeActivity.number}`, `Activity ${activeActivity.number}`)} • {activeActivity.pagesRef}
              </span>
              <h2 className="text-xl font-bold text-white mt-0.5">
                {tr(activeActivity.titleGu, activeActivity.titleEn)}
              </h2>
            </div>
            <span className="text-xs font-medium px-3 py-1 rounded-full bg-slate-800 text-slate-300">
              {tr(`પ્રશ્ન ${questionIndex + 1} / ${questions.length}`, `Question ${questionIndex + 1} of ${questions.length}`)}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {passage && (
            <div className="bg-slate-950/80 border border-indigo-500/30 rounded-xl p-4 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-1.5">
                {tr('ફકરો / કવિતા વાંચો', 'Read Passage / Poem')}
              </div>
              {passage}
            </div>
          )}

          <div className="text-lg font-semibold text-white leading-snug">
            {tr(currentQ.questionGu, currentQ.questionEn)}
          </div>

          <div className="space-y-2.5">
            {options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = idx === currentQ.correctIndex;

              let buttonClass =
                'w-full text-left px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 text-sm ';
              if (!isAnswered) {
                buttonClass += 'bg-slate-950/60 border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/70 text-slate-200';
              } else if (isRightOption) {
                buttonClass += 'bg-emerald-500/15 border-emerald-500 text-emerald-200';
              } else if (isSelected) {
                buttonClass += 'bg-rose-500/15 border-rose-500 text-rose-200';
              } else {
                buttonClass += 'bg-slate-950/40 border-slate-800/60 text-slate-500';
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={buttonClass}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </span>
                  {isAnswered && isRightOption && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                  {isAnswered && isSelected && !isRightOption && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`rounded-xl p-4 border text-sm space-y-1 ${
                isCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
              }`}
            >
              <div className="font-semibold">
                {isCorrect
                  ? tr('શાબાશ! સાચો જવાબ.', 'Great job! Correct answer.')
                  : tr('સમજૂતી:', 'Explanation:')}
              </div>
              <p className="text-slate-200">
                {tr(currentQ.explanationGu, currentQ.explanationEn)}
              </p>
            </div>
          )}

          {isAnswered && (
            <div className="flex justify-end pt-1">
              <button
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
              >
                {questionIndex + 1 >= questions.length
                  ? tr('પરિણામ જુઓ', 'View Result')
                  : tr('આગળનો પ્રશ્ન', 'Next Question')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-emerald-950/60 border border-indigo-500/25 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            {tr('પાયો મજબૂત બનાવો (ધોરણ 6 થી 8)', 'Foundational Literacy & Numeracy (Std 6–8)')}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {tr('FLN પ્રવૃત્તિ કેન્દ્ર', 'FLN Practice Hub')}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            {tr(
              'બધા વિષયોમાં પાયાની સમજ મજબૂત કરવા માટે FLN કાર્યપોથી પર આધારિત 7 પ્રવૃત્તિઓ (દરેક પ્રવૃત્તિમાં 10 પ્રશ્નો).',
              'Strengthen core reading and maths skills with 7 workbook-based activities (10 questions per activity).'
            )}
          </p>
        </div>

        <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-5 py-3.5 flex items-center gap-3 shrink-0">
          <Award className="w-8 h-8 text-amber-400" />
          <div>
            <div className="text-lg font-bold text-white">
              {completedCount} / {FLN_ACTIVITIES.length}
            </div>
            <div className="text-xs text-slate-400">
              {tr('પૂર્ણ કરેલ પ્રવૃત્તિઓ', 'Activities Completed')}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL' as CategoryFilter, labelGu: 'બધી પ્રવૃત્તિઓ (7)', labelEn: 'All Activities (7)', icon: Layers },
          { id: 'LITERACY' as CategoryFilter, labelGu: 'ભાષા / વાંચન (3)', labelEn: 'Literacy / Gujarati (3)', icon: BookOpen },
          { id: 'NUMERACY' as CategoryFilter, labelGu: 'ગણિત / સંખ્યાજ્ઞાન (4)', labelEn: 'Numeracy / Maths (4)', icon: Calculator },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                active
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tr(tab.labelGu, tab.labelEn)}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredActivities.map((activity) => {
          const stat = progress[activity.id];
          const isLiteracy = activity.category === 'LITERACY';

          return (
            <div
              key={activity.id}
              className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                      isLiteracy
                        ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                        : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    {isLiteracy ? <BookOpen className="w-3.5 h-3.5" /> : <Calculator className="w-3.5 h-3.5" />}
                    {isLiteracy
                      ? tr('ભાષા (વાંચન-લેખન)', 'Literacy')
                      : tr('ગણિત (સંખ્યાજ્ઞાન)', 'Numeracy')}
                  </span>

                  <span className="text-xs text-slate-400">{activity.pagesRef}</span>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {tr(`પ્રવૃત્તિ ${activity.number}`, `Activity ${activity.number}`)} • {activity.questions.length}{' '}
                    {tr('પ્રશ્નો', 'Questions')}
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">
                    {tr(activity.titleGu, activity.titleEn)}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">
                    {tr(activity.subtitleGu, activity.subtitleEn)}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                {stat ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                    <Trophy className="w-3.5 h-3.5" />
                    {tr('શ્રેષ્ઠ:', 'Best:')} {stat.bestScore}/{stat.total}
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">
                    {tr('હજી શરૂ નથી કર્યું', 'Not started yet')}
                  </span>
                )}

                <button
                  onClick={() => startActivity(activity)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                >
                  {stat ? tr('ફરી પ્રયાસ કરો', 'Practice Again') : tr('શરૂ કરો', 'Start Activity')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
