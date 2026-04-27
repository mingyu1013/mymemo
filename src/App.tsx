/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  X, 
  StickyNote,
  Clock,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

// --- Constants ---
const STORAGE_KEY = "mymemo.notes";
const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜딩 가이드라인에 맞춰 로고 여백 및 컬러 팔레트 배합을 다시 점검합니다. 특히 모바일 환경에서의 가독성을 최우선으로 고려하세요.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 리팩토링 2판\n3. 마이크로서비스 패턴\n4. 타이탄의 도구들",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "AI 기반의 자동 일정 관리 도구. 사용자의 말투와 패턴을 분석하여 최적의 집중 시간을 할당해주는 기능이 핵심입니다.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString()
  }
];

export default function App() {
  // --- State ---
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  // --- Effects ---
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        setNotes(INITIAL_NOTES);
      }
    } else {
      setNotes(INITIAL_NOTES);
    }
  }, []);

  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  // --- Derived State ---
  const allTags = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesTag = !selectedTag || note.tags.includes(selectedTag);
      const query = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        note.title.toLowerCase().includes(query) || 
        note.body.toLowerCase().includes(query) ||
        note.tags.some(t => t.toLowerCase().includes(query));
      
      return matchesTag && matchesSearch;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, selectedTag, searchQuery]);

  // --- Handlers ---
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;

    const newNote: Note = {
      id: Date.now(),
      title: title.trim() || "제목 없음",
      body: body.trim(),
      tags: tagsInput.split(',').map(t => t.trim()).filter(t => t !== ""),
      updatedAt: new Date().toISOString()
    };

    setNotes(prev => [newNote, ...prev]);
    closeModal();
  };

  const handleDeleteNote = (id: number) => {
    if (window.confirm("이 메모를 삭제하시겠습니까?")) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTitle("");
    setBody("");
    setTagsInput("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <StickyNote size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 hidden sm:block">MyMemo</h1>
          </div>

          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="메모 제목, 내용, 태그 검색..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full font-medium transition-colors shrink-0 shadow-lg shadow-indigo-200"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-60 shrink-0 flex flex-col border-r border-slate-200 pr-8">
          <section className="flex-1">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4 px-2">Folders</h2>
            <div className="space-y-1">
              <button 
                onClick={() => setSelectedTag(null)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${!selectedTag ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                <span className="flex items-center gap-2">
                  <StickyNote size={16} />
                  전체 메모
                </span>
                <span className="text-xs bg-indigo-100 px-1.5 py-0.5 rounded-md font-bold">{notes.length}</span>
              </button>
            </div>

            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-8 mb-4 px-2">Tags</h2>
            <div className="space-y-1">
              {allTags.map(([tag, count]) => (
                <button 
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${selectedTag === tag ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <span className="flex items-center gap-2">
                    <span className="opacity-60">#</span>
                    {tag}
                  </span>
                  <span className="text-xs text-slate-400">{count}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="mt-8 pt-8 border-t border-slate-100 hidden md:block">
            <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight mb-1">Storage Status</p>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500" style={{ width: `${Math.min(notes.length * 5, 100)}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 italic flex items-center gap-1">
                <Clock size={10} />
                LocalStorage Sync Active
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                {selectedTag ? `${selectedTag} 메모` : "최근 메모"}
              </h2>
              <p className="text-slate-500 text-sm">총 {filteredNotes.length}개의 메모가 발견되었습니다</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock size={14} />
              <span>최신순 정렬됨</span>
            </div>
          </div>
          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <StickyNote size={64} className="mb-4 opacity-10" />
              <p className="text-lg font-medium">검색 결과가 없습니다.</p>
              <p className="text-sm">다른 키워드를 입력하거나 필터를 해제해보세요.</p>
            </div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredNotes.map(note => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group relative bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:border-indigo-100 transition-all cursor-default"
                  >
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(note.id);
                      }}
                      className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>

                    <h3 className="font-bold text-lg mb-2 pr-8 text-slate-800 line-clamp-1">{note.title}</h3>
                    <p className="text-slate-600 text-sm mb-4 line-clamp-4 leading-relaxed whitespace-pre-wrap">
                      {note.body}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t border-slate-50">
                      {note.tags.map(tag => (
                        <span key={tag} className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase tracking-tight">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Clock size={12} />
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">새 메모 작성</h2>
                <button onClick={closeModal} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleAddNote} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">제목</label>
                  <input 
                    type="text"
                    autoFocus
                    placeholder="멋진 제목을 지어보세요"
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-lg font-medium"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">본문</label>
                  <textarea 
                    rows={6}
                    placeholder="무슨 생각을 하고 계신가요?"
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none resize-none text-slate-700"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">태그 (쉼표로 구분)</label>
                  <div className="relative">
                    <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text"
                      placeholder="디자인, 업무, 아이디어..."
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={closeModal}
                    className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    취소
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-bold transition-shadow shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:shadow-none"
                    disabled={!title.trim() && !body.trim()}
                  >
                    메모 저장하기
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
