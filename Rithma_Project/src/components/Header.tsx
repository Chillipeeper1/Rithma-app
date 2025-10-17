import { NavLink } from "react-router-dom";

const Header = () => {
    return(

        <header className = "bg-gray-800 text-white shadow-md"> 
            <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-cyan-400">Rithma</h1>
                    <div className="flex space-x-6">
                        <NavLink to="/" className="hover:text-cyan-300 transition-colors">Home</NavLink>
                            <NavLink to="/about" className="hover:text-cyan-300 transition-colors">About</NavLink>
                                <NavLink to="/contact" className="hover:text-cyan-300 transition-colors">Contact</NavLink>
        </div>
      </nav>
        
        </header>
    );
}; 

export default Header;