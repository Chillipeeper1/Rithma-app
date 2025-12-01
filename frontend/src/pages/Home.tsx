// frontend/src/pages/Home.tsx
import { useEffect, useRef, useState } from "react";
import { InputForm } from "../components/InputForm";
import { Logo } from "../components/Logo";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

type Message = {
  id: string;
  userText: string;
  systemText: string;
  createdAt: number;
  // datos opcionales de la canción recomendada
  songName?: string;
  artist?: string;
  albumArtUrl?: string | null;
  previewUrl?: string | null;
  spotifyUrl?: string | null;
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
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSubmit = async (text: string) => {
    const userText = text.trim();
    if (!userText) return;

    // Limpiar error anterior y activar loading
    setErrorMessage(null);
    setIsLoading(true);

    // Mensaje del usuario
    const userMsg: Message = {
      id: `${Date.now()}-user`,
      userText,
      systemText: "",
      createdAt: Date.now(),
    };
    setCurrentMessages((prev) => [...prev, userMsg]);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/recommend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: userText }),
      });

      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.status}`);
      }

      const data = await response.json();
      console.log("Respuesta backend /recommend:", data);

      if (data.error) {
        const fallback = `Lo siento, no pude obtener una recomendación ahora mismo. (${data.error})`;
        const systemMsg: Message = {
          id: `${Date.now()}-sys-error`,
          userText: "",
          systemText: fallback,
          createdAt: Date.now(),
        };
        setCurrentMessages((prev) => [...prev, systemMsg]);
        setErrorMessage(data.error);
      } else {
        const { song_name, artist, album_art_url, preview_url, spotify_url } = data;
        const systemText = song_name && artist
          ? `Te recomiendo: "${song_name}" de ${artist}.`
          : "Aquí tienes una recomendación basada en cómo te sientes.";

        const systemMsg: Message = {
          id: `${Date.now()}-sys`,
          userText: "",
          systemText,
          createdAt: Date.now(),
          songName: song_name,
          artist,
          albumArtUrl: album_art_url,
          previewUrl: preview_url,
          spotifyUrl: spotify_url,
        };
        setCurrentMessages((prev) => [...prev, systemMsg]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error desconocido";
      const systemMsg: Message = {
        id: `${Date.now()}-sys-fetch-error`,
        userText: "",
        systemText: `Lo siento, hubo un problema al contactar el servidor. (${msg})`,
        createdAt: Date.now(),
      };
      setCurrentMessages((prev) => [...prev, systemMsg]);
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    if (currentMessages.length > 0) {
      const newConv: Conversation = {
        id: `${Date.now()}`,
        createdAt: Date.now(),
        title: currentMessages[0].userText,
        messages: currentMessages,
      };

      // Evitar duplicar el mismo chat como reciente
      const lastConv = conversations[0];
      const isSameAsLast =
        lastConv &&
        lastConv.messages.length === newConv.messages.length &&
        lastConv.messages.every((msg, index) => {
          const other = newConv.messages[index];
          return (
            msg.userText === other.userText &&
            msg.systemText === other.systemText &&
            msg.songName === other.songName &&
            msg.artist === other.artist &&
            msg.albumArtUrl === other.albumArtUrl &&
            msg.previewUrl === other.previewUrl
          );
        });

      if (!isSameAsLast) {
        setConversations((prev) => [newConv, ...prev]);
      }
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
                  {item.userText && (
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
                  )}
                  {item.systemText && (
                    <div style={{ display: "flex", justifyContent: "flex-start" }}>
                      <div
                        style={{
                          maxWidth: "70%",
                          background: "#F5F5F7",
                          color: "#222222",
                          padding: "12px 16px",
                          borderRadius: "16px 16px 16px 4px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                          display: "flex",
                          gap: "12px",
                          alignItems: "center",
                        }}
                      >
                        {item.albumArtUrl && (
                          <img
                            src={item.albumArtUrl}
                            alt={item.songName || "Album art"}
                            style={{ width: "56px", height: "56px", borderRadius: "12px", objectFit: "cover" }}
                          />
                        )}
                        <div>
                          <div>{item.systemText}</div>
                          {item.songName && item.artist && (
                            <div style={{ marginTop: "4px", fontSize: "13px", color: "#666" }}>
                              {item.songName} · {item.artist}
                            </div>
                          )}
                          {item.previewUrl && (
                            <audio
                              src={item.previewUrl}
                              controls
                              style={{ marginTop: "8px", width: "100%" }}
                            />
                          )}
                          {item.spotifyUrl && (
                            <a
                              href={item.spotifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: "inline-block",
                                marginTop: "8px",
                                padding: "8px 14px",
                                borderRadius: "999px",
                                background: "#1DB954",
                                color: "#FFFFFF",
                                fontSize: "13px",
                                fontWeight: 500,
                                textDecoration: "none",
                                fontFamily: "Poppins, sans-serif",
                              }}
                            >
                              Abrir en Spotify
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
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
                <InputForm
                  message={message}
                  setMessage={setMessage}
                  onSubmit={handleSubmit}
                  isLoading={isLoading}
                />
              </div>
              {errorMessage && (
                <p style={{ color: "#FF4D4F", marginTop: "8px", fontSize: "14px" }}>
                  {errorMessage}
                </p>
              )}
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
                <InputForm
                  message={message}
                  setMessage={setMessage}
                  onSubmit={handleSubmit}
                  isLoading={isLoading}
                />
                {errorMessage && (
                  <p style={{ color: "#FF4D4F", marginTop: "8px", fontSize: "14px" }}>
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Home;
