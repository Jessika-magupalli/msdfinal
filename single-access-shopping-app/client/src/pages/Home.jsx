import React from "react";

export default function Home() {
  return (
    <div className="home-container">
      <header className="hero-section">
        <h1>Welcome to ShopEasy 🛍️</h1>
        <p>Discover the latest trends and exclusive deals — all in one place!</p>
        <button className="shop-now-btn">Shop Now</button>
      </header>

      <section className="features">
        <div className="feature">
          <h3>🕒 Fast Delivery</h3>
          <p>Get your orders delivered to your doorstep in no time.</p>
        </div>
        <div className="feature">
          <h3>💳 Secure Payment</h3>
          <p>All transactions are protected and encrypted.</p>
        </div>
        <div className="feature">
          <h3>🎁 Exclusive Offers</h3>
          <p>Enjoy special discounts and festival offers all year long.</p>
        </div>
      </section>
    </div>
  );
}
