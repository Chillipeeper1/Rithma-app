import image from "../images/chica2.png";

export function Image() {
    return (
        <div style={{display: "flex" ,
            justifyContent: "center" ,
            alignItems: "center",
            padding: "1rem",
            width: "100%",
            height: "100%"
        }}
        >
            <img src={image}
                 alt="Chica"
                 style={{
                     width: "1700px" ,
                     height: "auto",
                     aspectRatio: 700/467,
                     transform: "translate(-30px, -150px)"
            }}
            />


        </div>
    );
}
