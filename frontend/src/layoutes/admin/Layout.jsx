import { Navigate, Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Appsidebar from "./Appsidebar";
import Rightsidebar from "./Rightsidebar";
import Chatpanel from "./Chatpanel";
import { useAuth } from "../../context/AuthContext";
import { Route_Login } from "../../router";
import { useState } from "react";

export default function Layout(){
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    if ( ! user ) {
        // إذا كان غير مسجل الدخول → يحول للـ login
        return <Navigate to={Route_Login} />;
    }
    return <>
        <Header setIsOpen={setIsOpen} />
        <div className="page-wrap">
            <Appsidebar isOpen={isOpen} setIsOpen={setIsOpen} />
            <div className="main-content">
            <div className="container-fluid">
                <Outlet/>
            </div>
            </div>
            <Rightsidebar/>
            <Chatpanel/>
            <Footer/>
        </div>
    </>

}
