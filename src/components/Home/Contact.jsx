import React from 'react';

const Contact = () => {
  return (
    <section className="section-content section section-contact pad_section" id="section-11" data-name="CONTACT">
      <div className="container">
        <div className="title-section">
          <p>CONTAC<span>T</span></p>
        </div>
        <div className="contact-grid">
          <div className="contact-info">
            <p className="contact-item">address: Minerva-weg 5, 8239 DL Lelystad.</p>
            <p className="contact-item">formerly: Pieters-bergweg 291, 1105BM, Amsterdam.</p>
            <p className="contact-item">VAT: NL861627581B01</p>
            <p className="contact-item">Chamber of Commerce: 80314058</p>
            <p className="contact-item">Phone number: +31616238103</p>
            <p className="contact-item">Mon-Sat 09:00 – 19:00</p>
            <p className="contact-item">Chat with us on WhatsApp, 24/7 available.</p>
            <a href="https://wa.me/31616238103" className="whatsapp-icon">
              <img src="/src/assets/images/wa.png" alt="WhatsApp" />
            </a>
            <p className="contact-item underline"><Link to="/terms">General terms and conditions</Link></p>
          </div>
          <div className="social-links">
             <div className="footer-col">
              <p className="footer-title">E-MAIL:</p>
              <a href="mailto:info@thepastry.nl">info@thepastry.nl</a>
            </div>
            <div className="footer-col">
              <p className="footer-title">SOCIAL NETWORKS:</p>
              <div className="social-icons">
                 <a href="https://facebook.com/thepastry.nl" target="_blank" rel="noreferrer">
                    <img src="/src/assets/images/face.svg" alt="Facebook" />
                 </a>
                 <a href="https://instagram.com/thepastry.nl" target="_blank" rel="noreferrer">
                    <img src="/src/assets/images/inst.svg" alt="Instagram" />
                 </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bot-section">
        <a href="#section-1" className="arrow-bot arrow-up">
          <img src="/src/assets/images/arrow-up.png" alt="Back to top" />
        </a>
      </div>
    </section>
  );
};

import { Link } from 'react-router-dom';
export default Contact;
