import { useState } from "react";
import { useNavigate } from "react-router-dom";
import send from "../images/Group.svg";

interface Song {
    song_name: string;
    artist: string;
    album_art_url: string;
}
export function InputForm({
  message,
  setMessage,
}: {
  message: string;
  setMessage: (msg: string) => void;
}) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
     if (!message.trim()) return; // Prevent sending empty messages

    setIsLoading(true);
    try {
        const response = await fetch('http://127.0.0.1:8000/recommend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text:message }),
        });
        const data: Song = await response.json();
        navigate("/chat" , { state: { message, song : data } });
    }catch (error) {
        console.error("Error fetching recommendation:", error);
    } finally {
        setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
      if (e.key == "Enter") {
          handleSend();
      }
  }

  return (
    <div
      style={{
        alignItems: "center",
        marginTop: "90px",
        display: "flex",
        justifyContent: "center",
        gap: "10px",
      }}
    >
      <input
        placeholder="I'm happy!"
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={isLoading}
        style={{
          borderRadius: "30px",
          padding: "10px 15px",
          border: "1px solid #ccc",
          width: "720px",
          height: "50px",
          background: "#DED7FF",
        }}
      />

      <button
        onClick={handleSend}
        disabled={isLoading}
        style={{
          background: "white",
          border: "none",
          cursor: "pointer",
          padding: "0",
          opacity: isLoading ? 0.6 : 1,
        }}
      >
        <img src={send} alt="send logo" height="56" />
      </button>
    </div>
  );
}
