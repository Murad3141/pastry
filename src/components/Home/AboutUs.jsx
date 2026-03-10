import React from 'react';

const AboutUs = () => {
  return (
    <section className="section-content section pad_section" id="section-10" data-name="ABOUT US">
      <div className="container">
        <div className="content-grid">
          <div className="content-img">
            <picture>
              <img src="/src/assets/images/about-origami-mobile-2.png" alt="About us" />
            </picture>
          </div>
          <div className="content-info">
            <div className="title-section">
              <p>ABOUT US</p>
            </div>
            <div className="text-group">
              <p>At The Pastry, we take great pride in providing our customers with exceptional service and quality products. We are here to help you elevate your celebrations, events to a next level, surprise and impress your guests, friends and all the people love.</p>
              <p>Ordinary cakes have lost the intended “Wow!” effect a long time ago, we want to help you bring that same excitement back in your special events.</p>
              <p>You are at a place where you can buy feelings in the same simple cake box, raised eyebrows, tantalized taste buds, excitement and energetic atmosphere after you slide the cake out of the box.</p>
              <p>Each of the cake is made from pure, natural ingredients and we think that their tastes are as unique as their appearance.</p>
              <p>We operate as an online bakery and offer delivery throughout the Netherlands. Ordered before 2:00 PM today, delivered the next day. (excluding Sundays).</p>
              <p>We appreciate your time and thank you for visiting our website.</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bot-section">
        <a href="#section-11" className="arrow-bot">
          <img src="/src/assets/images/arrow-bot.png" alt="" />
        </a>
      </div>
    </section>
  );
};

export default AboutUs;
