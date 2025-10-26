import { Header } from "../components/Header";
import { Logo } from "../components/Logo";
import { Middle } from "../components/Middle";
import { InputForm } from "../components/InputForm";
import { useState } from "react";

function Home() {
  const [message, setMessage] = useState("");

  return (
    <div style={{ textAlign: "center" }}>
      <Header />
      <Logo />
      <Middle />
      <InputForm message={message} setMessage={setMessage} />
    </div>
  );
}

export default Home;
