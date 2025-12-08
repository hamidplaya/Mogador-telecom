//Header.jsx
import { useState } from "react";
import Logout from "../../pages/Authentication/Logout";

export default function Header({ setIsOpen }) {

  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="header-top" header-theme="light">
      <div className="container-fluid">
        <div className="d-flex justify-content-between">
          <div className="top-menu d-flex align-items-center">

            <button
              type="button"
              className="btn-icon mobile-nav-toggle d-lg-none"
              onClick={() => setIsOpen(true)}
            >
              <span />
            </button>

            {/* -------- 🔍 SEARCH WRAPPER -------- */}
            <div className={`header-search ${searchOpen ? "open" : ""}`}>
              <div className="input-group">

                {/* ❌ CLOSE BUTTON */}
                <span
                  className="input-group-addon search-close"
                  onClick={() => setSearchOpen(false)}
                  style={{ cursor: "pointer" }}
                >
                  <i className="ik ik-x" />
                </span>

                {/* 📝 INPUT FIELD */}
                <input
                  type="text"
                  className="form-control"
                  style={{
                    width: searchOpen ? "200px" : "0px",
                    transition: "0.3s",
                  }}
                />

                {/* 🔍 SEARCH BUTTON */}
                <span
                  className="input-group-addon search-btn"
                  onClick={() => setSearchOpen(true)}
                  style={{ cursor: "pointer" }}
                >
                  <i className="ik ik-search" />
                </span>

              </div>
            </div>

            <button type="button" id="navbar-fullscreen" className="nav-link">
              <i className="ik ik-maximize" />
            </button>
          </div>

          {/* ------ باقي الهيدر بدون تغيير ------ */}
          <div className="top-menu d-flex align-items-center">
            <Logout />
          </div>
        </div>
      </div>
    </header>
  );
}
