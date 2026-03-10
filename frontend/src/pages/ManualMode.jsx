import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import api from '../services/api';

const fonts = ['Inter', 'Outfit', 'Roboto', 'Poppins', 'Playfair Display', 'Montserrat', 'Open Sans'];
const fontWeights = ['300', '400', '500', '600', '700', '800'];

export default function ManualMode() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('editor');
  const [adContent, setAdContent] = useState({ headline: '', caption: '', cta: 'Shop Now →', font: 'Inter', fontWeight: '600', bgColor: '#6C5CE7', textColor: '#ffffff', accentColor: '#FD79A8' });
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [schedule, setSchedule] = useState({ platform: 'instagram', date: '', time: '' });
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [voiceOptions, setVoiceOptions] = useState({ voice: 'female', tone: 'energetic' });
  const [voiceResult, setVoiceResult] = useState(null);
  const [videoResult, setVideoResult] = useState(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [playId, setPlayId] = useState(0);
  const [currentSubtitle, setCurrentSubtitle] = useState('');
  const [elements, setElements] = useState([
      { id: 'el_headline', type: 'text', x: 80, y: 150, width: 920, content: 'SUMMER COLLECTION', color: '#ffffff', bgColor: 'transparent', fontSize: 90, font: 'Inter', fontWeight: '800' },
      { id: 'el_caption', type: 'text', x: 80, y: 350, width: 800, content: 'Discover the latest trends with our new premium arrivals. Perfect for your everyday style and comfort.', color: '#ffffff', bgColor: 'transparent', fontSize: 36, font: 'Inter', fontWeight: '400' },
      { id: 'el_cta', type: 'button', x: 80, y: 550, width: 300, content: 'Shop Now →', color: '#ffffff', bgColor: '#FD79A8', fontSize: 32, font: 'Inter', fontWeight: '600' }
  ]);
  const [selectedElement, setSelectedElement] = useState(null);
  
  // Auto Publish Connection State
  const [connectedAccounts, setConnectedAccounts] = useState({ instagram: false, youtube: false, facebook: false });
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  
  // Drag and Resize State
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ w: 0, h: 0, x: 0, y: 0 });

  useEffect(() => {
    if (location.state && location.state.trendData) {
        const trend = location.state.trendData;
        setAdContent(prev => ({
            ...prev,
            headline: trend.headline.toUpperCase(),
            caption: trend.summary + (trend.hashtags ? '\n\n' + trend.hashtags.join(' ') : '')
        }));
        
        setElements(prev => prev.map(el => {
            if (el.id === 'el_headline') return { ...el, content: trend.headline.toUpperCase() };
            if (el.id === 'el_caption') return { ...el, content: trend.summary };
            if (el.id === 'el_cta') return { ...el, content: `Learn More on ${trend.source} →` };
            return el;
        }));

        // Trigger AI suggestions automatically based on trend
        getAiSuggestions();
    }
  }, [location.state]);

  const fileInputRef = React.useRef(null);

  const getAiSuggestions = async () => {
    setLoadingSuggestions(true);
    const result = await api.generateAd({ product_name: adContent.headline || 'My Product', product_description: adContent.caption });
    setAiSuggestions(result);
    setLoadingSuggestions(false);
  };

  const generateVoice = async () => {
    // Extract actual text directly from the customized canvas elements
    const canvasText = elements
        .filter(el => el.type === 'text' || el.type === 'button')
        .map(el => el.content)
        .join('. ');

    const result = await api.generateVoice({ text: canvasText, ...voiceOptions });
    setVoiceResult(result);
  };

  const generateVideo = async () => {
    const result = await api.posterToVideo({ poster_content: adContent, product_name: adContent.headline });
    setVideoResult(result);
  };

  const toggleVideoPlayback = () => {
      const playing = !isVideoPlaying;
      if (playing) setPlayId(prev => prev + 1);
      setIsVideoPlaying(playing);
      setCurrentSubtitle('');
      
      if (playing && voiceResult) {
          window.speechSynthesis.cancel();
          const cleanText = voiceResult.narration_text.replace(/[\u{1F600}-\u{1F6FF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');
          const utterance = new SpeechSynthesisUtterance(cleanText);
          
          if (voiceOptions.voice === 'female') {
              utterance.pitch = 1.2;
              utterance.rate = 1.05;
          } else {
              utterance.pitch = 0.8;
              utterance.rate = 0.95;
          }

          // Dynamic Subtitle Syncing via Word Boundary
          utterance.onboundary = (event) => {
              if (event.name === 'word') {
                  const currentWord = cleanText.slice(event.charIndex).split(' ')[0];
                  // Extract the phrase up to this word for context, or just show the active sentence
                  const phraseLength = 40; // max chars to show
                  let phraseStart = Math.max(0, event.charIndex - phraseLength / 2);
                  const nearestSpace = cleanText.lastIndexOf(' ', phraseStart);
                  phraseStart = nearestSpace > -1 ? nearestSpace + 1 : phraseStart;
                  
                  // Show the current active chunk of text being spoken
                  const endPos = cleanText.indexOf(' ', event.charIndex + phraseLength / 2);
                  const phraseEnd = endPos === -1 ? cleanText.length : endPos;
                  
                  // Better approach: just split by sentences and show the current sentence
                  const sentences = cleanText.split(/(?<=[.?!])\s+/);
                  let tempLength = 0;
                  let activeSentence = sentences[0];
                  for (let s of sentences) {
                      if (event.charIndex >= tempLength && event.charIndex < tempLength + s.length) {
                          activeSentence = s;
                          break;
                      }
                      tempLength += s.length + 1; // +1 for the space
                  }
                  
                  setCurrentSubtitle(activeSentence || currentWord);
              }
          };

          utterance.onend = () => {
              setIsVideoPlaying(false);
              setCurrentSubtitle('');
          };

          window.speechSynthesis.speak(utterance);
      } else {
          window.speechSynthesis.cancel();
          setCurrentSubtitle('');
      }
  };

  const canvasRef = useRef(null);
  const toolbarRef = useRef(null);
  const [scale, setScale] = useState(1);

  // Global click outside handler to deselect elements
  useEffect(() => {
      const handleClickOutside = (e) => {
          // If we click inside the toolbar or on a canvas element, do nothing
          if (toolbarRef.current && toolbarRef.current.contains(e.target)) {
              return;
          }
          // If we click on the canvas background (not an element), deselect
          if (canvasRef.current && canvasRef.current.contains(e.target) && !e.target.closest('.canvas-element')) {
              setSelectedElement(null);
          }
      };
      
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
          document.removeEventListener('mousedown', handleClickOutside);
      };
  }, []);

  useEffect(() => {
     // Adjust scale based on container width
     const updateScale = () => {
         const container = document.querySelector('.editor-canvas');
         if (container) {
             const availableWidth = container.clientWidth - 40; // padding
             const newScale = Math.min(1, availableWidth / 1080);
             setScale(newScale);
         }
     };
     updateScale();
     window.addEventListener('resize', updateScale);
     return () => window.removeEventListener('resize', updateScale);
  }, []);

  const exportImage = async () => {
      setSelectedElement(null); // Deselect before export
      if (!canvasRef.current) return;
      
      try {
          // Temporarily remove scale for 1080p high quality capture
          const canvasEl = canvasRef.current;
          canvasEl.style.transform = 'scale(1)';
          
          const canvas = await html2canvas(canvasEl, {
              scale: 1, // 1080x1080
              useCORS: true,
              backgroundColor: null,
          });
          
          // Restore scale
          canvasEl.style.transform = `scale(${scale})`;
          
          const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
          const link = document.createElement('a');
          link.download = 'instagram-poster.jpg';
          link.href = dataUrl;
          link.click();
      } catch (err) {
          console.error("Export failed:", err);
      }
  };

  const addElement = (type) => {
    if (type === 'image') {
      fileInputRef.current?.click();
      return;
    }
    const el = {
      id: Date.now(),
      type,
      x: 50 + Math.random() * 100,
      y: 50 + Math.random() * 100,
      width: type === 'text' ? 200 : 120,
      height: type === 'text' ? 40 : 120,
      content: type === 'text' ? 'Edit me' : type === 'button' ? 'Click Here' : '',
      color: adContent.textColor,
      bgColor: type === 'button' ? adContent.accentColor : 'transparent',
      fontSize: type === 'text' ? 18 : 14,
    };
    setElements([...elements, el]);
    setSelectedElement(el.id);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 300;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const el = {
          id: Date.now(),
          type: 'image',
          x: 100 + Math.random() * 50,
          y: 100 + Math.random() * 50,
          width: img.width * scale,
          height: img.height * scale,
          content: event.target.result,
        };
        setElements([...elements, el]);
        setSelectedElement(el.id);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset input
  };
  
  // Interaction Handlers
  const handlePointerDown = (e, id) => {
    e.stopPropagation();
    setSelectedElement(id);
    const el = elements.find(e => e.id === id);
    if (!el) return;
    setIsDragging(true);
    
    // We must account for the CSS transform scale of the container
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const touchX = e.clientX - canvasRect.left;
    const touchY = e.clientY - canvasRect.top;
    
    setDragOffset({
      x: (touchX / scale) - el.x,
      y: (touchY / scale) - el.y
    });
  };

  const handlePointerMove = (e) => {
    if (isDragging && selectedElement) {
      const canvasRect = canvasRef.current.getBoundingClientRect();
      const touchX = e.clientX - canvasRect.left;
      const touchY = e.clientY - canvasRect.top;
      
      const newX = (touchX / scale) - dragOffset.x;
      const newY = (touchY / scale) - dragOffset.y;
      
      setElements(elements.map(el => 
        el.id === selectedElement ? { ...el, x: newX, y: newY } : el
      ));
    } else if (isResizing && selectedElement) {
      const dx = (e.clientX - resizeStart.x) / scale;
      const dy = (e.clientY - resizeStart.y) / scale;
      
      setElements(elements.map(el => {
        if (el.id === selectedElement) {
            return {
                ...el,
                width: Math.max(100, resizeStart.w + dx),
                // Only height for specific types or if needed, else auto
                ...(el.type === 'text' ? {} : { height: Math.max(100, resizeStart.h + dy) })
            };
        }
        return el;
      }));
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };
  
  const handleResizeStart = (e, id) => {
    e.stopPropagation();
    setIsResizing(true);
    setSelectedElement(id);
    const el = elements.find(el => el.id === id);
    setResizeStart({ w: el.width, h: el.height || 0, x: e.clientX, y: e.clientY });
  };
  
  const updateSelectedElement = (updates) => {
      setElements(elements.map(el => el.id === selectedElement ? { ...el, ...updates } : el));
  };
  
  const selectedElData = elements.find(e => e.id === selectedElement);

  const tabs = [
    { id: 'editor', icon: '🎨', label: 'Ad Editor' },
    { id: 'schedule', icon: '📅', label: 'Schedule' },
    { id: 'voice', icon: '🎙️', label: 'Voice' },
    { id: 'video', icon: '🎬', label: 'Poster to Video' },
  ];

  const handleConnectAccount = (e) => {
    e.preventDefault();
    if (!authForm.username || !authForm.password) return;
    setConnectedAccounts({ ...connectedAccounts, [schedule.platform]: true });
    setAuthForm({ username: '', password: '' });
  };

  return (
    <div className="page-content">
      <style>{`
        .manual-tabs { display: flex; gap: 4px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 4px; margin-bottom: 24px; overflow-x: auto; }
        .manual-tab { flex: 1; padding: 12px 20px; border-radius: var(--border-radius-sm); font-size: 0.875rem; font-weight: 500; color: var(--text-secondary); background: transparent; border: none; cursor: pointer; transition: all 0.2s ease; display: flex; align-items: center; justify-content: center; gap: 8px; white-space: nowrap; }
        .manual-tab.active { background: var(--gradient-primary); color: white; }
        .manual-tab:hover:not(.active) { background: var(--bg-glass-hover); color: var(--text-primary); }
        .editor-layout { display: grid; grid-template-columns: 320px 1fr 320px; gap: 20px; min-height: 500px; align-items: start; }
        .editor-panel { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 20px; overflow-y: auto; max-height: 800px; }
        .editor-panel h3 { font-size: 0.925rem; font-weight: 600; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
        .editor-canvas { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); position: relative; overflow: hidden; display: flex; align-items: flex-start; justify-content: center; min-height: 600px; padding-top: 20px; }
        .canvas-wrapper { position: relative; width: 1080px; height: 1080px; transform-origin: top center; }
        .canvas-actual { width: 1080px; height: 1080px; position: relative; overflow: hidden; background-size: cover; background-position: center; box-shadow: 0 0 50px rgba(0,0,0,0.2); }
        .canvas-element { position: absolute; cursor: move; border: 3px solid transparent; padding: 12px; transition: border-color 0.1s; user-select: none; line-height: 1.2; word-break: break-word; }
        .canvas-element:hover, .canvas-element.selected { border-color: rgba(59,130,246,0.6); }
        .tool-btn { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 16px; background: var(--bg-glass); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); color: var(--text-primary); font-size: 0.9rem; cursor: pointer; transition: all 0.2s; margin-bottom: 8px; font-weight: 500; }
        .tool-btn:hover { background: var(--bg-glass-hover); border-color: var(--border-accent); }
        .color-picker-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
        .color-picker-row label { font-size: 0.8rem; color: var(--text-secondary); flex: 1; }
        .color-picker-row input[type="color"] { width: 36px; height: 28px; border: 1px solid var(--border-subtle); border-radius: 6px; cursor: pointer; background: none; padding: 1px; }
        .suggestion-item { padding: 10px 14px; background: var(--bg-glass); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); margin-bottom: 8px; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; }
        .suggestion-item:hover { background: var(--bg-glass-hover); border-color: var(--border-accent); }
        .palette-preview { display: flex; gap: 4px; margin-top: 8px; }
        .palette-swatch { width: 24px; height: 24px; border-radius: 6px; cursor: pointer; transition: transform 0.15s; border: 2px solid var(--border-subtle); }
        .palette-swatch:hover { transform: scale(1.2); }
        .schedule-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 32px; max-width: 600px; }
        .schedule-card h3 { font-size: 1.1rem; margin-bottom: 24px; display: flex; align-items: center; gap: 10px; }
        .platform-options { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
        .platform-option { flex: 1; min-width: 120px; padding: 16px; background: var(--bg-glass); border: 2px solid var(--border-subtle); border-radius: var(--border-radius-sm); text-align: center; cursor: pointer; transition: all 0.2s; }
        .platform-option:hover { border-color: var(--border-accent); }
        .platform-option.selected { border-color: var(--accent-blue); background: rgba(59,130,246,0.1); }
        .platform-option-icon { font-size: 1.5rem; display: block; margin-bottom: 6px; }
        .platform-option-label { font-size: 0.85rem; font-weight: 500; }
        .voice-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 32px; max-width: 600px; }
        .voice-options { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
        .voice-option { padding: 12px 20px; background: var(--bg-glass); border: 2px solid var(--border-subtle); border-radius: var(--border-radius-sm); cursor: pointer; font-size: 0.85rem; font-weight: 500; transition: all 0.2s; }
        .voice-option.selected { border-color: var(--accent-blue); background: rgba(59,130,246,0.1); }
        .voice-result { margin-top: 20px; padding: 20px; background: var(--bg-glass); border: 1px solid var(--border-accent); border-radius: var(--border-radius-sm); }
        .video-card { background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--border-radius); padding: 32px; max-width: 700px; }
        .scene-timeline { margin-top: 20px; }
        .scene-item { display: flex; gap: 16px; align-items: flex-start; padding: 16px; border-left: 3px solid var(--accent-blue); margin-left: 12px; margin-bottom: 0; position: relative; background: var(--bg-glass); border-radius: 0 var(--border-radius-sm) var(--border-radius-sm) 0; }
        .scene-item::before { content: ''; position: absolute; left: -9px; top: 16px; width: 14px; height: 14px; border-radius: 50%; background: var(--accent-blue); border: 3px solid var(--bg-primary); }
        .scene-number { background: var(--gradient-primary); color: white; padding: 2px 10px; border-radius: 100px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
        .scene-info h4 { font-size: 0.9rem; margin-bottom: 4px; }
        .scene-info p { font-size: 0.8rem; color: var(--text-secondary); }
        .scene-meta { display: flex; gap: 12px; margin-top: 6px; }
        .scene-meta span { font-size: 0.75rem; padding: 2px 8px; background: var(--bg-glass); border-radius: 4px; color: var(--text-muted); }
        @media (max-width: 1024px) { .editor-layout { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .platform-options { flex-direction: column; } }
        
        /* Video Player Animations */
        @keyframes videoFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes videoSlideLeft { from { opacity: 0; transform: translateX(-50px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes videoZoomIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
        @keyframes videoPulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
        .anim-fadeIn { animation: videoFadeIn 1s ease forwards; opacity: 0; }
        .anim-slideLeft { animation: videoSlideLeft 1s ease forwards; opacity: 0; }
        .anim-zoomIn { animation: videoZoomIn 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; opacity: 0; }
        .anim-pulse { animation: videoPulse 2s infinite ease-in-out; }
      `}</style>

      <div className="page-header">
        <h1 className="page-title">🎨 Manual Mode</h1>
        <p className="page-subtitle">Design advertisements with AI assistance</p>
      </div>

      <div className="manual-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`manual-tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* AD EDITOR TAB */}
      {activeTab === 'editor' && (
        <div className="editor-layout animate-fade-in">
          {/* Toolbar */}
          <div className="editor-panel">
            <h3>🛠️ Toolbar</h3>
            <button className="tool-btn" onClick={() => addElement('text')}>📝 Add Text</button>
            <button className="tool-btn" onClick={() => addElement('image')}>🖼️ Add Image</button>
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/webp" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleImageUpload} 
            />
            <button className="tool-btn" onClick={() => addElement('button')}>🔘 Add Button</button>
            <button className="tool-btn" onClick={() => addElement('shape')}>⬜ Add Shape</button>

            {selectedElement && selectedElData ? (
                <div ref={toolbarRef}>
                    <div style={{ margin: '20px 0 12px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Element Properties</div>
                    
                    {selectedElData.type === 'text' || selectedElData.type === 'button' ? (
                        <div className="form-group">
                            <label className="form-label">Text Content</label>
                            <textarea className="input-field" style={{ minHeight: 60 }} value={selectedElData.content} onChange={e => updateSelectedElement({ content: e.target.value })} />
                        </div>
                    ) : null}

                    {(selectedElData.type === 'text' || selectedElData.type === 'button') && (
                        <>
                            <div className="grid-2" style={{ gap: 8 }}>
                                <div className="form-group">
                                    <label className="form-label">Font Size</label>
                                    <input type="number" className="input-field" value={selectedElData.fontSize || 30} onChange={e => updateSelectedElement({ fontSize: Number(e.target.value) })} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Color</label>
                                    <input type="color" className="input-field" style={{ padding: 0, height: 38 }} value={selectedElData.color || '#ffffff'} onChange={e => updateSelectedElement({ color: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Font</label>
                                <select className="input-field" value={selectedElData.font || 'Inter'} onChange={e => updateSelectedElement({ font: e.target.value })}>
                                    {fonts.map(f => <option key={f} value={f}>{f}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Font Weight</label>
                                <select className="input-field" value={selectedElData.fontWeight || '600'} onChange={e => updateSelectedElement({ fontWeight: e.target.value })}>
                                    {fontWeights.map(w => <option key={w} value={w}>{w}</option>)}
                                </select>
                            </div>
                        </>
                    )}

                    {selectedElData.type !== 'image' && (
                         <div className="form-group">
                            <label className="form-label">Background Color</label>
                            <input type="color" className="input-field" style={{ padding: 0, height: 38 }} value={selectedElData.bgColor || 'transparent'} onChange={e => updateSelectedElement({ bgColor: e.target.value })} />
                        </div>
                    )}
                    
                    <button className="btn btn-secondary" style={{ width: '100%', marginTop: 10, borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }} onClick={() => { setElements(elements.filter(e => e.id !== selectedElement)); setSelectedElement(null); }}>🗑️ Delete Element</button>
                    <div style={{ height: 1, background: 'var(--border-subtle)', margin: '20px 0' }} />
                </div>
            ) : null}

            <div style={{ margin: '20px 0 12px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Global Canvas Theme</div>
            <div className="color-picker-row"><label>Background (Gradient Start)</label><input type="color" value={adContent.bgColor} onChange={e => setAdContent({ ...adContent, bgColor: e.target.value })} /></div>
            <div className="color-picker-row"><label>Accent Color</label><input type="color" value={adContent.accentColor} onChange={e => setAdContent({ ...adContent, accentColor: e.target.value })} /></div>
            
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }} onClick={exportImage}>
                📸 Export 1080x1080 Poster
            </button>
          </div>

          {/* Canvas */}
          <div className="editor-canvas">
            <div className="canvas-wrapper" style={{ transform: `scale(${scale})` }}>
              <div 
                  className="canvas-actual" 
                  ref={canvasRef}
                  style={{ background: `linear-gradient(135deg, ${adContent.bgColor}, #2d3436)` }} 
                  onPointerMove={handlePointerMove} 
                  onPointerUp={handlePointerUp} 
                  onPointerLeave={handlePointerUp}
              >
                  {/* Decorative Elements for premium feel */}
                  <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, background: adContent.accentColor, filter: 'blur(150px)', opacity: 0.4, borderRadius: '50%' }} />
                  <div style={{ position: 'absolute', bottom: -100, right: -100, width: 500, height: 500, background: adContent.bgColor, filter: 'blur(180px)', opacity: 0.6, borderRadius: '50%' }} />
                  
                  {elements.map(el => (
                    <div key={el.id} className={`canvas-element ${selectedElement === el.id ? 'selected' : ''}`}
                      style={{ 
                          left: el.x, 
                          top: el.y, 
                          width: el.width, 
                          height: el.type === 'image' ? el.height : 'auto', 
                          minHeight: el.type === 'shape' ? el.height : undefined, 
                          fontSize: el.fontSize, 
                          color: el.color, 
                          background: el.bgColor, 
                          borderRadius: el.type === 'button' ? 12 : el.type === 'shape' ? 0 : 'none', 
                          padding: el.type === 'image' || el.type === 'shape' ? 0 : el.type === 'button' ? '20px 40px' : 12, 
                          overflow: el.type === 'image' ? 'hidden' : 'visible',
                          fontFamily: el.font || 'Inter',
                          fontWeight: el.fontWeight || '400',
                          textAlign: el.type === 'button' ? 'center' : 'left',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: el.type === 'button' ? 'center' : 'flex-start'
                      }}
                      onPointerDown={(e) => handlePointerDown(e, el.id)}>
                      {el.type === 'image' ? (
                        <img src={el.content} alt="Uploaded element" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} draggable="false" />
                      ) : (
                        el.content
                      )}
                      {selectedElement === el.id && (
                        <div 
                            onPointerDown={(e) => handleResizeStart(e, el.id)}
                            style={{ position: 'absolute', right: -12, bottom: -12, width: 24, height: 24, background: 'white', border: '3px solid var(--accent-blue)', borderRadius: '50%', cursor: 'nwse-resize', zIndex: 10, boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }} 
                        />
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="editor-panel">
            <h3>🤖 AI Suggestions</h3>
            <button className="btn btn-primary" style={{ width: '100%', marginBottom: 16, justifyContent: 'center' }} onClick={getAiSuggestions} disabled={loadingSuggestions}>
              {loadingSuggestions ? '⏳ Generating...' : '✨ Get AI Suggestions'}
            </button>
            {aiSuggestions && (
              <div className="animate-fade-in">
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Headlines</div>
                {aiSuggestions.headlines?.map((h, i) => (
                  <div key={i} className="suggestion-item" onClick={() => setAdContent({ ...adContent, headline: h })}>{h}</div>
                ))}
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 16, marginBottom: 8 }}>Captions</div>
                {aiSuggestions.captions?.map((c, i) => (
                  <div key={i} className="suggestion-item" onClick={() => setAdContent({ ...adContent, caption: c })}>{c}</div>
                ))}
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 16, marginBottom: 8 }}>Call to Action</div>
                {aiSuggestions.cta_options?.map((c, i) => (
                  <div key={i} className="suggestion-item" onClick={() => setAdContent({ ...adContent, cta: c })}>{c}</div>
                ))}
                {aiSuggestions.color_palette && (
                  <>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: 16, marginBottom: 8 }}>Color Palette: {aiSuggestions.color_palette.name}</div>
                    <div className="palette-preview">
                      <div className="palette-swatch" style={{ background: aiSuggestions.color_palette.primary }} onClick={() => setAdContent({ ...adContent, bgColor: aiSuggestions.color_palette.primary })} />
                      <div className="palette-swatch" style={{ background: aiSuggestions.color_palette.secondary }} onClick={() => setAdContent({ ...adContent, bgColor: aiSuggestions.color_palette.secondary })} />
                      <div className="palette-swatch" style={{ background: aiSuggestions.color_palette.accent }} onClick={() => setAdContent({ ...adContent, accentColor: aiSuggestions.color_palette.accent })} />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCHEDULE TAB */}
      {activeTab === 'schedule' && (
        <div className="animate-fade-in">
          <div className="schedule-card">
            <h3>📅 Smart Auto Upload & Scheduling</h3>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 24 }}>Select your platform and schedule the exact publishing time.</div>
            <div className="form-group">
              <label className="form-label">Select Platform</label>
              <div className="platform-options">
                {['instagram', 'youtube', 'facebook'].map(p => (
                  <div key={p} className={`platform-option ${schedule.platform === p ? 'selected' : ''}`} onClick={() => setSchedule({ ...schedule, platform: p })}>
                    <span className="platform-option-icon">{{ instagram: '📸', youtube: '▶️', facebook: '📘' }[p]}</span>
                    <span className="platform-option-label">{p.charAt(0).toUpperCase() + p.slice(1)}</span>
                    {connectedAccounts[p] && <div style={{ fontSize: '0.7rem', color: 'var(--accent-green)', marginTop: 4 }}>✓ Connected</div>}
                  </div>
                ))}
              </div>
            </div>
            
            {!connectedAccounts[schedule.platform] ? (
               <div style={{ background: 'var(--bg-glass)', padding: 24, borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-subtle)', marginBottom: 24 }}>
                  <h4 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.2rem' }}>🔗</span> Connect {schedule.platform.charAt(0).toUpperCase() + schedule.platform.slice(1)} Account
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
                    Please authenticate to allow the agent to publish automatically.
                  </p>
                  <form onSubmit={handleConnectAccount}>
                    <div className="form-group">
                      <label className="form-label">Email / Username</label>
                      <input type="text" required className="input-field" value={authForm.username} onChange={e => setAuthForm({ ...authForm, username: e.target.value })} placeholder="Enter your username" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Password</label>
                      <input type="password" required className="input-field" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="Enter your password" />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                      Connect Account
                    </button>
                  </form>
               </div>
            ) : (
                <>
                    <div className="grid-2">
                      <div className="form-group">
                        <label className="form-label">Date</label>
                        <input type="date" className="input-field" value={schedule.date} onChange={e => setSchedule({ ...schedule, date: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Time</label>
                        <input type="time" className="input-field" value={schedule.time} onChange={e => setSchedule({ ...schedule, time: e.target.value })} />
                      </div>
                    </div>
                    <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
                      📤 Schedule Publication
                    </button>
                    {schedule.date && schedule.time && (
                      <div style={{ marginTop: 16, padding: 16, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--border-radius-sm)', fontSize: '0.875rem', color: 'var(--accent-green)' }}>
                        ✅ Ad will be published on <strong>{schedule.platform}</strong> at <strong>{schedule.time}</strong> on <strong>{schedule.date}</strong>
                      </div>
                    )}
                </>
            )}
          </div>
        </div>
      )}

      {/* VOICE TAB */}
      {activeTab === 'voice' && (
        <div className="animate-fade-in">
          <div className="voice-card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              🎙️ AI Voice Narration
              <div className={`toggle-switch ${voiceEnabled ? 'active' : ''}`} onClick={() => setVoiceEnabled(!voiceEnabled)} />
              <span style={{ fontSize: '0.85rem', color: voiceEnabled ? 'var(--accent-green)' : 'var(--text-muted)' }}>{voiceEnabled ? 'Enabled' : 'Disabled'}</span>
            </h3>
            {voiceEnabled && (
              <div className="animate-fade-in">
                <div className="form-group">
                  <label className="form-label">Voice Type</label>
                  <div className="voice-options">
                    {['male', 'female'].map(v => (
                      <div key={v} className={`voice-option ${voiceOptions.voice === v ? 'selected' : ''}`} onClick={() => setVoiceOptions({ ...voiceOptions, voice: v })}>
                        {v === 'male' ? '👨' : '👩'} {v.charAt(0).toUpperCase() + v.slice(1)}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Tone</label>
                  <div className="voice-options">
                    {['energetic', 'professional', 'casual'].map(t => (
                      <div key={t} className={`voice-option ${voiceOptions.tone === t ? 'selected' : ''}`} onClick={() => setVoiceOptions({ ...voiceOptions, tone: t })}>
                        {{ energetic: '⚡', professional: '💼', casual: '😊' }[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
                      </div>
                    ))}
                  </div>
                </div>
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={generateVoice}>
                  🎙️ Generate Voice Narration
                </button>
                {voiceResult && (
                  <div className="voice-result animate-fade-in">
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Generated Narration</div>
                    <p style={{ fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 12 }}>{voiceResult.narration_text}</p>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <span className="badge badge-blue">Voice: {voiceResult.voice_type}</span>
                      <span className="badge badge-purple">Tone: {voiceResult.tone}</span>
                      <span className="badge badge-green">Duration: {voiceResult.duration_estimate}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIDEO TAB */}
      {activeTab === 'video' && (
        <div className="animate-fade-in">
          <div className="video-card">
            <h3 style={{ marginBottom: 8 }}>🎬 Poster to Video Ad Generator</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>Convert your static poster into an animated video advertisement.</p>
            <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginBottom: 8 }} onClick={generateVideo}>
              🎬 Generate Video Ad Configuration
            </button>
            {adContent.headline && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 24 }}>Using poster content: "{adContent.headline}"</p>}
            
            {videoResult && (
              <div className="animate-fade-in" style={{ marginTop: 32 }}>
                
                {/* Simulated Video Player */}
                <div style={{ background: '#000', borderRadius: 16, overflow: 'hidden', paddingTop: 20, paddingBottom: 20, border: '1px solid var(--border-subtle)', marginBottom: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                  
                  {/* Fixed Height Scale Wrapper */}
                  <div style={{ height: 1080 * scale * 0.8, width: '100%', position: 'relative', display: 'flex', justifyContent: 'center' }}>
                      <div className="editor-canvas" style={{ position: 'absolute', top: 0, padding: 0, margin: 0, width: 1080, height: 1080, transform: `scale(${scale * 0.8})`, transformOrigin: 'top center', background: 'transparent' }}>
                        <div className="canvas-wrapper">
                          <div className="canvas-actual" style={{ background: adContent.bgColor }}>
                              {elements.map((el, index) => {
                                  // Assign animation based on index/scenes
                                  let animClass = '';
                                  let animDelay = '0s';
                                  if (isVideoPlaying && videoResult.scenes) {
                                      const scene = videoResult.scenes[index % videoResult.scenes.length];
                                      if (scene.animation === 'fadeIn') animClass = 'anim-fadeIn';
                                      if (scene.animation === 'slideLeft') animClass = 'anim-slideLeft';
                                      if (scene.animation === 'zoomIn') animClass = 'anim-zoomIn';
                                      if (scene.animation === 'pulse') animClass = 'anim-pulse';
                                      animDelay = `${index * 1.5}s`;
                                  }

                                  return (
                                      <div key={`${el.id}-${playId}`} className={`canvas-element ${animClass}`} style={{ left: el.x, top: el.y, width: el.width, color: el.color, background: el.bgColor, fontSize: el.fontSize, fontFamily: el.font, fontWeight: el.fontWeight, animationDelay: animDelay }}>
                                          {el.type === 'button' ? <div style={{ padding: '16px 32px', borderRadius: 8, textAlign: 'center' }}>{el.content}</div> : el.content}
                                      </div>
                                  );
                              })}
                          </div>
                        </div>
                      </div>
                      
                      {/* Voice Narration Subtitles (Absolute Bottom over Video) */}
                      {voiceResult && isVideoPlaying && currentSubtitle && (
                          <div style={{ position: 'absolute', bottom: 20, background: 'rgba(0,0,0,0.85)', padding: '16px 32px', borderRadius: 12, color: '#fff', fontSize: '1.4rem', maxWidth: '85%', textAlign: 'center', fontFamily: 'Inter', fontWeight: 500, animation: 'videoFadeIn 0.3s', zIndex: 10, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                              " {currentSubtitle} "
                          </div>
                      )}
                  </div>

                  {/* Player Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, width: '90%', background: '#1a1a2e', padding: '12px 24px', borderRadius: 12 }}>
                      <button onClick={toggleVideoPlayback} style={{ background: 'var(--accent-blue)', color: 'white', border: 'none', width: 40, height: 40, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                          {isVideoPlaying ? '⏸' : '▶'}
                      </button>
                      <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: 'var(--accent-blue)', width: isVideoPlaying ? '100%' : '0%', transition: isVideoPlaying ? 'width 14s linear' : 'none' }} />
                      </div>
                      <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>{isVideoPlaying ? videoResult.total_duration : '0:00'}</span>
                      {voiceResult && <span title="Voice Enabled" style={{ fontSize: '1.2rem' }}>🔊</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <span style={{ fontWeight: 600 }}>Scene Sequence Logic</span>
                  <span className="badge badge-blue">Total: {videoResult.total_duration}</span>
                </div>
                <div className="scene-timeline">
                  {videoResult.scenes?.map((s, i) => (
                    <div key={i} className="scene-item" style={{ animationDelay: `${i * 0.15}s` }}>
                      <span className="scene-number">Scene {s.scene}</span>
                      <div className="scene-info">
                        <h4>{s.description}</h4>
                        <div className="scene-meta">
                          <span>⏱️ {s.duration}</span>
                          <span>✨ {s.animation}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
