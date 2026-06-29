import React, { useState, useEffect, useRef } from "react";

// 👑 API 網址維持不變
const API_URL = "https://script.google.com/macros/s/AKfycbwQVg5AThydVG62Gti7cN-X1Dntv_lfq8oJFJkarQ9jSkMUhULgkO07GIVJIWN9Py0YFw/exec";

const GLOBAL_STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
  body, html { background-color: #080808; color: #fff; width: 100%; height: 100%; overflow: hidden; }
  .viewport-modal { position: fixed; inset: 0; display: flex; justify-content: center; align-items: center; background: #080808; z-index: 1000; padding: 20px; }
  
  .brand-logo-text { font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 3.2rem; letter-spacing: 5px; color: #d4af37; margin-bottom: 6px; text-align: center; }
  .brand-subtitle { font-size: 0.72rem; font-weight: 600; letter-spacing: 1.5px; color: #888; margin-bottom: 25px; text-align: center; }
  .brand-logo-text-small { font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 1.1rem; letter-spacing: 2px; color: #d4af37; }
  .brand-title { color: #d4af37; letter-spacing: 2px; margin-bottom: 20px; font-weight: bold; border-bottom: 1px solid #222; padding-bottom: 15px; }
  
  .login-box { width: 100%; max-width: 460px; padding: 40px; background-color: #121212; border: 1px solid #222; border-radius: 8px; box-shadow: 0 20px 50px rgba(0,0,0,0.9); text-align: center; }
  .login-input { width: 100%; padding: 12px; background: #000; border: 1px solid #333; color: #fff; border-radius: 4px; outline: none; font-size: 0.95rem; }
  .login-btn { padding: 12px 20px; background: #d4af37; color: #000; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; transition: 0.2s; white-space: nowrap; font-size: 0.95rem; }
  .login-btn:hover:not(:disabled) { background: #f1c40f; }
  .copy-link-btn { padding: 12px 20px; background: #1a1a1a; color: #d4af37; border: 1px solid #333; border-radius: 4px; font-weight: bold; cursor: pointer; transition: 0.2s; white-space: nowrap; font-size: 0.95rem; }
  .copy-link-btn:hover { background: #222; border-color: #d4af37; }
  .copy-link-btn.success-border { border-color: #4CAF50; color: #4CAF50; background: #112211; }
  .legal-content { font-size: 0.9rem; color: #bbb; line-height: 1.8; margin-bottom: 20px; }
  
  .app-grid-shell { display: grid; grid-template-rows: auto 1fr; width: 100vw; height: 100vh; background: #080808; overflow: hidden; }
  .header-bar { padding: 15px 30px; background: #0c0c0c; border-bottom: 1px solid #1a1a1a; display: flex; justify-content: space-between; align-items: center; }
  .logout-btn { background: transparent; color: #777; border: 1px solid #333; padding: 6px 16px; border-radius: 20px; cursor: pointer; font-weight: bold; }
  
  .workspace-container { display: flex; flex: 1; overflow: hidden; position: relative; }
  .photo-canvas-area { flex: 1; display: flex; flex-direction: column; background: #050505; position: relative; padding: 20px; overflow: hidden; }
  .stage-wrapper { flex: 1; display: flex; justify-content: center; align-items: center; position: relative; overflow: hidden; width: 100%; }
  
  .photo-container { position: relative; display: inline-flex; justify-content: center; align-items: center; box-shadow: 0 10px 40px rgba(0,0,0,0.8); max-width: 100%; max-height: 68vh; }
  .photo-container img { max-width: 100%; max-height: 68vh; display: block; border-radius: 4px; user-select: none; -webkit-user-drag: none; }
  .drawing-canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 10; cursor: crosshair; touch-action: none; border-radius: 4px; }
  
  .canvas-toolbar { position: relative; margin: 14px auto 0 auto; background: #141414; padding: 10px 24px; border-radius: 30px; display: flex; gap: 15px; border: 1px solid #282828; box-shadow: 0 4px 15px rgba(0,0,0,0.6); flex: 0 0 auto; }
  .tool-btn { background: transparent; border: none; color: #aaa; cursor: pointer; font-weight: bold; font-size: 0.9rem; display: flex; align-items: center; gap: 6px; transition: 0.2s; }
  .tool-btn.active { color: #ff4d4f; text-shadow: 0 0 8px rgba(255,77,79,0.4); }
  .tool-btn:hover { color: #fff; }
  
  .feedback-sidebar { width: 380px; background: #0c0c0c; border-left: 1px solid #1a1a1a; display: flex; flex-direction: column; padding: 25px; }
  .meta-info { margin-bottom: 20px; text-align: center; border-bottom: 1px solid #222; padding-bottom: 15px; }
  .meta-counter { color: #d4af37; font-weight: bold; font-size: 1.2rem; display: block; }
  .meta-filename { color: #666; font-size: 0.85rem; margin-top: 5px; display: block; word-break: break-all; }
  
  .feedback-panel { flex: 1; display: flex; flex-direction: column; }
  .panel-title { font-size: 0.95rem; font-weight: bold; color: #ccc; margin-bottom: 10px; }
  .feedback-textarea { flex: 1; width: 100%; background: #141414; border: 1px solid #333; color: #fff; padding: 15px; border-radius: 6px; resize: none; outline: none; font-size: 0.95rem; line-height: 1.5; margin-bottom: 15px; }
  .feedback-textarea:focus { border-color: #d4af37; }
  
  .nav-controls { display: flex; gap: 10px; margin-top: auto; }
  .page-btn { flex: 1; padding: 12px 0; background: #1a1a1a; color: #ccc; border: 1px solid #333; border-radius: 6px; cursor: pointer; font-weight: bold; transition: 0.2s; }
  .page-btn:disabled { opacity: 0.2; cursor: not-allowed; }
  .page-btn:hover:not(:disabled) { background: #252525; color: #fff; }
  .finish-btn { padding: 12px 0; background: #4CAF50; color: #fff; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; transition: 0.2s; }
  .finish-btn:hover { background: #43A047; }
  
  .loading-spinner { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #d4af37; font-weight: bold; letter-spacing: 2px; pointer-events: none; z-index: 5; background: rgba(0,0,0,0.7); padding: 12px 24px; border-radius: 20px; border: 1px solid #333; }

  .summary-view { position: absolute; inset: 0; background: #0a0a0a; z-index: 2000; overflow-y: auto; padding: 40px 20px; display: flex; flex-direction: column; align-items: center; }
  .summary-container { width: 100%; max-width: 760px; background: #141414; border: 1px solid #222; border-radius: 8px; padding: 40px; }
  .summary-header { text-align: center; margin-bottom: 40px; border-bottom: 1px solid #333; padding-bottom: 20px; }
  .summary-item { display: flex; flex-direction: column; gap: 15px; margin-bottom: 40px; padding-bottom: 30px; border-bottom: 1px dashed #333; }
  .summary-item-title { font-weight: bold; color: #d4af37; font-size: 1.05rem; }
  
  .summary-image-box { position: relative; display: inline-block; max-width: 100%; border: 1px solid #333; border-radius: 4px; overflow: hidden; background: #000; }
  .summary-image-box img { max-width: 100%; max-height: 500px; display: block; margin: 0 auto; }
  .summary-image-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
  
  .summary-text { background: #080808; padding: 15px; border-radius: 4px; border-left: 4px solid #ff4d4f; color: #ddd; white-space: pre-wrap; line-height: 1.5; font-size: 0.95rem; }
  
  .export-action-bar { position: sticky; bottom: 20px; display: flex; gap: 15px; justify-content: center; margin-top: 20px; z-index: 10; }
  .export-pdf-btn { padding: 15px 40px; background: #d4af37; color: #000; border: none; border-radius: 30px; font-weight: bold; font-size: 1.05rem; cursor: pointer; box-shadow: 0 10px 25px rgba(212,175,55,0.3); }
  .back-btn { padding: 15px 30px; background: #1a1a1a; color: #fff; border: 1px solid #333; border-radius: 30px; font-weight: bold; cursor: pointer; }

  @media print {
    body, html, .app-grid-shell, .summary-view { background: #fff !important; color: #000 !important; overflow: visible !important; height: auto !important; position: static !important; padding: 0 !important; }
    .no-print { display: none !important; }
    .summary-container { max-width: 100% !important; border: none !important; padding: 10px !important; background: #fff !important; }
    .summary-item { page-break-inside: avoid; border-bottom: 1px solid #ddd !important; margin-bottom: 25px !important; padding-bottom: 20px !important; }
    .summary-item-title { color: #000 !important; font-size: 14pt; }
    .summary-image-box { border: 1px solid #ccc !important; max-height: 450px; }
    .summary-text { background: #f5f5f5 !important; color: #000 !important; border-left: 4px solid #000 !important; font-size: 11pt; }
    .brand-logo-text { color: #000 !important; }
    ::-webkit-scrollbar { display: none; }
  }

  @media (max-width: 900px) {
    .app-grid-shell { height: 100dvh; }
    .workspace-container { flex-direction: column; overflow-y: auto; }
    .photo-canvas-area { min-height: 52vh; flex: none; padding: 15px 15px 10px 15px; }
    .photo-container { max-height: 42vh; }
    .photo-container img { max-height: 42vh; }
    .feedback-sidebar { width: 100%; border-left: none; border-top: 1px solid #1a1a1a; padding: 20px 20px 115px 20px; }
  }
`;

interface Photo { id: string; name: string; url: string; }
interface NoteData { text: string; drawing: string | null; }

export default function App() {
  const [folderId, setFolderId] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imgLoading, setImgLoading] = useState(true);
  
  const [notes, setNotes] = useState<Record<string, NoteData>>({});
  const [currentText, setCurrentText] = useState("");
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const isDrawing = useRef(false);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    if (showSummary && folderId) {
      const safeTitle = folderId.replace(/[\\/:*?"<>|]/g, '_').trim();
      document.title = `${safeTitle}_精修確認單`;
    } else {
      document.title = "CHEN YAN RETOUCH PROOFING";
    }
  }, [showSummary, folderId]);

  const fetchRetouchPhotos = async (id: string) => {
    if (!id.trim()) return;
    setLoadingData(true); setError("");
    try {
      const response = await fetch(`${API_URL}?folder=${encodeURIComponent(id.trim())}&mode=retouch`);
      const rawData = await response.json();
      if ((rawData as any).error) throw new Error((rawData as any).error);
      if (rawData.length === 0) throw new Error("該資料夾內目前沒有精修圖片");

      const sorted = [...rawData].sort((a, b) => {
        const getNum = (str = "") => { const m = str.match(/\d+/); return m ? parseInt(m[0], 10) : 0; };
        return getNum(a.name) - getNum(b.name);
      }).map(p => ({ ...p, url: p.url.replace('sz=w2000', 'sz=w1600') }));

      setPhotos(sorted);
      setCurrentIndex(0);
      setNotes({});
      setShowSummary(false);
    } catch (err: any) { setError(err.message || "讀取失敗，請檢查案號"); } finally { setLoadingData(false); }
  };

  // 🔥 核心修復：補回直連網址自動解析驅動引擎
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get("id");
    if (urlId) {
      setFolderId(urlId);
      fetchRetouchPhotos(urlId);
    }
  }, []);

  const handleCopyLink = () => {
    if (!folderId.trim()) { setError("請先輸入案號，才能產生專屬連結喔！"); return; }
    setError("");
    const directLink = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(folderId.trim())}`;
    navigator.clipboard.writeText(directLink).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    });
  };

  useEffect(() => {
    if (photos.length > 0 && currentIndex < photos.length - 1) {
      const nextImg = new Image();
      nextImg.src = photos[currentIndex + 1].url; 
    }
  }, [currentIndex, photos]);

  useEffect(() => {
    if (photos.length === 0 || showSummary) return;
    setImgLoading(true);
    const currId = photos[currentIndex].id;
    setCurrentText(notes[currId]?.text || "");
    setIsDrawingMode(false);
  }, [currentIndex, photos, showSummary]);

  useEffect(() => {
    if (imgLoading || !canvasRef.current || !imgRef.current || showSummary) return;

    const canvas = canvasRef.current;
    const img = imgRef.current;
    canvas.width = img.clientWidth;
    canvas.height = img.clientHeight;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#ff4d4f"; 
      ctx.lineWidth = 4;
      contextRef.current = ctx;

      const currId = photos[currentIndex]?.id;
      const savedDrawing = notes[currId]?.drawing;
      if (savedDrawing) {
        const imageObj = new Image();
        imageObj.onload = () => ctx.drawImage(imageObj, 0, 0);
        imageObj.src = savedDrawing;
      }
    }
  }, [imgLoading, currentIndex, photos, showSummary]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const txt = e.target.value;
    setCurrentText(txt);
    setNotes(prev => ({ ...prev, [photos[currentIndex].id]: { ...prev[photos[currentIndex].id], text: txt } }));
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingMode || !contextRef.current) return;
    isDrawing.current = true;
    const { offsetX, offsetY } = getCoordinates(e);
    contextRef.current.beginPath();
    contextRef.current.moveTo(offsetX, offsetY);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current || !isDrawingMode || !contextRef.current) return;
    if (e.cancelable) e.preventDefault(); 
    const { offsetX, offsetY } = getCoordinates(e);
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing.current) return;
    contextRef.current?.closePath();
    isDrawing.current = false;
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL();
      setNotes(prev => ({ ...prev, [photos[currentIndex].id]: { ...prev[photos[currentIndex].id], drawing: dataUrl } }));
    }
  };

  const clearCanvas = () => {
    if (canvasRef.current && contextRef.current) {
      contextRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      setNotes(prev => ({ ...prev, [photos[currentIndex].id]: { ...prev[photos[currentIndex].id], drawing: null } }));
    }
  };

  const getCoordinates = (e: any) => {
    if (!canvasRef.current) return { offsetX: 0, offsetY: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
      return { offsetX: e.touches[0].clientX - rect.left, offsetY: e.touches[0].clientY - rect.top };
    }
    return { offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top };
  };

  const handleExportPDF = () => { window.print(); };

  if (photos.length === 0) {
    // 👑 VIP 直連過場攔截：載入中直接給予尊榮提示，隱藏登入表單
    if (loadingData) {
      return (
        <React.Fragment>
          <style>{GLOBAL_STYLES}</style>
          <div className="viewport-modal no-print">
            <div className="login-box">
              <h1 className="brand-logo-text">CHEN YAN</h1>
              <p className="brand-subtitle">RETOUCHED PHOTOS PROOFING</p>
              <div style={{padding: '30px 0', color: '#d4af37', letterSpacing: '2px', fontWeight: 'bold', fontSize: '0.95rem'}}>
                ⏳ 正在調閱您的雲端精修檔案...
              </div>
            </div>
          </div>
        </React.Fragment>
      );
    }

    return (
      <React.Fragment>
        <style>{GLOBAL_STYLES}</style>
        <div className="viewport-modal no-print">
          <div className="login-box">
            <h1 className="brand-logo-text">CHEN YAN</h1>
            <p className="brand-subtitle">RETOUCHED PHOTOS PROOFING</p>
            
            <form onSubmit={(e) => { e.preventDefault(); fetchRetouchPhotos(folderId); }} style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "15px" }}>
              <input className="login-input" style={{marginBottom:0}} value={folderId} onChange={e => setFolderId(e.target.value)} placeholder="輸入案號 (e.g. SGP-051425-049)" />
              <div style={{ display: "flex", gap: "10px" }}>
                <button className="login-btn" style={{ flex: 1, width: "auto" }} type="submit" disabled={loadingData}>{loadingData ? "載入中..." : "進入精修審閱"}</button>
                <button type="button" className={`copy-link-btn ${linkCopied ? "success-border" : ""}`} style={{ flex: 1 }} onClick={handleCopyLink}>
                  {linkCopied ? "✓ 已複製連結" : "🔗 複製專屬連結"}
                </button>
              </div>
            </form>
            {error && <p style={{color:'#ff4d4f', marginTop:'15px', fontSize:'0.85rem'}}>{error}</p>}
          </div>
        </div>
      </React.Fragment>
    );
  }

  if (showSummary) {
    const feedbackList = photos.filter(p => notes[p.id]?.text?.trim() || notes[p.id]?.drawing);

    return (
      <React.Fragment>
        <style>{GLOBAL_STYLES}</style>
        <div className="summary-view">
          <div className="summary-container">
            <div className="summary-header">
              <h1 className="brand-logo-text">CHEN YAN</h1>
              <p className="brand-subtitle" style={{marginBottom:'10px'}}>精修微調確認單 Retouch Proofing Report</p>
              <p style={{color:'#888', fontSize:'0.9rem'}}>案號：{folderId}</p>
            </div>

            {feedbackList.length === 0 ? (
              <div style={{textAlign:'center', padding:'40px', color:'#aaa'}}>
                <h2 style={{color:'#d4af37', marginBottom:'15px'}}>✅ 全數確認無誤</h2>
                <p>客戶未標記任何修改需求，可直接安排後續定稿輸出製作。</p>
              </div>
            ) : (
              feedbackList.map((photo, idx) => (
                <div key={photo.id} className="summary-item">
                  <div className="summary-item-title">
                    項目 {idx + 1}：{photo.name}
                  </div>
                  
                  <div className="summary-image-box">
                    <img src={photo.url.replace('sz=w1600', 'sz=w800')} alt={photo.name} />
                    {notes[photo.id]?.drawing && (
                      <img className="summary-image-overlay" src={notes[photo.id]!.drawing!} alt="drawing" />
                    )}
                  </div>

                  {notes[photo.id]?.text?.trim() && (
                    <div className="summary-text">
                      {notes[photo.id]!.text}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="export-action-bar no-print">
            <button className="back-btn" onClick={() => setShowSummary(false)}>← 返回繼續校稿</button>
            <button className="export-pdf-btn" onClick={handleExportPDF}>⬇️ 儲存為輕量 PDF / 回傳群組</button>
          </div>
        </div>
      </React.Fragment>
    );
  }

  const currPhoto = photos[currentIndex];

  return (
    <React.Fragment>
      <style>{GLOBAL_STYLES}</style>
      <div className="app-grid-shell no-print">
        <header className="header-bar">
          <div className="brand-logo-text-small">CHEN YAN RETOUCH</div>
          <button className="logout-btn" onClick={() => setPhotos([])}>離開系統</button>
        </header>

        <div className="workspace-container">
          <div className="photo-canvas-area">
            <div className="stage-wrapper">
              <div className="photo-container">
                <img 
                  ref={imgRef} 
                  src={currPhoto?.url} 
                  alt={currPhoto?.name} 
                  onLoad={() => setImgLoading(false)}
                  onError={() => setImgLoading(false)} 
                />
                {!imgLoading && (
                  <canvas
                    ref={canvasRef}
                    className="drawing-canvas"
                    style={{ pointerEvents: isDrawingMode ? 'auto' : 'none' }}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />
                )}
                {imgLoading && <div className="loading-spinner">載入中...</div>}
              </div>
            </div>

            {!imgLoading && (
              <div className="canvas-toolbar">
                <button className={`tool-btn ${isDrawingMode ? 'active' : ''}`} onClick={() => setIsDrawingMode(!isDrawingMode)}>
                  {isDrawingMode ? "🖍️ 畫筆開啟中" : "🖌️ 點此開啟畫筆"}
                </button>
                <div style={{width:'1px', background:'#333', margin:'0 4px'}}></div>
                <button className="tool-btn" onClick={clearCanvas}>🗑️ 清除</button>
              </div>
            )}
          </div>

          <div className="feedback-sidebar">
            <div className="meta-info">
              <span className="meta-counter">{currentIndex + 1} / {photos.length}</span>
              <span className="meta-filename">{currPhoto?.name}</span>
            </div>

            <div className="feedback-panel">
              <div className="panel-title">📝 修改備註說明</div>
              <textarea 
                className="feedback-textarea" 
                placeholder="例如：請幫我修掉寶寶右臉頰上的紅點..." 
                value={currentText} 
                onChange={handleTextChange} 
              />
              
              <div style={{fontSize:'0.8rem', color:'#888', marginBottom:'15px', lineHeight:1.6}}>
                💡 <b>精修校稿流程：</b><br/>
                請在需要調整的照片上畫筆圈選或填寫備註。<br/>
                全部審閱完畢後，點擊下方「檢視總結報告」，系統會自動為您整合成一份輕量清單！
              </div>
            </div>

            <div className="nav-controls">
              <button className="page-btn" onClick={() => setCurrentIndex(c => Math.max(0, c - 1))} disabled={currentIndex === 0}>← 上一張</button>
              {currentIndex < photos.length - 1 ? (
                <button className="page-btn" onClick={() => setCurrentIndex(c => Math.min(photos.length - 1, c + 1))}>下一張 →</button>
              ) : (
                <button className="finish-btn" onClick={() => setShowSummary(true)}>📋 檢視總結報告</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}