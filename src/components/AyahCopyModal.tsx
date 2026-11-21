import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Share2,
  FileText,
  AlignRight,
  Sparkles,
  Link,
  BookOpen,
  Image,
  Download,
  Palette
} from 'lucide-react';
import { cleanTajweedString } from '../services/tajweedParser';

export interface AyahCopyTarget {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  textUthmani: string;
  textTajweed?: string;
}

interface AyahCopyModalProps {
  isOpen: boolean;
  onClose: () => void;
  target: AyahCopyTarget | null;
}

type CardThemeId = 'emerald' | 'cream' | 'navy' | 'dark';

export const AyahCopyModal: React.FC<AyahCopyModalProps> = ({
  isOpen,
  onClose,
  target
}) => {
  if (!isOpen || !target) return null;

  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedImageTheme, setSelectedImageTheme] = useState<CardThemeId>('emerald');
  const [isCopyingImage, setIsCopyingImage] = useState<boolean>(false);
  const [imageCopiedToast, setImageCopiedToast] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Clean raw Quran text from any tajweed markup
  const cleanUthmani = target.textTajweed
    ? cleanTajweedString(target.textTajweed)
    : target.textUthmani;

  // Simple text without diacritics/tashkeel
  const simpleText = cleanUthmani
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/ٱ/g, 'ا')
    .trim();

  // Web app URL
  const shareUrl = `${window.location.origin}/?surah=${target.surahNumber}&ayah=${target.ayahNumber}`;

  // Formats definition
  const copyFormats = [
    {
      id: 'uthmani_with_brackets',
      title: 'النموذج القرآني الكامل (للمشاركة والرسائل)',
      description: 'بالرسم العثماني المشكول مع أقواس الآيات الكريمة واسم السورة ورقم الآية.',
      badge: 'الأكثر استخداماً ⭐',
      icon: BookOpen,
      text: `﴿ ${cleanUthmani} ﴾ [${target.surahName}: ${target.ayahNumber}]`
    },
    {
      id: 'uthmani_only',
      title: 'نص الآية المشكول فقط',
      description: 'النص القرآني بالتشكيل العثماني دون أقواس ولا اسم السورة (للاقتباس المباشر).',
      badge: 'نص الآية الخالص',
      icon: AlignRight,
      text: cleanUthmani
    },
    {
      id: 'simple_no_tashkeel',
      title: 'النص البسيط بدون تشكيل (إملائي نظيف)',
      description: 'مفيد للبحث أو الإرسال للأجهزة والمنصات التي لا تدعم التشكيل المركب.',
      badge: 'بدون حركات',
      icon: FileText,
      text: `${simpleText} [${target.surahName}: ${target.ayahNumber}]`
    },
    {
      id: 'with_bismillah_header',
      title: 'الآية مع ترويسة السورة الكاملة',
      description: 'تنسيق مركب مع ترويسة واضحة باسم السورة ورقم الآية.',
      badge: 'ترويسة كاملة',
      icon: Sparkles,
      text: `سورة ${target.surahName} (الآية ${target.ayahNumber})\n﴿ ${cleanUthmani} ﴾`
    },
    {
      id: 'with_app_link',
      title: 'الآية مع رابط الاستماع والتسميع المباشر',
      description: 'لمشاركة الآية مع الأصدقاء ليتمكنوا من فتحها وسماعها في منصة «جود».',
      badge: 'رابط مباشر',
      icon: Link,
      text: `﴿ ${cleanUthmani} ﴾ [${target.surahName}: ${target.ayahNumber}]\n\nاستمع إليها وتدرّب على تجويدها في منصة «جود»:\n${shareUrl}`
    }
  ];

  const cardThemes: { id: CardThemeId; label: string; primary: string; accent: string }[] = [
    { id: 'emerald', label: 'الزمردي الملكي', primary: '#0D3B2E', accent: '#C59B4B' },
    { id: 'cream', label: 'الورق العاجي', primary: '#FAF6EE', accent: '#85622C' },
    { id: 'navy', label: 'الكحلي المذهب', primary: '#0F2038', accent: '#C9A84E' },
    { id: 'dark', label: 'السواد الفاخر', primary: '#151515', accent: '#DFCA8E' }
  ];

  // Draw Card to HTML5 Canvas
  const renderCanvasCard = (theme: CardThemeId) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1080;
    canvas.width = width;
    canvas.height = height;

    // Background Gradient & Colors
    let bgGradient: CanvasGradient;
    let textColor = '#FFFFFF';
    let goldColor = '#C59B4B';
    let borderColor = '#DFCA8E';
    let badgeBg = 'rgba(255, 255, 255, 0.12)';
    let footerColor = '#DFCA8E';

    if (theme === 'emerald') {
      bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, '#0D3B2E');
      bgGradient.addColorStop(0.5, '#08281F');
      bgGradient.addColorStop(1, '#051813');
    } else if (theme === 'cream') {
      bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, '#FAF6EE');
      bgGradient.addColorStop(0.5, '#F5EEDB');
      bgGradient.addColorStop(1, '#EDE2C7');
      textColor = '#2A241A';
      goldColor = '#85622C';
      borderColor = '#C59B4B';
      badgeBg = 'rgba(133, 98, 44, 0.12)';
      footerColor = '#6F4F1E';
    } else if (theme === 'navy') {
      bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, '#0F2038');
      bgGradient.addColorStop(0.5, '#0A1526');
      bgGradient.addColorStop(1, '#060D17');
      borderColor = '#E2CA82';
    } else {
      bgGradient = ctx.createLinearGradient(0, 0, width, height);
      bgGradient.addColorStop(0, '#1A1815');
      bgGradient.addColorStop(0.5, '#0D0D0D');
      bgGradient.addColorStop(1, '#000000');
      borderColor = '#C59B4B';
    }

    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Decorative Outer Islamic Frame
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    // Inner subtle thin border
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, width - 104, height - 104);

    // Corner 8-point geometric motifs
    const corners = [
      [52, 52],
      [width - 52, 52],
      [52, height - 52],
      [width - 52, height - 52]
    ];
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = goldColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Top Basmala Header
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 36px "Amiri Quran", "Traditional Arabic", serif';
    ctx.fillStyle = goldColor;
    ctx.fillText('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', width / 2, 130);

    // Divider Line
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 120, 175);
    ctx.lineTo(width / 2 + 120, 175);
    ctx.stroke();

    // Central Quranic Verse
    let fontSize = 48;
    if (cleanUthmani.length > 250) fontSize = 32;
    else if (cleanUthmani.length > 150) fontSize = 38;
    else if (cleanUthmani.length > 80) fontSize = 44;

    ctx.font = `bold ${fontSize}px "Amiri Quran", "Scheherazade New", "Traditional Arabic", serif`;
    ctx.fillStyle = textColor;

    const fullVerseText = `﴿ ${cleanUthmani} ﴾`;
    const maxWidth = width - 180;
    const words = fullVerseText.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine ? `${currentLine} ${words[i]}` : words[i];
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        lines.push(currentLine);
        currentLine = words[i];
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    const lineHeight = fontSize * 1.8;
    const totalTextHeight = lines.length * lineHeight;
    let startY = (height / 2) - (totalTextHeight / 2) + 20;

    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + (idx * lineHeight));
    });

    // Bottom Surah badge
    const badgeY = height - 190;
    const badgeText = `سُورَةُ ${target.surahName} • الْآيَةُ ${target.ayahNumber}`;
    ctx.font = 'bold 28px "Cairo", "IBM Plex Sans Arabic", sans-serif';
    const badgeWidth = ctx.measureText(badgeText).width + 60;
    const badgeHeight = 52;

    ctx.fillStyle = badgeBg;
    ctx.beginPath();
    ctx.roundRect((width - badgeWidth) / 2, badgeY - (badgeHeight / 2), badgeWidth, badgeHeight, 26);
    ctx.fill();
    ctx.strokeStyle = goldColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = goldColor;
    ctx.fillText(badgeText, width / 2, badgeY);

    // Footer Branding
    ctx.font = '20px "Cairo", "IBM Plex Sans Arabic", sans-serif';
    ctx.fillStyle = footerColor;
    ctx.fillText('منصة «جَوْد» لتسميع القرآن وإتقان التجويد', width / 2, height - 90);
  };

  // Re-render canvas whenever tab or theme changes
  useEffect(() => {
    if (activeTab === 'image') {
      // Delay briefly to allow canvas ref attachment
      const t = setTimeout(() => {
        renderCanvasCard(selectedImageTheme);
      }, 50);
      return () => clearTimeout(t);
    }
  }, [activeTab, selectedImageTheme, target]);

  const handleCopyText = async (id: string, text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch (e) {
      console.error('Failed to copy text', e);
    }
  };

  // Copy Canvas Image directly to Clipboard
  const handleCopyImageToClipboard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsCopyingImage(true);
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsCopyingImage(false);
          return;
        }

        try {
          if (navigator.clipboard && (window as any).ClipboardItem) {
            const item = new (window as any).ClipboardItem({ 'image/png': blob });
            await navigator.clipboard.write([item]);
            setImageCopiedToast('تم نسخ صورة الآية إلى الحافظة بنجاح! جاهزة للصق (Ctrl+V)');
          } else {
            // Fallback download if clipboard image write not supported
            handleDownloadImage();
            setImageCopiedToast('تم تحميل صورة الآية إلى جهازك بنجاح');
          }
        } catch (err) {
          console.warn('Clipboard image write not permitted, falling back to download', err);
          handleDownloadImage();
          setImageCopiedToast('تم تحميل صورة الآية إلى جهازك بنجاح');
        } finally {
          setIsCopyingImage(false);
          setTimeout(() => setImageCopiedToast(null), 3000);
        }
      }, 'image/png');
    } catch (e) {
      setIsCopyingImage(false);
      console.error('Failed to export image', e);
    }
  };

  // Download Canvas as PNG
  const handleDownloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `jood-${target.surahName}-${target.ayahNumber}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  // Web Share API for Image
  const handleShareImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `ayah-${target.surahNumber}-${target.ayahNumber}.png`, { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `سورة ${target.surahName} - الآية ${target.ayahNumber}`,
            text: `﴿ ${cleanUthmani} ﴾ [${target.surahName}: ${target.ayahNumber}] - منصة جود`
          });
        } else {
          handleCopyImageToClipboard();
        }
      }, 'image/png');
    } catch (e) {
      console.error('Share failed', e);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fadeIn select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF8F2] dark:bg-[#1C2723] rounded-3xl shadow-2xl border-2 border-[var(--theme-primary,#0D3B2E)] overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Title and Mode Switcher */}
        <div className="px-5 py-3.5 bg-[var(--theme-header-bg,#0D3B2E)] text-white flex items-center justify-between border-b border-[var(--theme-header-border,#08281F)] transition-colors duration-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-[var(--theme-accent-light,#DFCA8E)]">
              {activeTab === 'text' ? <Copy className="w-5 h-5" /> : <Image className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-sans">
                نسخ الآية الكريمة (نص أو بطاقة صورة)
              </h2>
              <p className="text-xs text-white/80">
                سورة {target.surahName} • الآية {target.ayahNumber}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/15 text-white/90 hover:text-white transition-colors cursor-pointer"
            title="إغلاق النافذة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs: Text VS Image */}
        <div className="px-5 pt-3 pb-1 bg-[#F2EADB] dark:bg-[#15201C] border-b border-[#DDD1B4] dark:border-[#2C3E36] flex items-center gap-2">
          <button
            onClick={() => setActiveTab('text')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'text'
                ? 'bg-[var(--theme-primary,#0D3B2E)] text-white shadow-xs'
                : 'bg-white/60 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-white/80'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>نسخ كنص (5 خيارات)</span>
          </button>

          <button
            onClick={() => setActiveTab('image')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'image'
                ? 'bg-[var(--theme-primary,#0D3B2E)] text-white shadow-xs'
                : 'bg-white/60 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-white/80'
            }`}
          >
            <Image className="w-4 h-4 text-[var(--theme-accent,#C59B4B)]" />
            <span>بطاقة صورة مصممة للمشاركة</span>
          </button>
        </div>

        {/* Tab 1: Text Copy Formats */}
        {activeTab === 'text' && (
          <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
            {copyFormats.map((fmt) => {
              const isCopied = copiedId === fmt.id;
              const Icon = fmt.icon;

              return (
                <div
                  key={fmt.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all text-right ${
                    isCopied
                      ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30 ring-2 ring-emerald-500/40'
                      : 'border-[#DDD1B4] dark:border-[#2C3E36] bg-white/80 dark:bg-[#141E1A] hover:border-[var(--theme-accent,#C59B4B)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[var(--theme-badge-bg,#E7F3EE)] text-[var(--theme-primary,#0D3B2E)] dark:text-[var(--theme-accent-light,#DFCA8E)] flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <h3 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-gray-100">
                          {fmt.title}
                        </h3>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                          {fmt.description}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCopyText(fmt.id, fmt.text)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${
                        isCopied
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-[var(--theme-primary,#0D3B2E)] hover:bg-[var(--theme-primary-light,#165643)] text-white shadow-2xs active:scale-95'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>تم النسخ ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FAF8F2] dark:bg-[#1A2520] border border-[#DDD1B4]/60 dark:border-[#2C3E36] font-quran text-sm sm:text-base leading-relaxed text-gray-800 dark:text-gray-200 text-center select-text">
                    {fmt.text}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Visual Ayah Image Card Generator */}
        {activeTab === 'image' && (
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-center">
            {/* Card Background Theme Picker */}
            <div>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-2">
                اختر النمط اللوني للبطاقة:
              </span>
              <div className="grid grid-cols-4 gap-2">
                {cardThemes.map((ct) => {
                  const isSelected = selectedImageTheme === ct.id;
                  return (
                    <button
                      key={ct.id}
                      onClick={() => setSelectedImageTheme(ct.id)}
                      className={`p-2 rounded-xl border-2 transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        isSelected
                          ? 'border-[var(--theme-accent,#C59B4B)] ring-2 ring-[var(--theme-accent,#C59B4B)]/30 scale-102 font-bold'
                          : 'border-transparent hover:border-gray-300 bg-black/5 dark:bg-white/5'
                      }`}
                    >
                      <div
                        className="w-6 h-6 rounded-full shadow-xs border border-white/60"
                        style={{ backgroundColor: ct.primary }}
                      />
                      <span className="text-[10px] text-gray-700 dark:text-gray-300">
                        {ct.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Canvas Preview */}
            <div className="relative mx-auto max-w-sm rounded-2xl overflow-hidden shadow-lg border border-[#DDD1B4] dark:border-[#2C3E36]">
              <canvas
                ref={canvasRef}
                className="w-full h-auto block"
                style={{ aspectRatio: '1 / 1' }}
              />

              {imageCopiedToast && (
                <div className="absolute inset-x-4 bottom-4 p-3 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-xl animate-fadeIn flex items-center justify-center gap-2">
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{imageCopiedToast}</span>
                </div>
              )}
            </div>

            {/* Image Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
              {/* Copy Image to Clipboard Button */}
              <button
                onClick={handleCopyImageToClipboard}
                disabled={isCopyingImage}
                className="py-2.5 px-3 rounded-xl bg-[var(--theme-primary,#0D3B2E)] hover:bg-[var(--theme-primary-light,#165643)] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <Copy className="w-4 h-4" />
                <span>نسخ الصورة للحافظة</span>
              </button>

              {/* Download PNG Button */}
              <button
                onClick={handleDownloadImage}
                className="py-2.5 px-3 rounded-xl bg-[var(--theme-accent,#C59B4B)] hover:bg-[#D4AF37] text-gray-900 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>تحميل الصورة (PNG)</span>
              </button>

              {/* Share Image Button */}
              <button
                onClick={handleShareImage}
                className="py-2.5 px-3 rounded-xl bg-white dark:bg-[#1E2923] text-gray-800 dark:text-gray-200 border border-[#DDD1B4] dark:border-[#2C3E36] hover:bg-gray-100 font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-95"
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة مباشرة</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-3 bg-[#EDE5D3] dark:bg-[#141E1A] border-t border-[#D8CEB8] dark:border-[#2C3E36] flex items-center justify-between text-xs text-gray-600 dark:text-gray-300">
          <span>
            {activeTab === 'text'
              ? 'يتم النسخ مباشرة إلى الحافظة وجاهز للصق في أي تطبيق'
              : 'يمكنك لصق الصورة مباشرة في واتساب وتليجرام (Ctrl+V) أو حفظها'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[var(--theme-primary,#0D3B2E)] text-white font-bold cursor-pointer hover:bg-[var(--theme-primary-light,#165643)] transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
