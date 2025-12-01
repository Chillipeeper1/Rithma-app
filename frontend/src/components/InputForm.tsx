import React, { useState } from "react";

export function InputForm({
  message,
  setMessage,
  onSubmit,
  isLoading: externalLoading,
}: {
  message: string;
  setMessage: (msg: string) => void;
  onSubmit: (text: string) => void;
  isLoading?: boolean;
}) {
  const [internalLoading, setInternalLoading] = useState(false);

  const isLoading = externalLoading ?? internalLoading;

  const submit = () => {
    const text = message.trim();
    if (!text) return;

    if (externalLoading !== undefined) {
      // El padre controla el loading: sólo llamamos onSubmit
      onSubmit(text);
      return;
    }

    setInternalLoading(true);
    try {
      onSubmit(text);
    } finally {
      setInternalLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <input
        placeholder="I'm happy!"
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        style={{
          borderRadius: "40px",
          padding: "10px 15px",
          border: "1px solid #ccc",
          width: "100%",
          height: "40px",
          background: "#DED7FF",
          boxShadow: "0 4px 11.4px 0 rgba(0, 0, 0, 0.22)",
        }}
        aria-label="Message input"
      />
      <button
        type="button"
        onClick={submit}
        disabled={isLoading}
        style={{
          background: "white",
          border: "none",
          cursor: "pointer",
          padding: 0,
          opacity: isLoading ? 0.6 : 1,
        }}
        aria-label="Send message"
      >
        {/* Aquí podrías añadir un icono de enviar en el futuro */}
      </button>
    </div>
  );
}