import send from "../images/Group.svg";
import { useNavigate } from "react-router-dom";

export function InputForm() {
  const navigate = useNavigate();
  const handleSend = () => {
    navigate("/chat");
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
        style={{
          borderRadius: "30px",
          padding: "10px 15px",
          border: "1px solid #ccc",
          width: "720px",
          height: "70px",
          background: "#DED7FF",
        }}
      ></input>

      <button
        onClick={handleSend}
        style={{
          background: "white",
          border: "none",
          cursor: "pointer",
          padding: "0",
        }}
      >
        <img src={send} alt="send logo" height="56 " />
      </button>
    </div>
  );
}
