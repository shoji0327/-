
import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TrainingCard from './components/TrainingCard';
import StaffManager from './components/StaffManager';
import Library from './components/Library';
import LoginScreen from './components/LoginScreen';
import { ViewMode, Training, SubTopic, SavedContent, TrainingReportData, TrainingEvent, TrainingContext, TrainingRecord } from './types';
import { STATUTORY_TRAININGS, INITIAL_STAFF, INITIAL_EVENTS, INITIAL_RECORDS } from './constants';
import { generateSubTopicDetail, generateTrainingReportContent } from './services/geminiService';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('caretrain_isLoggedIn') === 'true';
  });
  const [activeView, setActiveView] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [fiscalYear, setFiscalYear] = useState<number>(2024);
  const [events, setEvents] = useState<TrainingEvent[]>(INITIAL_EVENTS);
  const [records, setRecords] = useState<TrainingRecord[]>(INITIAL_RECORDS);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [selectedSubTopic, setSelectedSubTopic] = useState<SubTopic | null>(null);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [contentMode, setContentMode] = useState<'instructor' | 'student'>('instructor');
  const [duration, setDuration] = useState<string>('30min');
  const [customDurationInput, setCustomDurationInput] = useState<string>('15');
  const [fullContent, setFullContent] = useState<string | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [showContextInput, setShowContextInput] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedContents, setSavedContents] = useState<SavedContent[]>([]);
  
  // Error handling
  const [apiError, setApiError] = useState<{ message: string; isQuota: boolean } | null>(null);

  // Preparation Context State
  const [prepContext, setPrepContext] = useState<TrainingContext>({
    date: new Date().toISOString().split('T')[0],
    timeRange: '14:00 〜 15:00',
    location: '施設内 会議室',
    instructor: '施設長',
    attendeeIds: []
  });

  // Editing states
  const [instructorDraft, setInstructorDraft] = useState('');
  const [studentDraft, setStudentDraft] = useState('');

  // Reporting Flow
  const [isStaffSelectionMode, setIsStaffSelectionMode] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [isReportGenerating, setIsReportGenerating] = useState(false);
  const [reportData, setReportData] = useState<TrainingReportData | null>(null);
  const [completingContentId, setCompletingContentId] = useState<string | null>(null);

  const filteredTrainings = useMemo(() => {
    return STATUTORY_TRAININGS.filter(t => 
      t.title.includes(searchQuery) || 
      t.id.toString().includes(searchQuery)
    );
  }, [searchQuery]);

  useEffect(() => {
    const stored = localStorage.getItem('caretrain_library');
    if (stored) {
      try { setSavedContents(JSON.parse(stored)); } catch (e) { console.error(e); }
    }
    const storedRecords = localStorage.getItem('caretrain_records');
    if (storedRecords) {
      try { setRecords(JSON.parse(storedRecords)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('caretrain_library', JSON.stringify(savedContents));
    localStorage.setItem('caretrain_records', JSON.stringify(records));
  }, [savedContents, records]);

  useEffect(() => {
    localStorage.setItem('caretrain_isLoggedIn', isLoggedIn.toString());
  }, [isLoggedIn]);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    if (window.confirm('ログアウトしますか？')) {
      setIsLoggedIn(false);
      localStorage.removeItem('caretrain_isLoggedIn');
    }
  };

  const handleApiError = (error: any) => {
    const isQuota = error?.message?.includes('quota') || error?.status === 429;
    setApiError({
      message: isQuota 
        ? "AIの利用制限（クォータ）に達しました。しばらく待つか、自身のAPIキーを選択してください。" 
        : "通信エラーが発生しました。時間をおいて再度お試しください。",
      isQuota
    });
    setIsDetailLoading(false);
    setIsReportGenerating(false);
  };

  const handleOpenSelectKey = async () => {
    setApiError(null);
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
    }
  };

  const startGeneration = async (targetDuration: string) => {
    if (!selectedTraining || !selectedSubTopic) return;
    const cleanDuration = targetDuration.replace('min', '');
    if (!cleanDuration || isNaN(Number(cleanDuration))) {
      alert('有効な時間を入力してください');
      return;
    }
    setDuration(`${cleanDuration}min`);
    setShowDurationPicker(false);
    setIsDetailLoading(true);
    setApiError(null);
    
    try {
      const content = await generateSubTopicDetail(selectedTraining.title, selectedSubTopic.title, `${cleanDuration}min`);
      setFullContent(content);
      setInstructorDraft(getParsedContent('instructor', content));
      setStudentDraft(getParsedContent('student', content));
    } catch (e) {
      handleApiError(e);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (selectedStaffIds.length === 0) return;
    setIsReportGenerating(true);
    setApiError(null);
    
    try {
      const attendeeNames = INITIAL_STAFF.filter(s => selectedStaffIds.includes(s.id)).map(s => s.name);
      const summary = await generateTrainingReportContent(selectedTraining?.title || "", selectedSubTopic?.title || "");
      const today = new Date();
      const formattedDate = `令和${today.getFullYear() - 2018}年${today.getMonth() + 1}月${today.getDate()}日`;
      
      setReportData(prev => ({
        reportDate: prev?.reportDate || formattedDate,
        reporterName: prev?.reporterName || '施設長 [氏名入力]',
        introText: prev?.introText || `下記の通り、職員を対象とした内部研修を実施しました。`,
        trainingTitle: selectedSubTopic?.title || selectedTraining?.title || "",
        trainingDateTime: prev?.trainingDateTime || `${formattedDate} 14:00 〜 15:00`,
        location: prepContext.location || '施設内 会議室',
        instructor: prev?.instructor || '[職種・氏名を入力]',
        attendeesCount: attendeeNames.length,
        attendeeNames: attendeeNames,
        summaryContent: summary
      }));
    } catch (e) {
      handleApiError(e);
    } finally {
      setIsReportGenerating(false);
    }
  };

  const getParsedContent = (mode: 'instructor' | 'student', content: string) => {
    const startTag = mode === 'instructor' ? '---INSTRUCTOR_START---' : '---STUDENT_START---';
    const endTag = mode === 'instructor' ? '---INSTRUCTOR_END---' : '---STUDENT_END---';
    const regex = new RegExp(`${startTag}([\\s\\S]*?)${endTag}`);
    const match = content.match(regex);
    return match ? match[1].trim() : "解析に失敗しました。";
  };

  const handlePrepareTraining = (training: Training, subTopic?: SubTopic, eventId?: string) => {
    setSelectedTraining(training);
    setActiveEventId(eventId || null);
    setPrepContext(prev => ({ 
      ...prev, 
      attendeeIds: [],
      date: eventId ? events.find(e => e.id === eventId)?.date || prev.date : prev.date
    }));
    
    if (subTopic) { 
      setSelectedSubTopic(subTopic); 
      setShowContextInput(true); 
    } else { 
      setSelectedSubTopic(null); 
      setShowContextInput(false); 
    }
  };

  const handleSubTopicSelection = (sub: SubTopic) => {
    setSelectedSubTopic(sub);
    if (!activeEventId) {
      setShowDurationPicker(true);
    } else {
      setShowContextInput(true);
    }
  };

  const handleSaveToLibrary = () => {
    if (!selectedTraining || !selectedSubTopic) return;
    const newSaved: SavedContent = {
      id: Math.random().toString(36).substr(2, 9),
      trainingId: selectedTraining.id,
      subTopicId: selectedSubTopic.id,
      title: selectedSubTopic.title,
      instructorContent: instructorDraft,
      studentContent: studentDraft,
      duration: duration,
      savedAt: new Date().toLocaleDateString('ja-JP'),
      fiscalYear: fiscalYear,
      linkedEventId: activeEventId || undefined,
      isReported: false,
      preparationContext: prepContext
    };
    setSavedContents(prev => [newSaved, ...prev]);
    setSelectedTraining(null);
    setSelectedSubTopic(null);
    setFullContent(null);
    setShowDurationPicker(false);
    setShowContextInput(false);
    setActiveView(ViewMode.LIBRARY);
  };

  const renderContent = () => {
    switch (activeView) {
      case ViewMode.DASHBOARD:
        return <Dashboard onPrepareTraining={handlePrepareTraining} fiscalYear={fiscalYear} setFiscalYear={setFiscalYear} events={events} setEvents={setEvents} />;
      case ViewMode.TRAINING_LIST:
        return (
          <div className="space-y-8 animate-fadeIn max-w-[1200px] mx-auto pb-16">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3 font-soft">
                  <span className="text-3xl">📋</span> 法定研修テーマ一覧
                </h3>
                <p className="text-sm text-gray-400 font-bold">研修を選択して、サブトピックごとの資料をAIで作成できます。</p>
              </div>
              <div className="relative flex-1 max-w-sm">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl grayscale opacity-30">🔍</span>
                <input type="text" placeholder="研修タイトルで検索..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-4 focus:ring-accent-green/10 outline-none font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrainings.map(t => <TrainingCard key={t.id} training={t} onSelect={(training) => handlePrepareTraining(training)} />)}
            </div>
          </div>
        );
      case ViewMode.STAFF_LIST:
        return <StaffManager records={records} setRecords={setRecords} fiscalYear={fiscalYear} setFiscalYear={setFiscalYear} />;
      case ViewMode.LIBRARY:
        return <Library savedContents={savedContents} onDelete={handleDeleteSaved} onReport={handleStartReportFromLibrary} />;
      default:
        return <Dashboard onPrepareTraining={handlePrepareTraining} fiscalYear={fiscalYear} setFiscalYear={setFiscalYear} events={events} setEvents={setEvents} />;
    }
  };

  const handleDeleteSaved = (id: string) => {
    if (window.confirm('この資料をライブラリから削除しますか？')) setSavedContents(prev => prev.filter(c => c.id !== id));
  };

  const handleStartReportFromLibrary = (content: SavedContent) => {
    setCompletingContentId(content.id);
    setSelectedTraining(STATUTORY_TRAININGS.find(t => t.id === content.trainingId) || null);
    setSelectedSubTopic({ id: content.subTopicId, title: content.title });
    setActiveEventId(content.linkedEventId || null);
    setSelectedStaffIds(content.preparationContext?.attendeeIds || []);
    setIsStaffSelectionMode(true);
  };

  const toggleStaffSelection = (id: string) => {
    setSelectedStaffIds(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
  };

  const handleFinalizeReport = () => {
    if (!completingContentId || !reportData || !selectedTraining) return;
    setEvents(prev => prev.map(ev => ev.id === activeEventId ? { ...ev, status: 'completed', staffCount: selectedStaffIds.length } : ev));
    setSavedContents(prev => prev.map(c => c.id === completingContentId ? { ...c, isReported: true, formalReportData: reportData } : c));
    const newRecords: TrainingRecord[] = selectedStaffIds.map(staffId => ({
      id: Math.random().toString(36).substr(2, 9), staffId, trainingId: selectedTraining!.id,
      subTopicId: selectedSubTopic?.id, completedAt: new Date().toISOString().split('T')[0],
      fiscalYear, notes: `自動登録`
    }));
    setRecords(prev => [...prev, ...newRecords]);
    setReportData(null); setIsStaffSelectionMode(false); setSelectedTraining(null);
    setActiveView(ViewMode.DASHBOARD);
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <Layout activeView={activeView} onViewChange={setActiveView} onLogout={handleLogout}>
      {renderContent()}

      {apiError && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-scaleIn p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-accent-orange/10 text-accent-orange rounded-full flex items-center justify-center text-2xl mx-auto">⚠️</div>
            <h3 className="text-lg font-bold text-gray-800">AIの利用制限について</h3>
            <p className="text-sm text-gray-500 leading-relaxed font-medium">{apiError.message}</p>
            <div className="flex flex-col gap-2 pt-2">
              {apiError.isQuota && <button onClick={handleOpenSelectKey} className="w-full py-3 bg-accent-green text-white font-bold rounded-xl shadow-md hover:scale-105 transition-transform">自身のAPIキーを選択する</button>}
              <button onClick={() => setApiError(null)} className="w-full py-2 text-xs font-bold text-gray-400 hover:text-gray-600">閉じる</button>
            </div>
          </div>
        </div>
      )}

      {selectedTraining && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-scaleIn max-h-[92vh] flex flex-col">
            <div className="bg-accent-green p-8 text-white shrink-0 shadow-sm relative z-10 print:hidden">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase">
                  {isStaffSelectionMode ? '実績報告' : !selectedSubTopic ? '内容選択' : '資料準備'}
                </span>
                <button onClick={() => { setSelectedTraining(null); setIsStaffSelectionMode(false); }} className="text-white/80 hover:text-white text-3xl leading-none">✕</button>
              </div>
              <h3 className="text-2xl font-bold font-soft leading-tight">{selectedTraining.title}</h3>
            </div>

            <div className="overflow-y-auto flex-1 bg-[#fcfcfc]">
              {isStaffSelectionMode ? (
                /* REPORT FLOW - ENLARGED */
                <div className="p-12 animate-slideUp print:p-0 print:bg-white">
                  {reportData && reportData.summaryContent ? (
                    <div className="space-y-6 print:space-y-0">
                      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm print:hidden">
                        <h4 className="font-bold text-gray-700 text-xl font-soft">実施報告書の確認</h4>
                        <div className="flex gap-4">
                          <button onClick={() => window.print()} className="px-6 py-3 border border-gray-200 text-gray-500 text-sm font-bold rounded-xl">🖨️ 印刷</button>
                          <button onClick={handleFinalizeReport} className="px-10 py-3 bg-accent-green text-white text-sm font-bold rounded-xl shadow hover:scale-105 transition-transform">✅ 確定</button>
                        </div>
                      </div>
                      <div className="bg-white p-16 rounded-[2rem] shadow-inner border border-gray-100 min-h-[600px] print:p-0">
                        <h1 className="text-4xl font-bold text-accent-green mb-8 font-soft">研修実施報告書</h1>
                        <div className="flex justify-between text-base mb-10 pb-4 border-b border-gray-100 font-bold">
                          <div>報告日：{reportData.reportDate}</div>
                          <div>報告者：{reportData.reporterName}</div>
                        </div>
                        <div className="mb-10 text-lg leading-relaxed">{reportData.introText}</div>
                        <div className="mb-12">
                          <h2 className="text-2xl font-bold text-accent-green border-b-4 border-green-50 mb-6 pb-2 font-soft">1. 研修概要</h2>
                          <ul className="space-y-4 text-base font-bold">
                            <li className="flex gap-8"><span className="text-accent-orange w-32 shrink-0">研修テーマ:</span> {reportData.trainingTitle}</li>
                            <li className="flex gap-8"><span className="text-accent-orange w-32 shrink-0">実施日時:</span> {reportData.trainingDateTime}</li>
                            <li className="flex gap-8"><span className="text-accent-orange w-32 shrink-0">実施場所:</span> {reportData.location}</li>
                            <li className="flex gap-8"><span className="text-accent-orange w-32 shrink-0">参加者:</span> 計{reportData.attendeesCount}名 ({reportData.attendeeNames.join('、')})</li>
                          </ul>
                        </div>
                        <div className="prose prose-lg max-w-none text-gray-700">
                          <ReactMarkdown>{reportData.summaryContent}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-12 p-12 text-center">
                      <div className="max-w-2xl mx-auto space-y-4">
                        <h4 className="text-4xl font-bold text-gray-800 font-soft tracking-tight">参加職員の選択</h4>
                        <p className="text-lg text-gray-400 font-bold leading-relaxed">実際に当日参加したメンバーをチェックしてください。</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {INITIAL_STAFF.map(staff => (
                          <div key={staff.id} onClick={() => toggleStaffSelection(staff.id)} className={`p-8 rounded-[2.5rem] border-[3px] cursor-pointer transition-all flex items-center gap-6 ${selectedStaffIds.includes(staff.id) ? 'border-accent-green bg-green-50 shadow-lg scale-[1.03]' : 'border-gray-50 bg-white hover:border-gray-100 shadow-sm'}`}>
                            <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-xl transition-all ${selectedStaffIds.includes(staff.id) ? 'bg-accent-green border-accent-green text-white shadow-md' : 'border-gray-200'}`}>{selectedStaffIds.includes(staff.id) && '✓'}</div>
                            <div className="text-left">
                              <p className="text-2xl font-bold text-gray-800 font-soft leading-tight">{staff.name}</p>
                              <p className="text-sm text-gray-400 font-bold mt-1 uppercase tracking-wider">{staff.role}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="pt-12 border-t border-gray-100">
                        <button 
                          onClick={handleGenerateReport} 
                          disabled={isReportGenerating || selectedStaffIds.length === 0} 
                          className="px-20 py-8 bg-accent-green text-white text-2xl font-bold rounded-[2rem] shadow-2xl shadow-green-100 hover:scale-105 transition-all disabled:bg-gray-200 disabled:scale-100 disabled:shadow-none font-soft"
                        >
                          {isReportGenerating ? 'AIが報告書を作成中...' : '報告書を生成して実績を確定'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : !selectedSubTopic ? (
                /* PREPARATION: SELECT SUBTOPIC */
                <div className="p-8 space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="w-2 h-10 bg-accent-orange rounded-full shadow-sm"></span>
                    <h4 className="font-bold text-gray-800 text-2xl font-soft">研修する具体的な内容を選択</h4>
                  </div>
                  <div className="grid grid-cols-1 gap-5">
                    {selectedTraining.subTopics.map((st, idx) => (
                      <button 
                        key={st.id} 
                        onClick={() => handleSubTopicSelection(st)} 
                        className="group flex items-center justify-between p-6 rounded-3xl bg-white border border-gray-100 shadow-sm hover:border-accent-green hover:shadow-lg transition-all text-left active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-6">
                          <span className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-xl font-black text-accent-green group-hover:bg-accent-green group-hover:text-white transition-all shadow-inner">
                            {idx + 1}
                          </span>
                          <div className="space-y-1">
                            <span className="text-xl text-gray-800 font-bold block group-hover:text-accent-green transition-colors font-soft">
                              {st.title}
                            </span>
                            <span className="text-xs text-gray-400 font-bold">
                              このテーマで研修資料をAI生成します
                            </span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-accent-green bg-green-50 opacity-0 group-hover:opacity-100 transition-all shadow-sm">
                          <span className="text-2xl font-black">→</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : showContextInput ? (
                /* PREPARATION: CONTEXT INPUT */
                <div className="p-8 animate-slideUp">
                  <button onClick={() => setShowContextInput(false)} className="mb-6 text-sm text-gray-400 font-bold flex items-center gap-1 hover:text-accent-green transition-colors font-soft">← 選択に戻る</button>
                  <div className="bg-white p-10 rounded-[2rem] border border-gray-100 shadow-sm space-y-10">
                     <div className="text-center max-w-lg mx-auto space-y-2">
                        <h4 className="text-3xl font-bold text-gray-800 font-soft">実施情報の入力</h4>
                        <p className="text-sm text-gray-400 font-bold">これらは後の報告書作成に自動引用されます。</p>
                     </div>
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <div className="space-y-6">
                           <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-400 ml-2 uppercase tracking-[0.2em]">実施予定日</label>
                              <input 
                                type="date" 
                                value={prepContext.date} 
                                onChange={(e) => setPrepContext(prev => ({ ...prev, date: e.target.value }))} 
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-lg font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/5 transition-all shadow-inner" 
                              />
                           </div>
                           <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-400 ml-2 uppercase tracking-[0.2em]">時間帯</label>
                              <input 
                                type="text" 
                                placeholder="例：14:00 〜 15:00" 
                                value={prepContext.timeRange} 
                                onChange={(e) => setPrepContext(prev => ({ ...prev, timeRange: e.target.value }))} 
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-lg font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 transition-all shadow-inner" 
                              />
                           </div>
                           <div className="space-y-2">
                              <label className="block text-[10px] font-black text-gray-400 ml-2 uppercase tracking-[0.2em]">実施場所</label>
                              <select 
                                value={['施設内 会議室', '各フロア・現場', '外部会場', 'オンライン'].includes(prepContext.location) ? prepContext.location : 'その他'} 
                                onChange={(e) => {
                                  if (e.target.value !== 'その他') setPrepContext(prev => ({ ...prev, location: e.target.value }));
                                }}
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-lg font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 transition-all shadow-inner appearance-none"
                              >
                                <option value="施設内 会議室">施設内 会議室</option>
                                <option value="各フロア・現場">各フロア・現場</option>
                                <option value="外部会場">外部会場</option>
                                <option value="オンライン">オンライン</option>
                                <option value="その他">その他</option>
                              </select>
                           </div>
                        </div>
                        <div className="flex flex-col space-y-2">
                           <label className="block text-[10px] font-black text-gray-400 ml-2 uppercase tracking-[0.2em]">参加予定職員 ({prepContext.attendeeIds.length}名)</label>
                           <div className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl p-4 overflow-y-auto max-h-[300px] space-y-3 shadow-inner">
                              {INITIAL_STAFF.map(s => (
                                <div key={s.id} onClick={() => {
                                  const ids = prepContext.attendeeIds.includes(s.id) ? prepContext.attendeeIds.filter(id => id !== s.id) : [...prepContext.attendeeIds, s.id];
                                  setPrepContext(prev => ({ ...prev, attendeeIds: ids }));
                                }} className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${prepContext.attendeeIds.includes(s.id) ? 'bg-white border-2 border-accent-green shadow-md' : 'bg-white border border-transparent hover:border-gray-100'}`}>
                                  <span className="text-sm font-bold text-gray-700">{s.name}</span>
                                  <span className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full transition-all ${prepContext.attendeeIds.includes(s.id) ? 'bg-accent-green text-white shadow-sm' : 'bg-gray-100 text-gray-300'}`}>{prepContext.attendeeIds.includes(s.id) ? '✓' : '＋'}</span>
                                </div>
                              ))}
                           </div>
                        </div>
                     </div>
                     <div className="flex justify-center pt-4">
                        <button 
                          onClick={() => { setShowContextInput(false); setShowDurationPicker(true); }} 
                          className="px-16 py-5 bg-accent-green text-white font-bold rounded-2xl shadow-xl hover:scale-105 transition-all text-xl font-soft"
                        >
                          次へ
                        </button>
                     </div>
                  </div>
                </div>
              ) : showDurationPicker ? (
                /* PREPARATION: DURATION SELECTION */
                <div className="p-12 flex flex-col items-center justify-center text-center animate-slideUp">
                  <button onClick={() => { setShowDurationPicker(false); if(activeEventId) setShowContextInput(true); else setSelectedSubTopic(null); }} className="mb-8 text-sm text-gray-400 font-bold flex items-center gap-1 hover:text-accent-green transition-colors">← 前のステップに戻る</button>
                  <div className="mb-10">
                    <h4 className="text-2xl font-bold text-gray-800 mb-2 font-soft leading-tight">{selectedSubTopic.title}</h4>
                    <p className="text-gray-500 max-w-lg mx-auto text-sm font-medium">研修のボリュームに合わせて所要時間を選択してください。</p>
                  </div>
                  
                  <div className="flex flex-col items-center gap-10 w-full max-w-2xl">
                    <div className="w-full space-y-4">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">クイック選択</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                        {[15, 30, 45, 60].map(mins => (
                          <button 
                            key={mins} 
                            onClick={() => startGeneration(`${mins}min`)} 
                            className="p-8 rounded-3xl border-2 border-gray-100 hover:border-accent-green bg-white hover:bg-green-50 transition-all font-black text-2xl text-gray-700 hover:scale-105 shadow-sm active:scale-95"
                          >
                            {mins}分
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="w-full space-y-6 pt-10 border-t border-gray-100">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">カスタム時間</p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <div className="relative">
                          <input 
                            type="number" 
                            min="1"
                            max="300"
                            value={customDurationInput} 
                            onChange={(e) => setCustomDurationInput(e.target.value)}
                            className="w-32 bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 text-center font-black text-xl text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 shadow-inner"
                            placeholder="分"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-gray-300 text-sm">分</span>
                        </div>
                        <button 
                          onClick={() => startGeneration(`${customDurationInput}min`)}
                          disabled={!customDurationInput || Number(customDurationInput) <= 0}
                          className="px-8 py-4 bg-accent-green text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all text-base font-soft disabled:opacity-50"
                        >
                          この時間で作成を開始
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* PREPARATION: CONTENT VIEW & LOADING */
                <div className="animate-slideUp h-full flex flex-col">
                  <div className="bg-white border-b border-gray-100 p-8 sticky top-0 z-20 shadow-sm print:hidden">
                    <div className="flex flex-wrap items-center justify-between gap-8">
                      <button onClick={() => { setShowDurationPicker(true); setFullContent(null); }} className="text-base text-accent-green font-bold flex items-center gap-2 font-soft transition-transform hover:-translate-x-1">← 時間選択に戻る</button>
                      <div className="flex bg-gray-100 p-1.5 rounded-2xl shadow-inner">
                        <button onClick={() => setContentMode('instructor')} className={`px-8 py-3 text-sm font-bold rounded-xl transition-all ${contentMode === 'instructor' ? 'bg-white text-accent-green shadow-md' : 'text-gray-500 hover:text-gray-700'}`}>👨‍🏫 講師用</button>
                        <button onClick={() => setContentMode('student')} className={`px-8 py-3 text-sm font-bold rounded-xl transition-all ${contentMode === 'student' ? 'bg-white text-accent-green shadow-md' : 'text-gray-500 hover:text-gray-700'}`}>📝 受講者用</button>
                      </div>
                      <div className="flex gap-4">
                        {!isDetailLoading && (instructorDraft || studentDraft) && (
                          <button onClick={handleSaveToLibrary} className="px-8 py-3 bg-accent-orange text-white text-sm font-bold rounded-[1.25rem] shadow hover:shadow-2xl hover:-translate-y-1 transition-all font-soft">💾 資料を保存</button>
                        )}
                        <button onClick={() => window.print()} className="px-6 py-3 border-2 border-gray-200 text-gray-500 text-sm font-bold rounded-[1.25rem] hover:bg-gray-50 transition-all">🖨️ 印刷</button>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 flex-1">
                    <div className="bg-white border-2 border-gray-100 rounded-[3rem] p-10 shadow-sm min-h-[500px] relative">
                      {isDetailLoading ? (
                        /* LOADING SCREEN */
                        <div className="flex flex-col items-center justify-center h-[400px] gap-8 animate-pulse">
                          <div className="relative">
                            <div className="w-20 h-20 border-[6px] border-accent-green/10 border-t-accent-green rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center text-3xl">🌱</div>
                          </div>
                          <div className="space-y-4 text-center">
                            <h2 className="text-2xl font-bold text-gray-800 font-soft">AIが資料を作成中です...</h2>
                            <p className="text-sm text-gray-400 font-bold max-sm mx-auto leading-relaxed">
                              最適な研修内容を整理しています。<br/>
                              しばらくお待ちください。
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed font-medium">
                          <ReactMarkdown>{contentMode === 'instructor' ? instructorDraft : studentDraft}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
