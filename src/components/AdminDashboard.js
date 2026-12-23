import React, { useEffect, useState } from 'react';
import styles from './css/AdminDashboard.module.css';

const initialProduct = {
  product_name: '',
  product_category: '',
  brand_name: '',
  description: '',
  image: '',
  base_price: '',
  selling_price: '',
  stock_left: '',
  restock_threshold: '0',
};

async function requestAdminData() {
  const [productsResponse, ordersResponse] = await Promise.all([
    fetch('/api/admin/products'),
    fetch('/api/admin/orders'),
  ]);
  const productsData = await productsResponse.json();
  const ordersData = await ordersResponse.json();
  if (!productsResponse.ok) throw new Error(productsData.error || 'Unable to load products.');
  if (!ordersResponse.ok) throw new Error(ordersData.error || 'Unable to load orders.');
  return { products: productsData.products, orders: ordersData.orders };
}

function AdminDashboard({ onProductsChanged }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState(initialProduct);
  const [stockAmounts, setStockAmounts] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const refreshDashboard = async () => {
    const data = await requestAdminData();
    setProducts(data.products);
    setOrders(data.orders);
  };

  useEffect(() => {
    requestAdminData()
      .then((data) => {
        setProducts(data.products);
        setOrders(data.orders);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  const handleProductChange = (event) => {
    setProductForm({ ...productForm, [event.target.name]: event.target.value });
    setError('');
  };

  const handleAddProduct = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsAddingProduct(true);
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...productForm,
          base_price: Number(productForm.base_price),
          selling_price: Number(productForm.selling_price),
          stock_left: Number(productForm.stock_left),
          restock_threshold: Number(productForm.restock_threshold),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to add product.');

      setProductForm(initialProduct);
      await refreshDashboard();
      await onProductsChanged();
      setNotice('Product added to the catalog.');
    } catch (err) {
      setError(err.message || 'Unable to add product.');
    } finally {
      setIsAddingProduct(false);
    }
  };

  const handleAddStock = async (productId) => {
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(productId)}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: Number(stockAmounts[productId]) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to update stock.');

      setStockAmounts({ ...stockAmounts, [productId]: '' });
      await refreshDashboard();
      setNotice(`Stock updated for ${data.product.product_name}.`);
    } catch (err) {
      setError(err.message || 'Unable to update stock.');
    }
  };

  return (
    <main className={styles.adminPage}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>DARAZCLONE MANAGEMENT</span>
          <h1>Admin dashboard</h1>
          <p>Manage the catalog, inventory, and customer orders.</p>
        </div>
        <div className={styles.summary}>
          <span><strong>{products.length}</strong> products</span>
          <span><strong>{orders.length}</strong> orders</span>
        </div>
      </header>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <section className={styles.panel} aria-labelledby="add-product-heading">
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionKicker}>CATALOG</span>
            <h2 id="add-product-heading">Add a product</h2>
          </div>
        </div>
        <form className={styles.productForm} onSubmit={handleAddProduct}>
          <label>
            Product name
            <input name="product_name" value={productForm.product_name} onChange={handleProductChange} required />
          </label>
          <label>
            Category
            <input name="product_category" value={productForm.product_category} onChange={handleProductChange} required />
          </label>
          <label>
            Brand
            <input name="brand_name" value={productForm.brand_name} onChange={handleProductChange} />
          </label>
          <label>
            Image path or URL
            <input name="image" value={productForm.image} onChange={handleProductChange} placeholder="/img1.jpg" />
          </label>
          <label>
            Cost price
            <input name="base_price" type="number" min="0" step="0.01" value={productForm.base_price} onChange={handleProductChange} required />
          </label>
          <label>
            Selling price
            <input name="selling_price" type="number" min="0.01" step="0.01" value={productForm.selling_price} onChange={handleProductChange} required />
          </label>
          <label>
            Initial stock
            <input name="stock_left" type="number" min="0" step="1" value={productForm.stock_left} onChange={handleProductChange} required />
          </label>
          <label>
            Restock alert threshold
            <input name="restock_threshold" type="number" min="0" step="1" value={productForm.restock_threshold} onChange={handleProductChange} required />
          </label>
          <label className={styles.descriptionField}>
            Description
            <textarea name="description" rows={3} value={productForm.description} onChange={handleProductChange} />
          </label>
          <button type="submit" className={styles.primaryButton} disabled={isAddingProduct}>
            {isAddingProduct ? 'Adding product…' : 'Add product'}
          </button>
        </form>
      </section>

      <section className={styles.panel} aria-labelledby="inventory-heading">
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionKicker}>INVENTORY</span>
            <h2 id="inventory-heading">Products and stock</h2>
          </div>
        </div>
        {isLoading ? (
          <p className={styles.muted}>Loading products…</p>
        ) : (
          <div className={styles.productList}>
            {products.map((product) => (
              <article className={styles.productRow} key={product.product_id}>
                <div className={styles.productDetails}>
                  <strong>{product.product_name}</strong>
                  <span>{product.product_category} · Stock: {product.stock_left}</span>
                </div>
                <div className={styles.stockForm}>
                  <label className={styles.srOnly} htmlFor={`stock-${product.product_id}`}>Quantity to add for {product.product_name}</label>
                  <input
                    id={`stock-${product.product_id}`}
                    type="number"
                    min="1"
                    step="1"
                    value={stockAmounts[product.product_id] || ''}
                    onChange={(event) => setStockAmounts({
                      ...stockAmounts,
                      [product.product_id]: event.target.value,
                    })}
                    placeholder="Qty"
                  />
                  <button type="button" onClick={() => handleAddStock(product.product_id)}>Add stock</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.panel} aria-labelledby="orders-heading">
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionKicker}>SALES</span>
            <h2 id="orders-heading">Customer orders</h2>
          </div>
        </div>
        {isLoading ? (
          <p className={styles.muted}>Loading orders…</p>
        ) : orders.length === 0 ? (
          <p className={styles.muted}>No orders yet.</p>
        ) : (
          <div className={styles.orderTableWrapper}>
            <table className={styles.orderTable}>
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Date</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Items</th>
                  <th scope="col">Status</th>
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.order_id}>
                    <td>#{order.order_id}</td>
                    <td>{new Date(order.created_at).toLocaleString()}</td>
                    <td>
                      <strong>{order.customer_name || 'Customer unavailable'}</strong>
                      {order.customer_email && <span className={styles.orderEmail}>{order.customer_email}</span>}
                    </td>
                    <td>
                      <ul className={styles.orderItems}>
                        {order.items.map((item) => (
                          <li key={item.product_id}>
                            {item.product_name} × {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className={styles.orderStatus}>{order.status.replace(/_/g, ' ')}</td>
                    <td>₹{Number(order.total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
