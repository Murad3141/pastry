import React from 'react';

const Hero = () => {
  return (
    <section className="section-head section fp-section fp-table" id="section-1" data-name="HOME">
      <div className="fp-tableCell">
        <div className="head-content">
          <div className="container">
            <div className="logo logo-head">
              <div className="logo__decor1">
                <img className="svg" src="/src/assets/images/logo_1.svg" alt="" />
              </div>
              <div className="logo__decor2">
                <img className="svg" src="/src/assets/images/logo_2.svg" alt="" />
              </div>
              <div className="logo-text">
                THE <span>PASTRY</span>
              </div>
            </div>
            <div className="head-text-bot">
              ELEVATE YOUR CELEBRATIONS!
            </div>
          </div>
        </div>
        <div className="bot-section">
          <a href="#section-41" className="arrow-bot">
            <img src="/src/assets/images/arrow-bot.png" alt="Scroll down" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
