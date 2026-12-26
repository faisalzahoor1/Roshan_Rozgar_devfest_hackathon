import { useEffect, useRef, useState, useCallback } from "react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { UI_TEXT } from "../data/translations";
import {
  EXAMPLE_PROMPTS,
  detectUrduScript,
  getDemoAssistantReply,
  detectQuestionLanguage,
} from "../data/madadgarKnowledge";
import type { Language, MadadgarMessage } from "../types";

type AssistantPhase = "idle" | "listening" | "processing" | "speaking";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function RoshanMadadgar() {
  const { state, navigate, showToast } = useApp();
  const lang = state.language;
  const ArrowIcon = lang === "ur" ? ArrowLeft : ArrowRight;

  const [voiceLang, setVoiceLang] = useState<"auto" | Language>(lang);
  const [phase, setPhase] = useState<AssistantPhase>("idle");
  const [inputText, setInputText] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const [engineStatus, setEngineStatus] = useState<{
    checked: boolean;
    aiAvailable: boolean;
    labelEn: string;
    labelUr: string;
  }>({
    checked: false,
    aiAvailable: false,
    labelEn: "Checking assistant engine...",
    labelUr: "اسسٹنٹ کی حالت جانچی جا رہی ہے...",
  });

  const [speechSupported, setSpeechSupported] = useState(false);

  const [messages, setMessages] = useState<MadadgarMessage[]>(() => [
    {
      id: "welcome-1",
      role: "assistant",
      lang: state.language,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      engine: "demo",
      text:
        state.language === "ur"
          ? "السلام علیکم! میں روشن مددگار ہوں۔ آپ مجھ سے اردو یا انگریزی میں بول کر یا لکھ کر سوال پوچھ سکتے ہیں — مثلاً کام کیسے ملے گا یا پروفائل کیسے بناؤں؟"
          : "Assalam-o-Alaikum! I am Roshan Madadgar. Ask me anything in Urdu or English by voice or text — for example, how to find new jobs or register as a worker.",
    },
  ]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const simTimerRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Sync preferred voice language when user switches site language
  useEffect(() => {
    setVoiceLang(lang);
  }, [lang]);

  // Check real SpeechRecognition support and honest server AI availability
  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));

    let active = true;
    fetch("/api/madadgar/status")
      .then((res) => (res.ok ? res.json() : { aiAvailable: false }))
      .then((data: { aiAvailable?: boolean }) => {
        if (!active) return;
        const available = Boolean(data.aiAvailable);
        setEngineStatus({
          checked: true,
          aiAvailable: available,
          labelEn: available ? "Live AI Assistant Connected" : "Demo Guide Mode (Local Responses)",
          labelUr: available ? "لائیو اے آئی اسسٹنٹ منسلک ہے" : "ڈیمو گائیڈ موڈ (مقامی جوابات)",
        });
      })
      .catch(() => {
        if (!active) return;
        setEngineStatus({
          checked: true,
          aiAvailable: false,
          labelEn: "Demo Guide Mode (Local Responses)",
          labelUr: "ڈیمو گائیڈ موڈ (مقامی جوابات)",
        });
      });

    return () => {
      active = false;
      stopEverything();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, phase]);

  const stopAudio = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSpeechId(null);
    setPhase((p) => (p === "speaking" ? "idle" : p));
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setPhase((p) => (p === "listening" ? "idle" : p));
  }, []);

  const stopEverything = useCallback(() => {
    stopListening();
    stopAudio();
  }, [stopAudio, stopListening]);

  const speakText = useCallback((text: string, msgId: string, msgLang: Language) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast(
        lang === "ur"
          ? "اس براؤزر میں پڑھ کر سنانے کی سہولت دستیاب نہیں ہے۔"
          : "Read-aloud audio is not supported in this browser.",
        "info"
      );
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const targetPrefix = msgLang === "ur" ? "ur" : "en";
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ??
      (msgLang === "ur" ? voices.find((v) => v.lang.toLowerCase().startsWith("hi")) : undefined) ??
      voices[0];

    if (matchingVoice) {
      utterance.voice = matchingVoice;
      utterance.lang = matchingVoice.lang;
    } else {
      utterance.lang = msgLang === "ur" ? "ur-PK" : "en-US";
    }

    utterance.rate = msgLang === "ur" ? 0.94 : 1;

    utterance.onstart = () => {
      setActiveSpeechId(msgId);
      setPhase("speaking");
    };
    utterance.onend = () => {
      setActiveSpeechId(null);
      setPhase((p) => (p === "speaking" ? "idle" : p));
    };
    utterance.onerror = () => {
      setActiveSpeechId(null);
      setPhase((p) => (p === "speaking" ? "idle" : p));
    };

    window.speechSynthesis.speak(utterance);
  }, [lang, showToast]);

  const handleAsk = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question) return;

      stopListening();
      stopAudio();
      setInputText("");
      setLiveTranscript("");
      setVoiceNotice(null);

      const userLang = detectQuestionLanguage(question, voiceLang);
      const timeLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const userMsg: MadadgarMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: question,
        lang: userLang,
        timestamp: timeLabel,
      };

      setMessages((prev) => [...prev, userMsg]);
      setPhase("processing");

      // Match quick navigation action even when live AI answers
      const helperMatch = getDemoAssistantReply(question, voiceLang);

      if (engineStatus.aiAvailable) {
        try {
          const historyPayload = messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          }));
          const res = await fetch("/api/madadgar/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: question,
              language: userLang,
              history: historyPayload,
            }),
          });
          const data = (await res.json()) as { reply?: string; error?: string };

          if (!res.ok || !data.reply) {
            throw new Error(data.error || "Unable to reach the assistant right now.");
          }

          const replyLang: Language = detectUrduScript(data.reply) ? "ur" : userLang;
          const replyMsg: MadadgarMessage = {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: data.reply,
            lang: replyLang,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            engine: "gemini",
            action: helperMatch.action,
          };

          setMessages((prev) => [...prev, replyMsg]);
          setPhase("idle");
          if (autoSpeak) {
            speakText(replyMsg.text, replyMsg.id, replyLang);
          }
          return;
        } catch (err: unknown) {
          const errText =
            err instanceof Error
              ? err.message
              : lang === "ur"
              ? "لائیو اسسٹنٹ سے رابطہ نہیں ہو سکا۔"
              : "Could not reach the live assistant.";

          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              text: errText,
              lang,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              isError: true,
            },
          ]);
          setPhase("idle");
          return;
        }
      }

      // Honest Demo Guide response delay for natural pacing
      await new Promise((r) => window.setTimeout(r, 750));
      const replyMsg: MadadgarMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: helperMatch.text,
        lang: helperMatch.lang,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        engine: "demo",
        action: helperMatch.action,
      };
      setMessages((prev) => [...prev, replyMsg]);
      setPhase("idle");
      if (autoSpeak) {
        speakText(replyMsg.text, replyMsg.id, helperMatch.lang);
      }
    },
    [autoSpeak, engineStatus.aiAvailable, lang, messages, speakText, stopAudio, stopListening, voiceLang]
  );

  const runSimulatedVoice = useCallback(
    (sample?: { text: string; lang: Language }) => {
      stopEverything();
      const chosen =
        sample ??
        (voiceLang === "ur"
          ? { text: "مجھے کام کیسے ملے گا؟", lang: "ur" as Language }
          : { text: "How do I register as a worker?", lang: "en" as Language });

      setVoiceNotice(
        lang === "ur"
          ? "ڈیمو صوتی شناخت جاری ہے (مائیک کی بجائے نمونہ جملہ استعمال ہو رہا ہے)۔"
          : "Simulated voice capture active (sample spoken phrase used for demonstration)."
      );
      setPhase("listening");
      setLiveTranscript("");

      const tokens = chosen.text.split(" ");
      let index = 0;
      simTimerRef.current = window.setInterval(() => {
        index += 1;
        setLiveTranscript(tokens.slice(0, index).join(" "));
        if (index >= tokens.length) {
          if (simTimerRef.current !== null) {
            window.clearInterval(simTimerRef.current);
            simTimerRef.current = null;
          }
          window.setTimeout(() => {
            void handleAsk(chosen.text);
          }, 350);
        }
      }, 220);
    },
    [handleAsk, lang, stopEverything, voiceLang]
  );

  const startMic = () => {
    if (phase === "listening") {
      stopListening();
      return;
    }
    if (phase === "speaking") {
      stopAudio();
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      runSimulatedVoice();
      return;
    }

    stopAudio();
    setVoiceNotice(null);
    setLiveTranscript("");

    try {
      const recognition = new Ctor();
      recognition.lang = voiceLang === "ur" ? "ur-PK" : "en-US";
      recognition.interimResults = true;
      recognition.continuous = false;

      let finalText = "";

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? "";
          if (result.isFinal) {
            finalText += text + " ";
          } else {
            interim += text;
          }
        }
        setLiveTranscript((finalText + interim).trim());
      };

      recognition.onerror = () => {
        recognitionRef.current = null;
        setPhase("idle");
        setVoiceNotice(
          lang === "ur"
            ? "مائیک تک رسائی نہیں ملی۔ آپ 'نمونہ آواز آزمائیں' یا تحریری باکس استعمال کر سکتے ہیں۔"
            : "Microphone unavailable or denied. You can use 'Try Sample Voice Input' or type below."
        );
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        const captured = finalText.trim();
        if (captured) {
          void handleAsk(captured);
        } else {
          setPhase((p) => (p === "listening" ? "idle" : p));
        }
      };

      recognitionRef.current = recognition;
      setPhase("listening");
      recognition.start();
    } catch {
      runSimulatedVoice();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const handleClearChat = () => {
    stopEverything();
    setLiveTranscript("");
    setVoiceNotice(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        lang,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        engine: engineStatus.aiAvailable ? "gemini" : "demo",
        text:
          lang === "ur"
            ? "نئی گفتگو شروع ہو گئی ہے۔ آپ اردو یا انگریزی میں کوئی بھی سوال پوچھ سکتے ہیں۔"
            : "Started a fresh conversation. Ask me any question in English or Urdu.",
      },
    ]);
  };

  const phaseText =
    phase === "listening"
      ? UI_TEXT.madadgar.listeningLabel[lang]
      : phase === "processing"
      ? UI_TEXT.madadgar.processingLabel[lang]
      : phase === "speaking"
      ? UI_TEXT.madadgar.speakingLabel[lang]
      : UI_TEXT.madadgar.idleLabel[lang];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F2B5B]">
            {UI_TEXT.madadgar.title[lang]}
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl leading-relaxed">
            {UI_TEXT.madadgar.subtitle[lang]}
          </p>
          {/* Honest runtime engine transparency (unboxed inline metadata) */}
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
            <span>{lang === "ur" ? engineStatus.labelUr : engineStatus.labelEn}</span>
            <span aria-hidden="true">·</span>
            <span>
              {speechSupported
                ? lang === "ur"
                  ? "براؤزر مائیک سپورٹ دستیاب"
                  : "Browser Speech API Ready"
                : lang === "ur"
                ? "ڈیمو صوتی موڈ"
                : "Demo Voice Capture Mode"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Voice Language Segmented Switch */}
          <div
            role="group"
            aria-label={lang === "ur" ? "آواز کی زبان" : "Voice language"}
            className="flex items-center p-1 bg-white border border-slate-200 rounded-lg"
          >
            {(["auto", "en", "ur"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setVoiceLang(opt)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  voiceLang === opt
                    ? "bg-[#1D4ED8] text-white"
                    : "text-slate-600 hover:text-[#0F2B5B]"
                }`}
              >
                {opt === "auto" ? (lang === "ur" ? "خودکار" : "Auto") : opt === "en" ? "English" : "اردو"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoSpeak((prev) => !prev)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              autoSpeak
                ? "bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]"
                : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
            }`}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{lang === "ur" ? "خودکار آواز" : "Auto Read-Aloud"}</span>
          </button>

          <button
            type="button"
            onClick={handleClearChat}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{UI_TEXT.madadgar.clearChat[lang]}</span>
          </button>
        </div>
      </div>

      {/* Main 2-column Voice Studio layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Flagship Microphone Anchor + Example Prompts */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          <div className="roshan-hero-gradient text-white rounded-2xl p-7 sm:p-8 flex flex-col items-center text-center shadow-lg shadow-blue-950/15">
            <div className="text-xs font-medium text-blue-100 tracking-wide mb-6">
              {phase === "listening"
                ? lang === "ur"
                  ? "صوتی پیغام ریکارڈ ہو رہا ہے"
                  : "Capturing Voice Input"
                : phase === "processing"
                ? lang === "ur"
                  ? "تجزیہ جاری ہے"
                  : "Understanding Question"
                : phase === "speaking"
                ? lang === "ur"
                  ? "آواز میں جواب"
                  : "Speaking Aloud"
                : lang === "ur"
                ? "اردو اور انگریزی صوتی معاون"
                : "Bilingual Voice Studio"}
            </div>

            {/* Prominent Microphone Button */}
            <div className="relative flex items-center justify-center my-3">
              {phase === "listening" && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute w-32 h-32 rounded-full bg-white/25 animate-mic-ripple"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute w-32 h-32 rounded-full bg-sky-300/25 animate-mic-ripple-delayed"
                  />
                </>
              )}
              <button
                type="button"
                onClick={startMic}
                disabled={phase === "processing"}
                aria-label={
                  phase === "listening"
                    ? UI_TEXT.madadgar.stopListening[lang]
                    : phase === "speaking"
                    ? UI_TEXT.madadgar.stopAudio[lang]
                    : UI_TEXT.madadgar.idleLabel[lang]
                }
                className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-transform duration-200 cursor-pointer shadow-xl ${
                  phase === "listening"
                    ? "bg-white text-[#1D4ED8] scale-105"
                    : phase === "speaking"
                    ? "bg-sky-100 text-[#0F2B5B]"
                    : phase === "processing"
                    ? "bg-blue-400/40 text-white cursor-wait"
                    : "bg-white text-[#1D4ED8] hover:scale-105 active:scale-95"
                }`}
              >
                {phase === "listening" ? (
                  <MicOff className="w-11 h-11" />
                ) : phase === "speaking" ? (
                  <VolumeX className="w-11 h-11" />
                ) : (
                  <Mic className="w-11 h-11" />
                )}
              </button>
            </div>

            {/* Waveform visualization */}
            <div
              aria-hidden="true"
              className="h-9 flex items-center justify-center gap-1.5 mt-4 mb-2"
            >
              {[0.35, 0.65, 1, 0.75, 0.45, 0.9, 0.55, 0.8, 0.4].map((h, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full transition-opacity ${
                    phase === "listening" || phase === "speaking"
                      ? "bg-white opacity-100 animate-voice-bar"
                      : phase === "processing"
                      ? "bg-sky-200 opacity-75 animate-voice-bar"
                      : "bg-white/35 opacity-60"
                  }`}
                  style={{
                    height: `${Math.round(h * 30)}px`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              ))}
            </div>

            <p className="text-lg font-semibold mt-1">{phaseText}</p>

            {/* Live Recognized Speech Box */}
            <div className="w-full mt-5 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-start min-h-[68px] flex flex-col justify-center">
              <div className="text-[11px] font-medium text-blue-100/90 mb-1">
                {lang === "ur" ? "پہچانی گئی آواز" : "Recognized Speech"}
              </div>
              <p
                dir={liveTranscript && detectUrduScript(liveTranscript) ? "rtl" : "ltr"}
                className="text-sm text-white leading-relaxed"
              >
                {liveTranscript ||
                  (lang === "ur"
                    ? "آپ کا بولا ہوا سوال یہاں ظاہر ہوگا..."
                    : "Your spoken words will appear here in real time...")}
              </p>
            </div>

            {voiceNotice && (
              <p className="mt-3 text-xs text-blue-100 leading-relaxed flex items-start gap-1.5 text-start">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{voiceNotice}</span>
              </p>
            )}

            <button
              type="button"
              onClick={() => runSimulatedVoice()}
              disabled={phase === "listening" || phase === "processing"}
              className="mt-5 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {UI_TEXT.madadgar.simulateVoice[lang]}
            </button>
          </div>

          {/* Example Bilingual Questions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex-1">
            <h2 className="text-sm font-bold text-[#0F2B5B] mb-3.5">
              {UI_TEXT.madadgar.examplesTitle[lang]}
            </h2>
            <div className="flex flex-col gap-2">
              {EXAMPLE_PROMPTS.map((item) => {
                const isUrdu = item.lang === "ur";
                return (
                  <button
                    key={item.text}
                    type="button"
                    dir={isUrdu ? "rtl" : "ltr"}
                    onClick={() => void handleAsk(item.text)}
                    disabled={phase === "processing"}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4F7FB] hover:bg-[#EFF6FF] border border-transparent hover:border-[#BFDBFE] text-start text-sm font-medium text-slate-800 hover:text-[#1D4ED8] flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span className={isUrdu ? "font-urdu text-[15px]" : ""}>{item.text}</span>
                    <ArrowIcon className="w-4 h-4 shrink-0 text-slate-400" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Conversational Bilingual Chat Thread */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl flex flex-col min-h-[560px] max-h-[760px] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-[#0F2B5B] truncate">
                  {UI_TEXT.madadgar.title[lang]}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {engineStatus.aiAvailable
                    ? lang === "ur"
                      ? "لائیو اے آئی اسسٹنٹ · اردو و انگریزی"
                      : "Live AI assistant · English & Urdu"
                    : lang === "ur"
                    ? "بلٹ ان ڈیمو گائیڈ · اردو و انگریزی"
                    : "Built-in demo guide · English & Urdu"}
                </div>
              </div>
            </div>

            {phase === "speaking" && (
              <button
                type="button"
                onClick={stopAudio}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-50 text-[#1D4ED8] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <VolumeX className="w-4 h-4" />
                <span>{UI_TEXT.madadgar.stopAudio[lang]}</span>
              </button>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto clean-scroll px-5 sm:px-6 py-5 space-y-5 bg-[#F9FBFE]">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const isUrduMsg = msg.lang === "ur" || detectUrduScript(msg.text);
              const isSpeakingThis = activeSpeechId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col animate-fade-up ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    dir={isUrduMsg ? "rtl" : "ltr"}
                    className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3.5 text-[15px] leading-relaxed ${
                      isUser
                        ? "bg-[#1D4ED8] text-white rounded-be-sm"
                        : msg.isError
                        ? "bg-red-50 text-red-800 border border-red-200 rounded-bs-sm"
                        : "bg-white text-slate-800 border border-slate-200 shadow-xs rounded-bs-sm"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {!isUser && msg.action && !msg.isError && (
                      <button
                        type="button"
                        onClick={() => navigate(msg.action!.route, msg.action!.tab)}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-[#0F2B5B] underline underline-offset-4 cursor-pointer"
                      >
                        <span>{lang === "ur" ? msg.action.labelUr : msg.action.labelEn}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Unboxed quiet message meta + audio/copy controls */}
                  <div className="mt-1.5 px-1 flex items-center gap-3 text-xs text-slate-500">
                    <span className="tabular-nums">{msg.timestamp}</span>
                    {!isUser && !msg.isError && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {msg.engine === "gemini"
                            ? lang === "ur"
                              ? "لائیو جواب"
                              : "Live AI"
                            : lang === "ur"
                            ? "ڈیمو گائیڈ"
                            : "Demo guide"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            isSpeakingThis ? stopAudio() : speakText(msg.text, msg.id, msg.lang)
                          }
                          className={`inline-flex items-center gap-1 font-medium transition-colors cursor-pointer ${
                            isSpeakingThis ? "text-[#1D4ED8]" : "hover:text-[#0F2B5B]"
                          }`}
                        >
                          {isSpeakingThis ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isSpeakingThis
                              ? UI_TEXT.madadgar.stopAudio[lang]
                              : UI_TEXT.madadgar.readAloud[lang]}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 hover:text-[#0F2B5B] transition-colors cursor-pointer"
                          aria-label="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {phase === "processing" && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-600 flex items-center gap-2.5">
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="w-1.5 h-4 bg-[#1D4ED8] rounded-full animate-voice-bar" />
                    <span
                      className="w-1.5 h-4 bg-[#1D4ED8] rounded-full animate-voice-bar"
                      style={{ animationDelay: "0.15s" }}
                    />
                    <span
                      className="w-1.5 h-4 bg-[#1D4ED8] rounded-full animate-voice-bar"
                      style={{ animationDelay: "0.3s" }}
                    />
                  </span>
                  <span>{UI_TEXT.madadgar.processingLabel[lang]}</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAsk(inputText);
            }}
            className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              dir={detectUrduScript(inputText) || lang === "ur" ? "rtl" : "ltr"}
              placeholder={UI_TEXT.madadgar.inputPlaceholder[lang]}
              className="flex-1 min-h-[46px] px-4 rounded-xl border border-slate-200 bg-[#F4F7FB] text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || phase === "processing"}
              className="min-h-[46px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] disabled:opacity-45 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{UI_TEXT.madadgar.send[lang]}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
