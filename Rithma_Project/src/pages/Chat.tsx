import { Header } from "../components/Header";
import { useLocation } from "react-router-dom";

function Chat() {
  const location = useLocation();
  const message = location.state?.message || "";
  return (
    <div>
      <Header />
      <div
        style={{ display: "flex", justifyContent: "flex-end", padding: "20px" }}
      >
        <div
          style={{
            backgroundColor: "#DED7FF",
            borderRadius: "20px",
            padding: "15px 20px",
            maxWidth: "300px",
            textAlign: "right",
          }}
        >
          <p> {message} </p>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          padding: "20px",
          gap: "10px",
          marginTop: "350px",
        }}
      >
        <input
          type="text"
          placeholder="Type something"
          style={{
            borderRadius: "30px",
            padding: "10px 15px",
            border: "1px solid #ccc",
            width: "720px",
            height: "50px",
            background: "#DED7FF",
          }}
        />
      </div>
    </div>
  );
}

export default Chat;
