function Card() { 
   
    return ( 

        <div className = 'card' style = {{ 
            width: '350px'
            
            }} >  

            <div className = 'card-header'><CardBody /> </div>
               
            </div>

        
    );
}

function CardBody(){ 
    return(
        <div>
            <div className = 'card-body'>  </div>
             <h5 className = 'card-title'> Card Title </h5>
                <p className = 'card-text'> Some quick example text to build on the card title and make up the bulk of the card's content 

                </p>

                <a href = '#' className = 'btn btn-primary'> Go somewhere 

                </a>



        </div>
    )
}
export default Card;