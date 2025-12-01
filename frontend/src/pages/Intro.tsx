import {Image} from "../components/Image.tsx";
import {Logo} from "../components/Logo.tsx";
import {useNavigate} from "react-router-dom";
import spotifylogo from "../images/Spotify_Primary_Logo_RGB_White.png";
function Intro() {
    const navigate = useNavigate();

    const handleLogoClick = () => {
        navigate("/");
    };

    const HandleSpotifyClick = () => {
        navigate("/home")
    }
  return (
    <div
      style={{
        background: "#6340FF",
        position: "fixed",
        inset: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden"
      }}
    >
      <Image />
        <h1 style={{
            fontFamily: "Coolvetica",
            fontSize: "30px",
            color: "black",
            position: "absolute",
            top: "30px",
            right: "50px"}}>
            Rithma
        </h1>
        <h2 style={{
            fontFamily: "Coolvetica",
            fontSize: "80px",
            color: "white",
            position: "absolute",
            top: "70px",
            right: "300px",
            fontStyle:"normal",
            fontWeight:"400",
            lineHeight:"normal"}}>
            Just Chill
        </h2>
        <h3 style={{
            fontFamily: "Poppins",
            fontSize: "25px",
            fontStyle: "normal",
            fontWeight:"500",
            lineHeight:"normal",
            top:"230px",
            position:"absolute",
            right:"150px",
            color:"white"}}>
            Get music recommendations
        </h3>
        <button
            onClick={handleLogoClick}
            style={{
                position: "absolute",
                top: "10px",
                left: "10px",
                zIndex: 10,
                background: "transparent",
                border:"none",
                padding: "0",
                cursor: "pointer",
            }}
            aria-label="Open Home"
        >
            <Logo />
        </button>

        <button
  onClick={HandleSpotifyClick}
  style={{
    position: "absolute",
    bottom: "50px",
    right: "50px",
    zIndex: 10,
    display: "flex",
    alignItems: "center",
    gap: "16px",
    background: "#000",
    color: "#FFFFFF",
    fontFamily: "Poppins",
    fontSize: "16px",
    fontWeight: 500,
    letterSpacing: "0.5px",
    padding: "12px 32px",
    border: "none",
    cursor: "pointer",
    borderRadius: "999px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.45)",
    transform: "translate(-300px, -270px)",
  }}
  aria-label="Connect with Spotify"
>
  <span
    style={{
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: "transparent",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    <img
      src={spotifylogo}
      alt="Spotify"
      style={{ width: "24px", height: "24px", display: "block" }}
    />
  </span>
  CONNECT WITH SPOTIFY
</button>

      <div
        style={{
          position: "absolute",
          top: "10px",
          left: "10px",
          zIndex: 10
        }}
      >

      </div>

    </div>
  );
}


export default Intro;