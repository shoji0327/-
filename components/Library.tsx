
import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { SavedContent } from '../types';
import { STATUTORY_TRAININGS } from '../constants';

interface LibraryProps {
  savedContents: SavedContent[];
  onDelete: (id: string) => void;
  onReport: (content: SavedContent) => void;
}

const Library: React.FC<LibraryProps> = ({ savedContents, onDelete, onReport }) => {
  const [selectedContent, setSelectedContent] = useState<SavedContent | null>(null);
  const [viewMode, setViewMode] = useState<'instructor' | 'student' | 'formal'>('instructor');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'unreported' | 'reported'>('all');
  const [expandedYears, setExpandedYears] = useState<Record<number, boolean>>({});

  // 初期状態で最新年度を開いておく
  const currentYear = new Date().getFullYear();
  React.useEffect(() => {
    setExpandedYears(prev => ({ ...prev, [currentYear]: true }));
  }, [currentYear]);

  const filteredContents = useMemo(() => {
    let list = savedContents;
    
    // カテゴリ絞り込み
    if (selectedCategoryId !== 'all') {
      list = list.filter(c => c.trainingId === selectedCategoryId);
    }
    
    // ステータス絞り込み
    if (activeTab === 'unreported') {
      list = list.filter(c => !c.isReported);
    } else if (activeTab === 'reported') {
      list = list.filter(c => c.isReported);
    }
    
    return list;
  }, [savedContents, selectedCategoryId, activeTab]);

  const groupedByYear = useMemo(() => {
    const groups: Record<number, SavedContent[]> = {};
    filteredContents.forEach(c => {
      const year = c.fiscalYear || 2024;
      if (!groups[year]) groups[year] = [];
      groups[year].push(c);
    });
    return groups;
  }, [filteredContents]);

  const years = useMemo(() => Object.keys(groupedByYear).map(Number).sort((a, b) => b - a), [groupedByYear]);

  const toggleYear = (year: number) => {
    setExpandedYears(prev => ({ ...prev, [year]: !prev[year] }));
  };

  return (
    <div className="space-y-10 animate-fadeIn max-w-[1400px] mx-auto pb-12">
      {/* Header & Main Filter */}
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-3">
          <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-4 font-soft">
            <span className="w-14 h-14 bg-accent-green/10 text-accent-green rounded-[1.25rem] flex items-center justify-center text-3xl">📚</span> 
            研修資料ライブラリ
          </h3>
          <p className="text-base text-gray-400 font-bold">作成済みの資料管理と実績報告。年度ごとに整理されています。</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-8">
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block ml-1">研修テーマで絞り込み</label>
            <select 
              value={selectedCategoryId} 
              onChange={(e) => setSelectedCategoryId(e.target.value === 'all' ? 'all' : Number(e.target.value))} 
              className="bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 appearance-none min-w-[240px]"
            >
              <option value="all">すべてのテーマ</option>
              {STATUTORY_TRAININGS.map(t => <option key={t.id} value={t.id}>{t.id}. {t.title}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-100 overflow-x-auto print:hidden px-4">
        {[
          { id: 'all', label: 'すべて表示', icon: '📁' },
          { id: 'unreported', label: '未報告の研修', icon: '📝' },
          { id: 'reported', label: '報告済み', icon: '✅' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-8 py-5 text-base font-bold flex items-center gap-3 transition-all border-b-4 ${
              activeTab === tab.id 
              ? 'border-accent-green text-accent-green' 
              : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start px-2">
        {/* Sidebar: Year Groups */}
        <div className="lg:col-span-5 space-y-8">
          {years.length === 0 ? (
            <div className="py-32 flex flex-col items-center justify-center text-center space-y-8 bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
              <div className="text-8xl opacity-10 grayscale">📂</div>
              <p className="text-gray-400 font-bold text-base">該当する資料は見つかりませんでした</p>
            </div>
          ) : (
            <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-4 custom-scrollbar">
              {years.map(year => (
                <div key={year} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                  <button 
                    onClick={() => toggleYear(year)}
                    className="w-full px-8 py-6 flex items-center justify-between bg-gray-50/50 hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <span className="bg-accent-orange text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-sm">
                        令和{year - 2018}年度
                      </span>
                      <span className="text-xs font-bold text-gray-400">
                        {groupedByYear[year].length}件の資料
                      </span>
                    </div>
                    <span className={`text-gray-400 transition-transform text-lg ${expandedYears[year] ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                  
                  {expandedYears[year] && (
                    <div className="p-6 grid grid-cols-1 gap-4 animate-slideUp">
                      {groupedByYear[year].map(content => {
                         const isSelected = selectedContent?.id === content.id;
                         return (
                           <div 
                             key={content.id} 
                             onClick={() => setSelectedContent(content)} 
                             className={`p-6 rounded-[2rem] border-2 transition-all cursor-pointer relative group flex flex-col justify-between ${
                               isSelected 
                               ? 'bg-green-50/50 border-accent-green shadow-sm scale-[1.02]' 
                               : 'bg-white border-gray-50 hover:border-accent-green/30'
                             }`}
                           >
                              <div className="flex justify-between items-start mb-3">
                                <span className={`text-[10px] font-bold px-3 py-1 rounded-lg ${
                                  content.isReported 
                                  ? 'bg-accent-green text-white' 
                                  : 'bg-amber-50 text-accent-orange border border-accent-orange/10'
                                }`}>
                                  {content.isReported ? '実績報告完了' : '報告待ち'}
                                </span>
                                <span className="text-[10px] text-gray-400 font-bold">{content.savedAt}</span>
                              </div>
                              <h4 className={`text-lg font-bold leading-snug mb-4 font-soft ${isSelected ? 'text-accent-green' : 'text-gray-800'}`}>
                                {content.title}
                              </h4>
                              <div className="flex justify-between items-center mt-2 border-t border-gray-50 pt-4">
                                <button 
                                  onClick={(e) => { 
                                    e.stopPropagation(); 
                                    onDelete(content.id); 
                                    if(selectedContent?.id === content.id) setSelectedContent(null); 
                                  }} 
                                  className="text-xs text-gray-300 font-bold hover:text-red-400 transition-colors"
                                >
                                  資料削除
                                </button>
                                <span className="text-xs font-bold text-accent-green opacity-0 group-hover:opacity-100 transition-all">
                                  内容を確認 ❯
                                </span>
                              </div>
                           </div>
                         );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content Preview */}
        <div className="lg:col-span-7 bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden min-h-[80vh] flex flex-col sticky top-24">
          {selectedContent ? (
            <>
              <div className="p-10 border-b border-gray-50 bg-[#fdfdfd] print:hidden">
                <div className="flex flex-col xl:flex-row justify-between items-start gap-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="bg-accent-green/10 text-accent-green text-xs font-bold px-3 py-1 rounded-md">テーマID: {selectedContent.trainingId}</span>
                      <span className="text-xs font-bold text-gray-400 tracking-tight">作成日：{selectedContent.savedAt}</span>
                    </div>
                    <h4 className="text-3xl font-bold text-gray-800 leading-tight font-soft">{selectedContent.title}</h4>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    {!selectedContent.isReported && (
                      <button 
                        onClick={() => onReport(selectedContent)} 
                        className="px-8 py-4 bg-accent-orange text-white text-base font-bold rounded-2xl shadow-xl shadow-orange-100 hover:scale-105 transition-all"
                      >
                        🚀 報告書を作成
                      </button>
                    )}
                    <button onClick={() => window.print()} className="px-6 py-4 border border-gray-200 text-gray-500 text-base font-bold rounded-2xl shadow-sm hover:bg-gray-50 transition-colors">🖨️ 印刷</button>
                  </div>
                </div>
                
                <div className="mt-10 flex bg-gray-100 p-2 rounded-[1.5rem] w-fit">
                    <button onClick={() => setViewMode('instructor')} className={`px-8 py-3.5 text-base font-bold rounded-xl transition-all ${viewMode === 'instructor' ? 'bg-white text-accent-green shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>👨‍🏫 講師用台本</button>
                    <button onClick={() => setViewMode('student')} className={`px-8 py-3.5 text-base font-bold rounded-xl transition-all ${viewMode === 'student' ? 'bg-white text-accent-green shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>📝 受講者レジュメ</button>
                    {selectedContent.isReported && (
                      <button onClick={() => setViewMode('formal')} className={`px-8 py-3.5 text-base font-bold rounded-xl transition-all ${viewMode === 'formal' ? 'bg-white text-accent-green shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>📜 確定報告書</button>
                    )}
                </div>
              </div>
              
              <div className="p-12 overflow-y-auto flex-1 bg-white print:p-0">
                 {viewMode === 'formal' && selectedContent.formalReportData ? (
                   <div className="animate-fadeIn max-w-4xl mx-auto print:max-w-none">
                      <h1 className="text-5xl font-bold text-accent-green mb-10 print:text-green-700 font-soft">研修実施報告書</h1>
                      <div className="flex justify-between text-base mb-12 pb-6 border-b border-gray-100 font-bold text-gray-500">
                        <div>報告日：{selectedContent.formalReportData.reportDate}</div>
                        <div>報告者：{selectedContent.formalReportData.reporterName}</div>
                      </div>
                      <div className="mb-12 text-base leading-relaxed text-gray-700 font-medium">{selectedContent.formalReportData.introText}</div>
                      <div className="mb-12 p-10 rounded-[2.5rem] bg-gray-50/50 border border-gray-100 shadow-inner">
                        <h2 className="text-2xl font-bold text-accent-green border-b-4 border-green-50 mb-8 pb-2 font-soft">1. 研修概要</h2>
                        <ul className="space-y-6 text-base font-bold">
                          <li className="flex gap-6"><span className="text-accent-orange w-32 shrink-0">研修テーマ</span> <span className="text-gray-800">{selectedContent.formalReportData.trainingTitle}</span></li>
                          <li className="flex gap-6"><span className="text-accent-orange w-32 shrink-0">実施日時</span> <span className="text-gray-800">{selectedContent.formalReportData.trainingDateTime}</span></li>
                          <li className="flex gap-6"><span className="text-accent-orange w-32 shrink-0">実施場所</span> <span className="text-gray-800">{selectedContent.formalReportData.location}</span></li>
                          <li className="flex gap-6"><span className="text-accent-orange w-32 shrink-0">参加者</span> <span className="text-gray-800">計{selectedContent.formalReportData.attendeesCount}名 ({selectedContent.formalReportData.attendeeNames.join('、')})</span></li>
                        </ul>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-accent-green border-b-4 border-green-50 mb-8 pb-2 font-soft">2. 実施報告（要旨）</h2>
                        <div className="prose prose-lg max-w-none text-gray-700 font-medium"><ReactMarkdown>{selectedContent.formalReportData.summaryContent}</ReactMarkdown></div>
                      </div>
                   </div>
                 ) : (
                   <div className="prose prose-lg max-w-none prose-green">
                      <ReactMarkdown>{viewMode === 'instructor' ? selectedContent.instructorContent : selectedContent.studentContent}</ReactMarkdown>
                   </div>
                 )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-16 bg-gray-50/20">
              <div className="w-40 h-40 bg-white rounded-[3rem] shadow-sm flex items-center justify-center text-7xl mb-10 grayscale opacity-20">📄</div>
              <h5 className="text-3xl font-bold text-gray-800 mb-4 font-soft">プレビューエリア</h5>
              <p className="text-base text-gray-400 max-w-sm mx-auto font-bold leading-relaxed">左側のリストから研修資料を選択してください。内容の確認や報告書の印刷が行えます。</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Library;
