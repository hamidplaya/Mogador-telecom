import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { Route_Dashboard, Route_Login } from "../../router";

export default function Login(){

    const [email, setEmail] = useState("hamid@gmail.com");
    const [password, setPassword] = useState("123456");
    const navigate = useNavigate();
    const { login } = useAuth();
    // submit form
    const submitform = async (e)=>{
        e.preventDefault()
        const res = await login (email, password);
        if ( res === 204  ) navigate(Route_Dashboard);
    }

    return <>
        <form onSubmit={submitform}>
            <div className="form-group">
              <input onChange={(e)=>setEmail(e.target.value)} type="text" className="form-control" placeholder="Email" required value={email} />
              <i className="ik ik-user" />
            </div>
            <div className="form-group">
              <input onChange={(e)=>setPassword(e.target.value)} type="password" className="form-control" placeholder="Password" required value={password} />
              <i className="ik ik-lock" />
            </div>
            <div className="row">
              <div className="col text-left">
                <label className="custom-control custom-checkbox">
                  <input type="checkbox" className="custom-control-input" id="item_checkbox" name="item_checkbox" defaultValue="option1" />
                  <span className="custom-control-label">&nbsp;Remember Me</span>
                </label>
              </div>
              <div className="col text-right">
                <a href="forgot-password.html">Forgot Password ?</a>
              </div>
            </div>
            <div className="sign-btn text-center">
              <button className="btn btn-theme">Sign In</button>
            </div>
          </form>
    </>
}
