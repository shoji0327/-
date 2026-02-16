
import React from 'react';
import { ViewMode } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange, onLogout }) => {
  const navItems = [
    { 
      id: ViewMode.DASHBOARD, 
      label: 'ダッシュボード',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9"></rect>
          <rect x="14" y="3" width="7" height="5"></rect>
          <rect x="14" y="12" width="7" height="9"></rect>
          <rect x="3" y="16" width="7" height="5"></rect>
        </svg>
      )
    },
    { 
      id: ViewMode.TRAINING_LIST, 
      label: '法定研修一覧',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      )
    },
    { 
      id: ViewMode.LIBRARY, 
      label: '資料ライブラリ',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
        </svg>
      )
    },
    { 
      id: ViewMode.STAFF_LIST, 
      label: '職員管理',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      )
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#fdfcf8]">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-100 hidden lg:flex flex-col shrink-0 sticky top-0 h-screen py-8">
        <div className="px-8 mb-12">
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3 font-soft tracking-tighter">
            <span className="text-4xl drop-shadow-sm">🌱</span>
            <span>CareTrain</span>
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full group flex items-center gap-5 px-6 py-5 rounded-2xl transition-all duration-200 ${
                activeView === item.id
                  ? 'bg-green-50 text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div className={`${activeView === item.id ? 'text-accent-green' : 'text-gray-400 group-hover:text-accent-green'}`}>
                {item.icon}
              </div>
              <span className={`text-xl font-soft font-black tracking-tighter transition-all ${
                activeView === item.id ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-900'
              }`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="px-6 mt-auto">
          <div className="bg-gray-50/50 rounded-[2rem] p-6 border border-gray-100">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center text-sm font-black text-gray-500">
                管
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-black text-gray-900 truncate font-soft">管理者ユーザー</span>
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Administrator</span>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="w-full py-3 text-sm font-black text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center gap-2 font-soft tracking-tighter"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              ログアウト
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 h-20 flex items-center justify-between px-10 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-black text-gray-900 font-soft tracking-tighter">
              {navItems.find(i => i.id === activeView)?.label || 'CareTrain'}
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={onLogout}
              className="bg-white border-2 border-gray-100 px-6 py-2.5 rounded-xl font-black text-gray-600 hover:text-red-500 hover:border-red-100 transition-all flex items-center gap-2 text-sm font-soft tracking-tighter shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              ログアウト
            </button>
          </div>
        </header>

        <div className="p-8 flex-1 overflow-x-hidden">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
