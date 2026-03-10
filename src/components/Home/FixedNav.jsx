import React, { useEffect, useState } from 'react';
import { products } from '../../data/products';

const FixedNav = () => {
  const [activeId, setActiveId] = useState('section-1');

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('section');
      let current = '';
      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        if (window.pageYOffset >= sectionTop - 100) {
          current = section.getAttribute('id');
        }
      });
      if (current) setActiveId(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'section-1', name: 'HOME' },
    ...products.map(p => ({ id: `section-${p.id}`, name: p.name })),
    { id: 'section-10', name: 'ABOUT US' },
    { id: 'section-11', name: 'CONTACT' }
  ];

  return (
    <ul className="fixed_nav">
      {navItems.map((item) => (
        <li key={item.id} className={activeId === item.id ? 'active' : ''}>
          <a href={`#${item.id}`}>
            <span>{item.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
};

export default FixedNav;
