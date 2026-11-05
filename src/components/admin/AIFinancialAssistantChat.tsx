import { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Loader2, 
  Bot, 
  User, 
  ArrowRight, 
  ShieldCheck, 
  CornerDownLeft, 
  Tag, 
  DollarSign, 
  TrendingUp, 
  HelpCircle 
} from "lucide-react";
import { queryAIFinancialAssistant } from "@/lib/ai-financial.functions";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  period?: string;
  metrics?: Array<{ label: string; value: string }>;
  timestamp: string;
}

const SUGGESTED_QUESTIONS = [
  "How much did we earn this month?",
  "Which product made the most profit?",
  "What were our biggest expenses?",
  "Compare this month with last month",
  "Which products have missing cost data?",
  "What is our current profit margin?",
  "Which perfume sold the most units?",
  "How much did we spend on marketing?",
];

export function AIFinancialAssistantChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content: "Hello! I am Varoty's AI Financial Assistant. I analyze live order data, expense ledgers, and product COGS to answer questions about your business performance.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const question = (textToSend || inputValue).trim();
    if (!question || loading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setLoading(true);

    try {
      // Build conversation context
      const historyContext = messages
        .filter((m) => m.id !== "msg-welcome")
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await queryAIFinancialAssistant({
        data: {
          question,
          history: historyContext,
        },
      });

      const assistantMessage: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: res.answer,
        period: res.period,
        metrics: res.metrics,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error("AI Chat Error:", err);
      toast.error("Failed to process question");
      const errorMessage: Message = {
        id: `ai-err-${Date.now()}`,
        role: "assistant",
        content: "I couldn't retrieve the requested financial data. Please try asking again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="bg-[#131316] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-w-3xl mx-auto w-full">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D4AF37]/30 to-[#926F34]/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.15)]">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white font-serif tracking-wider uppercase">
              VAROTY AI Financial Assistant
            </h2>
          </div>
        </div>

        <span className="text-[10px] font-mono text-white/40 hidden md:inline">
          Admin Executive Interface
        </span>
      </div>

      {/* Chat Messages Area */}
      <div 
        className="p-4 sm:p-5 overflow-y-auto h-[320px] max-h-[320px] space-y-4 custom-scrollbar"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
      >
        {messages.map((m) => {
          const isUser = m.role === "user";

          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs ${
                  isUser
                    ? "bg-[#D4AF37] text-black font-bold"
                    : "bg-white/5 border border-white/10 text-[#D4AF37]"
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`p-3.5 rounded-2xl space-y-1.5 text-xs leading-relaxed ${
                  isUser
                    ? "bg-gradient-to-r from-[#D4AF37]/20 to-[#B8972E]/10 border border-[#D4AF37]/30 text-white"
                    : "bg-[#18181c] border border-white/10 text-white/90 shadow-md"
                }`}
              >
                {/* Period Badge for Assistant Responses */}
                {!isUser && m.period && (
                  <div className="flex items-center justify-between border-b border-white/5 pb-1.5 mb-1.5 text-[10px] font-mono text-[#D4AF37]">
                    <span>Data Period: {m.period}</span>
                    <span className="text-white/30">{m.timestamp}</span>
                  </div>
                )}

                {/* Message Body */}
                <div className="whitespace-pre-line font-sans">{m.content}</div>

                {/* Optional Metric Highlight Chips */}
                {!isUser && m.metrics && m.metrics.length > 0 && (
                  <div className="pt-1.5 flex flex-wrap gap-1.5 border-t border-white/5">
                    {m.metrics.map((met, idx) => (
                      <div
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono flex items-center gap-1.5"
                      >
                        <span className="text-white/50">{met.label}:</span>
                        <span className="text-[#D4AF37] font-semibold">{met.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Spinner Indicator */}
        {loading && (
          <div className="flex gap-3 mr-auto max-w-md items-center">
            <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37]">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3 rounded-2xl bg-[#18181c] border border-white/10 text-xs text-white/50 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" />
              <span className="font-mono">Consulting financial ledger...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Quick Tray */}
      <div className="px-5 py-2.5 border-t border-white/5 bg-white/[0.01]">
        <span className="text-[9px] font-mono uppercase text-white/40 block mb-1.5">
          Suggested Financial Inquiries
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((sq, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(sq)}
              disabled={loading}
              className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-white hover:border-[#D4AF37]/40 hover:bg-[#D4AF37]/5 transition-all disabled:opacity-50"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Input Bar */}
      <div className="p-3.5 border-t border-white/10 bg-[#0a0a0c]">
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Ask a question (e.g. 'How much revenue this month?', 'Compare with last month')..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            className="w-full bg-[#18181c] border border-white/10 rounded-xl pl-3.5 pr-11 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || loading}
            className="absolute right-1.5 p-1.5 rounded-lg bg-[#D4AF37] text-black font-semibold hover:opacity-90 transition-opacity disabled:opacity-30"
            title="Send Question"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono text-white/30 px-1">
          <span>Responses strictly ground in actual Varoty accounting data.</span>
          <span>Zero Hallucination Guarantee</span>
        </div>
      </div>
    </div>
  );
}
