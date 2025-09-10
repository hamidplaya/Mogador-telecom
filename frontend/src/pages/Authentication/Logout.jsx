import { useNavigate } from "react-router-dom";
//import { axiosClient } from "../../api/axios";
import Cookies from 'js-cookie';
import { useAuth } from "../../context/AuthContext";
import { Route_Login } from "../../router";

export default function Logout(){
    //const csrfToken = Cookies.get('XSRF-TOKEN');
    const navigate = useNavigate();
    const { logout } = useAuth();
    // logout
    const handleLogout = async (e) => {
        e.preventDefault();
        try {
            await logout();
            navigate(Route_Login);
        } catch (err) {
            console.error(err);
        }
    };

    return <>
        <a onClick={handleLogout} className="dropdown-item" href="#"><i className="ik ik-power dropdown-icon" /> Logout</a>
    </>
}
