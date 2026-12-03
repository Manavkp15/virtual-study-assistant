import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FlnTestQuestion, generateFlnTest } from '../data/flnTestGenerator';

const FLN_PDF_URL = '/fln/STD-6-To-8-FLN-Book.pdf';

interface FlnTestStats {
  testsCompleted: number;
  totalCorrect: number;
  totalQuestions: number;
  lastScore: number;
}

export const FlnPage: React.FC = () => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const isGu = i18n.language === 'gu';
  const tr = (gu: string, en: string) => (isGu ? gu : en);

  const statsKey = `vsa_fln_test_stats_${user?.id || 'guest'}`;
  const [stats, setStats] = useState<FlnTestStats>(() => {
    try {
      const raw = localStorage.getItem(statsKey);
      return raw
        ? JSON.parse(raw)
        : { testsCompleted: 0, totalCorrect: 0, totalQuestions: 0, lastScore: 0 };
    } catch {
      return { testsCompleted: 0, totalCorrect: 0, totalQuestions: 0, lastScore: 0 };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(statsKey, JSON.stringify(stats));
    } catch {
      // ignore storage errors
    }
  }, [stats, statsKey]);

  const [testNumber, setTestNumber] = useState<number>(() => stats.testsCompleted + 1);
  const [questions, setQuestions] = useState<FlnTestQuestion[]>(() =>
    generateFlnTest(stats.testsCompleted + 1)
  );
  const [nextTestQuestions, setNextTestQuestions] = useState<FlnTestQuestion[] | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [testFinished, setTestFinished] = useState(false);
  const [showPdf, setShowPdf] = useState(false);

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === questions[questionIndex].correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    const isLast = questionIndex + 1 >= questions.length;
    if (isLast) {
      // Automatically generate the next 10-question test as soon as this test completes
      const upcomingNumber = testNumber + 1;
      setNextTestQuestions(generateFlnTest(upcomingNumber));
      setTestFinished(true);
      setStats((prev) => ({
        testsCompleted: prev.testsCompleted + 1,
        totalCorrect: prev.totalCorrect + score,
        totalQuestions: prev.totalQuestions + questions.length,
        lastScore: score,
      }));
      api
        .post('/fln/results', {
          testNumber,
          score,
          total: questions.length,
        })
        .catch(() => {
          // ignore network error; local stats are already saved
        });
    } else {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleStartNextTest = () => {
    const upcomingNumber = testNumber + 1;
    const readyQuestions = nextTestQuestions ?? generateFlnTest(upcomingNumber);
    setTestNumber(upcomingNumber);
    setQuestions(readyQuestions);
    setNextTestQuestions(null);
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setTestFinished(false);
  };

  const currentQ = questions[questionIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = currentQ ? selectedOption === currentQ.correctIndex : false;
  const progressPct = Math.round(((questionIndex + (isAnswered ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header + PDF Controls */}
      <div className="bg-gradient-to-r from-indigo-950/90 via-slate-900 to-emerald-950/60 border border-indigo-500/25 rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            {tr('પાયાની સાક્ષરતા અને સંખ્યાજ્ઞાન (FLN)', 'Foundational Literacy and Numeracy (FLN)')}
          </div>
          <h1 className="text-2xl font-bold text-white">
            {tr(`FLN ટેસ્ટ #${testNumber} (10 પ્રશ્નો)`, `FLN Test #${testNumber} (10 Questions)`)}
          </h1>
          <p className="text-sm text-slate-300">
            {tr(
              'એક ટેસ્ટ પૂર્ણ થતાં જ આપમેળે નવો 10 પ્રશ્નોનો ટેસ્ટ તૈયાર થશે.',
              'As soon as you complete this 10-question test, a brand new test is automatically generated.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2 flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-sm font-bold text-white">{stats.testsCompleted}</div>
              <div className="text-[11px] text-slate-400">{tr('પૂર્ણ ટેસ્ટ', 'Tests Done')}</div>
            </div>
          </div>

          <button
            onClick={() => setShowPdf((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            {showPdf ? tr('PDF છુપાવો', 'Hide PDF') : tr('કાર્યપોથી PDF જુઓ', 'View Workbook PDF')}
          </button>

          <a
            href={FLN_PDF_URL}
            download="STD-6-To-8-FLN-Book.pdf"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-200 text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            {tr('PDF', 'PDF')}
          </a>
        </div>
      </div>

      {/* Collapsible Attached Workbook PDF */}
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
          <iframe
            src={FLN_PDF_URL}
            title="Foundational Literacy and Numeracy (FLN) PDF"
            className="w-full h-[65vh] border-0"
          />
        </div>
      )}

      {/* Test Complete -> Next Test Automatically Generated */}
      {testFinished ? (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
            <Trophy className="w-10 h-10 text-amber-400" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {tr(
                `નવો ટેસ્ટ #${testNumber + 1} આપમેળે તૈયાર થઈ ગયો છે!`,
                `Test #${testNumber + 1} has been automatically generated!`
              )}
            </div>
            <h2 className="text-2xl font-bold text-white">
              {tr(`FLN ટેસ્ટ #${testNumber} પૂર્ણ!`, `FLN Test #${testNumber} Completed!`)}
            </h2>
            <p className="text-slate-400 text-sm">
              {tr(
                'તમે આ ટેસ્ટના બધા 10 પ્રશ્નો પૂર્ણ કર્યા છે. હવે આગળનો નવો ટેસ્ટ શરૂ કરો.',
                'You finished all 10 questions. Start your newly generated next test below.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-emerald-400">
                {score}/{questions.length}
              </div>
              <div className="text-xs text-slate-400 mt-1">{tr('સાચા જવાબ', 'Score')}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-indigo-400">
                {Math.round((score / questions.length) * 100)}%
              </div>
              <div className="text-xs text-slate-400 mt-1">{tr('ટકાવારી', 'Accuracy')}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-amber-400">#{testNumber + 1}</div>
              <div className="text-xs text-slate-400 mt-1">{tr('આગળનો ટેસ્ટ', 'Next Test')}</div>
            </div>
          </div>

          <button
            onClick={handleStartNextTest}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors"
          >
            {tr(`ટેસ્ટ #${testNumber + 1} શરૂ કરો`, `Start Auto-Generated Test #${testNumber + 1}`)}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Active 10-Question Test Player */
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                {tr(currentQ.topicGu, currentQ.topicEn)}
              </span>
              <div className="text-xs text-slate-400 mt-0.5">
                {tr(`ટેસ્ટ #${testNumber}`, `Test #${testNumber}`)} •{' '}
                {tr(`પ્રશ્ન ${questionIndex + 1} / ${questions.length}`, `Question ${questionIndex + 1} of ${questions.length}`)}
              </div>
            </div>

            <div className="text-xs text-slate-300 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-full">
              {tr('સ્કોર', 'Score')}: <span className="text-white font-semibold">{score}</span> / {questions.length}
            </div>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {(isGu ? currentQ.passageGu : currentQ.passageEn) && (
            <div className="bg-slate-950/80 border border-indigo-500/30 rounded-xl p-4 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {isGu ? currentQ.passageGu : currentQ.passageEn}
            </div>
          )}

          <div className="text-lg font-semibold text-white leading-snug">
            {tr(currentQ.questionGu, currentQ.questionEn)}
          </div>

          <div className="space-y-2.5">
            {(isGu ? currentQ.optionsGu : currentQ.optionsEn).map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = idx === currentQ.correctIndex;

              let buttonClass =
                'w-full text-left px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 text-sm ';
              if (!isAnswered) {
                buttonClass +=
                  'bg-slate-950/60 border-slate-800 hover:border-indigo-500/60 hover:bg-slate-800/70 text-slate-200';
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
                {isCorrect ? tr('શાબાશ! સાચો જવાબ.', 'Great job! Correct answer.') : tr('સમજૂતી:', 'Explanation:')}
              </div>
              <p className="text-slate-200">{tr(currentQ.explanationGu, currentQ.explanationEn)}</p>
            </div>
          )}

          {isAnswered && (
            <div className="flex justify-end pt-1">
              <button
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
              >
                {questionIndex + 1 >= questions.length
                  ? tr('ટેસ્ટ પૂર્ણ કરો અને નવો ટેસ્ટ બનાવો', 'Finish & Auto-Generate Next Test')
                  : tr('આગળનો પ્રશ્ન', 'Next Question')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
