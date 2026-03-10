import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/Common/Header';
import { products } from '../data/products';
import Slider from 'react-slick';

const ProductDetail = () => {
  const { slug } = useParams();
  const product = products.find((p) => p.slug === slug);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return <div>Product not found</div>;
  }

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
  };

  return (
    <div className="product-page single-product">
      <Header />
      <main className="main-content">
        <section className="section__desktop single">
          <div className="container">
            <div className="product-layout">
              <div className="product-gallery">
                <Slider {...sliderSettings}>
                   {product.images.map((img, idx) => (
                    <div key={idx}>
                      <img src={img} alt={product.title} />
                    </div>
                  ))}
                </Slider>
              </div>
              <div className="product-summary">
                <h1 className="product-title">{product.title}</h1>
                <p className="price">
                  <span className="woocommerce-Price-amount amount">
                    <bdi><span>€</span>{product.price.toFixed(2)}</bdi>
                  </span>
                </p>
                <div className="product-details-grid">
                  <div className="detail-item">
                    <strong>Gewicht:</strong> <span>{product.weight}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Porties:</strong> <span>{product.portions}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Afmeting:</strong> <span>{product.dimensions}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Houdbaarheid:</strong> <span>{product.shelfLife}</span>
                  </div>
                </div>
                <div className="product-info-block">
                  <h3>Allergie-informatie:</h3>
                  <p>{product.allergies}</p>
                </div>
                <div className="product-info-block">
                  <h3>Ingredienten:</h3>
                  <p>{product.ingredients}</p>
                </div>
                
                <form className="cart-form">
                  <div className="quantity-wrapper">
                    <input 
                      type="number" 
                      value={quantity} 
                      onChange={(e) => setQuantity(parseInt(e.target.value))} 
                      min="1" 
                    />
                  </div>
                  <button type="submit" className="btn_st add-to-cart-btn">
                    VOEG TOE AAN WINKELWAGEN
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ProductDetail;
