import React, { useEffect } from 'react';
import Header from '../components/Common/Header';
import Hero from '../components/Home/Hero';
import ProductSection from '../components/Home/ProductSection';
import AboutUs from '../components/Home/AboutUs';
import Contact from '../components/Home/Contact';
import FixedNav from '../components/Home/FixedNav';
import { products } from '../data/products';

const Home = ({ lang = 'nl' }) => {
  useEffect(() => {
    // Scroll snapping logic or generic smooth scrolling for anchors
    const handleAnchorClick = (e) => {
      const targetId = e.currentTarget.getAttribute('href');
      if (targetId?.startsWith('#')) {
        e.preventDefault();
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    const anchors = document.querySelectorAll('a[href^="#"]');
    anchors.forEach((anchor) => anchor.addEventListener('click', handleAnchorClick));

    return () => {
      anchors.forEach((anchor) => anchor.removeEventListener('click', handleAnchorClick));
    };
  }, []);

  return (
    <div className="home-page">
      <Header />
      <FixedNav />
      <main id="fullpage">
        <Hero />
        {products.map((product) => (
          <ProductSection key={product.id} product={product} />
        ))}
        <AboutUs />
        <Contact />
      </main>
    </div>
  );
};

export default Home;
