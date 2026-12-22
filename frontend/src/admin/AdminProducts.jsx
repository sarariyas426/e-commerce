
import React, { useEffect, useState } from "react";
import {
  API_BASE,
  apiRequest,
  getApiOrigin,
  normalizeProductCategory,
} from "../api";
import "./AdminProducts.css";

const API_URL = `${API_BASE}/admin/products`;

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Hot Coffee",
    description: "",
    price: "",
    status: "Available",
  });

  // GET PRODUCTS FROM MONGODB
  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const data = await apiRequest("/admin/products", { token });

      setProducts(
        data.products.map((product) => ({
          ...product,
          id: product._id,
          category: normalizeProductCategory(product.category),
          status:
            product.status === "Active" ? "Available" : "Unavailable",
          imageUrl: product.image
            ? `${getApiOrigin()}${product.image}`
            : "",
        }))
      );
      setLoadError("");
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // RESET FORM
  const openAddForm = () => {
    setEditingId(null);
    setImageFile(null);
    setImagePreview("");

    setForm({
      name: "",
      category: "Hot Coffee",
      description: "",
      price: "",
      status: "Available",
    });

    setShowForm(true);
  };

  // EDIT PRODUCT
  const openEditForm = (product) => {
    setEditingId(product.id);
    setImageFile(null);
    setImagePreview(product.imageUrl || "");

    setForm({
      name: product.name,
      category: product.category,
      description: product.description || "",
      price: product.price,
      status: product.status,
    });

    setShowForm(true);
  };

  // SELECT IMAGE
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be below 5MB.");
      e.target.value = "";
      return;
    }

    setImageFile(file);

    const previewURL = URL.createObjectURL(file);
    setImagePreview(previewURL);
  };

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.price ||
      Number(form.price) <= 0
    ) {
      alert("Please enter a valid product name and price.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("adminToken");

      const productData = new FormData();

      productData.append("name", form.name.trim());
      productData.append("category", form.category);
      productData.append("description", form.description.trim());
      productData.append("price", form.price);
      productData.append(
        "status",
        form.status === "Available" ? "Active" : "Inactive"
      );

      if (imageFile) {
        productData.append("image", imageFile);
      }

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: productData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product save failed");
      }

      setShowForm(false);
      setEditingId(null);
      setImageFile(null);
      setImagePreview("");

      await fetchProducts();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("adminToken");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      await fetchProducts();
    } catch (error) {
      alert(error.message);
    }
  };

  // SEARCH
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section className="admin-products">
      <div className="products-page-heading">
        <div>
          <span className="products-eyebrow">
            STORE MANAGEMENT
          </span>

          <h1>Products</h1>

          <p>
            Manage your café menu and product availability.
          </p>
        </div>

        <button
          className="add-product-btn"
          onClick={openAddForm}
        >
          + Add Product
        </button>
      </div>

      <div className="products-summary">
        <div>
          <span>Total Products</span>
          <h2>{products.length}</h2>
        </div>

        <div>
          <span>Available</span>
          <h2>
            {products.filter(
              (p) => p.status === "Available"
            ).length}
          </h2>
        </div>

        <div>
          <span>Unavailable</span>
          <h2>
            {products.filter(
              (p) => p.status === "Unavailable"
            ).length}
          </h2>
        </div>
      </div>

      <div className="products-list-panel">
        <div className="products-list-heading">
          <div>
            <h3>All Products</h3>
            <p>Your complete product collection</p>
          </div>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="product-search"
          />
        </div>

        <div className="products-table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="no-products">
                    Loading products...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan="5" className="no-products">{loadError}</td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-info">
                        <div className="product-emoji">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="product-thumbnail"
                            />
                          ) : (
                            <span>No Image</span>
                          )}
                        </div>

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td className="product-price">
                      LKR{" "}
                      {Number(product.price).toLocaleString("en-LK")}
                    </td>

                    <td>
                      <span
                        className={`product-status ${
                          product.status === "Available"
                            ? "available"
                            : "unavailable"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          onClick={() => openEditForm(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-product-btn"
                          onClick={() => deleteProduct(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="5" className="no-products">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <div className="product-modal-heading">
              <div>
                <span>BREW HAVEN / PRODUCTS</span>

                <h2>
                  {editingId
                    ? "Edit Product"
                    : "Add New Product"}
                </h2>
              </div>

              <button
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Product Name</label>

              <input
                type="text"
                placeholder="Enter product name"
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                required
              />

              <label>Category</label>

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                  })
                }
              >
                <option>Hot Coffee</option>
                <option>Cold Coffee</option>
                <option>Tea &amp; Other Drinks</option>
                <option>Bakery</option>
                <option>Desserts</option>
                <option>Food &amp; Snacks</option>
              </select>

              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe this menu item"
                rows="3"
              />

              <label>Price (LKR)</label>

              <input
                type="number"
                min="1"
                placeholder="Enter price"
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price: e.target.value,
                  })
                }
                required
              />

              <label>Product Image</label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />

              {imagePreview && (
                <div className="product-image-preview">
                  <img
                    src={imagePreview}
                    alt="Product preview"
                  />
                </div>
              )}

              <small>
                Select JPG, PNG or WEBP image. Maximum size: 5MB.
              </small>

              <label>Availability</label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value,
                  })
                }
              >
                <option>Available</option>
                <option>Unavailable</option>
              </select>

              <div className="product-form-actions">
                <button
                  type="button"
                  className="cancel-product-btn"
                  onClick={() => {
                    setShowForm(false);
                    setImageFile(null);
                    setImagePreview("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminProducts;
