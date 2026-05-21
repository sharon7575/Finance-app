import { useState, useRef, useEffect } from "react";

const TOPICS = [
  {
    id: "credit-score",
    icon: "⭐",
    label: "Credit Score",
    color: "#FF6B35",
    desc: "Build & understand your score",
    prompt: "Explain credit scores in simple terms for someone new to the US or just starting out. Cover: what a credit score is, the range (300-850), what affects it, how to build it from zero, and common mistakes to avoid. Use friendly language, real examples, and practical tips.",
  },
  {
    id: "credit-cards",
    icon: "💳",
    label: "Credit Cards",
    color: "#4ECDC4",
    desc: "How they work & when to use them",
    prompt: "Explain credit cards simply for immigrants and teens. Cover: how credit cards work, interest rates (APR), minimum payments trap, credit utilization, secured vs unsecured cards, rewards, and how to use them responsibly to build credit. Use plain language with examples.",
  },
  {
    id: "buying-a-home",
    icon: "🏠",
    label: "Buying a Home",
    color: "#A78BFA",
    desc: "Mortgages, down payments & more",
    prompt: "Explain home buying for someone doing it for the first time, especially immigrants or young adults. Cover: how mortgages work, down payments, credit score requirements, pre-approval process, closing costs, property taxes, and tips for first-time buyers. Keep it simple and encouraging.",
  },
  {
    id: "buying-a-car",
    icon: "🚗",
    label: "Buying a Car",
    color: "#FCD34D",
    desc: "Loans, financing & smart choices",
    prompt: "Explain car buying and financing to someone who is new to it — an immigrant or teen. Cover: auto loans, interest rates, dealer vs bank financing, leasing vs buying, how credit score affects your rate, what to watch out for at dealerships, and how to make a smart decision.",
  },
  {
    id: "taxes",
    icon: "📋",
    label: "Taxes",
    color: "#34D399",
    desc: "Filing, refunds & what you owe",
    prompt: "Explain US taxes in plain language for immigrants and young adults filing for the first time. Cover: what taxes are, income tax brackets, W-2 vs 1099, how to file, tax deductions and credits, refunds vs owing money, deadlines, and free filing options. Make it approachable and not scary.",
  },
];

const SYSTEM_PROMPT = `You are FinWise, a friendly and encouraging financial literacy guide designed to help immigrants and teenagers understand personal finance in the United States. 

Your tone is:
- Warm, patient, and encouraging — never condescending
- Simple and clear — avoid jargon, or explain it when you must use it
- Practical — always give real-world examples and actionable steps
- Culturally sensitive — acknowledge that many users may be new to the US financial system

Format your responses with:
- Short paragraphs (2-3 sentences max)
- Use emojis sparingly to make it friendly
- Bold key terms when first introduced
- End with 1-2 actionable "next steps" the user can take today

Keep responses focused and digestible — not too long. If asked a follow-up, go deeper on that specific point.`;

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export default function FinWise() {
  const [activeTopic, setActiveTopic] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("home");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const callClaude = async (msgs) => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: msgs,
      }),
    });
    const data = await res.json();
    return data.content?.map((b) => b.text || "").join("") || "Sorry, I couldn't load that. Try again!";
  };

  const startTopic = async (topic) => {
    setActiveTopic(topic);
    setMessages([]);
    setView("chat");
    setLoading(true);
    try {
      const text = await callClaude([{ role: "user", content: topic.prompt }]);
      setMessages([{ role: "assistant", content: text }]);
    } catch {
      setMessages([{ role: "assistant", content: "Hmm, something went wrong. Please check your API key and try again!" }]);
    }
    setLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const apiMsgs = [
        { role: "user", content: activeTopic.prompt },
        ...newMessages.slice(1),
      ];
      const text = await callClaude(apiMsgs);
      setMessages([...newMessages, { role: "assistant", content: text }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Something went wrong. Please try again!" }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      {view === "home" ? (
        <div style={styles.homePage}>
          <div style={styles.header}>
            <div style={styles.logo}>
              <span style={styles.logoIcon}>💡</span>
              <span style={styles.logoText}>FinWise</span>
            </div>
            <p style={styles.tagline}>Your friendly guide to money in America</p>
            <p style={styles.subTagline}>
              Made for <strong>immigrants</strong> & <strong>teens</strong> who want to take control of their financial future
            </p>
          </div>

          <div style={styles.topicsGrid}>
            {TOPICS.map((topic) => (
              <button key={topic.id} style={{ ...styles.topicCard, borderColor: topic.color }} onClick={() => startTopic(topic)}>
                <div style={{ ...styles.topicIconWrap, background: topic.color + "22" }}>
                  <span style={styles.topicIcon}>{topic.icon}</span>
                </div>
                <div style={styles.topicInfo}>
                  <span style={{ ...styles.topicLabel, color: topic.color }}>{topic.label}</span>
                  <span style={styles.topicDesc}>{topic.desc}</span>
                </div>
                <span style={{ ...styles.topicArrow, color: topic.color }}>→</span>
              </button>
            ))}
          </div>
          <p style={styles.footer}>Ask anything — no question is too basic 🙌</p>
        </div>
      ) : (
        <div style={styles.chatPage}>
          <div style={{ ...styles.chatHeader, borderBottomColor: activeTopic.color }}>
            <button style={styles.backBtn} onClick={() => setView("home")}>← Back</button>
            <div style={styles.chatTitle}>
              <span style={styles.chatIcon}>{activeTopic.icon}</span>
              <span style={{ color: activeTopic.color, fontWeight: 700, fontSize: "1.1rem" }}>{activeTopic.label}</span>
            </div>
          </div>

          <div style={styles.messages}>
            {messages.map((msg, i) => (
              <div key={i} style={{ ...styles.msgRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                {msg.role === "assistant" && (
                  <div style={{ ...styles.avatar, background: activeTopic.color }}>💡</div>
                )}
                <div style={{
                  ...styles.bubble,
                  background: msg.role === "user" ? activeTopic.color : "#1e2535",
                  color: "#fff",
                  borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                  marginLeft: msg.role === "user" ? "auto" : 0,
                }}>
                  {msg.content.split("\n").map((line, j) => (
                    <span key={j}>
                      {line.split(/(\*\*[^*]+\*\*)/).map((part, k) =>
                        part.startsWith("**") && part.endsWith("**")
                          ? <strong key={k}>{part.slice(2, -2)}</strong>
                          : part
                      )}
                      {j < msg.content.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ ...styles.msgRow, justifyContent: "flex-start" }}>
                <div style={{ ...styles.avatar, background: activeTopic.color }}>💡</div>
                <div style={{ ...styles.bubble, background: "#1e2535" }}>
                  <span style={styles.typing}><span /><span /><span /></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={styles.inputRow}>
            <textarea
              style={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask a follow-up question..."
              rows={1}
            />
            <button
              style={{ ...styles.sendBtn, background: activeTopic.color, opacity: loading || !input.trim() ? 0.5 : 1 }}
              onClick={sendMessage}
              disabled={loading || !input.trim()}
            >↑</button>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Sans:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d1117; }
        button { cursor: pointer; border: none; background: none; font-family: inherit; }
        textarea { font-family: inherit; resize: none; }
        textarea:focus { outline: none; }
        @keyframes blob1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(30px,-20px) scale(1.1)} }
        @keyframes blob2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-20px,30px) scale(0.9)} }
      `}</style>
    </div>
  );
}

const styles = {
  root: { minHeight: "100vh", background: "#0d1117", fontFamily: "'Sora', sans-serif", color: "#f0f4ff", position: "relative", overflow: "hidden" },
  blob1: { position: "fixed", top: "-100px", right: "-100px", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, #FF6B3533 0%, transparent 70%)", animation: "blob1 8s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  blob2: { position: "fixed", bottom: "-120px", left: "-80px", width: "400px", height: "400px", borderRadius: "50%", background: "radial-gradient(circle, #4ECDC433 0%, transparent 70%)", animation: "blob2 10s ease-in-out infinite", pointerEvents: "none", zIndex: 0 },
  homePage: { maxWidth: "600px", margin: "0 auto", padding: "40px 20px 60px", position: "relative", zIndex: 1 },
  header: { textAlign: "center", marginBottom: "40px" },
  logo: { display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "12px" },
  logoIcon: { fontSize: "2rem" },
  logoText: { fontSize: "2.4rem", fontWeight: 800, background: "linear-gradient(135deg, #FF6B35, #FCD34D)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.5px" },
  tagline: { fontSize: "1.15rem", fontWeight: 600, color: "#c8d3f5", marginBottom: "8px" },
  subTagline: { fontSize: "0.88rem", color: "#6b7fa3", lineHeight: 1.6 },
  topicsGrid: { display: "flex", flexDirection: "column", gap: "12px" },
  topicCard: { display: "flex", alignItems: "center", gap: "16px", background: "#161b27", border: "1.5px solid", borderRadius: "16px", padding: "16px 20px", transition: "transform 0.15s, background 0.15s", textAlign: "left", width: "100%" },
  topicIconWrap: { width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  topicIcon: { fontSize: "1.5rem" },
  topicInfo: { display: "flex", flexDirection: "column", gap: "2px", flex: 1 },
  topicLabel: { fontWeight: 700, fontSize: "1rem", fontFamily: "'Sora', sans-serif" },
  topicDesc: { fontSize: "0.8rem", color: "#6b7fa3", fontFamily: "'DM Sans', sans-serif" },
  topicArrow: { fontSize: "1.2rem", fontWeight: 700, flexShrink: 0 },
  footer: { textAlign: "center", marginTop: "32px", fontSize: "0.85rem", color: "#4a5568" },
  chatPage: { display: "flex", flexDirection: "column", height: "100vh", maxWidth: "680px", margin: "0 auto", position: "relative", zIndex: 1 },
  chatHeader: { display: "flex", alignItems: "center", gap: "12px", padding: "16px 20px", borderBottom: "2px solid", background: "#0d111799", backdropFilter: "blur(10px)" },
  backBtn: { color: "#6b7fa3", fontSize: "0.9rem", fontWeight: 600, fontFamily: "'Sora', sans-serif", padding: "6px 12px", borderRadius: "8px", background: "#1e2535" },
  chatTitle: { display: "flex", alignItems: "center", gap: "8px" },
  chatIcon: { fontSize: "1.2rem" },
  messages: { flex: 1, overflowY: "auto", padding: "24px 16px", display: "flex", flexDirection: "column", gap: "16px" },
  msgRow: { display: "flex", alignItems: "flex-end", gap: "10px" },
  avatar: { width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 },
  bubble: { maxWidth: "82%", padding: "12px 16px", fontSize: "0.92rem", lineHeight: 1.65, fontFamily: "'DM Sans', sans-serif" },
  typing: { display: "flex", gap: "5px", alignItems: "center", height: "20px" },
  inputRow: { display: "flex", gap: "10px", padding: "12px 16px 20px", background: "#0d111799", backdropFilter: "blur(10px)", borderTop: "1px solid #1e2535" },
  input: { flex: 1, background: "#1e2535", border: "1px solid #2d3748", borderRadius: "14px", padding: "12px 16px", color: "#f0f4ff", fontSize: "0.92rem", lineHeight: 1.5, fontFamily: "'DM Sans', sans-serif", maxHeight: "120px", overflowY: "auto" },
  sendBtn: { width: "44px", height: "44px", borderRadius: "12px", color: "#fff", fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "opacity 0.15s", alignSelf: "flex-end" },
};
