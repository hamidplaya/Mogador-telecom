import { useEffect } from "react";

export default function AlertMessage({ message, type = "success", onClose }) {

    useEffect(() => {
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [message]);

    if (!message) return null;

    return (
        <div className={`alert alert-${type} alert-dismissible fade show`} role="alert">
            {message}
            <button type="button" className="btn-close" onClick={onClose}></button>
        </div>
    );
}
