import React from 'react';
import Header from '../components/Common/Header';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, subtotal } = useCart();

  return (
    <div className="cart-page">
      <Header />
      <div className="container">
        <h1 className="page-title">WINKELWAGEN</h1>
        {cartItems.length === 0 ? (
          <div className="empty-cart-message">
            <p>Uw winkelwagen is momenteel leeg.</p>
            <Link to="/" className="btn_st">TERUG NAAR DE SHOP</Link>
          </div>
        ) : (
          <div className="cart-container">
             <div className="cart-items-table">
               {cartItems.map((item) => (
                 <div key={item.id} className="cart-item">
                   <div className="cart-item-img">
                     <img src={item.images[0]} alt={item.title} />
                   </div>
                   <div className="cart-item-info">
                     <h3>{item.title}</h3>
                     <p className="price">€{item.price.toFixed(2)}</p>
                   </div>
                   <div className="cart-item-quantity">
                     <input 
                       type="number" 
                       value={item.quantity} 
                       onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))} 
                       min="1" 
                     />
                   </div>
                   <div className="cart-item-total">
                     <p>€{(item.price * item.quantity).toFixed(2)}</p>
                   </div>
                   <div className="cart-item-remove">
                     <button onClick={() => removeFromCart(item.id)} className="remove-btn">
                       &times;
                     </button>
                   </div>
                 </div>
               ))}
             </div>
             <div className="cart-summary">
               <div className="summary-row">
                 <span>Subtotaal:</span>
                 <span>€{subtotal.toFixed(2)}</span>
               </div>
               <div className="summary-row total">
                 <span>Totaal:</span>
                 <span>€{subtotal.toFixed(2)}</span>
               </div>
               <Link to="/checkout" className="btn_st checkout-btn">
                 AFREKENEN
               </Link>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
