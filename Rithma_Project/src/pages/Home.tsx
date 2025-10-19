import { Header } from "../components/Header";
import { Logo } from "../components/Logo";
import { Middle } from "../components/Middle";
import { InputForm } from "../components/InputForm";

function Home() {
  return (
    <div style={{ textAlign: "center" }}>
      <Header />
      <Logo />
      <Middle />
      <InputForm />
    </div>
  );
}

export default Home;
