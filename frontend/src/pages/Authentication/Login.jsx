//Login.jsx
import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { Route_Dashboard } from "../../router";

export default function Login() {

    const [email, setEmail] = useState("hamid@gmail.com");
    const [password, setPassword] = useState("123456");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { login, errors } = useAuth(); // ⭐ جلب الأخطاء

    const submitform = async (e)=>{
        e.preventDefault();
        setLoading(true);

        const result = await login(email, password);
        setLoading(false);

        if (result === 204) {
            navigate(Route_Dashboard);
        }
    };

    return (
        <form onSubmit={submitform}>

            {/* ⭐ عرض الأخطاء العامة */}
            {errors?.message && (
                <div className="alert alert-danger py-2">{errors.message}</div>
            )}

            {/* ⭐ عرض أخطاء Email */}
            {errors?.email && (
                <div className="alert alert-danger py-2">{errors.email[0]}</div>
            )}

            {/* ⭐ عرض أخطاء Password */}
            {errors?.password && (
                <div className="alert alert-danger py-2">{errors.password[0]}</div>
            )}

            <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e)=>setEmail(e.target.value)}
                    required
                />
            </div>

            <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e)=>setPassword(e.target.value)}
                    required
                />
            </div>

            <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
            >
                {loading ? (
                    <span className="spinner-border spinner-border-sm"></span>
                ) : (
                    "Submit"
                )}
            </button>
        </form>
    );
}
