import React, { useState, useEffect, useRef } from "react";

// 👑 辰妍國際專屬 API 金鑰
const API_URL = "https://script.google.com/macros/s/AKfycbwo8DNCpq7pXP8yH7QqNgo33vNWEfpjmpbhwqiO4-nMulEWQpCjk0M8WjyjNcy0Gy-SHQ/exec";

// ==========================================
// 🛠️ 核心樣式
// ==========================================
const GLOBAL_STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; }
  
  body, html { 
    background-color: #F4F7F6; color: #333333; width: 100%; min-height: 100%; overflow-y: auto; overflow-x: hidden; user-select: none; 
  }
  
  .loading-viewport { position: fixed; inset: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; background: rgba(244, 247, 246, 0.95); backdrop-filter: blur(5px); z-index: 2000; }
  .elegant-spinner { width: 50px; height: 50px; border: 3px solid rgba(24, 120, 128, 0.1); border-top-color: #187880; border-radius: 50%; animation: spin 1s ease-in-out infinite; margin-bottom: 20px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  
  .admin-viewport { position: fixed; inset: 0; display: flex; justify-content: center; align-items: center; background: #F4F7F6; z-index: 1000; padding: 20px; }
  .admin-box { width: 100%; max-width: 500px; padding: 50px 40px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 15px 35px rgba(0,0,0,0.06); text-align: center; border: 1px solid #E5E9EA; }
  .brand-logo-text { font-family: "Montserrat", sans-serif; font-weight: 600; font-size: 2.2rem; letter-spacing: 5px; color: #187880; margin-bottom: 8px; }
  .brand-subtitle { font-size: 0.75rem; letter-spacing: 3px; color: #888; margin-bottom: 25px; text-transform: uppercase; }
  
  .input-group { margin-bottom: 20px; text-align: left; }
  .input-label { display: block; color: #555; font-size: 0.85rem; margin-bottom: 8px; font-weight: 600; letter-spacing: 1px; }
  .drive-input { width: 100%; padding: 14px 15px; background: #FAFAFA; border: 1px solid #DDDDDD; color: #333333; border-radius: 6px; outline: none; font-size: 0.95rem; transition: all 0.2s ease; }
  .drive-input:focus { background: #ffffff; border-color: #187880; box-shadow: 0 0 0 3px rgba(24, 120, 128, 0.1); }
  
  .btn-generate { width: 100%; padding: 14px; background: #187880; color: #ffffff; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; transition: 0.2s; font-size: 1rem; letter-spacing: 1px; }
  .btn-generate:hover:not(:disabled) { background: #136066; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(24, 120, 128, 0.2); }
  
  .result-box { margin-top: 25px; padding: 20px; background: #F9FAFB; border: 1px solid #E5E9EA; border-left: 4px solid #187880; border-radius: 6px; animation: fadeIn 0.4s ease-out; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
  .client-link-text { word-break: break-all; color: #187880; font-size: 0.95rem; font-weight: 500; background: #ffffff; padding: 12px; border-radius: 4px; margin-bottom: 15px; user-select: all; border: 1px solid #E5E9EA; }
  
  .app-grid-shell { display: flex; flex-direction: column; width: 100%; min-height: 100vh; background: #F4F7F6; }
  .header-bar { position: sticky; top: 0; padding: 15px 30px; background: rgba(255,255,255,0.95); backdrop-filter: blur(8px); border-bottom: 1px solid #E5E9EA; display: flex; justify-content: space-between; align-items: center; z-index: 500; box-shadow: 0 2px 10px rgba(0,0,0,0.02);}
  .brand-logo-text-small { font-family: "Montserrat", sans-serif; font-weight: 700; font-size: 1.2rem; letter-spacing: 2px; color: #187880; white-space: nowrap; }
  
  .stage-center-area { flex: 1; position: relative; display: flex; flex-direction: column; justify-content: center; align-items: center; width: 100%; padding: 30px 20px; }
  .photo-name-badge { display: inline-block; background: #ffffff; color: #187880; padding: 8px 20px; border-radius: 20px; font-size: 0.9rem; font-weight: 600; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border: 1px solid #E5E9EA; margin-bottom: 20px; letter-spacing: 1px; z-index: 60; }

  .canvas-container { position: relative; display: inline-block; max-width: 100%; background: #fff; box-shadow: 0 15px 40px rgba(0,0,0,0.08); border-radius: 4px; }
  .photo-img { display: block; max-width: 100%; max-height: 55vh; object-fit: contain; border-radius: 4px; pointer-events: none; }
  
  /* 👑 神級語法：touch-action: pinch-zoom 允許兩指縮放，同時攔截單指畫圖 */
  .drawing-canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; touch-action: pinch-zoom; cursor: crosshair; z-index: 50; }
  
  .nav-btn-floating { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(4px); color: #187880; border: 1px solid #187880; width: 44px; height: 44px; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 1.2rem; font-weight: 300; cursor: pointer; transition: all 0.2s ease; z-index: 150; box-shadow: 0 4px 10px rgba(0,0,0,0.05);}
  .nav-btn-floating:hover:not(:disabled) { background: #187880; color: #fff; transform: translateY(-50%) scale(1.05); box-shadow: 0 6px 15px rgba(24, 120, 128, 0.2);}
  .nav-btn-floating:disabled { opacity: 0; pointer-events: none; }
  .nav-left { left: 30px; }
  .nav-right { right: 30px; }

  /* 👑 將工具列移到下方，且橫向排列 */
  .toolbar-horizontal { display: flex; flex-direction: row; gap: 12px; background: rgba(255,255,255,0.95); padding: 10px 20px; border-radius: 30px; box-shadow: 0 8px 25px rgba(0,0,0,0.08); margin-top: 20px; border: 1px solid #E5E9EA; align-items: center; justify-content: center; z-index: 100; flex-wrap: wrap; }
  
  .tool-btn { width: 32px; height: 32px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; transition: 0.2s; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
  .tool-btn.active { border-color: #187880; transform: scale(1.15); box-shadow: 0 4px 10px rgba(24, 120, 128, 0.3); }
  .toolbar-divider-vertical { width: 1px; height: 24px; background: #ddd; margin: 0 5px; }
  
  .action-btn { background: #f4f4f4; color: #555; display: flex; justify-content: center; align-items: center; font-size: 1.1rem; border: 1px solid #ddd; border-radius: 50%; width: 34px; height: 34px; cursor: pointer; transition: 0.2s; }
  .action-btn:hover:not(:disabled) { background: #e0e0e0; color: #187880; }
  .action-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .action-btn.danger { color: #ff4d4f; }
  
  .footer-controls-area { position: sticky; bottom: 0; flex-shrink: 0; padding: 0; background: rgba(255,255,255,0.95); backdrop-filter: blur(8px); border-top: 1px solid #E5E9EA; display: flex; flex-direction: column; z-index: 100; box-shadow: 0 -5px 20px rgba(0,0,0,0.03); }
  .feedback-section { padding: 12px 20px; display: flex; gap: 15px; align-items: stretch; background: #F4F7F6; border-bottom: 1px solid #E5E9EA; justify-content: center; }
  .feedback-info { width: 180px; display: flex; flex-direction: column; justify-content: center; flex-shrink: 0; }
  .feedback-info h3 { color: #187880; font-size: 0.9rem; margin-bottom: 4px; font-weight: 600;}
  .feedback-info p { color: #666; font-size: 0.75rem; line-height: 1.4; }
  .feedback-input-container { flex: 1; max-width: 800px; display: flex; flex-direction: column; }
  .page-feedback-textarea { width: 100%; background: #ffffff; border: 1px solid #ddd; color: #333333; border-radius: 6px; padding: 10px; font-size: 0.95rem; line-height: 1.5; resize: none; outline: none; transition: 0.2s; height: 60px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);}
  .page-feedback-textarea:focus { border-color: #187880; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02), 0 0 0 3px rgba(24, 120, 128, 0.1); }

  .navigation-bar { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; padding-bottom: max(12px, env(safe-area-inset-bottom)); }
  .page-indicator { text-align: center; letter-spacing: 1px; color: #187880; font-weight: 700; font-size: 0.95rem; }
  .finish-btn { padding: 10px 25px; background: #187880; color: #ffffff; border: none; border-radius: 25px; cursor: pointer; font-size: 0.95rem; font-weight: 600; transition: 0.2s; box-shadow: 0 4px 10px rgba(24,120,128,0.2); }
  .finish-btn:hover { background: #136066; transform: translateY(-1px); }
  
  /* 預覽與下載長圖介面 */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(5px); display: flex; justify-content: center; align-items: center; z-index: 9999; padding: 15px; }
  .custom-preview-modal { display: flex; flex-direction: column; background: #F4F7F6; border-radius: 12px; width: 100%; max-width: 600px; max-height: 90vh; box-shadow: 0 25px 60px rgba(0,0,0,0.4); overflow: hidden; }
  
  .preview-header { padding: 20px; background: #ffffff; border-bottom: 1px solid #E5E9EA; text-align: center; flex-shrink: 0; }
  .preview-title { color: #187880; font-size: 1.4rem; font-weight: 700; margin-bottom: 5px; }
  .preview-subtitle { color: #888; font-size: 0.85rem; }

  .preview-content-scroll { flex: 1; overflow-y: auto; padding: 20px; background: #e0e0e0; display: flex; flex-direction: column; align-items: center; }
  
  .merged-image-wrapper { background: #fff; padding: 10px; border-radius: 8px; box-shadow: 0 5px 25px rgba(0,0,0,0.2); width: 100%; }
  .merged-image-wrapper img { width: 100%; display: block; border-radius: 4px; border: 1px solid #eee; }
  
  .download-single-btn { margin-top: 15px; width: 100%; padding: 12px; background: #f4f4f4; color: #187880; border: 1px solid #ddd; border-radius: 6px; font-weight: bold; font-size: 1rem; cursor: pointer; transition: 0.2s; display: flex; justify-content: center; align-items: center; gap: 8px;}
  .download-single-btn:hover { background: #e0e0e0; border-color: #187880; }

  .preview-footer { padding: 15px 20px; background: #ffffff; border-top: 1px solid #E5E9EA; display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; }
  .btn-preview-back { width: 100%; padding: 12px; background: transparent; color: #888; border: none; font-weight: 600; cursor: pointer; transition: 0.2s; }
  .btn-preview-confirm { width: 100%; padding: 14px; background: #06C755; color: #fff; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; transition: 0.2s; font-size: 1.1rem; box-shadow: 0 4px 15px rgba(6,199,85,0.3);}
  .btn-preview-confirm:hover { background: #05a847; }
  
  @media (max-width: 768px) {
    .header-bar { padding: 10px 15px; }
    .stage-center-area { padding: 15px 10px 10px 10px; }
    .photo-img { max-height: 50vh; }
    .nav-btn-floating { width: 35px; height: 35px; font-size: 1rem; }
    .nav-left { left: 5px; }
    .nav-right { right: 5px; }
    
    .toolbar-horizontal { padding: 8px 15px; gap: 10px; margin-top: 15px; }
    
    .feedback-section { flex-direction: column; gap: 5px; padding: 10px 15px; }
    .feedback-info { width: 100%; text-align: left; flex-direction: row; align-items: center; justify-content: space-between;}
    .feedback-info p { display: none; }
    .page-feedback-textarea { height: 50px; }
    .photo-name-badge { margin-bottom: 8px; padding: 6px 15px; font-size: 0.8rem; }
    
    .custom-preview-modal { height: 95vh; border-radius: 12px 12px 0 0; }
    .preview-content-scroll { padding: 15px 10px; }
  }
`;

interface Photo { id: string; name: string; url: string; }
type Point = { x: number; y: number };
type Stroke = { color: string; points: Point[] };

export default function App() {
  const [appMode, setAppMode] = useState<'admin' | 'viewer'>('admin');
  const [folderLink, setFolderLink] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});
  const [drawings, setDrawings] = useState<Record<string, { strokes: Stroke[], step: number }>>({}); 
  const [brushColor, setBrushColor] = useState("#FF3B30");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const currentStroke = useRef<Stroke | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const [isGenerating, setIsGenerating] = useState(false);
  
  // 存放合成為「一張長圖」的 Base64
  const [stitchedImage, setStitchedImage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idFromUrl = params.get("id");
    if (idFromUrl) {
      setAppMode('viewer');
      fetchPhotos(idFromUrl);
    }
  }, []);

  useEffect(() => {
    if (photos.length > 0) {
      const preloadImage = (index: number) => {
        if (index >= 0 && index < photos.length) {
          const img = new Image();
          img.src = `https://wsrv.nl/?url=${encodeURIComponent(photos[index].url)}&output=jpeg&w=1000`;
        }
      };
      preloadImage(currentIndex + 1); 
      preloadImage(currentIndex - 1); 
    }
  }, [currentIndex, photos]);

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderLink.trim()) return;
    const match = folderLink.match(/folders\/([a-zA-Z0-9_-]+)/) || folderLink.match(/id=([a-zA-Z0-9_-]+)/);
    const targetId = match ? match[1] : folderLink.trim();
    setGeneratedLink(`${window.location.origin}${window.location.pathname}?id=${targetId}`);
  };

  const fetchPhotos = async (folderId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}?folderId=${folderId}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const imgData = data.filter((f: any) => !f.name.includes('DS_Store'));
      setPhotos(imgData);
    } catch (err) {
      alert("載入失敗，請確認資料夾權限與網址。");
    } finally {
      setLoading(false);
    }
  };

  // --- 畫布渲染 ---
  const syncCanvasSize = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const rect = img.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.scale(dpr, dpr);

    redrawCanvas();
  };

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const img = imgRef.current;
    if (!canvas || !ctx || !img) return;

    const rect = img.getBoundingClientRect();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currentPhotoId = photos[currentIndex]?.id;
    const drawing = drawings[currentPhotoId];
    if (!drawing || drawing.step === -1) return;

    const activeStrokes = drawing.strokes.slice(0, drawing.step + 1);
    
    activeStrokes.forEach(stroke => {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = rect.width * 0.006; 
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      
      ctx.beginPath();
      stroke.points.forEach((p, i) => {
        const ax = p.x * rect.width;
        const ay = p.y * rect.height;
        if (i === 0) ctx.moveTo(ax, ay);
        else ctx.lineTo(ax, ay);
      });
      ctx.stroke();
    });
  };

  useEffect(() => { redrawCanvas(); }, [drawings, currentIndex]);
  useEffect(() => { window.addEventListener('resize', syncCanvasSize); return () => window.removeEventListener('resize', syncCanvasSize); }, []);
  useEffect(() => { setTimeout(syncCanvasSize, 50); }, [currentIndex]);

  const getRelCoord = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height
    };
  };

  const startDrawing = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setIsDrawing(true);
    const { x, y } = getRelCoord(e);
    currentStroke.current = { color: brushColor, points: [{ x, y }] };

    const canvas = canvasRef.current;
    const img = imgRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && img) {
      const rect = img.getBoundingClientRect();
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = rect.width * 0.006;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(x * rect.width, y * rect.height);
    }
  };

  const draw = (e: React.PointerEvent) => {
    if (!isDrawing || !currentStroke.current) return;
    e.preventDefault();
    const { x, y } = getRelCoord(e);
    currentStroke.current.points.push({ x, y });

    const canvas = canvasRef.current;
    const img = imgRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && img) {
      const rect = img.getBoundingClientRect();
      ctx.lineTo(x * rect.width, y * rect.height);
      ctx.stroke();
    }
  };

  const stopDrawing = (e: React.PointerEvent) => {
    if (!isDrawing) return;
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    setIsDrawing(false);
    
    if (currentStroke.current && currentStroke.current.points.length > 1) {
      const id = photos[currentIndex].id;
      const prev = drawings[id] || { strokes: [], step: -1 };
      const newStrokes = prev.strokes.slice(0, prev.step + 1);
      newStrokes.push(currentStroke.current);
      setDrawings(d => ({ ...d, [id]: { strokes: newStrokes, step: newStrokes.length - 1 } }));
    }
    currentStroke.current = null;
  };

  const handleUndo = () => {
    const id = photos[currentIndex].id;
    setDrawings(d => {
      const current = d[id];
      if (!current || current.step === -1) return d;
      return { ...d, [id]: { ...current, step: current.step - 1 } };
    });
  };

  const handleRedo = () => {
    const id = photos[currentIndex].id;
    setDrawings(d => {
      const current = d[id];
      if (!current || current.step >= current.strokes.length - 1) return d;
      return { ...d, [id]: { ...current, step: current.step + 1 } };
    });
  };

  const clearCanvas = () => {
    const id = photos[currentIndex].id;
    setDrawings(d => ({ ...d, [id]: { strokes: [], step: -1 } }));
  };

  const currentDrawing = drawings[photos[currentIndex]?.id] || { strokes: [], step: -1 };
  const canUndo = currentDrawing.step >= 0;
  const canRedo = currentDrawing.step < currentDrawing.strokes.length - 1;

  // ==========================================
  // 👑 終極解法：將所有修改需求合成「一張長圖」
  // ==========================================
  
  const wrapText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
    const lines = text.split('\n');
    let currentY = y;
    for (let i = 0; i < lines.length; i++) {
      let line = '';
      const words = lines[i].split(''); 
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n];
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
          ctx.fillText(line, x, currentY);
          line = words[n];
          currentY += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
    }
  };

  const generateStitchedImage = async () => {
    setIsGenerating(true); 
    try {
      const modifiedPhotos = photos.filter(p => {
        const hasDrawing = drawings[p.id] && drawings[p.id].step > -1;
        const hasText = feedbacks[p.id] && feedbacks[p.id].trim() !== "";
        return hasDrawing || hasText;
      });

      // 👑 自動填寫功能：沒修改時直接跳 LINE
      if (modifiedPhotos.length === 0) {
        const msg = "【辰妍國際 精修校稿確認】\n狀態：✅ 照片確認全部無誤，無需修改！";
        alert("已確認無需修改！即將自動跳轉並填入訊息至 LINE 對話框。");
        window.location.href = `https://line.me/R/oaMessage/@tinycktw/?${encodeURIComponent(msg)}`;
        setIsGenerating(false);
        return;
      }

      // 1. 先計算所有圖片的高度，預先載入
      const loadedData = [];
      let totalHeight = 0;
      const targetWidth = 800; // 統一寬度
      const textZoneHeight = 180; // 每個文字區塊的高度
      const padding = 20; // 圖片之間的間距

      for (const p of modifiedPhotos) {
        const safeUrl = `https://wsrv.nl/?url=${encodeURIComponent(p.url)}&output=jpeg&w=${targetWidth}`;
        const imgObj = new Image();
        imgObj.crossOrigin = "Anonymous";
        await new Promise(resolve => {
          imgObj.onload = resolve;
          imgObj.onerror = resolve; 
          imgObj.src = safeUrl;
        });

        // 依比例計算高度
        const h = imgObj.naturalHeight ? (targetWidth / imgObj.naturalWidth) * imgObj.naturalHeight : 530;
        loadedData.push({ p, imgObj, h });
        totalHeight += (h + textZoneHeight + padding);
      }

      // 2. 建立一張超級大畫布
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = totalHeight + padding; // 加上最底部的空白
      const ctx = canvas.getContext("2d");
      
      if (ctx) {
        ctx.fillStyle = "#F4F7F6"; // 灰色大背景
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let currentY = padding; // 起始 Y 座標

        for (const item of loadedData) {
          const { p, imgObj, h } = item;

          // 畫白色卡片底色
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, currentY, targetWidth, h + textZoneHeight);

          // 畫原圖
          if (imgObj.naturalWidth) {
            ctx.drawImage(imgObj, 0, currentY, targetWidth, h);
          } else {
            ctx.fillStyle = "#e0e0e0";
            ctx.fillRect(0, currentY, targetWidth, h);
            ctx.fillStyle = "#ff4d4f";
            ctx.font = `bold 30px sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText(`圖片安全限制，請依檔名對照`, targetWidth/2, currentY + h/2);
          }
          
          // 畫客人的紅色標註
          const drawing = drawings[p.id];
          if (drawing && drawing.step > -1) {
            const activeStrokes = drawing.strokes.slice(0, drawing.step + 1);
            activeStrokes.forEach(stroke => {
              ctx.strokeStyle = stroke.color;
              ctx.lineWidth = targetWidth * 0.006;
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.beginPath();
              stroke.points.forEach((pt, idx) => {
                const ax = pt.x * targetWidth;
                const ay = pt.y * h + currentY; // 加上當前的垂直位移
                if (idx === 0) ctx.moveTo(ax, ay);
                else ctx.lineTo(ax, ay);
              });
              ctx.stroke();
            });
          }

          // 畫底部文字區塊
          ctx.textAlign = "left";
          ctx.fillStyle = "#f9f9f9";
          ctx.fillRect(0, currentY + h, targetWidth, textZoneHeight);
          
          ctx.fillStyle = "#187880";
          ctx.fillRect(25, currentY + h + 25, 8, textZoneHeight - 50);

          ctx.fillStyle = "#187880";
          ctx.font = `bold 24px 'Helvetica Neue', Helvetica, Arial, sans-serif`;
          ctx.fillText(`📍 檔名：${p.name.split('.')[0]}`, 55, currentY + h + 60);

          ctx.fillStyle = "#333333";
          ctx.font = `20px 'Helvetica Neue', Helvetica, Arial, sans-serif`;
          const text = feedbacks[p.id] || "無文字說明";
          wrapText(ctx, `需求：${text}`, 55, currentY + h + 105, targetWidth - 75, 30);

          // 分隔線
          ctx.strokeStyle = "#dddddd";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, currentY + h + textZoneHeight);
          ctx.lineTo(targetWidth, currentY + h + textZoneHeight);
          ctx.stroke();

          // 累加高度，準備畫下一張
          currentY += (h + textZoneHeight + padding);
        }
      }
      
      // 匯出一張無敵長圖
      const finalJpgBase64 = canvas.toDataURL("image/jpeg", 0.85);
      setStitchedImage(finalJpgBase64);
      
    } catch (e) {
      alert("載入畫面時發生異常，請重試。");
    } finally {
      setIsGenerating(false); 
    }
  };

  const handleFinishClick = () => {
    setIsGenerating(true);
    setTimeout(() => {
      generateStitchedImage();
    }, 100);
  };

  // 電腦端手動下載
  const downloadSingleImage = () => {
    if (!stitchedImage) return;
    const link = document.createElement('a');
    link.href = stitchedImage;
    link.download = `辰妍國際_精修校稿需求.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 👑 自動填寫文字，並前往 LINE 官方帳號
  const goToListAndLine = () => {
    const msg = "【辰妍國際 精修校稿回覆】\n您好，這是我填寫的校稿需求，圖片已儲存並將傳送給您！";
    window.location.href = `https://line.me/R/oaMessage/@tinycktw/?${encodeURIComponent(msg)}`;
  };

  // ===================== Render =====================
  if (appMode === 'admin') {
    return (
      <>
        <style>{GLOBAL_STYLES}</style>
        <div className="admin-viewport">
          <div className="admin-box">
            <h1 className="brand-logo-text">辰妍國際</h1>
            <p className="brand-subtitle">RETOUCH PROOFING</p>
            <form onSubmit={handleGenerateLink}>
              <div className="input-group">
                <label className="input-label">請貼上「精修雲端資料夾」網址：</label>
                <input 
                  className="drive-input" 
                  value={folderLink} 
                  onChange={e => setFolderLink(e.target.value)} 
                  placeholder="請貼上網址..." 
                />
              </div>
              <button className="btn-generate" type="submit" disabled={!folderLink.trim()}>產生專屬校稿連結</button>
            </form>
            {generatedLink && (
              <div className="result-box">
                <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '10px', textAlign: 'left' }}>給客人的專屬直連網址：</p>
                <div className="client-link-text">{generatedLink}</div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-generate" style={{ flex: 1, padding: '10px' }} onClick={() => navigator.clipboard.writeText(generatedLink)}>📋 複製</button>
                  <a href={generatedLink} target="_blank" rel="noopener noreferrer" className="btn-generate" style={{ flex: 1, padding: '10px', background: 'transparent', color: '#187880', border: '1px solid #187880', textDecoration: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    👁️ 預覽畫面
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  if (loading || photos.length === 0) return (
    <>
      <style>{GLOBAL_STYLES}</style>
      <div className="loading-viewport" style={{ background: '#F4F7F6' }}>
        <div className="elegant-spinner"></div>
        <h2 style={{ color: '#187880', fontSize: '1.2rem', letterSpacing: '2px' }}>辰妍國際</h2>
        <p style={{ color: '#888', marginTop: '10px', fontSize: '0.9rem' }}>正在為您載入高畫質照片...</p>
      </div>
    </>
  );

  const currentPhoto = photos[currentIndex];

  return (
    <>
      <style>{GLOBAL_STYLES}</style>
      <div className="app-grid-shell">
        
        <header className="header-bar">
          <div className="brand-logo-text-small">辰妍國際 | RETOUCH</div>
        </header>

        <main className="stage-center-area">
          <div className="photo-name-badge">
            🖼️ {currentPhoto.name.split('.')[0]}
          </div>

          <button 
            className="nav-btn-floating nav-left" 
            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))} 
            disabled={currentIndex === 0}
          >
            &#10094;
          </button>

          <div className="canvas-container">
            <img 
              ref={imgRef}
              src={`https://wsrv.nl/?url=${encodeURIComponent(currentPhoto.url)}&output=jpeg&w=1200`} 
              alt={currentPhoto.name}
              className="photo-img"
              onLoad={syncCanvasSize}
              draggable="false"
            />
            {/* 👑 原生支援雙指縮放，同時允許單指畫圖 */}
            <canvas
              ref={canvasRef}
              className="drawing-canvas"
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
            />
          </div>

          {/* 👑 工具列改為在照片下方橫向排列 */}
          <div className="toolbar-horizontal">
            <button className={`tool-btn ${brushColor === '#FF3B30' ? 'active' : ''}`} style={{ backgroundColor: '#FF3B30' }} onClick={() => setBrushColor('#FF3B30')} />
            <button className={`tool-btn ${brushColor === '#FFCC00' ? 'active' : ''}`} style={{ backgroundColor: '#FFCC00' }} onClick={() => setBrushColor('#FFCC00')} />
            <button className={`tool-btn ${brushColor === '#34C759' ? 'active' : ''}`} style={{ backgroundColor: '#34C759' }} onClick={() => setBrushColor('#34C759')} />
            <div className="toolbar-divider-vertical"></div>
            <button className="action-btn" onClick={handleUndo} disabled={!canUndo} title="復原">↩️</button>
            <button className="action-btn" onClick={handleRedo} disabled={!canRedo} title="重做">↪️</button>
            <button className="action-btn danger" onClick={clearCanvas} title="清除全部">🗑️</button>
          </div>

          <button 
            className="nav-btn-floating nav-right" 
            onClick={() => setCurrentIndex(prev => Math.min(photos.length - 1, prev + 1))} 
            disabled={currentIndex === photos.length - 1}
          >
            &#10095;
          </button>
        </main>

        <footer className="footer-controls-area">
          <div className="feedback-section">
            <div className="feedback-info">
              <h3>📝 修改建議</h3>
              <p>請說明此圖需調整之處，或直接用上方畫筆圈出修改位置。<br/><span style={{fontSize: '0.7rem', color: '#187880'}}>💡 提示：可使用兩指縮放照片。</span></p>
            </div>
            <div className="feedback-input-container">
              <textarea 
                className="page-feedback-textarea" 
                placeholder={`針對「${currentPhoto.name.split('.')[0]}」的修改建議... (切換照片會自動暫存)`}
                value={feedbacks[currentPhoto.id] || ''}
                onChange={(e) => setFeedbacks(prev => ({ ...prev, [currentPhoto.id]: e.target.value }))}
              />
            </div>
          </div>
          <div className="navigation-bar">
            <div className="spacer-left"></div>
            <div className="nav-controls">
              <div className="page-indicator">{currentIndex + 1} / {photos.length}</div>
            </div>
            <div className="nav-action-right">
               <button className="finish-btn" onClick={handleFinishClick}>完成並預覽</button>
            </div>
          </div>
        </footer>
      </div>

      {isGenerating && (
        <div className="loading-viewport">
          <div className="elegant-spinner"></div>
          <h2 style={{ color: '#187880', fontSize: '1.4rem', marginBottom: '10px', fontWeight: 700 }}>正在生成長圖中...</h2>
          <p style={{ color: '#888', fontSize: '0.9rem', lineHeight: 1.5, textAlign: 'center' }}>
            請稍候，系統正在為您匯總修改需求。
          </p>
        </div>
      )}

      {/* 👑 所有修改合併為「一張長圖」，一鍵存檔！ */}
      {stitchedImage && !isGenerating && (
        <div className="modal-overlay">
          <div className="custom-preview-modal">
            
            <div className="preview-header">
              <h2 className="preview-title">📸 儲存修改需求</h2>
              <p className="preview-subtitle" style={{color: '#e74c3c', fontWeight: 'bold'}}>
                所有需求已匯總成下方一張照片。<br/>請長按圖片儲存，或點擊下方下載按鈕。
              </p>
            </div>
            
            <div className="preview-content-scroll" style={{ WebkitOverflowScrolling: 'touch' }}>
              <div className="merged-image-wrapper">
                <img src={stitchedImage} alt="校稿總覽" />
                <button className="download-single-btn" onClick={downloadSingleImage}>
                  ⬇️ 下載長圖至手機
                </button>
              </div>
            </div>
            
            <div className="preview-footer">
              <button className="btn-preview-confirm" onClick={goToListAndLine}>
                💬 前往 LINE 傳送照片
              </button>
              <button className="btn-preview-back" onClick={() => setStitchedImage(null)}>
                返回修改
              </button>
            </div>
            
          </div>
        </div>
      )}
    </>
  );
}
