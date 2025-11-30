// frontend/src/pages/Home.tsx
import { useEffect, useRef, useState } from "react";
import { InputForm } from "../components/InputForm";
import { Logo } from "../components/Logo";

type Message = {
  id: string;
  userText: string;
  systemText: string;
  createdAt: number;
};

type Conversation = {
  id: string;
  createdAt: number;
  title: string;
  messages: Message[];
};

function Home() {
  const [message, setMessage] = useState("");
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSubmit = (text: string) => {
    const userText = text.trim();
    if (!userText) return;
    const systemText = `Here are some recommendations based on: "${userText}".`;
    const msg: Message = {
      id: `${Date.now()}`,
      userText,
      systemText,
      createdAt: Date.now(),
    };
    setCurrentMessages((prev) => [...prev, msg]);
    setMessage("");
  };

  const startNewChat = () => {
    if (currentMessages.length > 0) {
      const conv: Conversation = {
        id: `${Date.now()}`,
        createdAt: Date.now(),
        title: currentMessages[0].userText,
        messages: currentMessages,
      };
      setConversations((prev) => [conv, ...prev]);
    }
    setCurrentMessages([]);
    setMessage("");
  };

  const loadConversation = (conv: Conversation) => {
    setCurrentMessages(conv.messages);
    setMessage("");
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentMessages]);

  const hasMessages = currentMessages.length > 0;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", minHeight: "100vh" }}>
      <aside style={{ borderRight: "2px solid #3A7BFF", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ fontFamily: "Coolvetica", fontWeight: 400, fontSize: "32px", color: "black", lineHeight: "normal" }}>Rithma</div>
        <button
          onClick={startNewChat}
          style={{
            padding: "10px 14px",
            borderRadius: "30px",
            border: "none",
            background: "linear-gradient(90deg, #A793FF 0%, #FF14FB 100%)",
            color: "#FFFFFF",
            cursor: "pointer",
            fontWeight: 500,
            fontFamily: "Poppins",
            fontStyle: "normal",
            lineHeight: "normal",
          }}
          aria-label="Start new chat"
        >
          New chat
        </button>
        <div style={{ fontWeight: 500, color:"#7F7F7F", fontFamily: "Poppins", fontSize: "20px", fontStyle: "normal", lineHeight:"normal" }}>Recent chats</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", flexGrow: 1, overflowY: "auto" }}>
          {conversations.length === 0 && <div style={{ color: "#C6C6C6", fontFamily: "Poppins", fontSize: "15px", fontStyle: "normal", lineHeight:"normal" }}>No recent chats</div>}
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => loadConversation(c)}
              style={{
                textAlign: "left",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #E5E5E5",
                background: "#FFF",
                cursor: "pointer",
              }}
              aria-label="Open recent chat"
            >
              <div style={{ fontSize: "12px", color: "#555" }}>{new Date(c.createdAt).toLocaleString()}</div>
              <div style={{ fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {c.title}
              </div>
            </button>
          ))}
        </div>
      </aside>

      <main style={{ display: "flex", flexDirection: "column", height: "100vh", padding: "24px", boxSizing: "border-box" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", maxWidth: "720px", width: "100%", margin: "0 auto" }}>
          {/* Mensajes (solo cuando existen) */}
          {hasMessages && (
            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "16px", paddingRight: "4px" }}>
              {currentMessages.map((item) => (
                <div key={item.id} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <div
                      style={{
                        maxWidth: "70%",
                        background: "#6340FF",
                        color: "#FFFFFF",
                        padding: "12px 16px",
                        borderRadius: "16px 16px 4px 16px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                      }}
                    >
                      {item.userText}
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-start" }}>
                    <div
                      style={{
                        maxWidth: "70%",
                        background: "#F5F5F7",
                        color: "#222222",
                        padding: "12px 16px",
                        borderRadius: "16px 16px 16px 4px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                      }}
                    >
                      {item.systemText}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Hero centrado cuando no hay mensajes (Figma) */}
          {!hasMessages && (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px",
                textAlign: "center",
              }}
            >
              <Logo />
              <h2 style={{ margin: 0, fontWeight: 500, color: "#222", fontSize: "32px", fontFamily: "Poppins", fontStyle:"normal", lineHeight:"normal" }}>
                How are you <span style={{ color: "#6340FF" }}>feeling</span> today?
              </h2>
              <div style={{ width: "100%", maxWidth: "720px" }}>
                <InputForm message={message} setMessage={setMessage} onSubmit={handleSubmit} />
              </div>
            </div>
          )}

          {/* Footer con input cuando hay mensajes */}
          {hasMessages && (
            <div style={{ marginTop: "12px", borderTop: "1px solid #eee", paddingTop: "16px" }}>
              <div
                style={{
                  maxWidth: "720px",
                  width: "100%",
                  margin: "0 auto",
                }}
              >
                <InputForm message={message} setMessage={setMessage} onSubmit={handleSubmit} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Home;
