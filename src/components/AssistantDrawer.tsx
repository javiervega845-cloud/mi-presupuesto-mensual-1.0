import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Bot, User, Loader2, AlertCircle, Image as ImageIcon, Mic, StopCircle, Paperclip, CheckCircle2 } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
  isFunctionCall?: boolean;
  image?: string;
  audio?: string;
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (data: { amount: number; date: string; description: string; category: string }) => void;
  userName: string;
  availableBalance: number;
}

export function AssistantDrawer({ isOpen, onClose, onRegisterExpense, userName, availableBalance }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: `¡Hola ${userName}! Soy tu asistente de Mi Presupuesto. ¿En qué puedo ayudarte hoy? Puedes escribirme, subir un ticket o enviarme una nota de voz.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<string | null>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].role === 'model') {
        return [{ role: 'model', text: `¡Hola ${userName}! Soy tu asistente de Mi Presupuesto. ¿En qué puedo ayudarte hoy? Puedes escribirme, subir un ticket o enviarme una nota de voz.` }];
      }
      return prev;
    });
  }, [userName]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    processFile(file);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (file.type.startsWith('image/')) {
        setSelectedImage(base64);
        setRecordedAudio(null);
      } else if (file.type.startsWith('audio/')) {
        setRecordedAudio(base64);
        setSelectedImage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = (event) => {
          setRecordedAudio(event.target?.result as string);
          setSelectedImage(null);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error starting recording:', err);
      setError('No se pudo acceder al micrófono.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage && !recordedAudio) || isLoading) return;

    const userMessageText = input.trim() || (selectedImage ? "He subido una imagen" : "He enviado un audio");
    const currentInput = input;
    const currentImage = selectedImage;
    const currentAudio = recordedAudio;

    setInput('');
    setSelectedImage(null);
    setRecordedAudio(null);
    setError(null);
    
    setMessages(prev => [...prev, { 
      role: 'user', 
      text: userMessageText,
      image: currentImage || undefined,
      audio: currentAudio || undefined
    }]);
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => {
        const parts: any[] = [{ text: m.text }];
        if (m.image) {
          parts.push({
            inlineData: {
              data: m.image.split(',')[1],
              mimeType: 'image/jpeg'
            }
          });
        }
        if (m.audio) {
          parts.push({
            inlineData: {
              data: m.audio.split(',')[1],
              mimeType: 'audio/webm'
            }
          });
        }
        return { role: m.role, parts };
      });
      
      // Add context and current message
      const contextText = `[CONTEXTO: Fecha actual: ${new Date().toLocaleDateString()}, Usuario: ${userName}, Saldo disponible: $${availableBalance.toLocaleString()} COP]`;
      
      const currentParts: any[] = [{ text: `${contextText} ${userMessageText}` }];
      if (currentImage) {
        currentParts.push({
          inlineData: {
            data: currentImage.split(',')[1],
            mimeType: 'image/jpeg'
          }
        });
      }
      if (currentAudio) {
        currentParts.push({
          inlineData: {
            data: currentAudio.split(',')[1],
            mimeType: 'audio/webm'
          }
        });
      }

      chatHistory.push({ role: 'user', parts: currentParts });

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.status === 503) {
          throw new Error('El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.');
        } else if (data.status === 429) {
          throw new Error('He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.');
        } else {
          throw new Error(data.error || 'Ocurrió un error al procesar tu mensaje.');
        }
      }

      const { text, functionCalls } = data;

      if (text) {
        setMessages(prev => [...prev, { role: 'model', text }]);
      }

      if (functionCalls && functionCalls.length > 0) {
        for (const call of functionCalls) {
          if (call.name === 'registerExpense') {
            const { amount, date, description, category } = call.args;
            onRegisterExpense({ amount, date, description, category });
            setMessages(prev => [...prev, { 
              role: 'model', 
              text: `✅ ¡Listo, ${userName}! He guardado tu gasto: ${description} por $${amount.toLocaleString()} en ${category}.`,
              isFunctionCall: true
            }]);
          }
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-[#0D0F14] border-l border-slate-200 dark:border-slate-800 shadow-2xl z-[70] flex flex-col transition-colors duration-200"
          >
            {/* Drag Overlay */}
            <AnimatePresence>
              {isDragging && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-blue-600/10 backdrop-blur-[2px] border-2 border-dashed border-blue-500/50 m-4 rounded-2xl z-[80] flex flex-col items-center justify-center text-blue-500 dark:text-blue-400 gap-4 pointer-events-none"
                >
                  <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/20">
                    <Paperclip className="w-10 h-10 animate-bounce" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-black uppercase tracking-widest">Suelta el archivo</p>
                    <p className="text-xs font-medium text-blue-500/70 dark:text-blue-400/70">Para registrar el gasto automáticamente</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {/* Header */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-slate-900 dark:text-white font-bold">Asistente AI</h3>
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">Multimodal • Voz • Imagen</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-600 text-white dark:bg-slate-800 dark:text-slate-300' : 'bg-blue-600/15 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400'}`}>
                      {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-blue-600 dark:bg-slate-800 text-white rounded-tr-none' 
                          : msg.isFunctionCall 
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 rounded-tl-none'
                            : 'bg-slate-100 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-tl-none'
                      }`}>
                        {msg.text}
                      </div>
                      {msg.image && (
                        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                          <img src={msg.image} alt="Upload" className="w-full max-h-48 object-cover" />
                        </div>
                      )}
                      {msg.audio && (
                        <div className="bg-slate-100 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-200 dark:border-slate-700/50">
                          <audio src={msg.audio} controls className="w-full h-8" />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-3 items-center text-slate-500 bg-slate-100 dark:bg-slate-900/30 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800/50">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-xs font-medium">Asistente analizando...</span>
                  </div>
                </div>
              )}
              {error && (
                <div className="flex justify-center p-4">
                  <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-start gap-3 w-full">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-medium leading-relaxed">{error}</p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Preview Areas */}
            <AnimatePresence>
              {(selectedImage || recordedAudio) && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <div className="relative inline-block">
                    {selectedImage && (
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 shadow-xl">
                        <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => setSelectedImage(null)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-lg"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    {recordedAudio && (
                      <div className="flex items-center gap-3 bg-blue-600/10 p-3 rounded-xl border border-blue-500/20">
                        <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-xs text-blue-700 dark:text-blue-300 font-medium italic">Audio listo para enviar</span>
                        <button 
                          onClick={() => setRecordedAudio(null)}
                          className="bg-red-500/20 text-red-600 dark:text-red-400 rounded-full p-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Area */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/30">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all border border-slate-200 dark:border-slate-700/50"
                    title="Subir ticket o imagen"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileSelect} 
                    accept="image/*,audio/*" 
                    className="hidden" 
                  />
                  
                  <button 
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`p-2.5 rounded-xl transition-all border ${
                      isRecording 
                        ? 'bg-red-500/20 text-red-500 border-red-500/50 animate-pulse' 
                        : 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-slate-700/50'
                    }`}
                    title={isRecording ? 'Detener grabación' : 'Grabar nota de voz'}
                  >
                    {isRecording ? <StopCircle className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>

                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                      placeholder="Escribe un mensaje..."
                      disabled={isLoading}
                      className="w-full bg-white dark:bg-[#0D0F14] border border-slate-300 dark:border-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl py-2.5 pl-4 pr-10 text-slate-900 dark:text-white text-sm transition-all outline-none disabled:opacity-50"
                    />
                    <button
                      onClick={handleSend}
                      disabled={isLoading || (!input.trim() && !selectedImage && !recordedAudio)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all disabled:opacity-50 shadow-lg shadow-blue-600/20"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-600 text-center font-medium uppercase tracking-wider">
                  Analizando tickets, recibos y notas de voz con Gemini Multimodal
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
