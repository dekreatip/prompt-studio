import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Image, FileBarChart, Send, ArrowLeft, Copy, Sparkles, Palette, HelpCircle, Check, Terminal, Zap, BookOpen, Smile, User, Layers, Box, Eye, Cpu, Shuffle, ChefHat, Globe, PenTool, Key, AlertTriangle } from 'lucide-react';

// --- 1. DATABASE & HELPER (OTAK STANDAR) ---
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const shuffleArray = (array) => {
  let newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

// Database Variasi untuk Randomizer
const VARIATIONS = {
  jurnalisColors: [
    "Hitam Karbon, Abu-abu Media, Putih Bersih, Kuning Highlight, Biru Profesional",
    "Biru Navy Gelap, Putih Kertas, Merah 'Breaking News', Abu-abu Netral",
    "Monokrom Elegan, Aksen Emas Muted, Putih Tulang, Hitam Tinta"
  ],
  jurnalisLayouts: [
    ["Header: JURNALIS", "Tengah: Karakter Meliput", "Sisi: Poin Investigasi", "Footer: Garis Editorial"],
    ["Header: NEWS UPDATE", "Visual: Suasana Newsroom", "Bawah: Running Text", "Footer: Kredibilitas Pers"],
    ["Header: PERSPEKTIF", "Tengah: Lensa Kamera Close-up", "Kanan: Quote Jurnalisme", "Footer: Info Kontak"]
  ],
  kulinerMoods: ["Hangat & Menggugah Selera", "Segar & Alami", "Premium & Eksklusif", "Pedas Membara", "Otentik Tradisional"],
};

// Database Bahan Makanan (Untuk Fallback Cerdas)
const INGREDIENT_DB = {
  rawon: "Kluwek, Daging Sapi, Tauge, Telur Asin",
  soto: "Kunyit, Ayam Suwir, Jeruk Nipis, Koya, Telur",
  bakso: "Daging Sapi, Tapioka, Bawang Goreng, Kuah Kaldu",
  rendang: "Daging Sapi, Santan Kental, Cabai, Rempah Padang",
  nasigoreng: "Nasi, Kecap, Telur, Acar, Kerupuk",
  sate: "Daging Tusuk, Kecap, Kacang, Arang, Lontong"
};

const getIngredientDetails = (topic) => {
  for (const [key, value] of Object.entries(INGREDIENT_DB)) {
    if (topic.toLowerCase().includes(key)) return value;
  }
  if (topic.match(/(kue|roti|bolu)/)) return "Tepung, Telur, Gula, Mentega";
  if (topic.match(/(es|jus|minum)/)) return "Buah Segar, Es Batu, Sirup";
  return "Bahan Utama Segar, Bumbu Pilihan";
};

// --- 2. LOGIC VISUAL (GAYA & WARNA) ---
const getDynamicColors = (t) => {
  if (t.match(/(jurnalis|berita|news|wartawan)/)) return "Biru Navy, Biru Cerah, Putih Bersih, Abu-abu Netral, Kuning Aksen";
  if (t.match(/(soto|ayam|kuning|kuah|lontong)/)) return "Kuning Kunyit, Hijau Daun, Putih Santan, Cokelat Bawang";
  if (t.match(/(pedas|merah|balado|bakar)/)) return "Merah Cabai, Oranye Api, Hitam Arang, Cokelat Kayu";
  if (t.match(/(kue|roti|manis)/)) return "Pastel Pink, Cokelat Muda, Krem Tepung";
  if (t.match(/(medis|sehat|dokter)/)) return "Biru Medis, Hijau Mint, Putih Steril";
  if (t.match(/(tech|gadget)/)) return "Biru Neon, Hitam Cyber, Silver";
  return "Abu-abu Slate, Emas Muted, Putih Bersih, Hitam Arang";
};

const getStyleDescription = (mode, topic) => {
  const t = topic.toLowerCase();
  const isRecipe = t.match(/(resep|cara|bikin|masak)/);
  const isCulinary = t.match(/(makan|minum|bakso|soto|kopi|nasi|mie|ayam|bebek|ikan|sate|martabak|kebab|burger|kuliner)/);

  // A. JURNALIS / NON-KULINER = DEFAULT 2D FLAT
  if (!isRecipe && !isCulinary && mode === 'Auto') {
    return { 
      en: "Modern semi-flat illustration with semi-realistic touch, clean lines, professional nuance, detailed vector elements, minimalist background", 
      id: "Ilustrasi flat modern dengan sentuhan semi-realistik, garis bersih, nuansa profesional, elemen vektor detail" 
    };
  }

  // B. MANUAL OVERRIDE
  if (mode !== 'Auto') {
      if (mode === '3D') return { en: "3D Clay Render, cute style, isometric", id: "Render 3D Clay, gaya lucu, isometrik" };
      if (mode === 'Realistis') return { en: "High quality photography, 8k, cinematic", id: "Fotografi kualitas tinggi, 8k, sinematik" };
      if (mode === 'Pixel') return { en: "Pixel art style, 16-bit retro", id: "Gaya Pixel art, retro 16-bit" };
      if (mode === '2D') return { en: "Modern flat illustration", id: "Ilustrasi flat modern" };
  }
  
  // C. AUTO MODE KHUSUS
  if (isRecipe) return { en: "3D Knolling Photography, organized ingredients layout, clean background", id: "Fotografi Knolling 3D, tata letak bahan terorganisir, latar bersih" };
  if (isCulinary) return { en: "Semi-realistic food photography, appetizing glaze, steam effect", id: "Fotografi makanan semi-realistis, efek mengkilap, uap panas" };
  
  // Default
  return { en: "Modern flat illustration, clean lines", id: "Ilustrasi flat modern, garis bersih" };
};

// --- 3. ANALISIS TOPIK (LAYOUT ENGINE) ---
const analyzeTopicStandard = (topic, viewType, styleMode) => {
  const t = topic.toLowerCase();
  let currentStyleMode = styleMode === '2D' || styleMode === 'Auto' ? 'Auto' : styleMode;
  const selectedStyle = getStyleDescription(currentStyleMode, t);
  
  let data = {
    theme: topic, colors: getDynamicColors(t), mood: "Inspiratif", style: selectedStyle,
    layout_items: [], elements: ""
  };

  // KATEGORI 1: RESEP (STRUKTUR LENGKAP)
  if (t.match(/(resep|cara|masak|bikin)/)) {
    data.mood = "Edukatif, Rapi, Jelas";
    const cleanTitle = topic.replace(/(resep|cara membuat|bikin|masak)/i, "").trim();
    const ingredients = getIngredientDetails(cleanTitle);
    
    data.elements = `Bahan: ${ingredients}, Alat Masak`;
    data.layout_items = [
      `Header: "RESEP ${cleanTitle.toUpperCase()}"`,
      "Visual Utama: Foto Hasil Jadi (Plating)",
      `Bahan Utama: ${ingredients}`,
      "Bumbu Halus: Bawang, Kemiri, Rempah",
      "Langkah: Tumis -> Rebus -> Sajikan",
      "Info Porsi: 2-4 Orang"
    ];
  }
  
  // KATEGORI 2: JURNALIS (DETAIL)
  else if (t.match(/(jurnalis|berita|news|wartawan)/)) {
    data.mood = "Profesional, Informatif, Kredibel";
    data.colors = getRandom(VARIATIONS.jurnalisColors);
    data.elements = "Kamera DSLR, Mikrofon, Notebook, ID Pers, Papan Press";
    data.layout_items = [
      `Header Besar: "JURNALIS & PEKERJAANNYA"`,
      "Subheadline: Peran penting jurnalis dalam masyarakat",
      "Bagian Tengah: Karakter jurnalis meliput dengan kamera",
      "Sisi Kiri/Kanan: Poin Investigasi & Etika Media",
      "Footer: Elemen dekor garis editorial & timestamp"
    ];
  }
  
  // KATEGORI 3: KULINER PROMO (JUALAN)
  else if (t.match(/(bakso|soto|mie|kopi|kebab|burger|makan|minum)/)) {
    data.mood = getRandom(VARIATIONS.kulinerMoods);
    const ingredients = getIngredientDetails(topic);
    data.elements = `${ingredients}, uap panas, alat makan`;
    data.layout_items = [
      `Header: "${topic.toUpperCase()} SPESIAL"`,
      "Subheadline: Tagline Menggoda",
      "Visual Utama: Hero Shot Close-up yang Menggugah Selera",
      `Isian: ${ingredients}`,
      "Footer: Harga & Call to Action"
    ];
  } 
  
  // KATEGORI 4: UMUM (FORCED DETAIL)
  else {
    data.mood = "Profesional & Menarik";
    data.elements = "Ikon relevan, elemen grafis pendukung";
    data.layout_items = [
      `Header Besar: "${topic.toUpperCase()}"`,
      "Subheadline: Penjelasan singkat yang menarik",
      "Visual Utama: Ilustrasi konsep utama di tengah",
      "Poin Kunci 1: Keunggulan atau Manfaat",
      "Poin Kunci 2: Detail Pendukung",
      "Footer: Informasi Kontak, Logo & CTA"
    ];
  }
  
  return data;
};

// --- 4. LOGIC GEMINI AI (JIKA ADA KEY) ---
const generateWithGemini = async (topic, viewType, styleMode, apiKey) => {
  const isPoster = viewType === 'chat_poster';
  const typeStr = isPoster ? "Promotional Poster" : "Infographic";
  
  const prompt = `
    Create a JSON prompt for a ${typeStr} about "${topic}".
    Style Preference: ${styleMode}.
    If Recipe: Must include Ingredients and Steps sections.
    If Journalism: Must include Investigation and Ethics sections.
    
    Return ONLY JSON (No markdown): 
    {
      "theme": "Title", "colors": "Palette description", 
      "style_id": "Style in Indonesian", "style_en": "Style in English",
      "layout": ["Header: ...", "Visual: ...", "Body 1: ...", "Body 2: ...", "Footer: ..."],
      "elements": "Visual elements list", "mood": "Mood",
      "prompt_en": "Midjourney prompt English", "prompt_id": "Prompt Indonesian"
    }
  `;
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], safetySettings: [{ category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" }] })
    });
    const result = await response.json();
    if (result.error) return { error: result.error.message };
    
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const firstBrace = cleanJson.indexOf('{');
    const lastBrace = cleanJson.lastIndexOf('}');
    return JSON.parse(cleanJson.substring(firstBrace, lastBrace + 1));
  } catch (error) { return { error: error.message }; }
};

// --- 5. KOMPONEN UI ---

const HumanReadableList = ({ label, value, isList }) => (
  <div className="mb-4">
    <span className="text-gray-500 font-bold text-xs uppercase tracking-wide block mb-1">{label}</span>
    {isList ? <div className="pl-0 space-y-1">{value.map((item, i) => <div key={i} className="text-gray-800 text-sm font-medium flex items-start"><span className="text-zinc-400 mr-2">•</span>{item}</div>)}</div> 
    : <span className="text-gray-900 text-sm font-semibold block">{value}</span>}
  </div>
);

const SocialIcons = () => {
  const SOCIAL_LINKS = { 
    facebook: "https://www.facebook.com/share/1M2nZPkLc3/", 
    whatsapp: "https://whatsapp.com/channel/0029Vb6C0bRBKfi8cD3jBh1z", 
    tiktok: "https://www.tiktok.com/@b.a.c.k_e.n.d", 
    threads: "https://www.threads.net/@b.a.c.k_e.n.d" 
  };
  return (
    <div className="flex gap-4 mt-3 mb-2 justify-center">
      <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="text-white hover:text-green-400 transition-colors p-2 bg-white/10 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/></svg></a>
      <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="text-white hover:text-blue-500 transition-colors p-2 bg-white/10 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M16 8.049c0-4.446-3.582-8.05-8-8.05C3.58 0-.002 3.603-.002 8.05c0 4.017 2.926 7.347 6.75 7.951v-5.625h-2.03V8.05H6.75V6.275c0-2.017 1.195-3.131 3.022-3.131.876 0 1.791.157 1.791.157v1.98h-1.009c-.993 0-1.303.621-1.303 1.258v1.51h2.218l-.354 2.326H9.25V16c3.824-.604 6.75-3.934 6.75-7.951"/></svg></a>
      <a href={SOCIAL_LINKS.threads} target="_blank" rel="noopener noreferrer" className="text-white hover:text-gray-300 transition-colors p-2 bg-white/10 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M6.321 6.016c-.27-.18-1.166-.802-1.166-.802.756-1.081 1.753-1.502 3.132-1.502.975 0 1.803.327 2.394.948s.928 1.509 1.005 2.644q.492.207.905.484c1.109.745 1.719 1.86 1.719 3.137 0 2.716-2.226 5.075-6.256 5.075C4.594 16 1 13.987 1 7.994 1 2.034 4.482 0 8.044 0 9.69 0 13.55.243 15 5.036l-1.36.353C12.516 1.974 10.163 1.43 8.006 1.43c-3.565 0-5.582 2.171-5.582 6.79 0 4.143 2.254 6.343 5.63 6.343 2.777 0 4.847-1.443 4.847-3.556 0-1.438-1.208-2.127-1.27-2.127-.236 1.234-.868 3.31-3.644 3.31-1.618 0-3.013-1.118-3.013-2.582 0-2.09 1.984-2.847 3.55-2.847.586 0 1.294.04 1.663.114 0-.637-.54-1.728-1.9-1.728-1.25 0-1.566.405-1.967.868ZM8.716 8.19c-2.04 0-2.304.87-2.304 1.416 0 .878 1.043 1.168 1.6 1.168 1.02 0 2.067-.282 2.232-2.423a6.2 6.2 0 0 0-1.528-.161"/></svg></a>
      <a href={SOCIAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer" className="text-white hover:text-pink-400 transition-colors p-2 bg-white/10 rounded-full"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16"><path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3z"/></svg></a>
    </div>
  );
};

const PromptBox = ({ promptData, msgId, copiedId, onCopy }) => {
  const [activeTab, setActiveTab] = useState('en'); 
  return (
    <div className="bg-zinc-800 rounded-b-xl overflow-hidden shadow-lg border border-zinc-700 relative group mt-0">
      <div className="bg-zinc-900 flex items-center justify-between border-b border-zinc-700">
        <div className="flex">
          <button onClick={() => setActiveTab('en')} className={`px-4 py-2 text-xs font-bold transition-colors ${activeTab === 'en' ? 'bg-zinc-800 text-green-400 border-t-2 border-green-400' : 'text-gray-500 hover:text-gray-300'}`}>EN (AI)</button>
          <button onClick={() => setActiveTab('id')} className={`px-4 py-2 text-xs font-bold transition-colors ${activeTab === 'id' ? 'bg-zinc-800 text-blue-400 border-t-2 border-blue-400' : 'text-gray-500 hover:text-gray-300'}`}>ID (Bahasa)</button>
        </div>
        <span className="text-[10px] text-gray-500 font-mono pr-4">prompt.txt</span>
      </div>
      <div className="p-4 pb-14">
        <div className="font-mono text-xs text-gray-300 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5 select-all">{activeTab === 'en' ? promptData.prompts.en : promptData.prompts.id}</div>
      </div>
      <div className="absolute bottom-3 right-3 flex gap-2">
          <button onClick={() => onCopy(activeTab === 'en' ? promptData.prompts.en : promptData.prompts.id, msgId)} className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full transition-all shadow-md transform active:scale-95 border ${copiedId === msgId ? 'bg-green-600 border-green-500 text-white' : 'bg-white border-gray-600 text-gray-900 hover:bg-gray-100'}`}>{copiedId === msgId ? <Check size={14} /> : <Copy size={14} />}{copiedId === msgId ? 'Tersalin' : 'Salin'}</button>
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState('home'); 
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [lastTopic, setLastTopic] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  // 1. STANDARD LOGIC
  const getDynamicColors = (t) => {
    if (t.match(/(jurnalis|berita|news|wartawan|pers)/)) return "Biru Navy, Biru Cerah, Putih Bersih, Abu-abu Netral, Kuning Aksen";
    if (t.match(/(soto|ayam|kuning|kuah)/)) return "Kuning Kunyit, Hijau Daun, Putih Santan";
    if (t.match(/(pedas|merah)/)) return "Merah Cabai, Oranye, Hitam";
    return "Abu-abu Slate, Emas Muted, Putih Bersih";
  };

  const getStyleDescription = (mode, topic) => {
    const t = topic.toLowerCase();
    const isRecipe = t.match(/(resep|cara|masak)/);
    const isCulinary = t.match(/(makan|minum|bakso|soto|kopi)/);
    if (mode !== 'Auto') {
        if (mode === '3D') return { en: "3D Clay Render, cute style", id: "Render 3D Clay, gaya lucu" };
        if (mode === 'Realistis') return { en: "High quality photography, 8k", id: "Fotografi kualitas tinggi" };
        if (mode === 'Pixel') return { en: "Pixel art style", id: "Gaya Pixel art" };
        if (mode === '2D') return { en: "Modern flat illustration", id: "Ilustrasi flat modern" };
    }
    if (isRecipe) return { en: "3D Clay Render, knolling style", id: "Render 3D Clay, gaya knolling" };
    if (isCulinary) return { en: "Semi-realistic food photography", id: "Fotografi makanan semi-realistis" };
    return { en: "Modern flat illustration, clean lines", id: "Ilustrasi flat modern, garis bersih" };
  };

  const analyzeTopicStandard = (topic, viewType, styleMode) => {
    const t = topic.toLowerCase();
    let currentStyleMode = styleMode === '2D' || styleMode === 'Auto' ? 'Auto' : styleMode;
    const selectedStyle = getStyleDescription(currentStyleMode, t);
    let data = {
      theme: topic, colors: getDynamicColors(t), mood: "Inspiratif", style: selectedStyle,
      layout_items: [], elements: "Ikon relevan"
    };

    // KATEGORI 1: RESEP (LENGKAP)
    if (t.match(/(resep|cara|masak)/)) {
      data.mood = "Edukatif";
      const cleanTitle = topic.replace(/(resep|cara membuat|bikin|masak)/i, "").trim().toUpperCase();
      const ingredients = getIngredientDetails(cleanTitle);
      data.elements = `Bahan: ${ingredients}, Alat Masak`;
      data.layout_items = [
        `Header: "RESEP ${cleanTitle}"`,
        "Visual Utama: Foto Hasil Jadi (Plating)",
        `Bahan Utama: ${ingredients}`,
        "Bumbu Halus: Bawang, Kemiri, Rempah",
        "Langkah: Tumis -> Rebus -> Sajikan",
        "Info Porsi: 2-4 Orang"
      ];
    } 
    // KATEGORI 2: JURNALIS (DETAIL)
    else if (t.match(/(jurnalis|berita|news|wartawan)/)) {
      data.mood = "Profesional";
      data.layout_items = [
        `Header: "JURNALIS & PEKERJAANNYA"`,
        "Sub: Peran dalam masyarakat",
        "Visual: Karakter Meliput Berita",
        "Poin 1: Investigasi & Fakta",
        "Poin 2: Etika Jurnalistik",
        "Footer: Kredibilitas & Kontak"
      ];
      data.elements = "Kamera, Mic, Notebook";
    } 
    // KATEGORI 3: UMUM (FORCED DETAIL)
    else {
      data.layout_items = [
        `Header Besar: "${topic.toUpperCase()}"`,
        "Subheadline: Penjelasan Menarik",
        "Visual Utama: Ilustrasi Konsep",
        "Poin Kunci 1: Keunggulan",
        "Poin Kunci 2: Fitur",
        "Footer: Kontak & Logo"
      ];
    }
    return data;
  };

  // 2. LOGIC GEMINI
  const generateWithGemini = async (topic, viewType, styleMode) => {
    const isPoster = viewType === 'chat_poster';
    const typeStr = isPoster ? "Promotional Poster" : "Infographic";
    const prompt = `Create JSON prompt for ${typeStr} about "${topic}". Style: ${styleMode}. Return ONLY JSON: {"theme": "Title", "colors": "Palette", "style_id": "Indonesian Style", "style_en": "English Style", "layout": ["Line 1", "Line 2", "Line 3"], "elements": "Visual elements", "mood": "Mood", "prompt_en": "Midjourney prompt English", "prompt_id": "Prompt Indonesian"}`;
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], safetySettings: [{ category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" }] })
      });
      const result = await response.json();
      if (result.error) return { error: result.error.message };
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(text);
    } catch (error) { return { error: error.message }; }
  };

  // 3. HANDLER
  const handleSend = async (overrideTopic = null, overrideStyle = '2D') => {
    const topicToProcess = overrideTopic || inputText;
    if (!topicToProcess?.trim()) return;
    if (!overrideTopic) {
      const userMsg = { id: Date.now(), sender: 'user', type: 'text', content: inputText };
      setMessages(prev => [...prev, userMsg]);
      setInputText('');
      setLastTopic(inputText); 
    }
    setIsTyping(true);

    let finalData = null;
    let usedEngine = "Standard (Offline)";
    let isError = false;
    let errorMsg = "";

    if (apiKey.length > 5) {
      const aiResult = await generateWithGemini(topicToProcess, view, overrideStyle);
      if (aiResult && !aiResult.error) {
        usedEngine = "Gemini AI ✨";
        finalData = {
          human_data: { Tema: aiResult.theme, Color_Palette: aiResult.colors, Style: aiResult.style_id, Layout: aiResult.layout, Icon_Elements: aiResult.elements, Mood: aiResult.mood, Rasio: "9:16 (Terkunci)" },
          prompts: { en: `${aiResult.prompt_en} --ar 9:16`, id: `${aiResult.prompt_id} --ar 9:16` }
        };
      } else { isError = true; errorMsg = aiResult?.error || "Error"; usedEngine = "Standard (Fallback)"; }
    }

    if (!finalData) {
      const isPoster = view === 'chat_poster';
      const data = analyzeTopicStandard(topicToProcess, view, overrideStyle);
      const layoutNarrative = data.layout_items.join(". ");
      const creditLine = 'include text "Prompt Studio by Dodie" at bottom center small font';
      const rawPromptEn = `${isPoster ? 'Poster' : 'Infographic'} for ${topicToProcess}. Layout: ${layoutNarrative}. Style: ${data.style.en}. Colors: ${data.colors}. Mood: ${data.mood}. ${creditLine}. --ar 9:16`;
      const rawPromptId = `${isPoster ? 'Poster' : 'Infografis'} untuk ${topicToProcess}. Layout: ${layoutNarrative}. Gaya: ${data.style.id}. Warna: ${data.colors}. ${creditLine}. --ar 9:16`;
      finalData = {
        human_data: { Tema: data.theme, Color_Palette: data.colors, Style: data.style.id, Layout: data.layout_items, Icon_Elements: data.elements, Mood: data.mood, Rasio: "9:16 (Terkunci)" },
        prompts: { en: rawPromptEn, id: rawPromptId }
      };
    }

    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', type: 'prompt_card', content: finalData, styleMode: overrideStyle, engine: usedEngine, fullError: errorMsg }]);
      setIsTyping(false);
    }, 800);
  };

  const handleStyleSwitch = (style) => { handleSend(lastTopic, style); };
  const copyToClipboard = (text, id) => { 
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.select();
    try { document.execCommand('copy'); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); } catch (err) { console.error(err); }
    document.body.removeChild(textArea);
  };

  const handleViewChange = (newView) => { setView(newView); setMessages([]); setLastTopic(''); if (newView !== 'home') setTimeout(() => setMessages([{ id: 1, sender: 'bot', type: 'text', content: `Halo! 👋 Bot Dodie siap membantu Mode ${newView === 'chat_poster' ? 'Poster' : 'Infografis'}!` }]), 500); };

  if (view === 'home') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 font-sans text-gray-800">
        <div className="max-w-md w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-gray-100 mt-4 md:mt-10">
          <div className="bg-zinc-600 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            <button onClick={() => setShowKeyInput(!showKeyInput)} className="absolute top-4 right-4 z-20 text-white/50 hover:text-white transition-colors"><Key size={18} /></button>
            {showKeyInput && (<div className="absolute top-12 right-4 z-20 bg-white p-2 rounded-lg shadow-xl w-64 animate-fade-in-up border border-gray-200"><p className="text-[10px] text-gray-500 mb-1 text-left font-semibold">Gemini API Key (Opsional):</p><input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste Key Disini..." className="w-full text-xs border border-gray-300 rounded px-2 py-1 outline-none focus:border-zinc-500"/><p className="text-[9px] text-gray-400 mt-1 text-left">Tanpa Key = Mode Standar</p></div>)}
            <div className="relative z-10 flex flex-col items-center">
              <div className="bg-white p-4 rounded-2xl mb-4 shadow-lg"><Palette size={36} className="text-zinc-700" /></div>
              <h1 className="text-2xl font-bold text-white tracking-wide mb-1">Prompt Studio</h1>
              <div className="bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm mb-2 border border-white/20"><p className="text-[10px] text-gray-200 font-medium tracking-widest uppercase">by Dodie</p></div>
              <SocialIcons />
              <div className="text-gray-300 text-xs leading-relaxed px-2 space-y-3 font-light text-center max-w-[90%] mx-auto mt-2 border-t border-white/10 pt-4"><p>Prompt Studio membantumu menciptakan visual yang menarik dan edukatif hanya dari satu input sederhana.</p></div>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <button onClick={() => handleViewChange('chat_poster')} className="w-full bg-white border border-gray-200 hover:border-zinc-500 p-5 rounded-2xl flex items-center gap-4 transition-all shadow-sm hover:shadow-md group"><div className="bg-gray-100 text-gray-600 p-3 rounded-xl group-hover:bg-zinc-700 group-hover:text-white transition-colors"><Image size={24} /></div><div className="text-left"><h3 className="font-bold text-gray-800 text-base">Buat Poster</h3><p className="text-xs text-gray-500">Visual Fokus & Headline</p></div></button>
            <button onClick={() => handleViewChange('chat_infografis')} className="w-full bg-white border border-gray-200 hover:border-zinc-500 p-5 rounded-2xl flex items-center gap-4 transition-all shadow-sm hover:shadow-md group"><div className="bg-gray-100 text-gray-600 p-3 rounded-xl group-hover:bg-zinc-700 group-hover:text-white transition-colors"><FileBarChart size={24} /></div><div className="text-left"><h3 className="font-bold text-gray-800 text-base">Buat Infografis</h3><p className="text-xs text-gray-500">Struktur Poin & Alur</p></div></button>
          </div>
          <div className="px-6 pb-8"><div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm"><h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2"><BookOpen size={16} className="text-zinc-600"/> Tutorial & API:</h3><div className="space-y-3"><div className="flex gap-3 items-start"><div className="bg-zinc-100 text-zinc-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</div><p className="text-xs text-gray-600 leading-snug"><b>Mode Standar:</b> Langsung gunakan. Hasil berdasarkan template cerdas.</p></div><div className="flex gap-3 items-start"><div className="bg-zinc-100 text-zinc-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</div><p className="text-xs text-gray-600 leading-snug"><b>Mode AI (Opsional):</b> Klik ikon 🔑 di atas, masukkan API Key Gemini agar hasil lebih kreatif & spesifik.</p></div><div className="flex gap-3 items-start"><div className="bg-zinc-100 text-zinc-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</div><p className="text-xs text-gray-600 leading-snug">Klik <b>Salin Prompt</b>, lalu tempel di <b>Banana Pro</b>.</p></div></div></div></div>
        </div>
        
        {/* FOOTER FINAL */}
        <div className="mt-8 text-center">
          <p className="text-[10px] text-gray-400 font-medium tracking-wide">
            &copy; {new Date().getFullYear()} Prompt Studio. - <span className="text-zinc-500 font-bold">Dodie</span>.
          </p>
          <p className="text-[8px] text-gray-500 mt-1">All Rights Reserved.</p>
        </div>

      </div>
    );
  }

  const isPoster = view === 'chat_poster';
  const themeGradient = isPoster ? 'from-zinc-700 to-gray-600' : 'from-gray-600 to-slate-500';

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center font-sans text-gray-800">
      <div className="w-full max-w-md bg-white border-x border-gray-200 flex flex-col h-screen md:h-[90vh] md:rounded-3xl md:my-8 md:border-y md:shadow-2xl overflow-hidden relative">
        <div className={`bg-gradient-to-r ${themeGradient} p-4 flex items-center shadow-md z-10`}>
          <button onClick={() => setView('home')} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition mr-3 text-white"><ArrowLeft size={20} /></button>
          <div className="text-white"><h2 className="font-bold flex items-center gap-2 text-lg">{isPoster ? <Smile size={20}/> : <BookOpen size={20}/>}{isPoster ? 'Poster Studio' : 'Info Studio'}</h2><p className="text-[10px] opacity-80 uppercase tracking-widest">by Dodie</p></div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.type === 'text' && <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-zinc-700 text-white rounded-tr-none' : `bg-white border border-gray-200 text-gray-700 rounded-tl-none`}`}>{msg.content}</div>}
              {msg.type === 'prompt_card' && (
                <div className="w-full animate-fade-in-up">
                  <div className="flex justify-between items-center mb-1 ml-1"><div className="text-[10px] text-zinc-500 flex items-center gap-1 font-bold uppercase tracking-wider"><Sparkles size={12} /> {msg.engine}</div>{msg.isError && <div className="text-[10px] text-red-500 flex items-center gap-1 font-bold uppercase tracking-wider" title={msg.fullError}><AlertTriangle size={12} /> API Error (Fallback)</div>}</div>
                  <div className="bg-white rounded-t-xl border border-gray-200 border-b-0 shadow-sm overflow-hidden relative">
                    <div className="bg-blue-50 px-4 py-2 flex items-center gap-2 border-b border-blue-100"><Eye size={14} className="text-blue-600"/><span className="text-xs font-bold text-blue-800 uppercase tracking-wide">Konsep Desain</span></div>
                    <div className="p-6">
                      <HumanReadableList label="Tema" value={msg.content.human_data.Tema} />
                      <HumanReadableList label="Color Palette" value={msg.content.human_data.Color_Palette} />
                      <HumanReadableList label="Style" value={msg.content.human_data.Style} />
                      <HumanReadableList label="Layout" value={msg.content.human_data.Layout} isList={true} />
                      <HumanReadableList label="Icon Elements" value={msg.content.human_data.Icon_Elements} />
                      <HumanReadableList label="Mood" value={msg.content.human_data.Mood} />
                      <HumanReadableList label="Rasio" value={msg.content.human_data.Rasio} />
                    </div>
                  </div>
                  <PromptBox promptData={msg.content} msgId={msg.id} copiedId={copiedId} onCopy={copyToClipboard} />
                  <div className="mt-2 ml-1 animate-fade-in-up"><p className="text-[10px] text-gray-400 mb-1 ml-1 uppercase tracking-wide font-bold">Ubah Gaya Visual:</p><div className="flex flex-wrap gap-2"><button onClick={() => handleStyleSwitch('2D')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-blue-50 hover:border-blue-300 transition-all flex items-center gap-1"><PenTool size={13}/> 2D Flat</button><button onClick={() => handleStyleSwitch('3D')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-purple-50 hover:border-purple-300 transition-all flex items-center gap-1"><Box size={13}/> 3D Clay</button><button onClick={() => handleStyleSwitch('Realistis')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-green-50 hover:border-green-300 transition-all flex items-center gap-1"><Image size={13}/> Realistis</button><button onClick={() => handleStyleSwitch('Pixel')} className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-yellow-50 hover:border-yellow-300 transition-all flex items-center gap-1"><Layers size={13}/> Pixel</button></div></div>
                </div>
              )}
            </div>
          ))}
          {isTyping && <div className="flex justify-start"><div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center shadow-sm"><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span></div></div>}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex items-center bg-gray-50 rounded-full px-2 py-2 border border-gray-200 focus-within:border-zinc-500 focus-within:ring-1 focus-within:ring-zinc-200 transition-all">
            <input type="text" className="flex-1 bg-transparent outline-none text-sm px-3 text-gray-700 placeholder-gray-400" placeholder={`Ketik topik disini...`} value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
            <button onClick={() => handleSend()} disabled={!inputText.trim()} className={`p-2.5 rounded-full text-white transition shadow-md transform active:scale-90 ${!inputText.trim() ? 'bg-gray-300 cursor-not-allowed' : `bg-zinc-700 hover:bg-zinc-800`}`}><Send size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}


