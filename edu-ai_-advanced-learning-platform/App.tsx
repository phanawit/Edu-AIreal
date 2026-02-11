
import React, { useState, useRef } from 'react';
import { generateStudyContent } from './services/geminiService';
import { StudySession, InputMode, FileData } from './types';
import { FlashcardItem } from './components/FlashcardItem';
import { QuizEngine } from './components/QuizEngine';

const App: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [textInput, setTextInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [fileData, setFileData] = useState<FileData | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StudySession | null>(null);
  
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards' | 'quiz'>('summary');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
        setError('รองรับเฉพาะไฟล์ PDF และรูปภาพเท่านั้นในขณะนี้');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setFileData({
          base64,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setLoadingStatus('กำลังเริ่มการทำงานของ AI...');
    
    try {
      const input = inputMode === 'text' ? textInput : inputMode === 'url' ? urlInput : '';
      
      setLoadingStatus('กำลังวิเคราะห์เนื้อหาและสร้างสื่อการเรียนรู้...');
      const result = await generateStudyContent(input, inputMode, fileData || undefined);
      
      setData(result);
      setActiveTab('summary');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const renderInputSection = () => (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-blue-50">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-4 md:mb-0">
          เริ่มเรียนรู้กันเลย
        </h2>
        <div className="flex p-1 bg-slate-100 rounded-xl overflow-hidden">
          {(['text', 'file', 'url'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                setInputMode(mode);
                setError(null);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                inputMode === mode 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {mode === 'text' ? 'ข้อความ' : mode === 'file' ? 'ไฟล์' : 'ลิงก์'}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {inputMode === 'text' && (
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="วางเนื้อหาหรือโน้ตสรุปของคุณที่นี่..."
            className="w-full h-48 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none bg-slate-50"
            required
          />
        )}

        {inputMode === 'url' && (
          <div className="relative">
            <i className="fas fa-link absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://ตัวอย่างเว็บไซต์.com/บทความ"
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
              required
            />
          </div>
        )}

        {inputMode === 'file' && (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="application/pdf,image/*"
            />
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <i className="fas fa-cloud-upload-alt text-2xl"></i>
            </div>
            <p className="font-semibold text-slate-700">
              {fileData ? fileData.name : 'คลิกเพื่ออัปโหลด PDF หรือรูปภาพ'}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              รองรับเอกสาร PDF และรูปภาพเนื้อหาการเรียน
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center">
            <i className="fas fa-exclamation-circle mr-3 text-lg"></i>
            {error}
          </div>
        )}

        <button
          disabled={isLoading || (inputMode === 'text' && !textInput) || (inputMode === 'url' && !urlInput) || (inputMode === 'file' && !fileData)}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <i className="fas fa-spinner fa-spin text-xl"></i>
          ) : (
            <>
              <i className="fas fa-magic"></i>
              สร้างสื่อการเรียนรู้
            </>
          )}
        </button>
      </form>
    </div>
  );

  const renderLoading = () => (
    <div className="fixed inset-0 bg-blue-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-12 max-w-sm w-full text-center shadow-2xl animate-pulse">
        <div className="mb-8 relative">
            <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-graduation-cap text-3xl text-blue-600"></i>
            </div>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">กำลังวิเคราะห์เนื้อหา</h3>
        <p className="text-slate-500 italic">{loadingStatus || 'Edu-AI กำลังประมวลผล...'}</p>
        <div className="mt-8 flex justify-center gap-2">
            <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 backdrop-blur-md bg-white/80">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <i className="fas fa-brain text-white text-xl"></i>
            </div>
            <span className="text-2xl font-black text-blue-900 tracking-tight">Edu<span className="text-blue-500">-AI</span></span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#" className="text-slate-600 font-medium hover:text-blue-600 transition-colors">คุณสมบัติ</a>
            <a href="#" className="text-slate-600 font-medium hover:text-blue-600 transition-colors">แหล่งเรียนรู้</a>
            <button className="bg-blue-600 text-white px-6 py-2 rounded-full font-bold shadow-md hover:bg-blue-700 transition-all">
              เข้าสู่ระบบ
            </button>
          </nav>
          <button className="md:hidden text-slate-600">
            <i className="fas fa-bars text-2xl"></i>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-6xl mx-auto w-full px-4 py-12">
        {!data ? (
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-in fade-in slide-in-from-left duration-1000">
              <span className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase mb-6 inline-block">
                ขับเคลื่อนด้วย Gemini AI
              </span>
              <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-6 leading-tight">
                ปลดล็อก <span className="text-blue-600 italic">ศักยภาพการเรียนรู้</span> ด้วย AI
              </h1>
              <p className="text-xl text-slate-500 leading-relaxed mb-8">
                เพื่อนคู่คิดสำหรับนักเรียนและผู้ที่รักการเรียนรู้ เปลี่ยนเนื้อหาที่ซับซ้อนให้เป็นสรุปที่เข้าใจง่าย แฟลชการ์ด และแบบทดสอบอัจฉริยะในเวลาเพียงไม่กี่วินาที
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-slate-600 font-medium">
                  <i className="fas fa-check-circle text-green-500"></i>
                  สรุปเนื้อหา
                </div>
                <div className="flex items-center gap-2 text-slate-600 font-medium">
                  <i className="fas fa-check-circle text-green-500"></i>
                  แฟลชการ์ด
                </div>
                <div className="flex items-center gap-2 text-slate-600 font-medium">
                  <i className="fas fa-check-circle text-green-500"></i>
                  แบบทดสอบจำลอง
                </div>
              </div>
            </div>
            <div className="animate-in fade-in slide-in-from-right duration-1000">
              {renderInputSection()}
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            {/* Results Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <button 
                    onClick={() => setData(null)}
                    className="text-blue-600 font-bold mb-4 flex items-center gap-2 hover:gap-3 transition-all"
                >
                    <i className="fas fa-arrow-left"></i> กลับไปหน้าหลัก
                </button>
                <h2 className="text-4xl font-extrabold text-slate-900">ผลการวิเคราะห์</h2>
                <p className="text-slate-500">สื่อการเรียนรู้ที่สร้างจากเนื้อหาของคุณ</p>
              </div>
              
              <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                {[
                  { id: 'summary', icon: 'fa-align-left', label: 'สรุปเนื้อหา' },
                  { id: 'flashcards', icon: 'fa-layer-group', label: 'แฟลชการ์ด' },
                  { id: 'quiz', icon: 'fa-vial', label: 'ควิซฝึกฝน' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                      activeTab === tab.id 
                        ? 'bg-white text-blue-600 shadow-lg' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <i className={`fas ${tab.icon}`}></i>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Area */}
            <div className="max-w-4xl mx-auto">
              {activeTab === 'summary' && (
                <div className="bg-white rounded-3xl shadow-xl p-10 border border-blue-50 prose prose-blue prose-lg max-w-none">
                  <div 
                    dangerouslySetInnerHTML={{ 
                      __html: data.summary
                        .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-black text-blue-900 mb-6">$1</h1>')
                        .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold text-blue-800 mt-8 mb-4">$2</h2>')
                        .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold text-blue-700 mt-6 mb-3">$3</h3>')
                        .replace(/^\* (.*$)/gim, '<li class="ml-4 list-disc text-slate-700">$1</li>')
                        .replace(/\n/g, '<br/>')
                    }}
                  />
                </div>
              )}

              {activeTab === 'flashcards' && (
                <div className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    {data.flashcards.map((card, i) => (
                      <FlashcardItem key={i} card={card} />
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'quiz' && (
                <QuizEngine questions={data.quiz} />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 border-b border-slate-800 pb-12">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <i className="fas fa-brain text-white"></i>
              </div>
              <span className="text-2xl font-black text-white">Edu<span className="text-blue-500">-AI</span></span>
            </div>
            <div className="flex gap-8">
              <a href="#" className="hover:text-white transition-colors">ความเป็นส่วนตัว</a>
              <a href="#" className="hover:text-white transition-colors">เงื่อนไขการใช้งาน</a>
              <a href="#" className="hover:text-white transition-colors">ติดต่อเรา</a>
            </div>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 transition-all">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 transition-all">
                <i className="fab fa-github"></i>
              </a>
            </div>
          </div>
          <div className="text-center mt-12 text-sm">
            © {new Date().getFullYear()} Edu-AI. สร้างด้วย Gemini 3 เพื่ออนาคตของการศึกษา
          </div>
        </div>
      </footer>

      {isLoading && renderLoading()}
    </div>
  );
};

export default App;
