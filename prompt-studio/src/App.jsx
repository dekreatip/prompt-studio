import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Image, FileBarChart, Send, ArrowLeft, Copy, Sparkles, Palette, HelpCircle, Check, Terminal, Zap, BookOpen, Smile, User, Layers, Box, Eye, Cpu } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('home'); 
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [lastTopic, setLastTopic] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // --- 1. LOGIC WARNA ---
  const getDynamicColors = (t) => {
    if (t.match(/(soto|ayam|kuning|kuah)/)) return "Kuning Kunyit, Hijau Daun, Putih Santan, Cokelat Bawang";
    if (t.match(/(jurnalis|berita|news)/)) return "Biru Navy, Biru Cerah, Putih Bersih, Abu-abu Netral";
    if (t.match(/(donasi|bantu|amal)/)) return "Biru Lembut, Biru Tua, Putih Bersih, Hijau Harapan";
    if (t.match(/(pedas|merah)/)) return "Merah Cabai, Oranye, Hitam, Kuning Emas";
    if (t.match(/(alam|hutan)/)) return "Hijau Sage, Cokelat Tanah, Krem";
    
    return "Abu-abu Slate, Emas Muted, Putih Bersih, Hitam Arang";
  };

  // --- 2. LOGIC STYLE ---
  const getStyleDescription = (mode, isInfographic) => {
    if (isInfographic && mode === '2D') {
      return "Educational Infographic style, clean data visualization, flat vector icons, organized sections, soft textured background";
    }
    switch (mode) {
      case '3D': return "3D Clay Render, plastilin texture, soft rounded edges";
      case 'Realistis': return "High quality photography, 8k resolution, cinematic lighting";
      case 'Pixel': return "Pixel art style, 16-bit retro game aesthetic";
      case '2D': default: 
        return "Modern semi-flat illustration, clean lines, professional media nuance, detailed vector elements, minimalist background with soft gradient pattern";
    }
  };

  // --- 3. ANALISIS TOPIK (PEMISAHAN POSTER VS INFOGRAFIS) ---
  const analyzeTopic = (topic, viewType, styleMode = '2D') => {
    const t = topic.toLowerCase();
    const dynamicColors = getDynamicColors(t);
    const isPoster = viewType === 'chat_poster';
    const selectedStyle = getStyleDescription(styleMode, !isPoster);
    
    let data = {
      theme: topic,
      colors: dynamicColors,
      mood: "Inspiratif, Elegan, Jelas",
      style: selectedStyle,
      layout_items: [],
      elements: "Ikon relevan"
    };

    // === KATEGORI KULINER (SOTO/BAKSO) ===
    if (t.match(/(soto|bakso|makan|kuliner|ayam|nasi)/)) {
      data.mood = "Hangat, Tradisional, Menggugah Selera";
      data.elements = "Mangkok keramik, bahan segar (ayam, telur, jeruk nipis), uap hangat";

      if (isPoster) {
        // Layout POSTER (Fokus Jualan)
        data.layout_items = [
          `Header: "${topic}" (Font Display)`,
          "Sub: 'Asli & Lezat'",
          "Visual Utama: Foto/Ilustrasi Makanan Close-up (Hero Shot)",
          "Footer: Lokasi & Harga"
        ];
      } else {
        // Layout INFOGRAFIS (Fokus Edukasi/Resep/Sejarah)
        data.layout_items = [
          `Header: "Mengenal ${topic}"`,
          "Bagian 1: Asal Usul & Sejarah Singkat",
          "Bagian 2: Bahan Utama (Ayam, Rempah, Kuah)",
          "Bagian 3: Fakta Gizi / Keunikan",
          "Footer: Tips Penyajian"
        ];
      }
    }

    // === KATEGORI JURNALIS ===
    else if (t.match(/(jurnalis|berita|news)/)) {
      data.mood = "Profesional, Kredibel";
      data.elements = "Mic, Kamera, Notebook, Globe";
      
      if (isPoster) {
        data.layout_items = [
          `Header: "Jurnalisme Terpercaya"`,
          "Visual Utama: Reporter di lapangan",
          "Tagline: Menyuarakan Kebenaran",
          "Footer: Logo Media"
        ];
      } else {
        data.layout_items = [
          `Header: "Jurnalis & Cara Kerjanya"`,
          "Step 1: Riset & Investigasi",
          "Step 2: Wawancara Narasumber",
          "Step 3: Verifikasi Fakta & Etika",
          "Step 4: Penulisan & Publikasi"
        ];
      }
    }

    // === KATEGORI UMUM ===
    else {
      if (isPoster) {
        data.layout_items = [
          `Header: "${topic}"`,
          "Sub: Penjelasan singkat",
          "Visual: Objek utama di tengah",
          "Footer: Info Kontak"
        ];
      } else {
        data.layout_items = [
          `Header: "Infografis ${topic}"`,
          "Poin 1: Definisi",
          "Poin 2: Manfaat / Cara Kerja",
          "Poin 3: Data / Fakta",
          "Footer: Sumber Data"
        ];
      }
    }

    return data;
  };

  // --- 4. GENERATE FINAL OUTPUT ---
  const generatePromptData = (topic, viewType, styleMode = '2D') => {
    const isPoster = viewType === 'chat_poster';
    const data = analyzeTopic(topic, viewType, styleMode);
    
    const layoutNarrative = data.layout_items.join(". ");
    const creditLine = 'include text "Prompt Studio by Dodie" at bottom center small font';
    
    // LOGIC PERBAIKAN: Bedakan Kata Kunci Awal
    const designType = isPoster ? "Poster design for" : "Educational Infographic design about";
    
    // Susun Prompt
    const rawPrompt = `${designType} ${topic}. Layout structure: ${layoutNarrative}. Style: ${data.style}. Colors: ${data.colors}. Elements: ${data.elements}. Mood: ${data.mood}. ${creditLine}. High resolution. --ar ${isPoster ? "3:4" : "9:16"}`;

    return {
      human_data: {
        Tema: data.theme,
        Color_Palette: data.colors,
        Style: data.style,
        Layout: data.layout_items,
        Icon_Elements: data.elements,
        Mood: data.mood,
        Rasio: isPoster ? "3:4 (Poster)" : "9:16 (Infografis)"
      },
      ai_prompt: rawPrompt
    };
  };

  const copyToClipboard = (text, id) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Gagal menyalin', err);
    }
    document.body.removeChild(textArea);
  };

  const handleSend = (overrideTopic = null, overrideStyle = '2D') => {
    const topicToProcess = overrideTopic || inputText;
    if (!topicToProcess.trim()) return;

    if (!overrideTopic) {
      const userMsg = { id: Date.now(), sender: 'user', type: 'text', content: inputText };
      setMessages(prev => [...prev, userMsg]);
      setInputText('');
      setLastTopic(inputText); 
    }

    setIsTyping(true);

    setTimeout(() => {
      const data = generatePromptData(topicToProcess, view, overrideStyle);
      const botMsg = { 
        id: Date.now() + 1, 
        sender: 'bot', 
        type: 'prompt_card', 
        content: data,
        styleMode: overrideStyle 
      };
      
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);

      if (overrideStyle === '2D') {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            id: Date.now() + 2,
            sender: 'bot',
            type: 'style_offer',
            topic: topicToProcess
          }]);
        }, 800);
      }
    }, 1200);
  };

  const handleStyleSwitch = (style) => {
    setMessages(prev => prev.filter(m => m.type !== 'style_offer'));
    setMessages(prev => [...prev, { 
      id: Date.now(), 
      sender: 'user', 
      type: 'text', 
      content: `Ubah ke versi ${style}` 
    }]);
    handleSend(lastTopic, style);
  };

  const HumanReadableList = ({ label, value, isList = false }) => (
    <div className="mb-3 text-xs md:text-sm">
      <span className="text-gray-400 uppercase tracking-wider font-bold text-[10px] block mb-1">{label}</span>
      {isList ? (
        <div className="bg-gray-50 rounded-lg p-2 border border-gray-100 space-y-1">
          {value.map((item, i) => (
            <div key={i} className="text-gray-700 font-medium leading-snug flex gap-2">
              <span className="text-blue-500 font-bold">•</span>
              {item}
            </div>
          ))}
        </div>
      ) : (
        <span className="text-gray-800 font-semibold">{value}</span>
      )}
    </div>
  );

  const handleViewChange = (newView) => {
    setView(newView);
    setMessages([]);
    setLastTopic('');
    if (newView !== 'home') {
      const type = newView === 'chat_poster' ? 'Poster' : 'Infografis';
      setTimeout(() => {
        setMessages([{
          id: 1,
          sender: 'bot',
          type: 'text',
          content: `Halo! 👋 Bot Dodie siap membantu Mode ${type}!`
        }]);
      }, 500);
    }
  };

  // --- RENDER UI ---
  
  if (view === 'home') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 font-sans text-gray-800">
        <div className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100 mt-4 md:mt-10">
          
          <div className="bg-zinc-600 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="bg-white p-4 rounded-2xl mb-4 shadow-lg">
                <Palette size={36} className="text-zinc-700" />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-wide mb-1">Prompt Studio</h1>
              <div className="bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm mb-4 border border-white/20">
                <p className="text-[10px] text-gray-200 font-medium tracking-widest uppercase">by Dodie</p>
              </div>
              <p className="text-gray-300 text-xs leading-relaxed px-4">
                Generator Prompt Terstruktur untuk Poster & Infografis Profesional.
              </p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <button onClick={() => handleViewChange('chat_poster')} className="w-full bg-white border border-gray-200 hover:border-zinc-500 p-5 rounded-2xl flex items-center gap-4 transition-all shadow-sm hover:shadow-md group">
              <div className="bg-gray-100 text-gray-600 p-3 rounded-xl group-hover:bg-zinc-700 group-hover:text-white transition-colors">
                <Image size={24} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-gray-800 text-base">Buat Poster</h3>
                <p className="text-xs text-gray-500">Visual Fokus & Headline</p>
              </div>
            </button>
            <button onClick={() => handleViewChange('chat_infografis')} className="w-full bg-white border border-gray-200 hover:border-zinc-500 p-5 rounded-2xl flex items-center gap-4 transition-all shadow-sm hover:shadow-md group">
              <div className="bg-gray-100 text-gray-600 p-3 rounded-xl group-hover:bg-zinc-700 group-hover:text-white transition-colors">
                <FileBarChart size={24} />
              </div>
              <div className="text-left">
                <h3 className="font-bold text-gray-800 text-base">Buat Infografis</h3>
                <p className="text-xs text-gray-500">Struktur Poin, Sejarah & Resep</p>
              </div>
            </button>
          </div>

          <div className="px-6 pb-8">
             <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
               <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                 <BookOpen size={16} className="text-zinc-600"/> 
                 Tutorial Penggunaan:
               </h3>
               <div className="space-y-3">
                 <div className="flex gap-3 items-start">
                   <div className="bg-zinc-100 text-zinc-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</div>
                   <p className="text-xs text-gray-600 leading-snug">Pilih menu <b>Poster</b> atau <b>Infografis</b>.</p>
                 </div>
                 <div className="flex gap-3 items-start">
                   <div className="bg-zinc-100 text-zinc-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</div>
                   <p className="text-xs text-gray-600 leading-snug">Ketik topik (Contoh: <i>"Soto Lamongan"</i>).</p>
                 </div>
                 <div className="flex gap-3 items-start">
                   <div className="bg-zinc-100 text-zinc-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</div>
                   <p className="text-xs text-gray-600 leading-snug">Klik tombol <b>Salin Prompt</b>, lalu tempel (paste) di <b>Banana Pro</b>.</p>
                 </div>
               </div>
             </div>
          </div>
          
        </div>
        <p className="mt-8 text-[10px] text-gray-400 font-medium tracking-wide">© 2025 Prompt Studio by Dodie</p>
      </div>
    );
  }

  const isPoster = view === 'chat_poster';
  const themeGradient = isPoster ? 'from-zinc-700 to-gray-600' : 'from-gray-600 to-slate-500';

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center font-sans text-gray-800">
      <div className="w-full max-w-md bg-white border-x border-gray-200 flex flex-col h-screen md:h-[90vh] md:rounded-3xl md:my-8 md:border-y md:shadow-2xl overflow-hidden relative">
        
        <div className={`bg-gradient-to-r ${themeGradient} p-4 flex items-center shadow-md z-10`}>
          <button onClick={() => setView('home')} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition mr-3 text-white">
            <ArrowLeft size={20} />
          </button>
          <div className="text-white">
            <h2 className="font-bold flex items-center gap-2 text-lg">
              {isPoster ? <Smile size={20}/> : <BookOpen size={20}/>}
              {isPoster ? 'Poster Studio' : 'Info Studio'}
            </h2>
            <p className="text-[10px] opacity-80 uppercase tracking-widest">by Dodie</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              
              {/* Pesan Teks User */}
              {msg.type === 'text' && (
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-zinc-700 text-white rounded-tr-none' 
                    : `bg-white border border-gray-200 text-gray-700 rounded-tl-none`
                }`}>
                  {msg.content}
                </div>
              )}

              {/* KARTU PROMPT */}
              {msg.type === 'prompt_card' && (
                <div className="w-full animate-fade-in-up">
                  
                  {/* CARD 1: KONSEP DESAIN */}
                  <div className="bg-white rounded-t-xl border border-gray-200 border-b-0 shadow-sm overflow-hidden relative">
                    <div className="bg-blue-50 px-4 py-2 flex items-center gap-2 border-b border-blue-100">
                       <Eye size={14} className="text-blue-600"/>
                       <span className="text-xs font-bold text-blue-800 uppercase tracking-wide">Konsep Desain</span>
                    </div>
                    <div className="p-5">
                      <HumanReadableList label="Tema" value={msg.content.human_data.Tema} />
                      <HumanReadableList label="Color Palette" value={msg.content.human_data.Color_Palette} />
                      <HumanReadableList label="Style" value={msg.content.human_data.Style} />
                      <HumanReadableList label="Layout" value={msg.content.human_data.Layout} isList={true} />
                      <HumanReadableList label="Icon Elements" value={msg.content.human_data.Icon_Elements} />
                      <HumanReadableList label="Mood" value={msg.content.human_data.Mood} />
                      <HumanReadableList label="Rasio" value={msg.content.human_data.Rasio} />
                    </div>
                  </div>

                  {/* CARD 2: KODE PROMPT */}
                  <div className="bg-zinc-800 rounded-b-xl overflow-hidden shadow-lg border border-zinc-700 relative group">
                    <div className="bg-zinc-900 px-4 py-2 flex items-center justify-between border-b border-zinc-700">
                      <div className="flex items-center gap-2">
                        <Cpu size={14} className="text-green-400"/>
                        <span className="text-xs font-bold text-gray-300 uppercase tracking-wide">Prompt AI (Banana Pro)</span>
                      </div>
                      <span className="text-[10px] text-gray-500 font-mono">copy.txt</span>
                    </div>

                    <div className="p-4 pb-14">
                      <div className="font-mono text-xs text-gray-300 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5 select-all">
                        {msg.content.ai_prompt}
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 flex gap-2">
                       <button 
                         onClick={() => copyToClipboard(msg.content.ai_prompt, msg.id)}
                         className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full transition-all shadow-md transform active:scale-95 border
                           ${copiedId === msg.id 
                             ? 'bg-green-600 border-green-500 text-white' 
                             : 'bg-white border-gray-600 text-gray-900 hover:bg-gray-100'}`
                         }
                       >
                         {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                         {copiedId === msg.id ? 'Tersalin' : 'Salin Prompt'}
                       </button>
                    </div>
                  </div>

                </div>
              )}

              {/* Style Switcher */}
              {msg.type === 'style_offer' && (
                <div className="mt-3 ml-2 animate-fade-in-up">
                  <p className="text-[10px] text-gray-400 mb-2 ml-1 uppercase tracking-wide font-bold">Variasi Gaya:</p>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleStyleSwitch('3D')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center gap-1">
                       <Box size={14}/> 3D Clay
                    </button>
                    <button onClick={() => handleStyleSwitch('Realistis')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center gap-1">
                       <Image size={14}/> Realistis
                    </button>
                    <button onClick={() => handleStyleSwitch('Pixel')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center gap-1">
                       <Layers size={14}/> Pixel Art
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
             <div className="flex justify-start">
               <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center shadow-sm">
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex items-center bg-gray-50 rounded-full px-2 py-2 border border-gray-200 focus-within:border-zinc-500 focus-within:ring-1 focus-within:ring-zinc-200 transition-all">
            <input
              type="text"
              className="flex-1 bg-transparent outline-none text-sm px-3 text-gray-700 placeholder-gray-400"
              placeholder={`Ketik topik disini...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={() => handleSend()} 
              disabled={!inputText.trim()} 
              className={`p-2.5 rounded-full text-white transition shadow-md transform active:scale-90 ${
                !inputText.trim() 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : `bg-zinc-700 hover:bg-zinc-800`
              }`}
            >
              <Send size={16} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}



