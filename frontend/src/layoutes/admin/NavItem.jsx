import { useState } from "react";
import { Link } from "react-router-dom";

export default function NavItem({ label, icon, links }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = (e) => {
    e.preventDefault();
    setIsOpen(!isOpen);
  };

  return (
    <div className={`nav-item has-sub ${isOpen ? 'open' : ''}`}>
      <a onClick={toggleOpen} href="#">
        <i className={`ik ${icon}`} />
        <span>{label}</span>
      </a>
      <div className="submenu-content">
        {links.map((link, idx) => (
          <Link key={idx} to={link.to} className="menu-item">
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
