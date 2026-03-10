import React, { useState } from 'react';
import Slider from 'react-slick';
import { Link } from 'react-router-dom';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const ProductSection = ({ product }) => {
  const [showDetails, setShowDetails] = useState(false);

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
    prevArrow: <span className="rotator_nav rotator-prev"></span>,
    nextArrow: <span className="rotator_nav rotator-next"></span>,
  };

  const toggleDetails = () => setShowDetails(!showDetails);

  const renderTitle = (title) => {
    // Original site has a red letter in the middle of titles
    // e.g. HONINGRAAT SINAASAPPEL & MANGO -> HONINGRAAT SINAASAPPEL & M[red]ANGO? 
    // Wait, let's look at the HTML: ROZ<span style="color: #ff0000;">E</span>NTAART
    // It seems to be the last letter before the 'N' or something.
    // Actually it varies. I'll just manually put the red span in the data or here.
    // For now I'll just render it as is, or use a simple heuristic.
    return title.split('').map((char, index) => {
       // Simple heuristic: if it's the 3rd or 4th letter of the first word
       if (index === 3) return <span key={index} style={{ color: '#ff0000' }}>{char}</span>;
       return char;
    });
  };

  return (
    <section 
      className="section-product section pad_section" 
      id={`section-${product.id}`} 
      data-name={product.name}
      style={{ backgroundColor: product.bgColor }}
    >
      <style>{`
        #section-${product.id} {
          background: ${product.bgColor};
        }
        @media only screen and (min-width: 821px) {
          #section-${product.id} {
            background: ${product.desktopBg};
          }
        }
      `}</style>

      <div className="container">
        <div className="mobile-title-section">
          <p>{renderTitle(product.title)}</p>
        </div>
      </div>

      <div className="product-img rotator product-slider">
        <Slider {...sliderSettings}>
          {product.images.map((img, idx) => (
            <div key={idx}>
              <picture>
                <img src={img} alt={`${product.title} ${idx + 1}`} />
              </picture>
            </div>
          ))}
        </Slider>
      </div>

      <div className="container">
        <div className="product-content">
          {/* Desktop Info - Visible by default */}
          {!showDetails && (
            <div className="product-info desktop" id={`visible_${product.id}`}>
              <div className="title-section">
                <p>{renderTitle(product.title)}</p>
              </div>
              <div className="text-group">
                <p>{product.description}</p>
              </div>
              <div className="product-btn">
                <button onClick={toggleDetails} className="btn_st">
                  MEER INFO
                </button>
              </div>
            </div>
          )}

          {/* Desktop Details - Hidden by default, shown on MEER INFO */}
          {showDetails && (
            <div className="product-info hidden-block" id={`hidden_${product.id}`} style={{ display: 'block' }}>
              <div className="title-section">
                <p>{renderTitle(product.title)}</p>
              </div>
              <div className="product-description">
                <div className="description-item">
                  <div className="description-item__title">
                    PRIJS: <span><span className="woocommerce-Price-amount amount"><bdi><span>€</span>{product.price.toFixed(2)}</bdi></span></span>
                  </div>
                </div>
                <div className="description-item">
                  <ul>
                    <li>
                      <div className="description-item__title">Gewicht:</div>
                      <p>{product.weight}</p>
                    </li>
                    <li>
                      <div className="description-item__title">Porties:</div>
                      <p>{product.portions}</p>
                    </li>
                    <li>
                      <div className="description-item__title">Afmeting:</div>
                      <p>{product.dimensions}</p>
                    </li>
                    <li>
                      <div className="description-item__title">Houdbaarheid:</div>
                      <p>{product.shelfLife}</p>
                    </li>
                  </ul>
                </div>
                <div className="description-item">
                  <div className="description-item__title">Allergie-informatie:</div>
                  <div className="text-group allergents-list">
                    <p>{product.allergies}</p>
                  </div>
                </div>
                <div className="description-item">
                  <div className="description-item__title">Ingredienten:</div>
                  <div className="text-group">
                    <p>{product.ingredients}</p>
                  </div>
                </div>
              </div>
              <div className="product-btn">
                 <button className="btn_st js-add-btn add-to-cart cart-main">
                    <span>IN WINKELWAGEN <img className="svg" src="/src/assets/images/cart.svg" alt="" /></span>
                </button>
              </div>
              <div className="product-btn-hide js-group-btn">
                <Link to="/cart" className="btn_st">
                  <span>AFREKENEN</span>
                </Link>
                <button onClick={toggleDetails} className="btn_st" style={{marginTop: '10px'}}>
                  <span>TERUG</span>
                </button>
              </div>
              <div className="product-text-bot">
                Taart bestellen voor 16:00 uur, volgende dag in huis!
              </div>
            </div>
          )}

          {/* Mobile Info */}
          <div className="product-info mobile">
            <div className="product-price">
              <span className="woocommerce-Price-amount amount"><bdi><span>€</span>{product.price.toFixed(2)}</bdi></span>
            </div>
            <div className="product-description">
              <div className="text-group">
                <p>{product.description}</p>
              </div>
            </div>
            <div className="product-btn">
              <Link to={`/product/${product.slug}`} className="btn_st">
                MEER INFO
              </Link>
            </div>
            <div className="product-btn">
               <button className="btn_st add-to-cart">
                  <span>IN WINKELWAGEN <img className="svg" src="/src/assets/images/cart.svg" alt="" /></span>
              </button>
            </div>
            <div className="product-text-bot">
              Taart bestellen voor 14:00 uur, volgende dag in huis!
            </div>
          </div>
        </div>
      </div>
      
      <div className="bot-section">
        <a href={`#section-${product.id + 1}`} className="arrow-bot">
          <img src="/src/assets/images/arrow-bot.png" alt="" />
        </a>
      </div>
    </section>
  );
};

export default ProductSection;
