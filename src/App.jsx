import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import FAQ from './pages/FAQ';

// Styles
import './styles/libs.min.css';
import './styles/style.css';
import './styles/main.css';
import './styles/media.css';
import './styles/fix.css';
import './styles/woocommerce.css';
import './styles/wooswipe.css';
import './styles/fpf-front.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/en" element={<Home lang="en" />} />
        <Route path="/product/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/faq" element={<FAQ />} />
      </Routes>
    </Router>
  );
}

export default App;
