import { useState } from "react";
import { useNavigate } from "react-router-dom";
import send from "../images/Group.svg";

export function InputForm({
  message,
  setMessage,
}: {
  message: string;
  setMessage: (msg: string) => void;
}) {
  const navigate = useNavigate();

  const handleSend = () => {
    navigate("/chat", { state: { message } });
  };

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
        style={{
          background: "white",
          border: "none",
          cursor: "pointer",
          padding: "0",
        }}
      >
        <img src={send} alt="send logo" height="56" />
      </button>
    </div>
  );
}
