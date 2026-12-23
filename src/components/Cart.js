



// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import styles from './css/Cart.module.css';

// function Cart({ cart, setCart, isLoggedIn }) {
//   const [quantities, setQuantities] = useState(cart.map(() => 1));
//   const [isPaying, setIsPaying] = useState(false);
//   const navigate = useNavigate();

//   const updateQuantity = (idx, delta) => {
//     setQuantities((prev) => {
//       const updated = [...prev];
//       updated[idx] = Math.max(1, updated[idx] + delta);
//       return updated;
//     });
//   };

//   const total = cart.reduce(
//     (sum, p, idx) => sum + parseFloat(p.selling_price || 0) * quantities[idx],
//     0
//   ).toFixed(2);

//   const handlePay = async () => {
//     if (!isLoggedIn) {
//       alert('You must be signed in to proceed to checkout.');
//       navigate('/signin');
//       return;
//     }

//     setIsPaying(true);
//     const payload = cart.map((item, idx) => ({
//       id: item.product_id,
//       name: item.product_name,
//       price: item.dynamicPrice || item.selling_price,
// ,
//       quantity: quantities[idx],
//     }));

//     try {
//       const res = await fetch('http://localhost:5000/checkout', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ cart: payload }),
//       });

//       if (res.ok) {
//         alert('✅ Payment successful! Cart cleared.');
//         setCart([]);
//       } else {
//         alert('❌ Something went wrong during checkout.');
//       }
//     } catch (err) {
//       alert('❌ Network error.');
//     } finally {
//       setIsPaying(false);
//     }
//   };

//   return (
//     <div className="page">
//       <div className={styles.cart}>
//         <h2>Your Cart</h2>
//         {cart.length === 0 && <p>No items added yet.</p>}
//         {cart.map((p, idx) => (
//           <div key={idx} className={styles.item}>
//             <img
//               src={p.image}
//               alt={p.product_name}
//               className={styles.itemImage}
//             />
//             <div className={styles.details}>
//               <p>{p.product_name}</p>
//               <p>₹{parseFloat(p.selling_price || 0).toFixed(2)}</p>
//               <div className={styles.quantityControls}>
//                 <button onClick={() => updateQuantity(idx, -1)}>-</button>
//                 <span className={styles.quantity}>{quantities[idx]}</span>
//                 <button onClick={() => updateQuantity(idx, 1)}>+</button>
//               </div>
//             </div>
//           </div>
//         ))}
//         {cart.length > 0 && (
//           <>
//             <h3>Total: ₹{total}</h3>
//             <button
//               onClick={handlePay}
//               className={styles.payButton}
//               disabled={isPaying}
//             >
//               {isPaying ? 'Processing...' : 'Pay'}
//             </button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// export default Cart;





// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import styles from './css/Cart.module.css';

// function Cart({ cart, setCart, isLoggedIn }) {
//   const [quantities, setQuantities] = useState(cart.map(() => 1));
//   const [isPaying, setIsPaying] = useState(false);
//   const navigate = useNavigate();

//   const updateQuantity = (idx, delta) => {
//     setQuantities((prev) => {
//       const updated = [...prev];
//       updated[idx] = Math.max(1, updated[idx] + delta);
//       return updated;
//     });
//   };

//   const total = cart
//     .reduce(
//       (sum, p, idx) =>
//         sum + parseFloat(p.dynamicPrice || p.selling_price || 0) * quantities[idx],
//       0
//     )
//     .toFixed(2);

//     function handleRemoveFromCart(productIdToRemove) {
//   setCart((prevCart) =>
//     prevCart.filter((item) => item.product_id !== productIdToRemove)
//   );
// }


//   const handlePay = async () => {
//     if (!isLoggedIn) {
//       alert('You must be signed in to proceed to checkout.');
//       navigate('/signin');
//       return;
//     }

//     setIsPaying(true);

//     const payload = cart.map((item, idx) => ({
//       id: item.product_id,
//       name: item.product_name,
//       price: item.dynamicPrice || item.selling_price,
//       quantity: quantities[idx],
//     }));

//     try {
//       const res = await fetch('http://localhost:5000/checkout', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ cart: payload }),
//       });

//       if (res.ok) {
//         alert('✅ Payment successful! Cart cleared.');
//         setCart([]);
//       } else {
//         alert('❌ Something went wrong during checkout.');
//       }
//     } catch (err) {
//       alert('❌ Network error.');
//     } finally {
//       setIsPaying(false);
//     }
//   };
//   console.log("🛒 Cart contents:", cart);


//   return (
//     <div className="page">
//       <div className={styles.cart}>
//         <h2>Your Cart</h2>
//         {cart.length === 0 && <p>No items added yet.</p>}
// {cart.map((p, idx) => (
//   <div key={idx} className={styles.item}>
   
 
//     <img
//       src={p.image || "/fallback.jpg"}
//       alt={p.product_name || "Product"}
//       className={styles.itemImage}
//     />
//     <div className={styles.details}>
//       <p className={styles.name}>{p.product_name}
//         <button
//       className={styles.deleteButton}
//       onClick={() => handleRemoveFromCart(p.product_id)}
//       aria-label={`Remove ${p.product_name} from cart`}
//     >
//       &times;
//     </button></p>
//       <p className={styles.price}>
//         ₹{parseFloat(p.dynamicPrice || p.selling_price || 0).toFixed(2)}
//         </p>   
//               <div className={styles.quantityControls}>
//                 <button onClick={() => updateQuantity(idx, -1)}>-</button>
//                 <span className={styles.quantity}>{quantities[idx]}</span>
//                 <button onClick={() => updateQuantity(idx, 1)}>+</button>
//               </div>
//             </div>
//           </div>
//         ))}

//         {cart.length > 0 && (
//           <>
//             <h3>Total: ₹{total}</h3>
//             <button
//               onClick={handlePay}
//               className={styles.payButton}
//               disabled={isPaying}
//             >
//               {isPaying ? 'Processing...' : 'Pay'}
//             </button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// export default Cart;


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './css/Cart.module.css';

function Cart({ cart, setCart, isLoggedIn }) {
  const [isPaying, setIsPaying] = useState(false);
  const navigate = useNavigate();

  const updateQuantity = (idx, delta) => {
    setCart((previousCart) =>
      previousCart.map((item, index) =>
        index === idx
          ? { ...item, quantity: Math.max(1, (Number(item.quantity) || 1) + delta) }
          : item
      )
    );
  };

  const total = cart
    .reduce(
      (sum, p) =>
        sum + parseFloat(p.dynamicPrice || p.selling_price || 0) * (Number(p.quantity) || 1),
      0
    )
    .toFixed(2);

  function handleRemoveFromCart(productIdToRemove) {
    setCart((previousCart) =>
      previousCart.filter((item) => (item.product_id || item.id) !== productIdToRemove)
    );
  }

  const handlePay = async () => {
    if (!isLoggedIn) {
      alert('You must be signed in to proceed to checkout.');
      navigate('/signin');
      return;
    }

    setIsPaying(true);

    const payload = cart.map((item) => ({
      id: item.product_id || item.id,
      name: item.product_name,
      price: item.dynamicPrice || item.selling_price,
      quantity: Number(item.quantity) || 1,
    }));

    try {
      const res = await fetch('/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart: payload }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        alert(`Order #${data.orderId} placed. This demo checkout does not process a real payment.`);
        setCart([]);
      } else {
        alert(data.error || 'Unable to place your order. Please try again.');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Unable to connect to checkout. Please try again.');
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="page">
      <div className={styles.cart}>
        <h2>Your Cart</h2>
        {cart.length === 0 && <p>No items added yet.</p>}

        {cart.map((p, idx) => (
          <div key={p.product_id || p.id} className={styles.item}>
            <img
              src={p.image || "/fallback.jpg"}
              alt={p.product_name || "Product"}
              className={styles.itemImage}
            />
            <div className={styles.details}>
              <p className={styles.name}>
                {p.product_name}
                <button
                  className={styles.deleteButton}
                  onClick={() => handleRemoveFromCart(p.product_id || p.id)}
                  aria-label={`Remove ${p.product_name} from cart`}
                >
                  &times;
                </button>
              </p>
              <p className={styles.price}>
                ₹{parseFloat(p.dynamicPrice || p.selling_price || 0).toFixed(2)}
              </p>
              <div className={styles.quantityControls}>
                <button onClick={() => updateQuantity(idx, -1)}>-</button>
                <span className={styles.quantity}>{Number(p.quantity) || 1}</span>
                <button onClick={() => updateQuantity(idx, 1)}>+</button>
              </div>
            </div>
          </div>
        ))}

        {cart.length > 0 && (
          <>
            <h3>Total: ₹{total}</h3>
            <button
              onClick={handlePay}
              className={styles.payButton}
              disabled={isPaying}
            >
              {isPaying ? 'Placing order...' : 'Place order'}
            </button>
            <p>Demo checkout only. No real payment will be processed.</p>
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;
