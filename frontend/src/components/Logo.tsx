import logo from "../images/LOGO_rithma.svg";

export function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <img src={logo} alt="Rithma logo" height="150" />

      <h1 style={{ fontFamily: "Coolvetica" }}>
        <span style={{ color: "#FFA600" }}>RITH</span>
        <span style={{ color: "#000" }}>MA</span>
      </h1>
    </div>
  );
}
