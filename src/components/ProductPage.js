
// // src/components/ProductPage.js
// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import Papa from 'papaparse';
// import styles from './css/ProductPage.module.css';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);

//   useEffect(() => {
//     fetch('/inventory.csv')
//       .then((res) => res.text())
//       .then((data) => {
//         const parsed = Papa.parse(data, {
//           header: true,
//           skipEmptyLines: true,
//         });

//         const found = parsed.data.find((p) => p.product_id === id);
//         setProduct(found);
//       });
//   }, [id]);

//   if (!product) {
//     return <div className={styles.page}>Loading or product not found...</div>;
//   }

//   return (
//     <div className={styles.page}>
//       <img
//         src={product.image}
//         alt={product.product_name}
//         className={styles.image}
//         onError={(e) => (e.target.src = '/placeholder.jpg')} // fallback
//       />
//       <div className={styles.info}>
//         <h1>{product.product_name}</h1>
//         <h2>₹{product.selling_price}</h2>
//         <p><b>Description</b></p>
//         <p>{product.description}</p>
//         <p><b>Stock = </b>{product.stock_left}</p>
//         <button className={styles.button} onClick={() => addToCart(product)}>
//           Add to Cart
//         </button>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;



// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);

//   useEffect(() => {
//     fetch('/inventory.json')
//       .then((res) => res.json())
//       .then((data) => {
//         const found = data.find((p) => p.product_id === id);
//         setProduct(found);
//       })
//       .catch((err) => {
//         console.error('Failed to load product:', err);
//         setProduct(null);
//       });
//   }, [id]);

//   if (!product) {
//     return <div className={styles.page}>Loading or product not found...</div>;
//   }

//   return (
//     <div className={styles.page}>
//       <img
//         src={product.image}
//         alt={product.product_name}
//         className={styles.image}
//         onError={(e) => (e.target.src = '/placeholder.jpg')}
//       />
//       <div className={styles.info}>
//         <h1>{product.product_name}</h1>
//         <h2>₹{product.selling_price}</h2>
//         <p><b>Description</b></p>
//         <p>{product.description}</p>
//         <p><b>Stock = </b>{product.stock_left}</p>
//         <button className={styles.button} onClick={() => addToCart(product)}>
//           Add to Cart
//         </button>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;


// // ProductPage.jsx
// import React from 'react';
// import styles from './ProductPage.module.css';

// export default function ProductPage({ product }) {
//   const price = product.dynamicPrice?.toFixed(2) || product.selling_price;
//   const basePrice = parseFloat(product.base_price);

//   return (
//     <div className={styles.page}>
//       <img src={product.image} alt={product.product_name} className={styles.image} />
//       <h1>{product.product_name}</h1>

//       {product.discountPercent > 0 && (
//         <div className={styles.discountBadge}>{product.discountPercent}% OFF</div>
//       )}

//       <div className={styles.prices}>
//         <span className={styles.price}>₹{price}</span>
//         {basePrice > price && (
//           <span className={styles.basePrice}>₹{basePrice.toFixed(2)}</span>
//         )}
//       </div>

//       <p>{product.description}</p>
//     </div>
//   );
// }






// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/products')  // fetch from backend products API
//       .then(res => res.json())
//       .then(data => {
//         // data.products contains array of products with dynamicPrice, discountPercent etc.
//         const found = data.products.find(p => p.product_id === id);
//         setProduct(found || null);
//       })
//       .catch(err => {
//         console.error('Failed to load product:', err);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) {
//     return <div className={styles.page}>Loading product details...</div>;
//   }

//   if (!product) {
//     return <div className={styles.page}>Product not found.</div>;
//   }

//   const price = product.dynamicPrice?.toFixed(2) || product.selling_price;
//   const basePrice = parseFloat(product.base_price);

//   return (
//     <div className={styles.page}>
//       <img
//         src={product.image}
//         alt={product.product_name}
//         className={styles.image}
//         onError={e => { e.target.src = '/placeholder.jpg'; }}
//       />

//       {product.discountPercent > 0 && (
//         <div className={styles.discountBadge}>{product.discountPercent}% OFF</div>
//       )}

//       <h1>{product.product_name}</h1>

//       <div className={styles.prices}>
//         <span className={styles.price}>₹{price}</span>
//         {basePrice > price && (
//           <span className={styles.basePrice}>₹{basePrice.toFixed(2)}</span>
//         )}
//       </div>

//       <p><b>Description</b></p>
//       <p>{product.description}</p>

//       <p><b>Stock = </b>{product.stock_left}</p>

//       <button className={styles.button} onClick={() => addToCart(product)} disabled={product.stock_left < 1}>
//         {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//       </button>
//     </div>
//   );
// }

// export default ProductPage;














// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/products')
//       .then(res => res.json())
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         setProduct(found || null);
//       })
//       .catch(err => {
//         console.error('Failed to load product:', err);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <div className={styles.page}>Loading product details...</div>;
//   if (!product) return <div className={styles.page}>Product not found.</div>;

//   const price = product.dynamicPrice?.toFixed(2) || product.selling_price;
//   const basePrice = parseFloat(product.base_price);

//   return (
//     <div className={styles.page}>
//       <div className={styles.container}>
//         <div className={styles.imageWrapper}>
//           <img
//             src={product.image}
//             alt={product.product_name}
//             className={styles.image}
//             onError={e => { e.target.src = '/placeholder.jpg'; }}
//           />
//         </div>

//         <div className={styles.details}>
//           {product.discountPercent > 0 && (
//             <div className={styles.discountBadge}>{product.discountPercent}% OFF</div>
//           )}

//           <h1 className={styles.name}>{product.product_name}</h1>

//           <div className={styles.prices}>
//             <span className={styles.price}>₹{price}</span>
//             {basePrice > price && (
//               <span className={styles.basePrice}>₹{basePrice.toFixed(2)}</span>
//             )}
//           </div>

//           <p><b>Description:</b></p>
//           <p>{product.description}</p>

//           <p><b>Stock:</b> {product.stock_left}</p>

//           <button
//             className={styles.button}
//             onClick={() => addToCart(product)}
//             disabled={product.stock_left < 1}
//           >
//             {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;



























// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';
// import DynamicPrice from './DynamicPrice';


// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [quantity, setQuantity] = useState(1);

//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/products')
//       .then(res => res.json())
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         setProduct(found || null);
//       })
//       .catch(err => {
//         console.error('Failed to load product:', err);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <div className={styles.page}>Loading product details...</div>;
//   if (!product) return <div className={styles.page}>Product not found.</div>;

//   const price = product.dynamicPrice?.toFixed(2) || product.selling_price;
//   const basePrice = parseFloat(product.base_price);

//   // Clamp quantity between 1 and stock_left
//   const increaseQty = () => {
//     if (quantity < product.stock_left) setQuantity(q => q + 1);
//   };
//   const decreaseQty = () => {
//     if (quantity > 1) setQuantity(q => q - 1);
//   };

//   return (
//     <div className={styles.page}>
//       <div className={styles.container}>
//         <div className={styles.imageWrapper}>
//           <img
//             src={product.image}
//             alt={product.product_name}
//             className={styles.image}
//             onError={e => { e.target.src = '/placeholder.jpg'; }}
//           />
//         </div>

//         <div className={styles.details}>
//           {product.discountPercent > 0 && (
//             <div className={styles.discountBadge}>{product.discountPercent}% OFF</div>
//           )}

//           <h1 className={styles.name}>{product.product_name}</h1>

//           {/* <div className={styles.prices}>
//             <span className={styles.price}>₹{price}</span>
//             {basePrice > price && (
//               <span className={styles.basePrice}>₹{basePrice.toFixed(2)}</span>
//             )}
//           </div> */}
//           <div className={styles.prices}>
//             <DynamicPrice productId={product.product_id} />
//             </div>



//           <p><b>Description</b></p>
//           <p>{product.description}</p>

//           <p><b>Stock:</b> {product.stock_left}</p>

//           <div className={styles.quantityControls}>
//             <button onClick={decreaseQty} disabled={quantity <= 1}>-</button>
//             <span className={styles.quantity}>{quantity}</span>
//             <button onClick={increaseQty} disabled={quantity >= product.stock_left}>+</button>
//           </div>

//           <button
//             className={styles.button}
//             onClick={() => addToCart({ ...product, quantity })}
//             disabled={product.stock_left < 1}
//           >
//             {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;






// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';
// import DynamicPrice from './DynamicPrice';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [quantity, setQuantity] = useState(1);

//   // Fetch product details
//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/products')
//       .then(res => res.json())
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         setProduct(found || null);
//       })
//       .catch(err => {
//         console.error('Failed to load product:', err);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <div className={styles.page}>Loading product details...</div>;
//   if (!product) return <div className={styles.page}>Product not found.</div>;

//   const increaseQty = () => {
//     if (quantity < product.stock_left) setQuantity(q => q + 1);
//   };

//   const decreaseQty = () => {
//     if (quantity > 1) setQuantity(q => q - 1);
//   };

//   return (
//     <div className={styles.page}>
//       <div className={styles.container}>
//         <div className={styles.imageWrapper}>
//           <img
//             src={product.image}
//             alt={product.product_name}
//             className={styles.image}
//             onError={e => {
//               e.target.src = '/placeholder.jpg';
//             }}
//           />
//         </div>

//         <div className={styles.details}>
//           <h1 className={styles.name}>{product.product_name}</h1>

//           <div className={styles.prices}>
//             <DynamicPrice productId={product.product_id} fallbackPrice={product.selling_price} basePrice={product.base_price} />
//           </div>

//           <p><b>Description</b></p>
//           <p>{product.description}</p>

//           <p><b>Stock:</b> {product.stock_left}</p>

//           <div className={styles.quantityControls}>
//             <button onClick={decreaseQty} disabled={quantity <= 1}>-</button>
//             <span className={styles.quantity}>{quantity}</span>
//             <button onClick={increaseQty} disabled={quantity >= product.stock_left}>+</button>
//           </div>

//           <button
//             className={styles.button}
//             onClick={() => addToCart({ ...product, quantity })}
//             disabled={product.stock_left < 1}
//           >
//             {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;




// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';
// import DynamicPrice from './DynamicPrice';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [quantity, setQuantity] = useState(1);


//   useEffect(() => {
//   setLoading(true);
//   fetch('http://localhost:5000/products')
//     .then(res => {
//       console.log('Response status:', res.status);
//       return res.json();
//     })
//     .then(data => {
//       console.log('Fetched products:', data);
//       const found = data.products.find(p => p.product_id === id);
//       if (!found) console.warn(`Product with id ${id} not found`);
//       setProduct(found || null);
//     })
//     .catch(err => {
//       console.error('Failed to load product:', err);
//       setProduct(null);
//     })
//     .finally(() => setLoading(false));
// }, [id]);


//   return (
//     <div className={styles.page}>
//       <div className={styles.container}>
//         <div className={styles.imageWrapper}>
//           <img
//             src={product.image}
//             alt={product.product_name}
//             className={styles.image}
//             onError={e => {
//               e.target.src = '/placeholder.jpg';
//             }}
//           />
//         </div>

//         <div className={styles.details}>
//           <h1 className={styles.name}>{product.product_name}</h1>

//           <div className={styles.prices}>
//             <DynamicPrice
//               productId={product.product_id}
//               fallbackPrice={product.selling_price}
//               basePrice={product.base_price}
//             />
//           </div>

//           <p><b>Description</b></p>
//           <p>{product.description}</p>

//           <p><b>Stock:</b> {product.stock_left}</p>

//           <div className={styles.quantityControls}>
//             <button onClick={decreaseQty} disabled={quantity <= 1}>-</button>
//             <span className={styles.quantity}>{quantity}</span>
//             <button onClick={increaseQty} disabled={quantity >= product.stock_left}>+</button>
//           </div>

//           <button
//             className={styles.button}
//             onClick={() => addToCart({ ...product, quantity })}
//             disabled={product.stock_left < 1}
//           >
//             {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;


// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';

// function ProductPage() {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/products')
//       .then(res => {
//         if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
//         return res.json();
//       })
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         if (!found) {
//           setError(`Product with id ${id} not found.`);
//           setProduct(null);
//         } else {
//           setProduct(found);
//           setError(null);
//         }
//       })
//       .catch(err => {
//         setError(err.message);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <div>Loading product data...</div>;
//   if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;
//   if (!product) return <div>No product data to display.</div>;

//   return (
//     <div style={{ whiteSpace: 'pre-wrap', padding: '1rem', fontFamily: 'monospace' }}>
//       {JSON.stringify(product, null, 2)}
//     </div>
//   );
// }

// export default ProductPage;



// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';

// function ProductPage() {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/')
//       .then(res => {
//         if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
//         return res.json();
//       })
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         if (!found) {
//           setError(`Product with id ${id} not found.`);
//           setProduct(null);
//         } else {
//           setProduct(found);
//           setError(null);
//         }
//       })
//       .catch(err => {
//         setError(err.message);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <main style={{ padding: '2rem' }}>Loading product data...</main>;
//   if (error) return <main style={{ padding: '2rem', color: 'red' }}>Error: {error}</main>;
//   if (!product) return <main style={{ padding: '2rem' }}>No product data to display.</main>;

//   return (
//     <main style={{ padding: '2rem' }}>
//       <h2>{product.product_name}</h2>
//       <img
//         src={product.image || '/placeholder.jpg'}
//         alt={product.product_name}
//         style={{ maxWidth: '300px', marginBottom: '1rem' }}
//         onError={e => { e.target.src = '/placeholder.jpg'; }}
//       />
//       <p><b>Description:</b> {product.description}</p>
//       <p><b>Category:</b> {product.product_category}</p>
//       <p><b>Price:</b> ₹{product.selling_price}</p>
//       <p><b>Stock left:</b> {product.stock_left}</p>
//     </main>
//   );
// }

// export default ProductPage;



// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import DynamicPrice from './DynamicPrice'; // ✅ Make sure path is correct

// function ProductPage() {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     setLoading(true);
//     fetch('http://localhost:5000/products') // ✅ fixed: was just `/` before
//       .then(res => {
//         if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
//         return res.json();
//       })
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         if (!found) {
//           setError(`Product with id ${id} not found.`);
//           setProduct(null);
//         } else {
//           setProduct(found);
//           setError(null);
//         }
//       })
//       .catch(err => {
//         setError(err.message);
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   if (loading) return <main style={{ padding: '2rem' }}>Loading product data...</main>;
//   if (error) return <main style={{ padding: '2rem', color: 'red' }}>Error: {error}</main>;
//   if (!product) return <main style={{ padding: '2rem' }}>No product data to display.</main>;

//   return (
//     <main style={{ padding: '2rem' }}>
//       <h2>{product.product_name}</h2>
//       <img
//         src={product.image || '/placeholder.jpg'}
//         alt={product.product_name}
//         style={{ maxWidth: '300px', marginBottom: '1rem' }}
//         onError={e => { e.target.src = '/placeholder.jpg'; }}
//       />
//       <p><b>Description:</b> {product.description}</p>
//       <p><b>Category:</b> {product.product_category}</p>

//       {/* ✅ Replaced static price */}
//       <div>
//         <b>Price:</b>
//         <DynamicPrice
//           productId={product.product_id}
//           fallbackPrice={product.selling_price}
//           basePrice={product.base_price}
//         />
//       </div>

//       <p><b>Stock left:</b> {product.stock_left}</p>
//     </main>
//   );
// }

// export default ProductPage;



// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';
// import DynamicPrice from './DynamicPrice';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [quantity, setQuantity] = useState(1);


//   useEffect(() => {
//   setLoading(true);
//   fetch('http://localhost:5000/products')
//     .then(res => {
//       console.log('Response status:', res.status);
//       return res.json();
//     })
//     .then(data => {
//       console.log('Fetched products:', data);
//       const found = data.products.find(p => p.product_id === id);
//       if (!found) console.warn(`Product with id ${id} not found`);
//       setProduct(found || null);
//     })
//     .catch(err => {
//       console.error('Failed to load product:', err);
//       setProduct(null);
//     })
//     .finally(() => setLoading(false));
// }, [id]);


//   return (
//     <div className={styles.page}>
//       <div className={styles.container}>
//         <div className={styles.imageWrapper}>
//           <img
//             src={product.image}
//             alt={product.product_name}
//             className={styles.image}
//             onError={e => {
//               e.target.src = '/placeholder.jpg';
//             }}
//           />
//         </div>

//         <div className={styles.details}>
//           <h1 className={styles.name}>{product.product_name}</h1>

//           <div className={styles.prices}>
//             <DynamicPrice
//               productId={product.product_id}
//               fallbackPrice={product.selling_price}
//               basePrice={product.base_price}
//             />
//           </div>

//           <p><b>Description</b></p>
//           <p>{product.description}</p>

//           <p><b>Stock:</b> {product.stock_left}</p>

//           <div className={styles.quantityControls}>
//             <button onClick={decreaseQty} disabled={quantity <= 1}>-</button>
//             <span className={styles.quantity}>{quantity}</span>
//             <button onClick={increaseQty} disabled={quantity >= product.stock_left}>+</button>
//           </div>

//           <button
//             className={styles.button}
//             onClick={() => addToCart({ ...product, quantity })}
//             disabled={product.stock_left < 1}
//           >
//             {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default ProductPage;



// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import styles from './css/ProductPage.module.css';
// import DynamicPrice from './DynamicPrice';

// function ProductPage({ addToCart }) {
//   const { id } = useParams();
//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [quantity, setQuantity] = useState(1);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     setLoading(true);
//     setError(null);
//     fetch('http://localhost:5000/products')
//       .then(res => {
//         if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
//         return res.json();
//       })
//       .then(data => {
//         const found = data.products.find(p => p.product_id === id);
//         if (!found) {
//           setError(`Product with id ${id} not found`);
//           setProduct(null);
//         } else {
//           setProduct(found);
//         }
//       })
//       .catch(err => {
//         setError('Failed to load product data.');
//         setProduct(null);
//       })
//       .finally(() => setLoading(false));
//   }, [id]);

//   // Handlers to adjust quantity within bounds
//   const increaseQty = () => {
//     if (product && quantity < product.stock_left) {
//       setQuantity(quantity + 1);
//     }
//   };

//   const decreaseQty = () => {
//     if (quantity > 1) {
//       setQuantity(quantity - 1);
//     }
//   };

//   if (loading) {
//     return <main style={{ padding: '2rem' }}>Loading product...</main>;
//   }

//   if (error) {
//     return <main style={{ padding: '2rem', color: 'red' }}>{error}</main>;
//   }

//   if (!product) {
//     return <main style={{ padding: '2rem' }}>Product not found.</main>;
//   }

//   return (
//     <div className={styles.page}>
//       <div className={styles.container}>
//         <div className={styles.imageWrapper}>
//           <img
//             src={product.image || '/placeholder.jpg'}
//             alt={product.product_name || 'Product image'}
//             className={styles.image}
//             onError={e => {
//               e.target.src = '/placeholder.jpg';
//             }}
//           />
//         </div>

//         <div className={styles.details}>
//           <h1 className={styles.name}>{product.product_name}</h1>

//           <div className={styles.prices}>
//             <DynamicPrice
//               productId={product.product_id}
//               fallbackPrice={product.selling_price}
//               basePrice={product.base_price}
//             />
//           </div>

//           <p><b>Description</b></p>
//           <p>{product.description}</p>

//           <p><b>Stock:</b> {product.stock_left}</p>

//           <div className={styles.quantityControls}>
//             <button onClick={decreaseQty} disabled={quantity <= 1}>-</button>
//             <span className={styles.quantity}>{quantity}</span>
//             <button onClick={increaseQty} disabled={quantity >= product.stock_left}>+</button>
//           </div>

//           <button
//             className={styles.button}
//             onClick={() => addToCart({ ...product, quantity })}
//             disabled={product.stock_left < 1}
//           >
//             {product.stock_left < 1 ? 'Out of Stock' : 'Add to Cart'}
//           </button>
//         </div>
//       </div>
//     </div>
    
//   );
// }

// export default ProductPage;


import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styles from './css/ProductPage.module.css';
import DynamicPrice from './DynamicPrice';

async function fetchProductReviews(productId) {
  const response = await fetch(`/api/products/${encodeURIComponent(productId)}/reviews`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to load product feedback.');
  return data;
}

function ProductPage({ addToCart, user, onProductUpdated }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);
  const [latestPrice, setLatestPrice] = useState(null); // ✅ dynamic price
  const [hasAddedToCart, setHasAddedToCart] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch('/products')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        const found = data.products.find(p => p.product_id === id);
        if (!found) {
          setError(`Product with id ${id} not found`);
          setProduct(null);
        } else {
          setProduct(found);
        }
      })
      .catch(err => {
        setError('Failed to load product data.');
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetchProductReviews(id)
      .then((data) => {
        if (cancelled) return;
        setReviews(data.reviews);
        setReviewCount(data.count);
        setAverageRating(data.averageRating);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Failed to load product feedback:', err);
          setReviewError('Product feedback could not be loaded.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Handlers to adjust quantity within bounds
  const increaseQty = () => {
    if (product && quantity < product.stock_left) {
      setQuantity(quantity + 1);
      setHasAddedToCart(false);
    }
  };

  const decreaseQty = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
      setHasAddedToCart(false);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      ...product,
      dynamicPrice: latestPrice ?? product.selling_price,
      quantity,
    });
    setHasAddedToCart(true);
  };

  const handleEditProduct = () => {
    setEditForm({
      product_name: product.product_name || '',
      product_category: product.product_category || '',
      brand_name: product.brand_name || '',
      image: product.image || '',
      description: product.description || '',
      base_price: String(product.base_price ?? ''),
      selling_price: String(product.selling_price ?? ''),
      stock_left: String(product.stock_left ?? ''),
      restock_threshold: String(product.restock_threshold ?? 0),
    });
    setEditError('');
    setEditStatus('');
    setIsEditing(true);
  };

  const handleEditChange = (event) => {
    setEditForm({ ...editForm, [event.target.name]: event.target.value });
    setEditError('');
  };

  const handleProductSave = async (event) => {
    event.preventDefault();
    setEditError('');
    setEditStatus('');
    setIsSavingProduct(true);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editForm,
          base_price: Number(editForm.base_price),
          selling_price: Number(editForm.selling_price),
          stock_left: Number(editForm.stock_left),
          restock_threshold: Number(editForm.restock_threshold),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to update product.');

      setProduct(data.product);
      setLatestPrice(Number(data.product.selling_price));
      setIsEditing(false);
      setEditStatus('Product details saved.');
      await onProductUpdated();
    } catch (err) {
      setEditError(err.message || 'Unable to update product.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    setReviewError('');
    setReviewStatus('');
    setIsSubmittingReview(true);

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(id)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: Number(reviewRating),
          comment: reviewComment,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save your feedback.');

      const updatedReviews = await fetchProductReviews(id);
      setReviews(updatedReviews.reviews);
      setReviewCount(updatedReviews.count);
      setAverageRating(updatedReviews.averageRating);
      setReviewComment('');
      setReviewStatus('Thanks for sharing your feedback.');
    } catch (err) {
      console.error('Product feedback submission error:', err);
      setReviewError(err.message || 'Unable to save your feedback.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading) {
    return <main style={{ padding: '2rem' }}>Loading product...</main>;
  }

  if (error) {
    return <main style={{ padding: '2rem', color: 'red' }}>{error}</main>;
  }

  if (!product) {
    return <main style={{ padding: '2rem' }}>Product not found.</main>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.imageWrapper}>
          <img
            src={product.image || '/placeholder.jpg'}
            alt={product.product_name || 'Product image'}
            className={styles.image}
            onError={e => {
              e.target.src = '/placeholder.jpg';
            }}
          />
        </div>

        <div className={styles.details}>
          <h1 className={styles.name}>{product.product_name}</h1>

          <div className={styles.prices}>
            <DynamicPrice
              productId={product.product_id}
              fallbackPrice={product.selling_price}
              basePrice={product.base_price}
              onPriceLoad={(price) => setLatestPrice(price)} // ✅ capture price
            />
          </div>

          <p><b>Description</b></p>
          <p>{product.description}</p>

          <p><b>Stock:</b> {product.stock_left}</p>

          {user && user.role === 'admin' ? (
            <div className={styles.adminActions}>
              <button type="button" className={styles.editButton} onClick={handleEditProduct}>
                Edit product
              </button>
              {editStatus && <p className={styles.editStatus} role="status">{editStatus}</p>}
              {isEditing && editForm && (
                <form className={styles.editForm} onSubmit={handleProductSave}>
                  <h2>Edit product details</h2>
                  <label>
                    Product name
                    <input name="product_name" value={editForm.product_name} onChange={handleEditChange} required />
                  </label>
                  <label>
                    Category
                    <input name="product_category" value={editForm.product_category} onChange={handleEditChange} required />
                  </label>
                  <label>
                    Brand
                    <input name="brand_name" value={editForm.brand_name} onChange={handleEditChange} />
                  </label>
                  <label>
                    Image path or URL
                    <input name="image" value={editForm.image} onChange={handleEditChange} />
                  </label>
                  <label>
                    Cost price
                    <input name="base_price" type="number" min="0" step="0.01" value={editForm.base_price} onChange={handleEditChange} required />
                  </label>
                  <label>
                    Selling price
                    <input name="selling_price" type="number" min="0.01" step="0.01" value={editForm.selling_price} onChange={handleEditChange} required />
                  </label>
                  <label>
                    Stock
                    <input name="stock_left" type="number" min="0" step="1" value={editForm.stock_left} onChange={handleEditChange} required />
                  </label>
                  <label>
                    Restock alert threshold
                    <input name="restock_threshold" type="number" min="0" step="1" value={editForm.restock_threshold} onChange={handleEditChange} required />
                  </label>
                  <label className={styles.editDescription}>
                    Description
                    <textarea name="description" rows={4} value={editForm.description} onChange={handleEditChange} />
                  </label>
                  {editError && <p className={styles.editError} role="alert">{editError}</p>}
                  <div className={styles.editActions}>
                    <button type="submit" className={styles.editButton} disabled={isSavingProduct}>
                      {isSavingProduct ? 'Saving…' : 'Save changes'}
                    </button>
                    <button type="button" className={styles.cancelButton} onClick={() => setIsEditing(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <>
              <div className={styles.quantityControls}>
                <button onClick={decreaseQty} disabled={quantity <= 1}>-</button>
                <span className={styles.quantity}>{quantity}</span>
                <button onClick={increaseQty} disabled={quantity >= product.stock_left}>+</button>
              </div>
              <button
                className={`${styles.button} ${hasAddedToCart ? styles.addedButton : ''}`}
                onClick={handleAddToCart}
                disabled={product.stock_left < 1 || latestPrice === null}
                aria-live="polite"
              >
                {hasAddedToCart
                  ? 'Added to Cart ✓'
                  : product.stock_left < 1
                  ? 'Out of Stock'
                  : latestPrice === null
                  ? 'Loading Price...'
                  : 'Add to Cart'}
              </button>
            </>
          )}
        </div>
      </div>
      <section className={styles.reviews} aria-labelledby="reviews-heading">
        <div className={styles.reviewsHeading}>
          <div>
            <p className={styles.sectionKicker}>SHOPPER VOICES</p>
            <h2 id="reviews-heading">Product feedback</h2>
          </div>
          <p className={styles.reviewSummary}>
            <strong>{averageRating.toFixed(1)} / 5</strong>
            <span>{reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}</span>
          </p>
        </div>

        {user && user.role !== 'admin' ? (
          <form className={styles.reviewForm} onSubmit={handleReviewSubmit}>
            <label htmlFor="review-rating">Your rating</label>
            <select
              id="review-rating"
              value={reviewRating}
              onChange={(event) => setReviewRating(event.target.value)}
            >
              <option value="5">★★★★★ - Excellent</option>
              <option value="4">★★★★ - Good</option>
              <option value="3">★★★ - Average</option>
              <option value="2">★★ - Poor</option>
              <option value="1">★ - Very poor</option>
            </select>
            <label htmlFor="review-comment">Share your experience</label>
            <textarea
              id="review-comment"
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              maxLength={2000}
              rows={4}
              placeholder="What did you think about this product?"
              required
            />
            {reviewError && <p className={styles.reviewError} role="alert">{reviewError}</p>}
            {reviewStatus && <p className={styles.reviewStatus} role="status">{reviewStatus}</p>}
            <button type="submit" className={styles.reviewSubmit} disabled={isSubmittingReview}>
              {isSubmittingReview ? 'Submitting…' : 'Submit feedback'}
            </button>
          </form>
        ) : (
          <p className={styles.reviewPrompt}>
            <Link to="/signin">Sign in</Link> to leave product feedback.
          </p>
        )}

        {reviewError && !user && <p className={styles.reviewError} role="alert">{reviewError}</p>}
        <div className={styles.reviewList}>
          {reviews.length === 0 ? (
            <p className={styles.noReviews}>No feedback yet. Be the first to share your experience.</p>
          ) : (
            reviews.map((review) => (
              <article className={styles.review} key={review.review_id}>
                <div className={styles.reviewMeta}>
                  <strong>{review.reviewer_name}</strong>
                  <span className={styles.reviewStars} aria-label={`${review.rating} out of 5 stars`}>
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </span>
                  <time dateTime={review.created_at}>
                    {new Date(review.created_at).toLocaleDateString()}
                  </time>
                </div>
                <p>{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ProductPage;
