import { Header } from "../components/Header";
import { useLocation } from "react-router-dom";


interface Song {
    song_name: string;
    artist: string;
    album_art_url: string;
}

interface LocationState {
    message?: string;
    song?: Song;
}

function Chat() {
  const location = useLocation();
    const { message = "", song} = (location.state as LocationState) || {};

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

        {song && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              padding: "20px",
            }}
          >
            <div
              style={{
                  backgroundColor: "#F4F1FF",
                  borderRadius: "20px",
                  padding: "15px 20px",
                  maxWidth: "400px",
              }}
              >
                <h3 style={{ margin: "0 0 10px 0" }} > {song.song_name}</h3>
                                <p style={{margin: "0 0 10px 0", color:"#666"}}>{song.artist}</p>
                <img

                    src={song.album_art_url}
                    alt="Album Art"
                    style={{width: "150px", borderRadius: "10px"}}

                />
                </div>
            </div>
            )}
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
