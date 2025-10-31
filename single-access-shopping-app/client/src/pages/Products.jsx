import React, { useState } from "react";

export default function Products() {
  const [cart, setCart] = useState([]);

  const products = [
    { id: 1, name: "Wireless Headphones", price: 1999, img: "https://via.placeholder.com/150" },
    { id: 2, name: "Smart Watch", price: 3499, img: "https://via.placeholder.com/150" },
    { id: 3, name: "Bluetooth Speaker", price: 1299, img: "https://via.placeholder.com/150" },
    { id: 4, name: "Running Shoes", price: 2499, img: "https://via.placeholder.com/150" },
    { id: 5, name: "Sunglasses", price: 899, img: "https://via.placeholder.com/150" },
  ];

  const addToCart = (item) => {
    setCart([...cart, item]);
    alert(`${item.name} added to cart!`);
  };

  return (
    <div className="products-container">
      <h2>Our Products</h2>
      <div className="products-grid">
        {products.map((p) => (
          <div key={p.id} className="product-card">
            <img src={p.img} alt={p.name} />
            <h3>{p.name}</h3>
            <p>₹{p.price}</p>
            <button onClick={() => addToCart(p)} className="add-btn">Add to Cart</button>
          </div>
        ))}
      </div>
    </div>
  );
}
