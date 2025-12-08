import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'


// 🖌 الخطوط (Google Fonts أو fontsource)
import "@fontsource/nunito-sans/300.css";
import "@fontsource/nunito-sans/400.css";
import "@fontsource/nunito-sans/600.css";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/nunito-sans/800.css";

/* Sidebar.css
import "./Sidebar.css";*/

/* أمثلة استيراد CSS (لو ثبتت من npm أو وضعت داخل src)
import 'bootstrap/dist/css/bootstrap.min.css'
import "tempusdominus-bootstrap-4/build/css/tempusdominus-bootstrap-4.min.css";
// CSS الأساسي
import "./assets/themekit/dist/css/theme.min.css";
import "./assets/themekit/node_modules/icon-kit/dist/css/iconkit.min.css";
import 'bootstrap/dist/js/bootstrap.min.js'
import $ from "jquery";*/


// ✅ Bootstrap 5 (CSS فقط)
import "bootstrap/dist/css/bootstrap.min.css";

// ✅ ThemeKit (بعد Bootstrap عشان يغيّر بعض الاستايل لو لزم)
import "./assets/themekit/dist/css/theme.min.css";
import "./assets/themekit/node_modules/icon-kit/dist/css/iconkit.min.css";

// ❌ ما نحتاج jQuery أو bootstrap.js لأن React + Bootstrap 5 يشتغل بدونهم

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
         <App />
    </AuthProvider>
  </StrictMode>,
)
