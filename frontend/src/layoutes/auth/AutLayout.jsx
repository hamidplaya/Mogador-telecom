import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Login from "../../pages/Authentication/Login.JSX";
import { Route_Dashboard } from "../../router";
//import { useEffect, useState } from "react";

export default function AutLayout(){
    const { user, isChecking  } = useAuth();
    if (isChecking) {
        return null; // أو Spinner
    }
    if (user) {
        // إذا كان مسجل الدخول → يحول للـ Dashboard
        return <Navigate to={Route_Dashboard} replace />
    }

    return <>

            <div className="auth-wrapper">
                <div className="container-fluid h-100">
                    <div className="row flex-row h-100 bg-white">
                    <div className="col-xl-8 col-lg-6 col-md-5 p-0 d-md-block d-lg-block d-sm-none d-none">
                        <div className="lavalite-bg" style={{backgroundImage: 'url("/public/themekit/img/auth/login-bg.jpg")'}}>
                        <div className="lavalite-overlay" />
                        </div>
                    </div>
                    <div className="col-xl-4 col-lg-6 col-md-7 my-auto p-0">
                        <div className="authentication-form mx-auto">
                        <div className="logo-centered">
                            <a href="../index.html"><img src="/public/themekit/src/img/brand.svg" alt /></a>
                        </div>
                        <h3>Sign In to ThemeKit</h3>
                        <p>Happy to see you again!</p>
                                <Login/>
                        <div className="register">
                            <p>Don't have an account? <a href="register.html">Create an account</a></p>
                        </div>
                        </div>
                    </div>
                    </div>
                </div>
            </div>

    </>
}
