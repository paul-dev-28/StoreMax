import { useState, useEffect } from "react";
import {
  FiUser,
  FiPackage,
  FiShoppingCart,
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import api from "../services/api";
import "./CreateSale.css";

const emptyRow = { product: "", quantity: 1 };

function ProductRow({ row, index, products, onRowChange, onRemove, canRemove }) {
  const selected = products.find((p) => p._id === row.product);
  const subtotal = selected ? selected.sellingPrice * Number(row.quantity) : 0;

  return (
    <div className="product-row">
      <div className="product-row-main">
        <select
          className="form-select row-select"
          value={row.product}
          onChange={(e) => onRowChange(index, "product", e.target.value)}
          required
          aria-label={`Product ${index + 1}`}
        >
          <option value="">Select a product</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} (Stock: {p.quantity}) — ₹{p.sellingPrice}
            </option>
          ))}
        </select>

        <input
          className="qty-input"
          type="number"
          min="1"
          value={row.quantity}
          onChange={(e) => onRowChange(index, "quantity", e.target.value)}
          required
          aria-label={`Quantity for product ${index + 1}`}
        />

        {canRemove && (
          <button
            type="button"
            className="btn-remove"
            onClick={() => onRemove(index)}
            aria-label="Remove this product"
          >
            <FiTrash2 size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {selected && (
        <div className="product-row-meta">
          <span className="row-price">₹{selected.sellingPrice} / unit</span>
          <span className="row-stock">Stock: {selected.quantity}</span>
          {row.quantity > 0 && (
            <span className="row-subtotal">
              ₹{subtotal.toLocaleString()}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="sale-grid">
      <div className="sale-left">
        <div className="sale-card">
          <div className="sk-label shimmer" />
          <div className="sk-input shimmer" />
        </div>
        <div className="sale-card">
          <div className="sk-label shimmer" />
          <div className="sk-row shimmer" style={{ marginBottom: "0.75rem" }} />
          <div className="sk-row shimmer" />
        </div>
      </div>
      <div className="sale-right">
        <div className="sale-card">
          <div className="sk-label shimmer" />
          <div className="sk-total shimmer" />
          <div className="sk-btn shimmer" />
        </div>
      </div>
    </div>
  );
}

function CreateSale() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [productRows, setProductRows] = useState([{ ...emptyRow }]);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get("/customers"),
        api.get("/products"),
      ]);
      setCustomers(custRes.data);
      setProducts(prodRes.data);
    } catch {
      setError("Failed to load customers or products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...productRows];
    updatedRows[index][field] = value;
    setProductRows(updatedRows);
    setIdempotencyKey(crypto.randomUUID());
  };

  const addRow = () => {
    setProductRows([...productRows, { ...emptyRow }]);
    setIdempotencyKey(crypto.randomUUID());
  };

  const removeRow = (index) => {
    if (productRows.length === 1) return;
    setProductRows(productRows.filter((_, i) => i !== index));
    setIdempotencyKey(crypto.randomUUID());
  };

  const calculateTotal = () => {
    return productRows.reduce((total, row) => {
      const product = products.find((p) => p._id === row.product);
      if (!product || !row.quantity) return total;
      return total + product.sellingPrice * Number(row.quantity);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedCustomer) {
      return setError("Please select a customer.");
    }
    if (productRows.some((r) => !r.product)) {
      return setError("Please select a product for every row.");
    }

    setSubmitting(true);
    try {
      await api.post(
        "/sales",
        {
          customer: selectedCustomer,
          products: productRows.map((r) => ({
            product: r.product,
            quantity: Number(r.quantity),
          })),
        },
        {
          headers: { "Idempotency-Key": idempotencyKey },
        }
      );

      setSuccess("Sale recorded! Inventory updated.");
      setSelectedCustomer("");
      setProductRows([{ ...emptyRow }]);
      setIdempotencyKey(crypto.randomUUID());
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Sale failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const orderLines = productRows
    .filter((row) => row.product && Number(row.quantity) > 0)
    .map((row) => {
      const product = products.find((p) => p._id === row.product);
      if (!product) return null;
      return {
        name: product.name,
        quantity: Number(row.quantity),
        subtotal: product.sellingPrice * Number(row.quantity),
      };
    })
    .filter(Boolean);

  return (
    <div className="sale-page">
      <div className="sale-header">
        <h1 className="sale-title">Create Sale</h1>
        <p className="sale-subtitle">
          Create a customer invoice and automatically update inventory.
        </p>
      </div>

      {loading && <LoadingSkeleton />}

      {!loading && (
        <form onSubmit={handleSubmit} noValidate>
          <div className="sale-grid">
            <div className="sale-left">
              {error && (
                <div className="alert alert--error" role="alert">
                  <FiAlertCircle size={16} aria-hidden="true" />
                  {error}
                </div>
              )}
              {success && (
                <div className="alert alert--success" role="status">
                  <FiCheckCircle size={16} aria-hidden="true" />
                  {success}
                </div>
              )}

              <div className="sale-card">
                <div className="card-section-title">
                  <FiUser size={14} aria-hidden="true" />
                  Customer
                </div>
                <select
                  className="form-select"
                  value={selectedCustomer}
                  onChange={(e) => {
                    setSelectedCustomer(e.target.value);
                    setIdempotencyKey(crypto.randomUUID());
                  }}
                  required
                  aria-label="Select customer"
                >
                  <option value="">Select a customer</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} — {c.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sale-card">
                <div className="card-section-title">
                  <FiPackage size={14} aria-hidden="true" />
                  Products
                </div>

                <div className="product-rows">
                  {productRows.map((row, index) => (
                    <ProductRow
                      key={index}
                      row={row}
                      index={index}
                      products={products}
                      onRowChange={handleRowChange}
                      onRemove={removeRow}
                      canRemove={productRows.length > 1}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-add-product"
                  onClick={addRow}
                  aria-label="Add another product row"
                >
                  <FiPlus size={15} aria-hidden="true" />
                  Add Another Product
                </button>
              </div>
            </div>

            <div className="sale-right">
              <div className="sale-card sale-summary">
                <div className="card-section-title">
                  <FiShoppingCart size={14} aria-hidden="true" />
                  Order Summary
                </div>

                <div className="summary-items">
                  {orderLines.length === 0 ? (
                    <p className="summary-empty">No products selected yet.</p>
                  ) : (
                    orderLines.map((line, i) => (
                      <div key={i} className="summary-line">
                        <span className="summary-line-name">{line.name}</span>
                        <span className="summary-line-qty">× {line.quantity}</span>
                        <span className="summary-line-price">
                          ₹{line.subtotal.toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="summary-divider" />

                <div className="summary-total-row">
                  <span className="summary-total-label">Total</span>
                  <span className="summary-total-amount">
                    ₹{calculateTotal().toLocaleString()}
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn-submit"
                  disabled={submitting}
                >
                  {submitting ? "Processing…" : "Confirm Sale"}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

export default CreateSale;