import React from 'react';
import ProductCard from './ProductCard';
import styles from './css/Home.module.css';

function Home({ addToCart, products, productsLoading }) {
  if (productsLoading) {
    return <div className="page"><p>Loading products...</p></div>;
  }

  if (products.length === 0) {
    return <div className="page"><p>No products available.</p></div>;
  }

  return (
    <div className="page">
      <div className={styles.productGrid}>
        {products.map((product) => (
          <ProductCard key={product.product_id} product={product} addToCart={addToCart} />
        ))}
      </div>
    </div>
  );
}

export default Home;
