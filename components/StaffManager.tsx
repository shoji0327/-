
import React, { useState, useMemo } from 'react';
import { StaffMember, TrainingRecord, Training } from '../types';
import { STATUTORY_TRAININGS, INITIAL_STAFF } from '../constants';

interface StaffManagerProps {
  records: TrainingRecord[];
  setRecords: React.Dispatch<React.SetStateAction<TrainingRecord[]>>;
  fiscalYear: number;
  setFiscalYear: (year: number) => void;
}

const StaffManager: React.FC<StaffManagerProps> = ({ records, setRecords, fiscalYear, setFiscalYear }) => {
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [newStaff, setNewStaff] = useState({ name: '', role: '介護職' });

  const filteredStaff = useMemo(() => {
    return staffList.filter(s => 
      s.name.includes(searchQuery) || s.role.includes(searchQuery)
    );
  }, [staffList, searchQuery]);

  const handleRegisterStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.name) return;
    
    const staff: StaffMember = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStaff.name,
      role: newStaff.role,
      joinedAt: new Date().toISOString().split('T')[0]
    };
    
    setStaffList(prev => [staff, ...prev]);
    setIsRegisterModalOpen(false);
    setNewStaff({ name: '', role: '介護職' });
  };

  const toggleTrainingStatus = (staffId: string, trainingId: number) => {
    // 選択された年度の記録を探す
    const existing = records.find(r => r.staffId === staffId && r.trainingId === trainingId && r.fiscalYear === fiscalYear);
    if (existing) {
      if (window.confirm('この受講記録を削除しますか？実績報告書から自動登録された記録も削除されます。')) {
        setRecords(prev => prev.filter(r => r.id !== existing.id));
      }
    } else {
      const newRecord: TrainingRecord = {
        id: Math.random().toString(36).substr(2, 9),
        staffId,
        trainingId,
        completedAt: new Date().toISOString().split('T')[0],
        fiscalYear: fiscalYear,
        notes: '手動登録'
      };
      setRecords(prev => [...prev, newRecord]);
    }
  };

  const getCompletionCountForYear = (staffId: string, year: number) => {
    // 年度ごとにユニークな研修IDの数をカウント
    const yearRecords = records.filter(r => r.staffId === staffId && r.fiscalYear === year);
    const uniqueTrainingIds = new Set(yearRecords.map(r => r.trainingId));
    return uniqueTrainingIds.size;
  };

  return (
    <div className="space-y-10 animate-fadeIn max-w-[1400px] mx-auto pb-20">
      {/* Search, Year Selector and Add Section */}
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-10">
        <div className="flex flex-col md:flex-row gap-6 flex-1">
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl grayscale opacity-30">🔍</span>
            <input 
              type="text" 
              placeholder="職員名で検索..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-16 pr-8 py-5 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-lg outline-none font-bold focus:ring-4 focus:ring-accent-green/10 transition-all placeholder:text-gray-300"
            />
          </div>
          <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-100">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-2">表示年度:</label>
            <select 
              value={fiscalYear} 
              onChange={(e) => setFiscalYear(Number(e.target.value))} 
              className="bg-white border border-gray-100 rounded-xl px-6 py-3 text-base font-bold text-accent-green outline-none shadow-sm"
            >
              <option value={2023}>2023年度</option>
              <option value={2024}>2024年度</option>
              <option value={2025}>2025年度</option>
            </select>
          </div>
        </div>
        <button 
          onClick={() => setIsRegisterModalOpen(true)}
          className="bg-accent-green text-white font-bold px-10 py-5 rounded-[1.5rem] shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all flex items-center gap-3 whitespace-nowrap text-lg font-soft"
        >
          <span className="text-2xl">＋</span> 職員登録
        </button>
      </div>

      <div className="bg-accent-orange/5 p-6 rounded-[1.5rem] border border-accent-orange/10">
        <p className="text-sm text-accent-orange font-bold flex items-center gap-3">
          <span className="text-xl">💡</span> 実績報告書を作成すると、その研修に参加した職員の履歴（令和{fiscalYear - 2018}年度）に自動で反映されます。
        </p>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredStaff.map(staff => {
          const count = getCompletionCountForYear(staff.id, fiscalYear);
          const progress = (count / STATUTORY_TRAININGS.length) * 100;
          
          return (
            <div 
              key={staff.id}
              onClick={() => setSelectedStaff(staff)}
              className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group flex flex-col h-full min-h-[320px]"
            >
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-[1.5rem] bg-accent-orange/10 text-accent-orange flex items-center justify-center text-3xl font-bold group-hover:bg-accent-orange group-hover:text-white transition-all shadow-inner">
                  {staff.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-2xl text-gray-800 group-hover:text-accent-green transition-colors font-soft leading-tight">{staff.name}</h4>
                  <p className="text-sm text-gray-400 font-bold mt-1 uppercase tracking-wider">{staff.role}</p>
                </div>
              </div>
              
              <div className="space-y-4 flex-1 flex flex-col justify-center">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">令和{fiscalYear - 2018}年度 進捗</span>
                  <span className="text-xl font-black text-accent-green">{count} <span className="text-xs text-gray-300 font-bold">/ {STATUTORY_TRAININGS.length}</span></span>
                </div>
                <div className="w-full bg-gray-50 h-3 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="bg-accent-green h-full rounded-full transition-all duration-700 ease-out shadow-sm"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-gray-50 flex justify-between items-center">
                <span className="text-sm font-bold text-gray-300 group-hover:text-accent-green transition-colors italic">詳細データ表示</span>
                <span className="w-10 h-10 rounded-full bg-gray-50 text-gray-300 flex items-center justify-center group-hover:bg-accent-green group-hover:text-white transition-all shadow-sm">
                  <span className="text-xl font-bold">❯</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Registration Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-scaleIn">
            <div className="bg-accent-green p-10 text-white flex justify-between items-center">
              <h3 className="text-2xl font-bold font-soft">新規職員の登録</h3>
              <button onClick={() => setIsRegisterModalOpen(false)} className="text-3xl hover:scale-110 transition-transform">✕</button>
            </div>
            <form onSubmit={handleRegisterStaff} className="p-12 space-y-10">
              <div className="space-y-4">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">氏名</label>
                <input 
                  type="text"
                  required
                  placeholder="例：佐藤 太郎"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-lg font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 transition-all"
                />
              </div>
              <div className="space-y-4">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">役職・職種</label>
                <select 
                  value={newStaff.role}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-5 text-lg font-bold text-gray-700 outline-none focus:ring-4 focus:ring-accent-green/10 transition-all appearance-none"
                >
                  <option value="介護職">介護職</option>
                  <option value="介護職（リーダー）">介護職（リーダー）</option>
                  <option value="看護師">看護師</option>
                  <option value="生活相談員">生活相談員</option>
                  <option value="ケアマネジャー">ケアマネジャー</option>
                  <option value="事務職">事務職</option>
                </select>
              </div>
              <button 
                type="submit"
                className="w-full py-6 bg-accent-green text-white text-xl font-bold rounded-[1.5rem] shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all font-soft"
              >
                登録を完了する
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Staff Detail Modal */}
      {selectedStaff && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-scaleIn flex flex-col max-h-[90vh]">
            <div className="bg-white p-10 border-b border-gray-100 shrink-0">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-8">
                  <div className="w-24 h-24 rounded-[2rem] bg-accent-orange text-white flex items-center justify-center text-4xl font-bold shadow-lg shadow-orange-100">
                    {selectedStaff.name.charAt(0)}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-3xl font-bold text-gray-800 font-soft">{selectedStaff.name}</h3>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{selectedStaff.role}</span>
                      <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                      <span className="text-sm font-bold text-accent-green">令和{fiscalYear - 2018}年度 個別状況</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedStaff(null)} className="text-gray-300 text-4xl hover:text-gray-500 transition-colors">✕</button>
              </div>
            </div>

            <div className="p-10 overflow-y-auto flex-1 bg-[#fcfcfc]">
              <div className="flex justify-between items-center mb-10 sticky top-0 bg-[#fcfcfc] py-2 z-10">
                 <h4 className="text-xl font-bold text-gray-800 flex items-center gap-3 font-soft">
                  <span className="w-2 h-8 bg-accent-green rounded-full"></span>
                  年度別受講履歴
                </h4>
                <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm">
                   <span className="text-xs font-black text-gray-400 uppercase tracking-widest ml-2">年度切り替え:</span>
                   <select 
                    value={fiscalYear} 
                    onChange={(e) => setFiscalYear(Number(e.target.value))}
                    className="bg-gray-50 border border-gray-50 rounded-xl px-4 py-2 text-sm font-bold text-accent-green outline-none"
                   >
                    <option value={2023}>2023年度</option>
                    <option value={2024}>2024年度</option>
                    <option value={2025}>2025年度</option>
                   </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-5">
                {STATUTORY_TRAININGS.map(training => {
                  const record = records.find(r => r.staffId === selectedStaff.id && r.trainingId === training.id && r.fiscalYear === fiscalYear);
                  const isCompleted = !!record;
                  return (
                    <div 
                      key={training.id}
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-8 rounded-[2rem] border-2 transition-all ${
                        isCompleted 
                        ? 'bg-green-50/30 border-accent-green shadow-sm' 
                        : 'bg-white border-gray-50 hover:border-gray-100'
                      }`}
                    >
                      <div className="flex-1 space-y-2">
                        <p className="text-xl font-bold text-gray-800 leading-snug">{training.id}. {training.title}</p>
                        {isCompleted && (
                          <div className="flex flex-wrap items-center gap-4">
                            <span className="flex items-center gap-2 bg-white text-accent-green text-xs font-bold px-4 py-1.5 rounded-full border border-accent-green/20 shadow-sm">
                              <span className="text-lg">✅</span> {record.completedAt} 完了
                            </span>
                            {record.notes && <span className="text-xs text-gray-400 font-bold bg-gray-100 px-3 py-1 rounded-md italic">備考：{record.notes}</span>}
                          </div>
                        )}
                      </div>
                      <div className="mt-6 sm:mt-0 sm:ml-8">
                        <button 
                          onClick={() => toggleTrainingStatus(selectedStaff.id, training.id)}
                          className={`px-10 py-4 rounded-2xl text-base font-bold transition-all shadow-sm ${
                            isCompleted 
                            ? 'bg-white border-2 border-green-200 text-green-600 hover:bg-red-50 hover:border-red-200 hover:text-red-500' 
                            : 'bg-accent-green text-white hover:shadow-xl hover:-translate-y-0.5'
                          }`}
                        >
                          {isCompleted ? '実績を取消' : '手動で完了とする'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-8 bg-white border-t border-gray-100 shrink-0 text-center">
              <p className="text-sm text-gray-400 font-bold leading-relaxed">
                <span className="text-accent-orange">※</span> 実績報告書との自動リンクを推奨しています。手動登録は例外時や過年度データの入力にご利用ください。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffManager;
