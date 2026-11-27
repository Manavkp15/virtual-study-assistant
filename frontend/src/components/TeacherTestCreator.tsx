import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { tr, trSubject, trItem, getLocalizedStandardLabel } from '../utils/tr';
import { useAuth } from '../context/AuthContext';
import {
  getUserAssignedSubjects,
  formatUserSubjectsDisplay
} from '../utils/subjectConstants';
import {
  FileCheck2,
  Plus,
  PlusCircle,
  Search,
  Filter,
  Check,
  CheckCircle2,
  Trash2,
  Clock,
  Award,
  BookOpen,
  Eye,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Layers,
  ChevronRight,
  X,
  FileQuestion,
  ListOrdered,
  Shuffle,
  BarChart3,
  Calendar,
  Zap,
  Info
} from 'lucide-react';

interface TeacherTestCreatorProps {
  onTestCreated?: (test: any) => void;
  onViewResults?: (testId: string) => void;
}

export const TeacherTestCreator: React.FC<TeacherTestCreatorProps> = ({
  onTestCreated,
  onViewResults
}) => {
  const { user } = useAuth();
  const { t, i18n } = useTranslation(['admin', 'tests', 'common']);

  const [activeSubTab, setActiveSubTab] = useState<'CREATE' | 'LIST'>('CREATE');

  // Subjects & Questions Data
  const [subjects, setSubjects] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [existingTests, setExistingTests] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingTests, setLoadingTests] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Form Fields
  const [standard, setStandard] = useState<string>('Standard 8');
  const [subjectId, setSubjectId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('MEDIUM');
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [passPercentage, setPassPercentage] = useState<number>(60);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  // Filter state for picking questions
  const [questionSearch, setQuestionSearch] = useState<string>('');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('ALL');
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<string>('ALL');

  // Custom question authoring modal state
  const [isAddQuestionModalOpen, setIsAddQuestionModalOpen] = useState<boolean>(false);
  const [newQText, setNewQText] = useState<string>('');
  const [newQExplanation, setNewQExplanation] = useState<string>('');
  const [newQDifficulty, setNewQDifficulty] = useState<string>('MEDIUM');
  const [newQTopicId, setNewQTopicId] = useState<string>('');
  const [newQOptA, setNewQOptA] = useState<string>('');
  const [newQOptB, setNewQOptB] = useState<string>('');
  const [newQOptC, setNewQOptC] = useState<string>('');
  const [newQOptD, setNewQOptD] = useState<string>('');
  const [newQCorrectIdx, setNewQCorrectIdx] = useState<number>(0);

  // Preview existing test modal
  const [previewTest, setPreviewTest] = useState<any | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Notifications
  const [msg, setMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    fetchInitialData();
  }, [i18n.language]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [subRes, qRes, testsRes] = await Promise.all([
        api.get('/student/subjects'),
        api.get('/admin/questions'),
        api.get('/admin/tests').catch(() => ({ data: { tests: [] } }))
      ]);

      const subList = subRes.data?.subjects || subRes.data || [];
      setSubjects(subList);

      const qList = qRes.data?.questions || qRes.data || [];
      setQuestions(qList);

      const tList = testsRes.data?.tests || [];
      setExistingTests(tList);

      // Pre-select first matching subject
      if (subList.length > 0) {
        const stdSubjects = subList.filter((s: any) => (s.standard || 'Standard 8') === standard);
        if (stdSubjects.length > 0) {
          setSubjectId(stdSubjects[0].id);
        } else {
          setSubjectId(subList[0].id);
        }
      }
    } catch (err: any) {
      console.error('Failed to load initial test creator data:', err);
      setErrorMsg(tr('માહિતી લાવવામાં ક્ષતિ આવી છે.', 'Failed to load initial data.'));
    } finally {
      setLoading(false);
    }
  };

  const fetchTestsList = async () => {
    setLoadingTests(true);
    try {
      const res = await api.get('/admin/tests');
      setExistingTests(res.data?.tests || []);
    } catch (err) {
      console.error('Failed to fetch tests list:', err);
    } finally {
      setLoadingTests(false);
    }
  };

  // Keep subject selection aligned when standard changes
  const handleStandardChange = (newStd: string) => {
    setStandard(newStd);
    const stdSubjects = subjects.filter(s => (s.standard || 'Standard 8') === newStd);
    if (stdSubjects.length > 0) {
      setSubjectId(stdSubjects[0].id);
    } else {
      setSubjectId('');
    }
    // Deselect questions that don't belong to the new standard/subject
    setSelectedQuestionIds([]);
  };

  // Current Subject Object
  const currentSubject = subjects.find(s => s.id === subjectId);

  // Available topics for selected subject
  const availableTopics: Array<{ id: string; name: string; nameGu?: string; chapterName?: string }> = [];
  if (currentSubject?.chapters) {
    currentSubject.chapters.forEach((chap: any) => {
      if (chap.topics) {
        chap.topics.forEach((top: any) => {
          availableTopics.push({
            id: top.id,
            name: top.name,
            nameGu: top.nameGu,
            chapterName: chap.name
          });
        });
      }
    });
  }

  // Filtered available questions for the selected subject & standard
  const availableQuestions = questions.filter(q => {
    const qSubId = q.topic?.chapter?.subject?.id;
    const qStd = q.topic?.chapter?.subject?.standard || 'Standard 8';

    if (qSubId && subjectId && qSubId !== subjectId) return false;
    if (qStd !== standard) return false;

    if (selectedTopicFilter !== 'ALL' && q.topicId !== selectedTopicFilter) {
      return false;
    }

    if (selectedDifficultyFilter !== 'ALL' && q.difficulty !== selectedDifficultyFilter) {
      return false;
    }

    if (questionSearch.trim()) {
      const term = questionSearch.toLowerCase();
      const txt = (q.questionText || '').toLowerCase();
      const txtGu = (q.questionTextGu || '').toLowerCase();
      const topName = (q.topic?.name || '').toLowerCase();
      if (!txt.includes(term) && !txtGu.includes(term) && !topName.includes(term)) {
        return false;
      }
    }

    return true;
  });

  const toggleQuestionSelection = (qId: string) => {
    setSelectedQuestionIds(prev =>
      prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]
    );
  };

  // Quick auto-select random questions
  const handleAutoSelect = (count: number) => {
    const pool = [...availableQuestions];
    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, count).map(q => q.id);
    setSelectedQuestionIds(chosen);
    setMsg(tr(`${chosen.length} પ્રશ્નો સ્વચાલિત રીતે પસંદ કરવામાં આવ્યા છે.`, `Auto-selected ${chosen.length} questions.`));
    setTimeout(() => setMsg(''), 4000);
  };

  const handleSelectAllVisible = () => {
    const visibleIds = availableQuestions.map(q => q.id);
    const combined = Array.from(new Set([...selectedQuestionIds, ...visibleIds]));
    setSelectedQuestionIds(combined);
  };

  const handleClearSelection = () => {
    setSelectedQuestionIds([]);
  };

  // Quick title suggestion applicator
  const applyTitleSuggestion = (suggestedTitle: string) => {
    setTitle(suggestedTitle);
  };

  // Handle adding custom question on the fly
  const handleSaveCustomQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQText.trim()) {
      setErrorMsg(tr('પ્રશ્નનું લખાણ દાખલ કરો.', 'Please enter question text.'));
      return;
    }
    if (!newQTopicId) {
      setErrorMsg(tr('કૃપા કરીને મુદ્દો (Topic) પસંદ કરો.', 'Please select a topic.'));
      return;
    }
    if (!newQOptA.trim() || !newQOptB.trim() || !newQOptC.trim() || !newQOptD.trim()) {
      setErrorMsg(tr('બધા ૪ વિકલ્પો ભરવા જરૂરી છે.', 'All 4 options are required.'));
      return;
    }

    try {
      const options = [
        { optionText: newQOptA, isCorrect: newQCorrectIdx === 0 },
        { optionText: newQOptB, isCorrect: newQCorrectIdx === 1 },
        { optionText: newQOptC, isCorrect: newQCorrectIdx === 2 },
        { optionText: newQOptD, isCorrect: newQCorrectIdx === 3 }
      ];

      const res = await api.post('/admin/questions', {
        topicId: newQTopicId,
        questionText: newQText,
        questionTextGu: newQText,
        explanation: newQExplanation,
        explanationGu: newQExplanation,
        difficulty: newQDifficulty,
        options
      });

      const createdQ = res.data?.question;
      if (createdQ) {
        setQuestions(prev => [createdQ, ...prev]);
        setSelectedQuestionIds(prev => [createdQ.id, ...prev]);
        setMsg(tr('નવો પ્રશ્ન સફળતાપૂર્વક ઉમેરાયો અને ટેસ્ટમાં સામેલ થયો!', 'New question created and added to test!'));
        setTimeout(() => setMsg(''), 4000);
      }

      // Reset modal fields
      setIsAddQuestionModalOpen(false);
      setNewQText('');
      setNewQExplanation('');
      setNewQOptA('');
      setNewQOptB('');
      setNewQOptC('');
      setNewQOptD('');
      setNewQCorrectIdx(0);
    } catch (err: any) {
      console.error('Error creating custom question:', err);
      setErrorMsg(err.response?.data?.error || tr('પ્રશ્ન ઉમેરવામાં નિષ્ફળ.', 'Failed to create question.'));
    }
  };

  // Submit and create test
  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg(tr('કૃપા કરીને ટેસ્ટનું શીર્ષક દાખલ કરો.', 'Please enter test title.'));
      return;
    }
    if (!subjectId) {
      setErrorMsg(tr('કૃપા કરીને વિષય પસંદ કરો.', 'Please select a subject.'));
      return;
    }
    if (selectedQuestionIds.length === 0) {
      setErrorMsg(tr('કૃપા કરીને ટેસ્ટ માટે ઓછામાં ઓછો ૧ પ્રશ્ન પસંદ કરો.', 'Please select at least 1 question for the test.'));
      return;
    }

    setSubmitting(true);
    setMsg('');
    setErrorMsg('');

    try {
      const payload = {
        title: title.trim(),
        titleGu: title.trim(),
        description: description.trim() || `${currentSubject?.name || 'Subject'} Practice Examination`,
        descriptionGu: description.trim() || `${currentSubject?.nameGu || currentSubject?.name || 'વિષય'} મૂલ્યાંકન કસોટી`,
        subjectId,
        difficulty,
        durationMinutes: Number(durationMinutes) || 15,
        passPercentage: Number(passPercentage) || 60,
        questionIds: selectedQuestionIds
      };

      const res = await api.post('/admin/tests', payload);
      const newTest = res.data?.test;

      setMsg(tr(
        `ટેસ્ટ "${title}" (${selectedQuestionIds.length} પ્રશ્નો) સફળતાપૂર્વક તૈયાર કરવામાં આવી! વિદ્યાર્થીઓ હવે આ ટેસ્ટ આપી શકશે.`,
        `Test "${title}" (${selectedQuestionIds.length} questions) created successfully! Students can now take this test.`
      ));

      if (onTestCreated) {
        onTestCreated(newTest);
      }

      // Reset form
      setTitle('');
      setDescription('');
      setSelectedQuestionIds([]);
      fetchTestsList();
      setActiveSubTab('LIST');
    } catch (err: any) {
      console.error('Failed to create test:', err);
      setErrorMsg(err.response?.data?.error || tr('ટેસ્ટ બનાવવામાં નિષ્ફળ.', 'Failed to create test.'));
    } finally {
      setSubmitting(false);
    }
  };

  // Delete an existing test
  const handleDeleteTest = async (testId: string) => {
    try {
      await api.delete(`/admin/tests/${testId}`);
      setExistingTests(prev => prev.filter(t => t.id !== testId));
      setDeleteConfirmId(null);
      setMsg(tr('ટેસ્ટ સફળતાપૂર્વક હટાવી દેવામાં આવી.', 'Test deleted successfully.'));
      setTimeout(() => setMsg(''), 4000);
    } catch (err: any) {
      console.error('Failed to delete test:', err);
      setErrorMsg(tr('ટેસ્ટ હટાવવામાં ક્ષતિ આવી.', 'Failed to delete test.'));
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-slate-400 font-medium">
          {tr('ટેસ્ટ નિર્માતા લોડ થઈ રહ્યું છે...', 'Loading test creator...')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub Header & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
              <span>{tr('પરીક્ષા નિર્માણ અને સંચાલન', 'Test Creation & Management')}</span>
            </h2>
            <p className="text-xs text-slate-400">
              {tr('નવી એકમ કસોટી તૈયાર કરો, પ્રશ્નો પસંદ કરો અને પ્રકાશિત કરો', 'Create new unit tests, select questions, and publish')}
            </p>
          </div>
        </div>

        {/* Sub-tab pills */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveSubTab('CREATE')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'CREATE'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{tr('નવો ટેસ્ટ બનાવો', 'Create New Test')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('LIST');
              fetchTestsList();
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'LIST'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{tr('બનાવેલ ટેસ્ટની યાદી', 'All Created Tests')} ({existingTests.length})</span>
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

      {/* VIEW A: CREATE TEST FORM */}
      {activeSubTab === 'CREATE' && (
        <form onSubmit={handleCreateTest} className="space-y-6">
          {/* Card 1: Basic Test Configuration */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <FileCheck2 className="w-4 h-4 text-blue-400" />
                <span>{tr('૧. કસોટીની મૂળભૂત વિગતો', '1. Test Basic Configuration')}</span>
              </h3>
              <span className="text-[11px] font-semibold text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                {tr('પગલું ૧/૨', 'Step 1/2')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Standard Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {tr('ધોરણ (Standard)', 'Standard')} <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {['Standard 6', 'Standard 7', 'Standard 8'].map(std => (
                    <button
                      key={std}
                      type="button"
                      onClick={() => handleStandardChange(std)}
                      className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                        standard === std
                          ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                          : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {getLocalizedStandardLabel(std)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {tr('વિષય (Subject)', 'Subject')} <span className="text-rose-400">*</span>
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    setSelectedQuestionIds([]);
                  }}
                  className="w-full py-2.5 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
                >
                  {subjects
                    .filter(s => (s.standard || 'Standard 8') === standard)
                    .map(s => (
                      <option key={s.id} value={s.id}>
                        {trSubject(s)} ({s.code})
                      </option>
                    ))}
                </select>
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {tr('કઠિનતા સ્તર (Difficulty)', 'Difficulty Level')}
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
                >
                  <option value="BASIC">{tr('મૂળભૂત (BASIC - સરળ)', 'BASIC (Easy)')}</option>
                  <option value="MEDIUM">{tr('મધ્યમ (MEDIUM - સામાન્ય)', 'MEDIUM (Standard)')}</option>
                  <option value="ADVANCED">{tr('અદ્યતન (ADVANCED - કઠિન)', 'ADVANCED (Hard)')}</option>
                  <option value="CHALLENGE">{tr('પડકારરૂપ (CHALLENGE - ઉત્કૃષ્ટ)', 'CHALLENGE (Excellence)')}</option>
                  <option value="REVISION">{tr('પુનરાવર્તન (REVISION)', 'REVISION Test')}</option>
                </select>
              </div>
            </div>

            {/* Test Title & Quick Suggestions */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  {tr('કસોટીનું શીર્ષક (Test Title)', 'Test Title')} <span className="text-rose-400">*</span>
                </label>
                <div className="flex items-center space-x-1.5 text-[11px] text-slate-400">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>{tr('ઝડપી સૂચનો:', 'Quick Suggestions:')}</span>
                  <button
                    type="button"
                    onClick={() => applyTitleSuggestion(`${currentSubject?.nameGu || currentSubject?.name || 'વિષય'} સાપ્તાહિક કસોટી ૧`)}
                    className="text-blue-400 hover:underline"
                  >
                    {tr('સાપ્તાહિક કસોટી', 'Weekly Test')}
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => applyTitleSuggestion(`${currentSubject?.nameGu || currentSubject?.name || 'વિષય'} એકમ મૂલ્યાંકન કસોટી`)}
                    className="text-blue-400 hover:underline"
                  >
                    {tr('એકમ મૂલ્યાંકન', 'Unit Test')}
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tr('દા.ત. ગણિત પ્રકરણ ૧ સાપ્તાહિક મૂલ્યાંકન કસોટી', 'e.g. Mathematics Chapter 1 Weekly Assessment Test')}
                className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Duration Minutes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {tr('સમય મર્યાદા (મિનિટમાં)', 'Duration (Minutes)')}
                </label>
                <div className="flex items-center space-x-2">
                  {[10, 15, 20, 30, 45].map(mins => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMinutes(mins)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                        durationMinutes === mins
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-16 py-1.5 px-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-center text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Pass Percentage */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {tr('પાસ થવાની ટકાવારી (Pass %)', 'Passing Percentage (%)')}
                </label>
                <div className="flex items-center space-x-2">
                  {[40, 50, 60, 75].map(pct => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setPassPercentage(pct)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                        passPercentage === pct
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Description / Instructions */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {tr('સૂચનાઓ / વિગત (વૈકલ્પિક)', 'Instructions / Notes (Optional)')}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={tr('દા.ત. તમામ પ્રશ્નો ફરજિયાત છે. નેગેટિવ માર્કિંગ નથી.', 'e.g. All questions are compulsory. No negative marking.')}
                  className="w-full py-2.5 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Question Selector */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <FileQuestion className="w-4 h-4 text-indigo-400" />
                  <span>{tr('૨. પ્રશ્નો પસંદ કરો (Question Bank)', '2. Select Questions from Bank')}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {tr(
                    `પસંદ કરેલ: ${selectedQuestionIds.length} પ્રશ્નો (ઉપલબ્ધ કુલ: ${availableQuestions.length} પ્રશ્નો)`,
                    `Selected: ${selectedQuestionIds.length} questions (Total available: ${availableQuestions.length} questions)`
                  )}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Auto select buttons */}
                <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 px-2 flex items-center space-x-1">
                    <Shuffle className="w-3 h-3 text-purple-400" />
                    <span>{tr('ઝડપી:', 'Auto:')}</span>
                  </span>
                  {[5, 10, 15, 20].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleAutoSelect(n)}
                      className="px-2 py-1 text-[11px] font-bold rounded-lg bg-slate-800 text-slate-300 hover:bg-purple-600 hover:text-white transition-all"
                    >
                      {n} Qs
                    </button>
                  ))}
                </div>

                {/* Add new custom question button */}
                <button
                  type="button"
                  onClick={() => {
                    if (availableTopics.length > 0) {
                      setNewQTopicId(availableTopics[0].id);
                    }
                    setIsAddQuestionModalOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600 hover:text-white text-xs font-semibold transition-all flex items-center space-x-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{tr('નવો પ્રશ્ન ઉમેરો', 'Add New Question')}</span>
                </button>
              </div>
            </div>

            {/* Filter Tools */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={questionSearch}
                  onChange={(e) => setQuestionSearch(e.target.value)}
                  placeholder={tr('પ્રશ્ન શોધો...', 'Search question text...')}
                  className="w-full py-2 pl-9 pr-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Topic Filter */}
              <div>
                <select
                  value={selectedTopicFilter}
                  onChange={(e) => setSelectedTopicFilter(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="ALL">{tr('તમામ મુદ્દાઓ (All Topics)', 'All Topics')}</option>
                  {availableTopics.map(t => (
                    <option key={t.id} value={t.id}>
                      {trItem(t.nameGu, t.name)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Question Difficulty Filter */}
              <div className="flex items-center space-x-2">
                <select
                  value={selectedDifficultyFilter}
                  onChange={(e) => setSelectedDifficultyFilter(e.target.value)}
                  className="flex-1 py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="ALL">{tr('તમામ કઠિનતા (All Difficulties)', 'All Difficulties')}</option>
                  <option value="EASY">{tr('સરળ (Easy)', 'Easy')}</option>
                  <option value="MEDIUM">{tr('મધ્યમ (Medium)', 'Medium')}</option>
                  <option value="HARD">{tr('કઠિન (Hard)', 'Hard')}</option>
                </select>

                <button
                  type="button"
                  onClick={handleSelectAllVisible}
                  className="px-2.5 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold whitespace-nowrap"
                >
                  {tr('બધા પસંદ', 'Select All')}
                </button>
                {selectedQuestionIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="px-2.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 text-[11px] font-semibold whitespace-nowrap"
                  >
                    {tr('ખાલી કરો', 'Clear')}
                  </button>
                )}
              </div>
            </div>

            {/* Questions List */}
            {availableQuestions.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-3">
                <FileQuestion className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-400">
                  {tr(
                    'આ વિષય અને ધોરણ માટે કોઈ પ્રશ્નો મળ્યા નથી. કૃપા કરીને "નવો પ્રશ્ન ઉમેરો" બટન દબાવી પ્રશ્નો બનાવો.',
                    'No questions found for this standard and subject. Use "Add New Question" to author questions.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddQuestionModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold inline-flex items-center space-x-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{tr('પ્રથમ પ્રશ્ન ઉમેરો', 'Add First Question')}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 overscroll-contain">
                {availableQuestions.map((q, idx) => {
                  const isSelected = selectedQuestionIds.includes(q.id);
                  const correctOption = q.options?.find((o: any) => o.isCorrect);

                  return (
                    <div
                      key={q.id}
                      onClick={() => toggleQuestionSelection(q.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600/15 border-blue-500/50 shadow-md ring-1 ring-blue-500/30'
                          : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start space-x-3 flex-1 min-w-0">
                          {/* Selection Checkbox */}
                          <div
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                              isSelected
                                ? 'bg-blue-600 border-blue-500 text-white'
                                : 'border-slate-600 bg-slate-800'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>

                          <div className="space-y-2 flex-1 min-w-0">
                            {/* Tags */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                                #{idx + 1}
                              </span>
                              {q.topic?.name && (
                                <span className="text-[10px] font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded">
                                  {trItem(q.topic.nameGu, q.topic.name)}
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                  q.difficulty === 'EASY'
                                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                                    : q.difficulty === 'HARD'
                                    ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                                    : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                                }`}
                              >
                                {q.difficulty}
                              </span>
                            </div>

                            {/* Question text */}
                            <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed">
                              {trItem(q.questionTextGu, q.questionText)}
                            </p>

                            {/* Options Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                              {q.options?.map((opt: any, oIdx: number) => {
                                const letters = ['A', 'B', 'C', 'D'];
                                return (
                                  <div
                                    key={opt.id || oIdx}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center space-x-2 border ${
                                      opt.isCorrect
                                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold'
                                        : 'bg-slate-900 border-slate-800/80 text-slate-300'
                                    }`}
                                  >
                                    <span className={`w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                      opt.isCorrect ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                                    }`}>
                                      {letters[oIdx]}
                                    </span>
                                    <span className="truncate">{trItem(opt.optionTextGu, opt.optionText)}</span>
                                    {opt.isCorrect && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-auto" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Explanation preview if available */}
                            {(q.explanation || q.explanationGu) && (
                              <p className="text-[11px] text-slate-400 italic pt-1">
                                <span className="font-semibold text-slate-300">{tr('સમજૂતી:', 'Explanation:')}</span>{' '}
                                {trItem(q.explanationGu, q.explanation)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Floating Action Sticky Bar */}
          <div className="sticky bottom-4 z-20 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-400">{tr('ટેસ્ટનો સારાંશ (Summary)', 'Test Summary')}</p>
                <p className="text-sm font-bold text-white">
                  {selectedQuestionIds.length} {tr('પ્રશ્નો પસંદ કરેલ', 'Questions Selected')} • {durationMinutes}m • {passPercentage}% {tr('પાસ માર્ક્સ', 'Pass')}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => {
                  setTitle('');
                  setSelectedQuestionIds([]);
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-all"
              >
                {tr('રદ કરો', 'Reset')}
              </button>

              <button
                type="submit"
                disabled={submitting || selectedQuestionIds.length === 0}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center space-x-2 shadow-lg transition-all ${
                  submitting || selectedQuestionIds.length === 0
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/25'
                }`}
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300" />
                )}
                <span>
                  {submitting
                    ? tr('ટેસ્ટ બની રહી છે...', 'Creating Test...')
                    : tr('ટેસ્ટ પ્રકાશિત કરો / બનાવો', 'Publish / Create Test')}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* VIEW B: ALL CREATED TESTS CATALOG */}
      {activeSubTab === 'LIST' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span>{tr('બનાવેલ તમામ પરીક્ષાઓ (All Published Tests)', 'All Published Tests')}</span>
            </h3>

            <button
              type="button"
              onClick={() => setActiveSubTab('CREATE')}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('નવો ટેસ્ટ બનાવો', 'Create New Test')}</span>
            </button>
          </div>

          {loadingTests ? (
            <div className="p-12 text-center text-xs text-slate-400">
              <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              {tr('ટેસ્ટ યાદી લોડ થઈ રહી છે...', 'Loading tests...')}
            </div>
          ) : existingTests.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <FileCheck2 className="w-12 h-12 text-slate-500 mx-auto" />
              <p className="text-sm font-semibold text-white">
                {tr('હજુ સુધી કોઈ ટેસ્ટ બનાવવામાં આવી નથી.', 'No tests created yet.')}
              </p>
              <p className="text-xs text-slate-400">
                {tr('તમારા વિદ્યાર્થીઓ માટે પ્રથમ કસોટી તૈયાર કરવા નીચે ક્લિક કરો.', 'Click below to create the first test for your students.')}
              </p>
              <button
                type="button"
                onClick={() => setActiveSubTab('CREATE')}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold inline-flex items-center space-x-2 shadow-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{tr('પ્રથમ ટેસ્ટ બનાવો', 'Create First Test')}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {existingTests.map((tItem) => (
                <div
                  key={tItem.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all"
                >
                  <div className="space-y-3">
                    {/* Top Row: Subject badge & Difficulty */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-lg truncate">
                        {trSubject({ name: tItem.subjectName, nameGu: tItem.subjectNameGu })} ({tItem.standard || 'Std 8'})
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                        tItem.difficulty === 'BASIC'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : tItem.difficulty === 'HARD' || tItem.difficulty === 'CHALLENGE'
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                          : 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                      }`}>
                        {tItem.difficulty}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className="text-sm font-bold text-white line-clamp-2">
                      {trItem(tItem.titleGu, tItem.title)}
                    </h4>

                    {/* Description */}
                    {tItem.description && (
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {trItem(tItem.descriptionGu, tItem.description)}
                      </p>
                    )}

                    {/* Metrics info */}
                    <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-center">
                      <div>
                        <span className="text-[10px] font-medium text-slate-400">{tr('પ્રશ્નો', 'Questions')}</span>
                        <p className="text-xs font-bold text-white">{tItem.questionsCount || tItem.questions?.length || 0}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400">{tr('સમય', 'Duration')}</span>
                        <p className="text-xs font-bold text-white">{tItem.durationMinutes}m</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400">{tr('પાસ %', 'Pass %')}</span>
                        <p className="text-xs font-bold text-emerald-400">{tItem.passPercentage}%</p>
                      </div>
                    </div>

                    {/* Student Attempt Stats */}
                    <div className="flex items-center justify-between text-xs text-slate-400 px-1 pt-1">
                      <span className="flex items-center space-x-1">
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        <span>{tr('વિદ્યાર્થી આપેલ:', 'Attempts:')} <strong className="text-white">{tItem.attemptsCount || 0}</strong></span>
                      </span>
                      {tItem.attemptsCount > 0 && (
                        <span>
                          {tr('સરેરાશ:', 'Avg:')} <strong className="text-blue-400">{tItem.avgPercentage}%</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewTest(tItem)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center space-x-1 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{tr('પ્રશ્નો', 'Questions')}</span>
                    </button>

                    {/* View results action */}
                    <button
                      type="button"
                      onClick={() => {
                        if (onViewResults) {
                          onViewResults(tItem.id);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 hover:text-white text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center space-x-1 transition-all"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      <span>{tr('પરિણામો', 'Results')}</span>
                    </button>

                    {/* Delete action */}
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(tItem.id)}
                      className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                      title={tr('ટેસ્ટ હટાવો', 'Delete Test')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: ADD CUSTOM QUESTION ON THE FLY */}
      {isAddQuestionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-purple-600/20 text-purple-300 rounded-xl">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">
                  {tr('નવો પ્રશ્ન ઉમેરો (Create Custom Question)', 'Create Custom Question')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddQuestionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomQuestion} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {tr('મુદ્દો (Topic)', 'Topic')} <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={newQTopicId}
                    onChange={(e) => setNewQTopicId(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    required
                  >
                    {availableTopics.map(t => (
                      <option key={t.id} value={t.id}>
                        {trItem(t.nameGu, t.name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {tr('કઠિનતા (Difficulty)', 'Difficulty')}
                  </label>
                  <select
                    value={newQDifficulty}
                    onChange={(e) => setNewQDifficulty(e.target.value)}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="EASY">{tr('સરળ (Easy)', 'Easy')}</option>
                    <option value="MEDIUM">{tr('મધ્યમ (Medium)', 'Medium')}</option>
                    <option value="HARD">{tr('કઠિન (Hard)', 'Hard')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {tr('પ્રશ્નનું લખાણ (Question Text)', 'Question Text')} <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  value={newQText}
                  onChange={(e) => setNewQText(e.target.value)}
                  placeholder={tr('પ્રશ્ન અહીં લખો...', 'Enter question statement here...')}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              {/* 4 Options with radio for correct answer */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  {tr('વિકલ્પો અને સાચો ઉત્તર (Options & Correct Answer)', 'Options & Mark Correct Answer')} <span className="text-rose-400">*</span>
                </label>
                {[
                  { label: 'A', val: newQOptA, setVal: setNewQOptA, idx: 0 },
                  { label: 'B', val: newQOptB, setVal: setNewQOptB, idx: 1 },
                  { label: 'C', val: newQOptC, setVal: setNewQOptC, idx: 2 },
                  { label: 'D', val: newQOptD, setVal: setNewQOptD, idx: 3 }
                ].map(opt => (
                  <div key={opt.label} className="flex items-center space-x-2">
                    <label className="flex items-center space-x-1.5 cursor-pointer shrink-0">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={newQCorrectIdx === opt.idx}
                        onChange={() => setNewQCorrectIdx(opt.idx)}
                        className="text-emerald-500 focus:ring-emerald-400 w-4 h-4 cursor-pointer"
                      />
                      <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center border ${
                        newQCorrectIdx === opt.idx
                          ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}>
                        {opt.label}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={opt.val}
                      onChange={(e) => opt.setVal(e.target.value)}
                      placeholder={`${tr('વિકલ્પ', 'Option')} ${opt.label}...`}
                      className="flex-1 py-1.5 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {tr('સમજૂતી (Explanation - વૈકલ્પિક)', 'Explanation (Optional)')}
                </label>
                <input
                  type="text"
                  value={newQExplanation}
                  onChange={(e) => setNewQExplanation(e.target.value)}
                  placeholder={tr('સાચા જવાબનું વૈજ્ઞાનિક / ગાણિતિક કારણ...', 'Reasoning behind the correct answer...')}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddQuestionModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  {tr('રદ કરો', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{tr('પ્રશ્ન સાચવો અને ઉમેરો', 'Save & Add Question')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PREVIEW TEST QUESTIONS */}
      {previewTest && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  {trItem(previewTest.titleGu, previewTest.title)}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {trSubject({ name: previewTest.subjectName, nameGu: previewTest.subjectNameGu })} • {previewTest.questionsCount || previewTest.questions?.length || 0} {tr('પ્રશ્નો', 'Questions')} • {previewTest.durationMinutes}m
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTest(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
              {(!previewTest.questions || previewTest.questions.length === 0) ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  {tr('કોઈ પ્રશ્નો ઉપલબ્ધ નથી.', 'No questions available in this test.')}
                </p>
              ) : (
                previewTest.questions.map((q: any, idx: number) => (
                  <div key={q.id || idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-bold text-blue-400">#{idx + 1}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">{q.difficulty}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-white">
                      {trItem(q.questionTextGu, q.questionText)}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.options?.map((opt: any, oIdx: number) => (
                        <div
                          key={opt.id || oIdx}
                          className={`p-2 rounded-lg text-xs border ${
                            opt.isCorrect
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold'
                              : 'bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                        >
                          <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                          <span>{trItem(opt.optionTextGu, opt.optionText)}</span>
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <p className="text-[11px] text-slate-400 pt-1 italic">
                        <strong>{tr('સમજૂતી:', 'Explanation:')}</strong> {trItem(q.explanationGu, q.explanation)}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewTest(null)}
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
                {tr('ટેસ્ટ હટાવવાની ખાતરી કરો', 'Confirm Test Deletion')}
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                {tr('આ ટેસ્ટ અને તેના તમામ વિદ્યાર્થી પરિણામો કાયમ માટે હટાવી દેવામાં આવશે.', 'This test and all associated student results will be permanently removed.')}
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
                onClick={() => handleDeleteTest(deleteConfirmId)}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30"
              >
                {tr('હા, હટાવો', 'Yes, Delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
