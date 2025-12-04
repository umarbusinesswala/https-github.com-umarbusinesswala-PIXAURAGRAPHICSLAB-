
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ToolType, DesignElement } from '../types';
import { generateDesignImage, generateCreativeIdeas, translateText } from '../services/gemini';

interface EditorProps {
  tool: ToolType;
  onBack: () => void;
}

const fontOptions = [
    { name: 'Outfit (Default)', value: 'Outfit, sans-serif' },
    { name: 'Inter', value: 'Inter, sans-serif' },
    { name: 'Montserrat', value: 'Montserrat, sans-serif' },
    { name: 'Lato', value: 'Lato, sans-serif' },
    { name: 'Urdu Nastaliq', value: 'NotoNastaliqUrduRegular, serif' },
    { name: 'Arial', value: 'Arial, sans-serif' },
    { name: 'Courier New', value: 'Courier New, monospace' },
];

// Mock Elements Library Data (Simulating API)
const ELEMENTS_LIBRARY = {
  categories: [
    {
      name: "Social Logos",
      items: [
        { title: "YouTube", type: "svg", file: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2ZmMDAwMCI+PHBhdGggZD0iTTE5LjYxNSAzLjE4NGE0Ljg4NSA0Ljg4NSAwIDAgMC0zLjQzNy0zLjQ0NEMxMy4xNDUuMDA4IDExLjk4NiAwIDExLjk4NiAwczEuMTYtLjAwOCA0LjE5Mi4yNjlhNC44ODUgNC44ODUgMCAwIDAgMy40MzcgMy40NDRjNy4yNjMgMS45MjYgNy4yNjMgNS45MjIgNy4yNjMgNS45MjJzMCAzLjk5Ni03LjI2MyA1LjkyMmE0Ljg4NSA0Ljg4NSAwIDAgMC0zLjQzNyAzLjQ0NEMxMy4xNDUgMTkuMTA4IDExLjk4NiAxOS4xMTYgMTEuOTg2IDE5LjExNnMtMS4xNi4wMDgtNC4xOTItLjI2OWE0Ljg4NSA0Ljg4NSAwIDAgMC0zLjQzNy0zLjQ0NEMtMi44ODcgMTMuNDgxLTIuODg3IDkuNDg1LTIuODg3IDkuNDg1czAtMy45OTYgNy4yNjMtNS45MjJ6TTkuNjQ0IDUuODd2Ny4zNzJsNy4wMDQtMy42ODZ6IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyLjg4NyAyLjQ0MikiLz48L3N2Zz4=" },
        { title: "Facebook", type: "svg", file: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzE4NzdmMiI+PHBhdGggZD0iTTI0IDEyLjA3M2MwLTYuNjI3LTUuMzczLTEyLTEyLTEycy0xMiA1LjM3My0xMiAxMmMwIDUuOTkgNC4zODggMTAuOTU0IDEwLjEyNSAxMS44NTR2LTguMzg1SDcuMDc4di0zLjQ3aDMuMDQ3di0zLjYyMmMwLTMuMDA3IDEuNzkxLTQuNjY5IDEuNDMzLTQuNjY5IDEuMzEyIDAgMi42ODYuMTE0IDIuNjg2LjExNHYyLjk1M2gtMS41MTNjLTEuNDkxIDAtMS45NTMuOTIyLTEuOTUzIDEuODc0djIuMjUwaDMuMzI4bC0uNTMyIDMuNDdoLTIuNzk2djguMzg1QzE5LjYxMiAyMy4wMjcgMjQgMTguMDYyIDI0IDEyLjA3M3oiLz48L3N2Zz4=" },
        { title: "TikTok", type: "svg", file: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzAwMDAwMCI+PHBhdGggZD0iTTEyLjU1NSAwaDIuMTM4QzE0LjY5MyA0LjMzNSAxOC4xNzQgNy4wMDYgMjQgNy4wOXYzLjU3NWMtMy45OTEuMDQ2LTcuMzU2LTIuNDUtOC44MjItNS42NDZ2MTIuNDkxYy4wNDggNC44OTQtMy42MzggOC44MDMtOC41MTEgOC40ODItMy45NjEtLjI2MS03LjA4NS0zLjY0Ni02Ljk2NS03LjYwNy4xMi0zLjk1NyAzLjQ5MS03LjA5IDcuNDYxLTYuOTl2My42MDVjLTIuMDEzLjAwOC0zLjY2NSAxLjU4OS0zLjgwOSAzLjU5NS0uMTQ1IDIuMDEgMS4zNDUgMy43NTUgMy4zNTEgMy44OTQgMi4wMDYuMTM5IDMuNzI3LTEuMzgzIDMuNzI3LTMuMzkxVjB6IiBmaWxsPSIjZmZmZmZmIi8+PC9zdmc+" }
      ]
    },
    {
      "name": "Shapes",
      "items": [
        { title: "Circle", type: "shape", style: "fill", shape: "circle" },
        { title: "Square", type: "shape", style: "rounded", shape: "rounded-square" },
        { title: "Triangle", type: "shape", style: "sharp", shape: "triangle" }
      ]
    },
    {
      "name": "Stickers",
      "items": [
        { title: "Sale Tag", type: "svg", file: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgNTAiPjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iNTAiIGZpbGw9IiNlZjQ0NDQiIHJ4PSIxMCIgLz48dGV4dCB4PSI1MCIgeT0iMzUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjMwIiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlNBTEU8L3RleHQ+PC9zdmc+" },
        { title: "New Badge", type: "svg", file: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MCA1MCI+PGNpcmNsZSBjeD0iMjUiIGN5PSIyNSIgcj0iMjUiIGZpbGw9IiM4NGNjMTYiIC8+PHRleHQgeD0iMjUiIHk9IjMzIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiIGZpbGw9ImJsYWNrIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5ORVc8L3RleHQ+PC9zdmc+" }
      ]
    }
  ]
};

export const Editor: React.FC<EditorProps> = ({ tool, onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [elements, setElements] = useState<DesignElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 600 });
  const [ideas, setIdeas] = useState<string[]>([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  
  // Tabs State: 'editor' or 'library'
  const [activeTab, setActiveTab] = useState<'editor' | 'library'>('editor');

  // Voice & Translate States
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [voiceLang, setVoiceLang] = useState('ur-PK'); // Default to Urdu/Roman Urdu
  
  // Interaction States
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    switch (tool) {
      case ToolType.THUMBNAIL:
      case ToolType.FACEBOOK:
      case ToolType.LINKEDIN:
        setCanvasSize({ width: 800, height: 450 }); // 16:9
        break;
      case ToolType.TIKTOK:
        setCanvasSize({ width: 450, height: 800 }); // 9:16
        break;
      default:
        setCanvasSize({ width: 600, height: 600 }); // 1:1
        break;
    }
  }, [tool]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Background
    if (bgImage) {
      const img = new Image();
      img.src = bgImage;
      if (img.complete) {
         ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      } else {
         img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
    } else {
      ctx.fillStyle = '#0f172a'; // Dark Slate
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Grid Pattern on empty canvas
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for(let x=0; x<canvas.width; x+=gridSize) {
          ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for(let y=0; y<canvas.height; y+=gridSize) {
          ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Placeholder text if empty
      if (elements.length === 0) {
          ctx.fillStyle = '#334155';
          ctx.font = 'bold 20px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Start creating...', canvas.width / 2, canvas.height / 2);
      }
    }

    // Draw Elements
    elements.forEach(el => {
      ctx.save();
      
      // Apply Shadows if any
      if (el.shadowBlur || el.shadowColor) {
          ctx.shadowColor = el.shadowColor || 'transparent';
          ctx.shadowBlur = el.shadowBlur || 0;
          ctx.shadowOffsetX = el.shadowOffsetX || 0;
          ctx.shadowOffsetY = el.shadowOffsetY || 0;
      }

      if (el.type === 'text' && el.content) {
          // ensure fontFamily has a fallback if missing
          const font = el.fontFamily || 'Outfit, sans-serif';
          ctx.font = `${el.fontSize}px ${font}`;
          ctx.fillStyle = el.color || '#ffffff';
          ctx.fillText(el.content, el.x, el.y);
      } else if (el.type === 'image' && el.imageSrc) {
          const img = new Image();
          img.src = el.imageSrc;
          if (img.complete) {
              ctx.drawImage(img, el.x, el.y, el.width || 100, el.height || 100);
          } else {
              img.onload = () => drawCanvas(); 
          }
      } else if (el.type === 'shape' && el.shapeType) {
          ctx.fillStyle = el.color || '#84cc16';
          const w = el.width || 100;
          const h = el.height || 100;
          
          ctx.beginPath();
          if (el.shapeType === 'circle') {
              ctx.arc(el.x + w/2, el.y + h/2, w/2, 0, Math.PI * 2);
          } else if (el.shapeType === 'rounded-square') {
              // Rounded Rect
              const r = 10;
              ctx.moveTo(el.x+r, el.y);
              ctx.arcTo(el.x+w, el.y, el.x+w, el.y+h, r);
              ctx.arcTo(el.x+w, el.y+h, el.x, el.y+h, r);
              ctx.arcTo(el.x, el.y+h, el.x, el.y, r);
              ctx.arcTo(el.x, el.y, el.x+w, el.y, r);
          } else if (el.shapeType === 'triangle') {
              ctx.moveTo(el.x + w/2, el.y);
              ctx.lineTo(el.x + w, el.y + h);
              ctx.lineTo(el.x, el.y + h);
              ctx.closePath();
          } else {
              // Default square
              ctx.rect(el.x, el.y, w, h);
          }
          ctx.fill();
      }
      
      ctx.restore(); // Restore context to remove shadow for UI controls

      // Selection UI
      if (el.id === selectedElementId) {
        ctx.strokeStyle = '#84cc16'; // Parrot Green
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        
        let width = 0;
        let height = 0;
        let x = el.x;
        let y = el.y;

        if (el.type === 'text' && el.content) {
            const metrics = ctx.measureText(el.content);
            width = metrics.width + 10;
            height = el.fontSize || 20;
            x = el.x - 5;
            y = el.y - height;
            ctx.strokeRect(x, y, width, height + 10);
        } else if ((el.type === 'image' || el.type === 'shape') && el.width && el.height) {
            width = el.width;
            height = el.height;
            ctx.strokeRect(x, y, width, height);
            
            ctx.setLineDash([]); // Reset dash for handles

            // --- Draw Resize Handle (Bottom Right) ---
            const handleSize = 12;
            ctx.fillStyle = '#84cc16';
            ctx.fillRect(x + width - handleSize/2, y + height - handleSize/2, handleSize, handleSize);
            
            // Draw diagonal arrow visual
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x + width - 3, y + height - 3);
            ctx.lineTo(x + width + 3, y + height + 3);
            ctx.moveTo(x + width + 3, y + height + 3);
            ctx.lineTo(x + width, y + height + 3);
            ctx.moveTo(x + width + 3, y + height + 3);
            ctx.lineTo(x + width + 3, y + height);
            ctx.stroke();

            // --- Draw Delete Handle (Top Right) ---
            const deleteSize = 20;
            ctx.fillStyle = '#ef4444'; // Red
            ctx.beginPath();
            ctx.arc(x + width, y, deleteSize / 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw 'X'
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const dOffset = 3;
            ctx.moveTo(x + width - dOffset, y - dOffset);
            ctx.lineTo(x + width + dOffset, y + dOffset);
            ctx.moveTo(x + width + dOffset, y - dOffset);
            ctx.lineTo(x + width - dOffset, y + dOffset);
            ctx.stroke();
        }
        
        ctx.setLineDash([]);
      }
    });
  }, [bgImage, elements, selectedElementId]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas, elements]);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setLoadingIdeas(true);
    try {
      const [image, generatedIdeas] = await Promise.all([
          generateDesignImage(prompt, tool),
          generateCreativeIdeas(prompt)
      ]);
      setBgImage(image);
      setIdeas(generatedIdeas);
    } catch (error) {
      alert("Something went wrong with the AI generation. Please check your API key.");
    } finally {
      setIsGenerating(false);
      setLoadingIdeas(false);
    }
  };

  const addText = (text: string = "New Text") => {
    const newElement: DesignElement = {
      id: Date.now().toString() + Math.random().toString(),
      type: 'text',
      content: text,
      x: canvasSize.width / 2 - 50,
      y: canvasSize.height / 2,
      fontSize: 40,
      color: '#ffffff',
      fontFamily: 'Outfit, sans-serif'
    };
    setElements(prev => [...prev, newElement]);
    setSelectedElementId(newElement.id);
  };

  const handleLibraryItemClick = (item: any) => {
    if (item.type === 'effect') {
        if (!selectedElementId) {
            alert("Please select an element first to apply an effect.");
            return;
        }
        updateSelectedElement('shadowBlur', item.blur);
        updateSelectedElement('shadowColor', item.color);
        updateSelectedElement('shadowOffsetX', item.offX);
        updateSelectedElement('shadowOffsetY', item.offY);
        return;
    }

    let newElement: DesignElement = {
        id: Date.now().toString() + Math.random().toString(),
        type: 'image', // Default fallback
        x: canvasSize.width / 2 - 50,
        y: canvasSize.height / 2 - 50,
        width: 100,
        height: 100,
    };

    if (item.type === 'svg') {
        newElement.type = 'image';
        newElement.imageSrc = item.file;
    } else if (item.type === 'shape') {
        newElement.type = 'shape';
        newElement.shapeType = item.shape;
        newElement.color = '#84cc16'; // Default parrot green for shapes
    }

    setElements(prev => [...prev, newElement]);
    setSelectedElementId(newElement.id);
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Google Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLang; 
    recognition.continuous = true; 
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const lastIndex = event.results.length - 1;
      const transcript = event.results[lastIndex][0].transcript;
      if (transcript && transcript.trim()) {
        addText(transcript.trim());
      }
    };
    
    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      if (event.error === 'not-allowed') {
        alert("Microphone permission denied. Please allow access in your browser settings.");
      }
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleTranslate = async () => {
    const el = getSelectedElement();
    if (!el || el.type !== 'text' || !el.content) return;

    setIsTranslating(true);
    const translated = await translateText(el.content);
    updateSelectedElement('content', translated);
    setIsTranslating(false);
  };

  const handleImageRequest = () => setShowPermissionModal(true);

  const confirmImagePermission = () => {
      setShowPermissionModal(false);
      if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          const result = event.target?.result as string;
          if (result) {
              const img = new Image();
              img.onload = () => {
                  const aspectRatio = img.width / img.height;
                  let newWidth = 200;
                  let newHeight = 200 / aspectRatio;
                  
                  const newElement: DesignElement = {
                      id: Date.now().toString(),
                      type: 'image',
                      imageSrc: result,
                      x: canvasSize.width / 2 - newWidth / 2,
                      y: canvasSize.height / 2 - newHeight / 2,
                      width: newWidth,
                      height: newHeight
                  };
                  setElements(prev => [...prev, newElement]);
                  setSelectedElementId(newElement.id);
              }
              img.src = result;
          }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
  };

  const updateSelectedElement = (key: keyof DesignElement, value: any) => {
    if (!selectedElementId) return;
    setElements(elements.map(el => el.id === selectedElementId ? { ...el, [key]: value } : el));
  };

  const playVoice = () => {
    if (!selectedElementId) return;
    const el = elements.find(e => e.id === selectedElementId);
    if (el && el.type === 'text' && el.content) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(el.content);
        utterance.lang = voiceLang; 
        window.speechSynthesis.speak(utterance);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `pixaura-design-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
    
    if (selectedElementId) {
        const selectedEl = elements.find(el => el.id === selectedElementId);
        if (selectedEl && (selectedEl.type === 'image' || selectedEl.type === 'shape') && selectedEl.width && selectedEl.height) {
             // Delete Handle
             const delX = selectedEl.x + selectedEl.width;
             const delY = selectedEl.y;
             if (Math.hypot(mouseX - delX, mouseY - delY) < 15) {
                 setElements(elements.filter(el => el.id !== selectedElementId));
                 setSelectedElementId(null);
                 return;
             }
             // Resize Handle
             const resX = selectedEl.x + selectedEl.width;
             const resY = selectedEl.y + selectedEl.height;
             if (Math.abs(mouseX - resX) < 15 && Math.abs(mouseY - resY) < 15) {
                 setIsResizing(true);
                 setIsDragging(false);
                 return;
             }
        }
    }

    const ctx = canvas.getContext('2d');
    if(!ctx) return;

    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (el.type === 'text' && el.content) {
            const font = el.fontFamily || 'Outfit, sans-serif';
            ctx.font = `${el.fontSize}px ${font}`;
            const metrics = ctx.measureText(el.content);
            const h = el.fontSize || 20;
            if (mouseX >= el.x && mouseX <= el.x + metrics.width && mouseY >= el.y - h && mouseY <= el.y) {
                setSelectedElementId(el.id);
                setIsDragging(true);
                setDragOffset({ x: mouseX - el.x, y: mouseY - el.y });
                return;
            }
        } else if ((el.type === 'image' || el.type === 'shape') && el.width && el.height) {
            if (mouseX >= el.x && mouseX <= el.x + el.width && mouseY >= el.y && mouseY <= el.y + el.height) {
                setSelectedElementId(el.id);
                setIsDragging(true);
                setDragOffset({ x: mouseX - el.x, y: mouseY - el.y });
                return;
            }
        }
    }
    setSelectedElementId(null);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

    if (isResizing && selectedElementId) {
        setElements(prev => prev.map(el => {
            if (el.id === selectedElementId && (el.type === 'image' || el.type === 'shape')) {
                const newWidth = Math.max(30, mouseX - el.x);
                const newHeight = Math.max(30, mouseY - el.y);
                return { ...el, width: newWidth, height: newHeight };
            }
            return el;
        }));
        return;
    }

    if (isDragging && selectedElementId) {
        setElements(prev => prev.map(el => {
            if (el.id === selectedElementId) {
                return { ...el, x: mouseX - dragOffset.x, y: mouseY - dragOffset.y };
            }
            return el;
        }));
    }
  };

  const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
  };

  const getSelectedElement = () => elements.find(e => e.id === selectedElementId);

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] md:flex-row overflow-hidden bg-black relative">
      
      {/* Permission Modal */}
      {showPermissionModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="glass-card max-w-sm w-full p-6 rounded-2xl border border-lime-500/30 shadow-[0_0_50px_rgba(132,204,22,0.2)] animate-fade-in-up">
                  <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-lime-500/20 text-lime-400 flex items-center justify-center mb-4">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">Access Gallery?</h3>
                      <p className="text-slate-400 text-sm mb-6">
                          "Allow access to photos/gallery?" <br/>
                          We need permission to upload your images to the design canvas.
                      </p>
                      <div className="flex gap-3 w-full">
                          <button 
                              onClick={() => setShowPermissionModal(false)}
                              className="flex-1 py-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors text-sm font-medium"
                          >
                              Deny
                          </button>
                          <button 
                              onClick={confirmImagePermission}
                              className="flex-1 py-2 rounded-lg bg-lime-500 hover:bg-lime-400 text-black font-bold shadow-lg shadow-lime-500/20 transition-all text-sm"
                          >
                              Allow Access
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Hidden File Input */}
      <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange}
      />

      {/* Sidebar */}
      <div className="w-full md:w-80 bg-black border-r border-white/10 flex flex-col p-4 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
             <button onClick={onBack} className="flex items-center text-slate-400 hover:text-lime-400 text-sm font-medium transition-colors">
                ← Back
             </button>
             <div className="flex gap-1 bg-slate-900 rounded-lg p-1">
                 <button 
                    onClick={() => setActiveTab('editor')}
                    className={`text-xs px-3 py-1 rounded-md transition-all ${activeTab === 'editor' ? 'bg-lime-500 text-black font-bold' : 'text-slate-400 hover:text-white'}`}
                 >
                    Editor
                 </button>
                 <button 
                    onClick={() => setActiveTab('library')}
                    className={`text-xs px-3 py-1 rounded-md transition-all ${activeTab === 'library' ? 'bg-lime-500 text-black font-bold' : 'text-slate-400 hover:text-white'}`}
                 >
                    Elements
                 </button>
             </div>
        </div>

        {activeTab === 'editor' && (
            <>
                <div className="mb-8">
                    <h3 className="text-lime-400 font-bold mb-2 uppercase text-xs tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
                        AI Generator (Backgrounds)
                    </h3>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={`Describe your background...`}
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-lg p-3 text-white text-sm focus:border-lime-500 focus:ring-1 focus:ring-lime-500 outline-none resize-none h-20 placeholder:text-slate-600"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className={`mt-3 w-full py-2.5 rounded-lg font-bold text-sm transition-all ${
                            isGenerating ? 'bg-slate-800 text-slate-500' : 'bg-lime-600 hover:bg-lime-500 text-white shadow-[0_0_15px_rgba(132,204,22,0.3)]'
                        }`}
                    >
                        {isGenerating ? 'Processing...' : '✨ Generate Background'}
                    </button>
                </div>

                {ideas.length > 0 && (
                <div className="mb-8">
                    <h3 className="text-slate-500 font-bold mb-2 uppercase text-[10px] tracking-widest">AI Suggestions</h3>
                    <div className="flex flex-col gap-2">
                        {ideas.map((idea, idx) => (
                            <button 
                                key={idx}
                                onClick={() => addText(idea)}
                                className="text-left text-xs bg-slate-900 p-2 rounded border border-slate-800 hover:border-lime-500/50 text-slate-300 hover:text-white transition-colors"
                            >
                                + "{idea}"
                            </button>
                        ))}
                    </div>
                </div>
                )}

                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lime-400 font-bold uppercase text-xs tracking-wider">Editor Tools</h3>
                        <select 
                            value={voiceLang}
                            onChange={(e) => setVoiceLang(e.target.value)}
                            className="bg-slate-900 border border-slate-700 text-slate-300 text-[10px] rounded px-2 py-1 outline-none focus:border-lime-500 cursor-pointer"
                        >
                            <option value="en-US">English (US)</option>
                            <option value="ur-PK">Urdu / Roman</option>
                        </select>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        <button onClick={() => addText()} className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-white py-3 rounded flex flex-col items-center justify-center gap-1 transition-colors group">
                            <span className="text-lg">T</span>
                            <span className="text-[10px] text-slate-400 group-hover:text-white">Add Text</span>
                        </button>
                        <button 
                            onClick={toggleVoiceInput} 
                            className={`bg-slate-900 border border-slate-800 hover:border-slate-700 text-white py-3 rounded flex flex-col items-center justify-center gap-1 transition-all group ${isListening ? 'border-lime-500 bg-lime-500/10 shadow-[0_0_10px_rgba(132,204,22,0.3)]' : ''}`}
                        >
                            {isListening ? (
                                <div className="w-8 h-5 flex items-end justify-center">
                                    <div className="voice-wave-custom"></div>
                                </div>
                            ) : (
                                <span className="text-lg">🎙</span>
                            )}
                            <span className={`text-[10px] ${isListening ? 'text-lime-400 font-bold' : 'text-slate-400 group-hover:text-white'}`}>
                                {isListening ? 'Stop' : 'Voice Input'}
                            </span>
                        </button>
                        <button onClick={handleImageRequest} className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-white py-3 rounded flex flex-col items-center justify-center gap-1 transition-colors group">
                            <svg className="w-5 h-5 text-slate-400 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <span className="text-[10px] text-slate-400 group-hover:text-white">Add Photo</span>
                        </button>
                    </div>
                    
                    {selectedElementId && getSelectedElement() && (
                        <div className="bg-slate-900/80 p-4 rounded-xl border border-lime-500/20 shadow-lg">
                            <p className="text-[10px] text-lime-400 uppercase tracking-widest mb-2 font-bold">
                                Edit {getSelectedElement()?.type} Layer
                            </p>
                            
                            {getSelectedElement()?.type === 'text' && (
                                <>
                                    <textarea 
                                        value={getSelectedElement()?.content || ''}
                                        onChange={(e) => updateSelectedElement('content', e.target.value)}
                                        className="w-full bg-black border border-slate-700 rounded p-2 text-sm text-white mb-3 focus:border-lime-500 outline-none resize-none h-16"
                                    />
                                    
                                    <div className="mb-3">
                                        <label className="text-[10px] text-slate-500 mb-1 block">Font Family</label>
                                        <select 
                                            value={getSelectedElement()?.fontFamily || 'Outfit, sans-serif'}
                                            onChange={(e) => updateSelectedElement('fontFamily', e.target.value)}
                                            className="w-full bg-black border border-slate-700 rounded p-2 text-sm text-white focus:border-lime-500 outline-none"
                                        >
                                            {fontOptions.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex gap-2 mb-3">
                                        <input 
                                            type="color" 
                                            value={getSelectedElement()?.color || '#ffffff'}
                                            onChange={(e) => updateSelectedElement('color', e.target.value)}
                                            className="bg-transparent h-8 w-8 cursor-pointer rounded overflow-hidden flex-shrink-0"
                                        />
                                        <input 
                                            type="number" 
                                            value={getSelectedElement()?.fontSize || 20}
                                            onChange={(e) => updateSelectedElement('fontSize', parseInt(e.target.value))}
                                            className="w-full bg-black border border-slate-700 rounded p-1 text-sm text-white focus:border-lime-500 outline-none"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            onClick={playVoice}
                                            className="w-full bg-slate-800 hover:bg-slate-700 text-lime-400 text-xs py-2 mb-2 rounded border border-lime-500/30 transition-colors flex items-center justify-center gap-2"
                                        >
                                            🔊 Speak
                                        </button>
                                        <button 
                                            onClick={handleTranslate}
                                            disabled={isTranslating}
                                            className="w-full bg-slate-800 hover:bg-slate-700 text-lime-400 text-xs py-2 mb-2 rounded border border-lime-500/30 transition-colors flex items-center justify-center gap-2"
                                        >
                                            {isTranslating ? '...' : '🌐 Translate'}
                                        </button>
                                    </div>
                                </>
                            )}

                            {(getSelectedElement()?.type === 'image' || getSelectedElement()?.type === 'shape') && (
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                    {getSelectedElement()?.type === 'shape' && (
                                        <div className="col-span-2 mb-2">
                                            <label className="text-[10px] text-slate-500">Color</label>
                                            <div className="flex gap-2 items-center">
                                                <input 
                                                    type="color" 
                                                    value={getSelectedElement()?.color || '#84cc16'}
                                                    onChange={(e) => updateSelectedElement('color', e.target.value)}
                                                    className="bg-transparent h-8 w-full cursor-pointer rounded overflow-hidden"
                                                />
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        <label className="text-[10px] text-slate-500">Width</label>
                                        <input 
                                            type="number" 
                                            value={getSelectedElement()?.width || 100}
                                            onChange={(e) => updateSelectedElement('width', parseInt(e.target.value))}
                                            className="w-full bg-black border border-slate-700 rounded p-1 text-sm text-white focus:border-lime-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-slate-500">Height</label>
                                        <input 
                                            type="number" 
                                            value={getSelectedElement()?.height || 100}
                                            onChange={(e) => updateSelectedElement('height', parseInt(e.target.value))}
                                            className="w-full bg-black border border-slate-700 rounded p-1 text-sm text-white focus:border-lime-500 outline-none"
                                        />
                                    </div>
                                </div>
                            )}

                            <button 
                                onClick={() => {
                                    setElements(elements.filter(e => e.id !== selectedElementId));
                                    setSelectedElementId(null);
                                }}
                                className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs py-2 rounded border border-red-500/20 transition-colors mt-2"
                            >
                                Remove Layer
                            </button>
                        </div>
                    )}
                </div>
            </>
        )}

        {activeTab === 'library' && (
            <div className="space-y-6 pb-20">
                {ELEMENTS_LIBRARY.categories.map((cat, idx) => (
                    <div key={idx}>
                        <h4 className="text-lime-400 font-bold text-xs uppercase tracking-wider mb-3 border-b border-lime-500/20 pb-1">
                            {cat.name}
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                            {cat.items.map((item, itemIdx) => (
                                <button
                                    key={itemIdx}
                                    onClick={() => handleLibraryItemClick(item)}
                                    className="aspect-square bg-slate-900 rounded-lg border border-slate-800 hover:border-lime-500 hover:bg-slate-800 transition-all flex flex-col items-center justify-center gap-1 group relative overflow-hidden"
                                    title={item.title}
                                >
                                    {item.type === 'svg' && (
                                        <img src={item.file} alt={item.title} className="w-8 h-8 opacity-80 group-hover:opacity-100 transition-opacity" />
                                    )}
                                    {item.type === 'shape' && (
                                        <div className={`w-8 h-8 bg-slate-400 group-hover:bg-white transition-colors 
                                            ${item.shape === 'circle' ? 'rounded-full' : ''}
                                            ${item.shape === 'rounded-square' ? 'rounded-md' : ''}
                                            ${item.shape === 'triangle' ? 'clip-path-triangle' : ''}
                                        `}></div>
                                    )}
                                     {item.type === 'effect' && (
                                         <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 group-hover:border-lime-400 shadow-sm"></div>
                                    )}
                                    <span className="text-[8px] text-slate-500 group-hover:text-white truncate w-full px-1 text-center">{item.title}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

      {/* Main Area */}
      <div className="flex-1 bg-[#050505] flex flex-col items-center justify-center p-8 relative">
        <div className="absolute inset-0 tech-grid opacity-30 pointer-events-none"></div>
        <div className="absolute top-4 right-4 z-10">
             <button 
                onClick={handleDownload}
                className="bg-white text-black px-6 py-2 rounded-full font-bold text-sm hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
                Download HD ⬇
            </button>
        </div>

        <div className="relative shadow-2xl shadow-lime-500/10 border border-slate-800 rounded-sm overflow-hidden z-0">
             <canvas
                ref={canvasRef}
                width={canvasSize.width}
                height={canvasSize.height}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="bg-slate-900 cursor-crosshair max-w-full max-h-[75vh] w-auto h-auto"
                style={{ aspectRatio: `${canvasSize.width}/${canvasSize.height}` }}
             />
             {isGenerating && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                    <div className="w-12 h-12 border-4 border-lime-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="animate-pulse text-lime-400 font-mono text-sm">GENERATING_ASSETS...</p>
                </div>
             )}
        </div>
        
        <p className="mt-6 text-slate-600 text-xs font-mono tracking-widest">
            {tool.toUpperCase()} MODE &bull; {canvasSize.width}X{canvasSize.height}PX &bull; {elements.length} LAYERS
        </p>
      </div>
    </div>
  );
};
