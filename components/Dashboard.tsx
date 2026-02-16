
import React, { useMemo, useState } from 'react';
import { STATUTORY_TRAININGS } from '../constants';
import { TrainingEvent, Training, SubTopic } from '../types';
import { generateAutoSchedule } from '../services/geminiService';

interface DashboardProps {
  onPrepareTraining: (training: Training, subTopic?: SubTopic, eventId?: string) => void;
  fiscalYear: number;
  setFiscalYear: (year: number) => void;
  events: TrainingEvent[];
  setEvents: React.Dispatch<React.SetStateAction<TrainingEvent[]>>;
}

const Dashboard: React.FC<DashboardProps> = ({ onPrepareTraining, fiscalYear, setFiscalYear, events, setEvents }) => {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isPlanDocModalOpen, setIsPlanDocModalOpen] = useState(false);
  const [isAutoLoading, setIsAutoLoading] = useState(false);
  const [scheduleMode, setScheduleMode] = useState<'manual' | 'auto' | 'edit' | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({ trainingId: 1, subTopicId: '', date: '' });

  const fyRange = useMemo(() => {
    const start = `${fiscalYear}-04-01`;
    const end = `${fiscalYear + 1}-03-31`;
    return { start, end };
  }, [fiscalYear]);

  const filteredEvents = useMemo(() => {
    return events
      .filter(e => e.date >= fyRange.start && e.date <= fyRange.end)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [events, fyRange]);

  const monthlySchedule = useMemo(() => {
    const months = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
    return months.map(m => {
      const targetMonthEvents = filteredEvents.filter(e => {
        const date = new Date(e.date);
        const monthValue = date.getMonth() + 1;
        return monthValue === m;
      });
      return { month: m, events: targetMonthEvents };
    });
  }, [filteredEvents]);

  const getCategoryStyles = (cat: string) => {
    switch (cat) {
      case 'clinical': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'compliance': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'safety': return 'bg-red-50 text-red-600 border-red-100';
      case 'management': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'clinical': return '技術・ケア';
      case 'compliance': return '倫理・法令';
      case 'safety': return '安全・衛生';
      case 'management': return '運営・管理';
      default: return 'その他';
    }
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.date) return;

    if (scheduleMode === 'edit' && selectedEventId) {
      setEvents(prev => prev.map(ev => 
        ev.id === selectedEventId ? { 
          ...ev, 
          trainingId: Number(newEvent.trainingId), 
          subTopicId: newEvent.subTopicId || undefined,
          date: newEvent.date 
        } : ev
      ));
    } else {
      const event: TrainingEvent = {
        id: Math.random().toString(36).substr(2, 9),
        trainingId: Number(newEvent.trainingId),
        subTopicId: newEvent.subTopicId || undefined,
        date: newEvent.date,
        staffCount: 0,
        status: 'planned'
      };
      setEvents(prev => [...prev, event]);
    }
    
    setIsScheduleModalOpen(false);
    setScheduleMode(null);
    setSelectedEventId(null);
    setNewEvent({ trainingId: 1, subTopicId: '', date: '' });
  };

  const handleEditClick = (event: TrainingEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEventId(event.id);
    setNewEvent({ 
      trainingId: event.trainingId, 
      subTopicId: event.subTopicId || '', 
      date: event.date 
    });
    setScheduleMode('edit');
    setIsScheduleModalOpen(true);
  };

  const handleDeleteEvent = (id: string) => {
    if (window.confirm('この研修予定を削除しますか？')) {
      setEvents(prev => prev.filter(e => e.id !== id));
      setIsScheduleModalOpen(false);
      setScheduleMode(null);
    }
  };

  const handleAutoGenerate = async () => {
    setIsAutoLoading(true);
    const lastYearStart = `${fiscalYear - 1}-04-01`;
    const lastYearEnd = `${fiscalYear}-03-31`;
    const lastYearEvents = events.filter(e => e.date >= lastYearStart && e.date < lastYearEnd);
    
    const historyString = lastYearEvents.map(e => {
      const t = STATUTORY_TRAININGS.find(tr => tr.id === e.trainingId);
      const s = t?.subTopics.find(st => st.id === e.subTopicId);
      return `ThemeID: ${e.trainingId}, SubTopicID: ${e.subTopicId}, Title: ${t?.title} - ${s?.title}`;
    }).join('\n');

    const trainingMaster = STATUTORY_TRAININGS.map(t => ({
      id: t.id,
      title: t.title,
      frequency: t.frequency,
      subTopics: t.subTopics
    }));

    try {
      const autoEvents = await generateAutoSchedule(fiscalYear, trainingMaster, historyString);
      if (autoEvents) {
        const formattedEvents: TrainingEvent[] = autoEvents.map((ae: any) => ({
          id: Math.random().toString(36).substr(2, 9),
          trainingId: ae.trainingId,
          subTopicId: ae.subTopicId,
          date: ae.date,
          staffCount: 0,
          status: 'planned'
        }));
        
        setEvents(prev => [
          ...prev.filter(e => !(e.date >= fyRange.start && e.date <= fyRange.end && e.status === 'planned')),
          ...formattedEvents
        ]);
      }
    } catch (err) {
      console.error("Auto generation failed", err);
      alert("自動生成に失敗しました。時間をおいて再度お試しください。");
    } finally {
      setIsAutoLoading(false);
      setIsScheduleModalOpen(false);
      setScheduleMode(null);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-[1200px] mx-auto pb-12">
      {/* Header Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-1">
          <h3 className="text-3xl font-bold text-gray-900 font-soft tracking-tight">
            令和{fiscalYear - 2018}年度 <span className="text-accent-green">研修計画</span>
          </h3>
          <p className="text-sm text-gray-400 font-bold tracking-tight">介護事業所に義務付けられている研修を、年間を通して無理なく配置しています。</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
           <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
              {[2023, 2024, 2025].map(year => (
                <button 
                  key={year}
                  onClick={() => setFiscalYear(year)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${fiscalYear === year ? 'bg-white text-accent-green shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {year}年度
                </button>
              ))}
           </div>
           <div className="flex gap-3">
             <button 
               onClick={() => setIsPlanDocModalOpen(true)}
               className="bg-white text-gray-700 border border-gray-200 font-bold px-6 py-4 rounded-2xl hover:bg-gray-50 transition-all text-sm flex items-center gap-2 font-soft"
             >
                <span className="text-lg">📑</span> 計画書を出力
             </button>
             <button 
               onClick={() => { setIsScheduleModalOpen(true); setScheduleMode(null); }} 
               className="bg-accent-green text-white font-bold px-6 py-4 rounded-2xl hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm flex items-center gap-2 font-soft"
             >
                <span className="text-lg">📅</span> 予定の管理
             </button>
           </div>
        </div>
      </div>

      {/* Monthly Table Schedule */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-50/50 border-b border-gray-100 flex font-bold text-[10px] text-gray-400 uppercase tracking-[0.2em] py-4">
          <div className="w-24 md:w-40 text-center">月</div>
          <div className="flex-1 px-6">研修内容と詳細</div>
        </div>

        {isAutoLoading ? (
           <div className="p-32 text-center space-y-6">
              <div className="w-12 h-12 border-4 border-accent-green/20 border-t-accent-green rounded-full animate-spin mx-auto"></div>
              <p className="text-sm font-bold text-gray-700">AIが最適な年間ローテーションを算出し、計画を自動生成しています...</p>
           </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-32 text-center space-y-8">
            <div className="text-7xl opacity-10">📅</div>
            <div className="space-y-2 max-w-sm mx-auto">
              <h5 className="text-xl font-bold text-gray-800 font-soft">今年度の計画がまだありません</h5>
              <p className="text-sm text-gray-400 font-bold">前年度の履歴を引き継いでAIが作成するか、個別に予定を追加してください。</p>
            </div>
            <button 
              onClick={() => { setIsScheduleModalOpen(true); setScheduleMode('auto'); }}
              className="px-10 py-4 bg-accent-green text-white rounded-2xl font-bold shadow-lg hover:scale-105 transition-all font-soft"
            >
              AIに計画作成を任せる
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {monthlySchedule.map(({ month, events }) => (
              <div key={month} className="flex min-h-[140px] hover:bg-gray-50/30 transition-colors group">
                {/* Month Column - Increased Size */}
                <div className="w-24 md:w-40 flex flex-col items-center justify-center bg-gray-50/20 border-r border-gray-100">
                  <span className="text-5xl font-black text-gray-800 leading-none">{month}</span>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Month</span>
                </div>
                
                {/* Trainings Column */}
                <div className="flex-1 p-6 md:p-10 space-y-8">
                  {events.length === 0 ? (
                    <div className="h-full flex items-center">
                      <span className="text-base text-gray-300 font-bold italic">この月の研修予定はありません</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-10">
                      {events.map(event => {
                        const training = STATUTORY_TRAININGS.find(t => t.id === event.trainingId);
                        const subTopic = training?.subTopics.find(s => s.id === event.subTopicId);
                        const isCompleted = event.status === 'completed';
                        const dateObj = new Date(event.date);
                        const displayDate = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;

                        return (
                          <div key={event.id} className="relative pl-8 border-l-4 border-accent-green/10 hover:border-accent-green transition-all flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-3 flex-1">
                              <div className="flex items-center gap-4">
                                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border shadow-sm ${getCategoryStyles(training?.category || '')}`}>
                                  {getCategoryLabel(training?.category || '')}
                                </span>
                                <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                                  <span className="text-lg">🗓️</span> {displayDate} 実施
                                </span>
                              </div>
                              <div className="flex flex-col">
                                <button 
                                  onClick={() => onPrepareTraining(training!, subTopic, event.id)}
                                  className={`text-2xl font-bold text-left transition-colors hover:text-accent-green font-soft tracking-tight ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900'}`}
                                >
                                  {training?.title}
                                </button>
                                {subTopic && (
                                  <p className="text-sm text-gray-500 font-bold mt-2 flex items-center gap-2">
                                    <span className="text-accent-orange text-xs">●</span> 重点：{subTopic.title}
                                  </p>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4 shrink-0">
                              {isCompleted ? (
                                <span className="flex items-center gap-1.5 bg-green-50 text-accent-green text-xs px-4 py-1.5 rounded-full font-bold border border-green-100 shadow-sm">
                                  <span className="text-sm">✅</span> 実施済み
                                </span>
                              ) : (
                                <span className="flex items-center gap-1.5 bg-orange-50 text-accent-orange text-xs px-4 py-1.5 rounded-full font-bold border border-orange-100 shadow-sm">
                                  <span className="text-sm">🕒</span> 計画中
                                </span>
                              )}
                              <button 
                                onClick={(e) => handleEditClick(event, e)}
                                className="p-3 text-gray-300 hover:text-accent-green hover:bg-gray-100 rounded-2xl transition-all"
                                title="予定を編集"
                              >
                                ✏️
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Yearly Plan Document Modal (Formal Document) */}
      {isPlanDocModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden animate-scaleIn h-[95vh] flex flex-col">
            <div className="bg-gray-50 p-6 border-b border-gray-200 flex justify-between items-center print:hidden">
              <h3 className="text-lg font-bold text-gray-800 font-soft">年間研修計画書 プレビュー</h3>
              <div className="flex gap-3">
                <button onClick={() => window.print()} className="bg-accent-green text-white font-bold px-6 py-2 rounded-xl text-sm shadow-sm hover:scale-105 transition-all">🖨️ 印刷 / PDF保存</button>
                <button onClick={() => setIsPlanDocModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl font-bold px-2">✕</button>
              </div>
            </div>
            <div className="p-12 overflow-y-auto flex-1 bg-white print:p-0 print:m-0">
              <div className="max-w-[800px] mx-auto print:max-w-full">
                <h1 className="text-3xl font-bold text-center mb-12 border-b-4 border-accent-green pb-4 font-soft print:text-2xl print:mb-8">令和{fiscalYear - 2018}年度 年間研修計画書</h1>
                
                <div className="flex justify-between items-end mb-10 print:mb-6">
                  <div className="space-y-1">
                    <p className="text-sm font-bold">計画期間： 令和{fiscalYear - 2018}年4月1日 〜 令和{fiscalYear - 2017}年3月31日</p>
                  </div>
                </div>

                <table className="w-full border-collapse border border-gray-800 text-[11px] mb-12 print:mb-8">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-800 p-2 w-12">月</th>
                      <th className="border border-gray-800 p-2 w-48">研修テーマ</th>
                      <th className="border border-gray-800 p-2">具体的な内容・サブトピック</th>
                      <th className="border border-gray-800 p-2 w-24">法令規定</th>
                      <th className="border border-gray-800 p-2 w-28">予定日/状況</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlySchedule.map(({ month, events }) => {
                      if (events.length === 0) {
                        return (
                          <tr key={month}>
                            <td className="border border-gray-800 p-2 text-center font-bold">{month}</td>
                            <td className="border border-gray-800 p-2 text-gray-400 italic text-center" colSpan={4}>特になし</td>
                          </tr>
                        );
                      }
                      return events.map((event, idx) => {
                        const t = STATUTORY_TRAININGS.find(tr => tr.id === event.trainingId);
                        const s = t?.subTopics.find(st => st.id === event.subTopicId);
                        const dateObj = new Date(event.date);
                        return (
                          <tr key={`${month}-${idx}`}>
                            {idx === 0 && (
                              <td className="border border-gray-800 p-2 text-center font-bold" rowSpan={events.length}>{month}</td>
                            )}
                            <td className="border border-gray-800 p-2 font-bold">{t?.title}</td>
                            <td className="border border-gray-800 p-2">{s?.title || '全体的な理解と実践'}</td>
                            <td className="border border-gray-800 p-2 text-center">{t?.frequency}</td>
                            <td className="border border-gray-800 p-2 text-center font-bold">
                              {dateObj.getMonth() + 1}/{dateObj.getDate()} {event.status === 'completed' ? '(済)' : '(予)'}
                            </td>
                          </tr>
                        );
                      });
                    })}
                  </tbody>
                </table>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold border-l-4 border-accent-green pl-2 mb-2">計画の概要・目的</h4>
                    <p className="text-xs leading-relaxed text-gray-700">
                      介護保険法および関連法規に基づき、提供するサービスの質の向上と事故の未然防止、ならびに職員の専門知識・技能の向上を図るため、年間を通じた計画的な教育研修を実施する。
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold border-l-4 border-accent-green pl-2 mb-2">特記事項</h4>
                    <p className="text-xs leading-relaxed text-gray-700">
                      ・感染症および事故防止に関する研修については、年2回以上の頻度を確保する。<br/>
                      ・各研修終了後は実施報告書を作成し、参加者名簿と共に5年間保管するものとする。<br/>
                      ・緊急時や法改正等の必要に応じて、本計画以外の臨時研修を随時追加実施する。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Section (Planned/Edit) */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-scaleIn">
            {!scheduleMode ? (
              <div className="p-10 text-center space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2 font-soft">スケジュール管理</h3>
                  <p className="text-xs text-gray-400 font-bold">登録方法を選択してください</p>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <button onClick={() => setScheduleMode('auto')} className="group flex items-center gap-6 p-6 rounded-3xl border-2 border-gray-50 hover:border-accent-green hover:bg-green-50 transition-all text-left">
                    <div className="text-4xl bg-white w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">✨</div>
                    <div>
                      <span className="text-md font-bold block text-gray-800 font-soft">AI自動生成モード</span>
                      <span className="text-[10px] text-gray-400 font-bold leading-relaxed">前年度の受講履歴を考慮し、未受講のサブトピックを優先的に組み込んだ年間計画を構成します。</span>
                    </div>
                  </button>
                  <button onClick={() => setScheduleMode('manual')} className="group flex items-center gap-6 p-6 rounded-3xl border-2 border-gray-50 hover:border-accent-orange hover:bg-orange-50 transition-all text-left">
                    <div className="text-4xl bg-white w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">✍️</div>
                    <div>
                      <span className="text-md font-bold block text-gray-800 font-soft">手動登録モード</span>
                      <span className="text-[10px] text-gray-400 font-bold leading-relaxed">特定の日に実施する研修を個別に指定して登録します。</span>
                    </div>
                  </button>
                </div>
                <button onClick={() => setIsScheduleModalOpen(false)} className="text-xs text-gray-300 font-bold hover:text-gray-500">キャンセルして閉じる</button>
              </div>
            ) : scheduleMode === 'auto' ? (
              <div className="p-12 text-center space-y-8">
                <div className="w-20 h-20 bg-green-50 text-accent-green text-4xl flex items-center justify-center rounded-3xl mx-auto">✨</div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-800 font-soft">AI年間計画生成</h3>
                  <p className="text-sm text-gray-400 leading-relaxed font-bold">現在登録されている今年度の「計画中」の予定はすべて上書きされます。<br/>よろしいですか？</p>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setScheduleMode(null)} className="flex-1 py-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">戻る</button>
                  <button onClick={handleAutoGenerate} disabled={isAutoLoading} className="flex-[2] py-4 bg-accent-green text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all font-soft">
                    {isAutoLoading ? '計算中...' : '生成を開始する'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-10">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="font-bold text-xl text-gray-800 font-soft">{scheduleMode === 'edit' ? '予定の変更' : '新しい研修予定の追加'}</h3>
                  <button onClick={() => setScheduleMode(null)} className="text-gray-300 hover:text-gray-500 text-xl">✕</button>
                </div>
                <form onSubmit={handleSaveEvent} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">研修テーマ</label>
                    <select value={newEvent.trainingId} onChange={(e) => setNewEvent(prev => ({ ...prev, trainingId: Number(e.target.value), subTopicId: '' }))} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm outline-none font-bold text-gray-900 focus:ring-4 focus:ring-accent-green/10">
                      {STATUTORY_TRAININGS.map(t => <option key={t.id} value={t.id}>{t.id}. {t.title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">重点内容（サブトピック）</label>
                    <select value={newEvent.subTopicId} onChange={(e) => setNewEvent(prev => ({ ...prev, subTopicId: e.target.value }))} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm outline-none font-bold text-gray-900 focus:ring-4 focus:ring-accent-green/10">
                      <option value="">(未選択 - 全体研修)</option>
                      {STATUTORY_TRAININGS.find(t => t.id === Number(newEvent.trainingId))?.subTopics.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2 ml-1">実施予定日</label>
                    <input type="date" required value={newEvent.date} onChange={(e) => setNewEvent(prev => ({ ...prev, date: e.target.value }))} className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm outline-none font-bold text-gray-900 focus:ring-4 focus:ring-accent-green/10" />
                  </div>
                  <div className="flex gap-4 pt-4">
                    {scheduleMode === 'edit' && <button type="button" onClick={() => selectedEventId && handleDeleteEvent(selectedEventId)} className="flex-1 py-4 text-sm font-bold text-red-400 hover:bg-red-50 rounded-2xl transition-colors">削除</button>}
                    <button type="submit" className="flex-[2] py-4 bg-accent-orange text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all font-soft">
                      {scheduleMode === 'edit' ? '変更を保存' : '予定を確定する'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
