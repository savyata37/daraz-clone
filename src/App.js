// import React, { useEffect, useState } from 'react';
// import { Routes, Route, Navigate } from 'react-router-dom';
// import Navbar from './components/Navbar';
// import Footer from './components/Footer';
// import ProductPage from './components/ProductPage';
// import Cart from './components/Cart';
// import SignUp from './components/SignUp';
// import Home from './components/Home';
// import SignIn from './components/SignIn';
// import './App.css';

// function App() {
//   const [products, setProducts] = useState([]);
//   const [cart, setCart] = useState([]);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     fetch('http://localhost:5000/products')  // Fetch from backend API, not local JSON
//       .then(res => {
//         if (!res.ok) throw new Error('Failed to fetch products from API');
//         return res.json();
//       })
//       .then(data => {
//         setProducts(data.products || []);
//       })
//       .catch(error => {
//         console.error('Error loading products:', error);
//       });
//   }, []);

//   const addToCart = (product) => {
//     setCart((prev) => [...prev, product]);
//   };

 

// // Load user from localStorage if exists
// useEffect(() => {
//   const storedUser = localStorage.getItem('user');
//   if (storedUser) {
//     setUser(JSON.parse(storedUser));
//     setIsLoggedIn(true);
//   }
// }, []);


//   return (
//   <>
//     <Navbar cartCount={cart.length} products={products} user={user} setUser={setUser} setIsLoggedIn={setIsLoggedIn} />

//     <Routes>
//       <Route path="/" element={<Home addToCart={addToCart} products={products} />} />
//       <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} />} />
      
//        <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} />} />
//       <Route path="/cart" element={<Cart cart={cart} setCart={setCart} isLoggedIn={isLoggedIn} />} />
//       <Route path="/signin" element={<SignIn setIsLoggedIn={setIsLoggedIn} />} />
//       <Route path="/signup" element={<SignUp />} />
//       <Route path="*" element={<Navigate to="/" />} />
//     </Routes>
//     <Footer />
//   </>
// );

//   // return (
//   //   <>
//   //     <Navbar cartCount={cart.length} />
//   //     <Routes>
//   //       <Route path="/" element={<Home addToCart={addToCart} products={products} />} />
//   //       <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} />} />
//   //       <Route path="/cart" element={<Cart cart={cart} setCart={setCart} isLoggedIn={isLoggedIn} />} />
//   //       <Route path="/signin" element={<SignIn setIsLoggedIn={setIsLoggedIn} />} />
//   //       <Route path="/signup" element={<SignUp />} />
//   //       <Route path="*" element={<Navigate to="/" />} />
//   //     </Routes>
//   //     <Footer />
//   //   </>
//   // );
// }

// export default App;


// import React, { useEffect, useState } from 'react';
// import { Routes, Route, Navigate } from 'react-router-dom';
// import Navbar from './components/Navbar';
// import Footer from './components/Footer';
// import ProductPage from './components/ProductPage';
// import Cart from './components/Cart';
// import SignUp from './components/SignUp';
// import Home from './components/Home';
// import SignIn from './components/SignIn';
// import './App.css';

// function App() {
//   const [products, setProducts] = useState([]);
//   const [cart, setCart] = useState([]);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     fetch('http://localhost:5000/products')
//       .then(res => res.json())
//       .then(data => setProducts(data.products || []))
//       .catch(err => console.error('Failed to load products:', err));
//   }, []);

//   useEffect(() => {
//     const storedUser = localStorage.getItem('user');
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//       setIsLoggedIn(true);
//     }
//   }, []);

//   const addToCart = (product) => {
//     setCart(prev => [...prev, product]);
//   };

//   return (
//     <>
//       <Navbar
//         cartCount={cart.length}
//         products={products}
//         user={user}
//         setUser={setUser}
//         setIsLoggedIn={setIsLoggedIn}
//       />

//       <Routes>
//         <Route path="/" element={<Home addToCart={addToCart} products={products} />} />
//         <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} />} />
//         <Route path="/cart" element={<Cart cart={cart} setCart={setCart} isLoggedIn={isLoggedIn} />} />
//         <Route path="/signin" element={<SignIn setIsLoggedIn={setIsLoggedIn} setUser={setUser} />} />
//         <Route path="/signup" element={<SignUp />} />
//         <Route path="*" element={<Navigate to="/" />} />
//       </Routes>

//       <Footer />
//     </>
//   );
// }

// export default App;



import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductPage from './components/ProductPage';
import Cart from './components/Cart';
import SignUp from './components/SignUp';
import Home from './components/Home';
import SignIn from './components/SignIn';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    fetch('/products')
      .then((res) => {
        if (!res.ok) throw new Error(`Product request failed (${res.status})`);
        return res.json();
      })
      .then((data) => setProducts(data.products || []))
      .catch((err) => console.error('Failed to load products:', err))
      .finally(() => setProductsLoading(false));
  }, []);

  const refreshProducts = async () => {
    const response = await fetch('/products');
    if (!response.ok) throw new Error(`Product request failed (${response.status})`);
    const data = await response.json();
    setProducts(data.products || []);
  };

  useEffect(() => {
    fetch('/api/session')
      .then((res) => {
        if (!res.ok) throw new Error(`Session request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        setIsLoggedIn(Boolean(data.user));
      })
      .catch((err) => {
        console.error('Failed to restore login session:', err);
        setUser(null);
        setIsLoggedIn(false);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const addToCart = (product) => {
    const productId = product.product_id || product.id;
    if (!productId) return;

    const cartProduct = {
      ...product,
      product_id: productId,
      product_name: product.product_name || product.name,
      image: product.image || product.img,
    };
    const quantityToAdd = Number.isInteger(product.quantity) && product.quantity > 0
      ? product.quantity
      : 1;

    setCart((previousCart) => {
      const matchingItems = previousCart.filter(
        (item) => (item.product_id || item.id) === productId
      );

      if (matchingItems.length === 0) {
        return [...previousCart, { ...cartProduct, quantity: quantityToAdd }];
      }

      let merged = false;
      const quantity = matchingItems.reduce(
        (total, item) => total + (Number(item.quantity) || 1),
        quantityToAdd
      );

      return previousCart.reduce((updatedCart, item) => {
        if ((item.product_id || item.id) !== productId) {
          updatedCart.push(item);
        } else if (!merged) {
          updatedCart.push({ ...item, ...cartProduct, quantity });
          merged = true;
        }
        return updatedCart;
      }, []);
    });
  };

  return (
    <>
      <Navbar
        cartCount={cart.reduce((count, item) => count + (Number(item.quantity) || 1), 0)}
        products={products}
        user={user}
        setUser={setUser}
        setIsLoggedIn={setIsLoggedIn}
      />

      <Routes>
        <Route
          path="/"
          element={<Home addToCart={addToCart} products={products} productsLoading={productsLoading} />}
        />
        <Route
          path="/product/:id"
          element={
            <ProductPage
              addToCart={addToCart}
              user={user}
              onProductUpdated={refreshProducts}
            />
          }
        />
        <Route path="/cart" element={<Cart cart={cart} setCart={setCart} isLoggedIn={isLoggedIn} />} />
        <Route path="/signin" element={<SignIn setIsLoggedIn={setIsLoggedIn} setUser={setUser} />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/admin"
          element={
            authLoading
              ? <main className="page">Checking admin access…</main>
              : user && user.role === 'admin'
                ? <AdminDashboard onProductsChanged={refreshProducts} />
                : <Navigate to={user ? '/' : '/signin'} replace />
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;

