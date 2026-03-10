import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
    document.body.classList.toggle('open');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    document.body.classList.remove('open');
  };

  return (
    <header className="header">
      <div className="container desktop">
        <div className="header-content">
          <Link to="/" className="logo">
            <div className="logo__decor1">
              <img className="svg" src="/src/assets/images/logo_1.svg" alt="The Pastry Logo Decor 1" />
            </div>
            <div className="logo__decor2">
              <img className="svg" src="/src/assets/images/logo_2.svg" alt="The Pastry Logo Decor 2" />
            </div>
          </Link>
          <nav className="navigation">
            <ul>
              <li><a href="#section-1">Home</a></li>
              <li><a href="#section-41">Taarten</a></li>
              <li><a href="#section-10">About us</a></li>
              <li><a href="#section-11">Contact</a></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li className="lang-switchers">
                <a href="/index.htm"><img src="/src/assets/images/nl.png" alt="NL" /></a>
                <a href="/en/index.htm"><img src="/src/assets/images/en.png" alt="EN" /></a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div className="container mobile">
        <div className="header-content">
          <div className={`tog-nav ${mobileMenuOpen ? 'active' : ''}`} onClick={toggleMobileMenu}>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <Link to="/" className="logo">
             <div className="logo__decor1">
              <img className="svg" src="/src/assets/images/logo_1.svg" alt="The Pastry Logo Decor 1" />
            </div>
            <div className="logo__decor2">
              <img className="svg" src="/src/assets/images/logo_2.svg" alt="The Pastry Logo Decor 2" />
            </div>
          </Link>
          <div className="cart-mobile">
            <Link to="/cart">
              <img src="/src/assets/images/cart.svg" alt="Cart" />
              <span className="cart-count">0</span>
            </Link>
          </div>
        </div>
        <nav className={`navigation ${mobileMenuOpen ? 'open' : ''}`}>
          <ul>
            <li><a href="#section-1" onClick={closeMobileMenu}>Home</a></li>
            <li><a href="#section-41" onClick={closeMobileMenu}>Taarten</a></li>
            <li><a href="#section-10" onClick={closeMobileMenu}>About us</a></li>
            <li><a href="#section-11" onClick={closeMobileMenu}>Contact</a></li>
            <li><Link to="/faq" onClick={closeMobileMenu}>FAQ</Link></li>
            <li className="lang-switchers">
              <a href="/index.htm"><img src="/src/assets/images/nl.png" alt="NL" /></a>
              <a href="/en/index.htm"><img src="/src/assets/images/en.png" alt="EN" /></a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
