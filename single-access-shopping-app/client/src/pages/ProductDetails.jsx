import React from "react";
import { useParams, Link } from "react-router-dom";

export default function ProductDetails() {
  const { id } = useParams();
  return (
    <section className="product-details">
      <h2>Product #{id}</h2>
      <img src="https://via.placeholder.com/400" alt="Product" />
      <p>This is a detailed view of the product. Description, specs, and reviews go here.</p>
      <button className="btn-primary">Add to Cart</button>
      <Link to="/products" className="btn-secondary">Back to Products</Link>
    </section>
  );
}
