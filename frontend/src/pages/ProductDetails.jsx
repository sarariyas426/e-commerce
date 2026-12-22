import React, { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { products } from "./Menu";
import {
  apiRequest,
  getApiOrigin,
  normalizeProductCategory,
} from "../api";
import "./ProductDetails.css";

// ========================================
// PRICE FORMATTERS
// ========================================

const formatPrice = (price) =>
  `Rs. ${Math.round(Number(price || 0) * 100).toLocaleString("en-LK")}`;

const formatRupees = (price) =>
  `Rs. ${Math.round(Number(price || 0)).toLocaleString("en-LK")}`;

const CHOCO_COOKIE_FEATURE = {
  title: "Baked to Delight.",
  badge: "CHOCO CHUNK COOKIE",
  tagline:
    "Warm double-chocolate chunk cookies baked golden every morning with rich melted cocoa and roasted nibs.",
  image:
    "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=1200",
  offerTag: "20% OFF COMBO",
  offerTitle: "Sweeten Any Brew or Cookie Box",
  offerDesc:
    "Pair your selection with our warm Chocolate Chunk Cookie or enjoy 20% off signature bakery & drink add-ons today.",
  offerCode: "HAVEN20",
};

const BEAN_PARTICLES = [
  { left: "7%", size: "12px", duration: "18s", delay: "-3s" },
  { left: "19%", size: "16px", duration: "23s", delay: "-11s" },
  { left: "34%", size: "11px", duration: "20s", delay: "-7s" },
  { left: "52%", size: "15px", duration: "25s", delay: "-15s" },
  { left: "68%", size: "12px", duration: "19s", delay: "-5s" },
  { left: "81%", size: "16px", duration: "24s", delay: "-13s" },
  { left: "92%", size: "11px", duration: "21s", delay: "-9s" },
];

// ========================================
// CUSTOMIZATION OPTIONS
// ========================================

const getCustomization = (product) => {
  const category = product.category;
  const name = product.name.toLowerCase();

  const single = (title, key, options) => ({ title, key, options });
  const multiple = (title, key, options) => ({ title, key, multiple: true, options });
  const option = (label, price = 0) => ({ label, price });

  // HOT COFFEE
  if (category === "Hot Coffee") {
    return [
      single("Choose Your Coffee Size", "Size", [
        option("Small"),
        option("Medium", 0.75),
        option("Large", 1.5),
      ]),
      single("Choose Your Milk", "Milk", [
        option("Full Cream"),
        option("Skimmed"),
        option("Oat Milk", 0.75),
        option("Almond Milk", 0.75),
        option("Soy Milk", 0.5),
      ]),
      single("Sweetness Level", "Sugar", [
        option("No Sugar"),
        option("Less Sugar"),
        option("Normal"),
        option("Extra Sugar"),
      ]),
      single("Espresso Shots", "Espresso", [
        option("1 Shot"),
        option("2 Shots", 1),
        option("3 Shots", 2),
      ]),
      multiple("Extra Toppings", "Extras", [
        option("Caramel Syrup", 0.75),
        option("Chocolate Syrup", 0.75),
        option("Whipped Cream", 1),
        option("Cinnamon Powder", 0.5),
      ]),
    ];
  }

  // COLD COFFEE
  if (category === "Cold Coffee") {
    return [
      single("Choose Your Cup Size", "Size", [
        option("Regular"),
        option("Large", 1),
        option("Extra Large", 1.75),
      ]),
      single("Choose Your Milk", "Milk", [
        option("Full Cream"),
        option("Oat Milk", 0.75),
        option("Almond Milk", 0.75),
        option("Coconut Milk", 0.75),
      ]),
      single("Ice Level", "Ice", [
        option("No Ice"),
        option("Less Ice"),
        option("Regular Ice"),
        option("Extra Ice"),
      ]),
      single("Sweetness", "Sweetness", [
        option("No Sugar"),
        option("Less Sweet"),
        option("Regular"),
        option("Extra Sweet"),
      ]),
      multiple("Extra Flavours", "Extras", [
        option("Vanilla Syrup", 0.75),
        option("Caramel Syrup", 0.75),
        option("Chocolate Sauce", 0.75),
        option("Whipped Cream", 1),
      ]),
    ];
  }

  // TEA AND OTHER DRINKS
  if (category === "Tea & Other Drinks") {
    if (/smoothie|milkshake/.test(name)) {
      return [
        single("Choose Your Size", "Size", [
          option("Regular"),
          option("Large", 1),
          option("Extra Large", 1.75),
        ]),
        single("Choose Your Base", "Base", [
          option("Regular Milk"),
          option("Almond Milk", 0.75),
          option("Oat Milk", 0.75),
          option("Yogurt", 0.5),
        ]),
        multiple("Extra Toppings", "Extras", [
          option("Whipped Cream", 1),
          option("Fresh Fruit", 1),
          option("Chocolate Chips", 0.75),
        ]),
      ];
    }

    if (/juice/.test(name)) {
      return [
        single("Choose Your Size", "Size", [option("Regular"), option("Large", 1)]),
        single("Sweetness", "Sweetness", [
          option("No Added Sugar"),
          option("Lightly Sweetened"),
          option("Regular Sweet"),
        ]),
        multiple("Add Extras", "Extras", [
          option("Extra Fruit", 1),
          option("Honey", 0.5),
          option("Ginger", 0.5),
        ]),
      ];
    }

    if (/hot chocolate/.test(name)) {
      return [
        single("Choose Your Cup Size", "Size", [
          option("Small"),
          option("Medium", 0.75),
          option("Large", 1.5),
        ]),
        single("Choose Your Milk", "Milk", [
          option("Full Cream"),
          option("Oat Milk", 0.75),
          option("Almond Milk", 0.75),
        ]),
        multiple("Chocolate Toppings", "Extras", [
          option("Marshmallows", 0.75),
          option("Whipped Cream", 1),
          option("Chocolate Chips", 0.75),
        ]),
      ];
    }

    return [
      single("Choose Your Cup Size", "Size", [
        option("Small"),
        option("Medium", 0.75),
        option("Large", 1.5),
      ]),
      single("Tea Strength", "Strength", [
        option("Light"),
        option("Regular"),
        option("Strong"),
      ]),
      single("Sweetness", "Sweetness", [
        option("No Sugar"),
        option("Less Sugar"),
        option("Normal"),
        option("Extra Sugar"),
      ]),
      multiple("Add Extras", "Extras", [
        option("Honey", 0.5),
        option("Fresh Lemon", 0.5),
        option("Ginger", 0.5),
      ]),
    ];
  }

  // BAKERY
  if (category === "Bakery") {
    if (/croissant/.test(name)) {
      return [
        single("Choose Your Filling", "Filling", [
          option("Plain"),
          option("Chocolate", 0.75),
          option("Almond Cream", 1),
          option("Vanilla Cream", 0.75),
        ]),
        multiple("Add Something Extra", "Extras", [
          option("Extra Butter", 0.5),
          option("Strawberry Jam", 0.5),
          option("Whipped Cream", 0.75),
        ]),
      ];
    }

    if (/muffin|brownie|cookie/.test(name)) {
      return [
        single("Choose Your Serving", "Serving", [option("Regular"), option("Large", 1)]),
        multiple("Add Toppings", "Extras", [
          option("Extra Chocolate Chips", 0.75),
          option("Vanilla Cream", 0.75),
          option("Ice Cream", 1.5),
        ]),
      ];
    }

    return [
      single("Choose Your Preparation", "Preparation", [
        option("Regular"),
        option("Lightly Toasted"),
        option("Extra Toasted"),
      ]),
      multiple("Add Extras", "Extras", [
        option("Butter", 0.5),
        option("Strawberry Jam", 0.5),
        option("Cream Cheese", 0.75),
        option("Honey", 0.5),
      ]),
    ];
  }

  // DESSERTS
  if (category === "Desserts") {
    return [
      single("Choose Your Serving Size", "Serving", [
        option("Regular Slice"),
        option("Large Slice", 1.5),
        option("Double Portion", 3),
      ]),
      single("Ice Cream", "IceCream", [
        option("No Ice Cream"),
        option("Vanilla Ice Cream", 1.5),
        option("Chocolate Ice Cream", 1.5),
        option("Strawberry Ice Cream", 1.5),
      ]),
      multiple("Dessert Extras", "Extras", [
        option("Chocolate Sauce", 0.75),
        option("Caramel Sauce", 0.75),
        option("Extra Cream", 1),
        option("Fresh Strawberries", 1),
      ]),
    ];
  }

  // FOOD AND SNACKS
  if (category === "Food & Snacks") {
    if (/fries/.test(name)) {
      return [
        single("Choose Your Portion", "Portion", [option("Regular"), option("Large", 1.5)]),
        single("Seasoning", "Seasoning", [
          option("Classic Salt"),
          option("Spicy", 0.5),
          option("Cheese Seasoning", 0.75),
        ]),
        multiple("Dipping Sauces", "Extras", [
          option("Mayonnaise", 0.5),
          option("BBQ Sauce", 0.5),
          option("Cheese Dip", 0.75),
        ]),
      ];
    }

    if (/salad/.test(name)) {
      return [
        single("Choose Your Salad Size", "Size", [option("Regular"), option("Large", 1.5)]),
        single("Dressing", "Dressing", [
          option("Caesar"),
          option("Ranch"),
          option("Honey Mustard"),
          option("Olive Oil"),
        ]),
        multiple("Add Extras", "Extras", [
          option("Extra Chicken", 2),
          option("Avocado", 1.5),
          option("Extra Cheese", 1),
        ]),
      ];
    }

    return [
      single("Choose Your Bread", "Bread", [
        option("White Bread"),
        option("Whole Wheat"),
        option("Sourdough", 0.75),
        option("Multigrain", 0.75),
      ]),
      single("Choose Your Cheese", "Cheese", [
        option("No Cheese"),
        option("Cheddar", 0.75),
        option("Mozzarella", 0.75),
        option("Extra Cheese", 1.5),
      ]),
      single("Preparation", "Preparation", [
        option("Regular"),
        option("Lightly Toasted"),
        option("Extra Toasted"),
      ]),
      multiple("Add Extras", "Extras", [
        option("Extra Chicken", 2),
        option("Extra Vegetables", 0.75),
        option("Avocado", 1.5),
        option("Extra Sauce", 0.5),
      ]),
    ];
  }

  return [];
};

// ========================================
// PRODUCT DETAILS COMPONENT
// ========================================

function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const routeProduct = location.state?.product;
  const legacyProduct = products.find((item) => String(item.id) === String(id));
  const [remoteProduct, setRemoteProduct] = useState(null);
  const [productLoadError, setProductLoadError] = useState("");

  useEffect(() => {
    if (routeProduct && String(routeProduct._id || routeProduct.id) === id) {
      setRemoteProduct(routeProduct);
      setProductLoadError("");
      return;
    }

    if (legacyProduct) {
      setRemoteProduct(null);
      setProductLoadError("");
      return;
    }

    let active = true;
    apiRequest("/products")
      .then((data) => {
        const found = (data.products || []).find(
          (item) => String(item._id) === id
        );
        if (!found) {
          throw new Error("This menu item is no longer available.");
        }
        if (active) {
          setRemoteProduct({
            ...found,
            id: found._id,
            category: normalizeProductCategory(found.category),
            image: found.image?.startsWith("/")
              ? `${getApiOrigin()}${found.image}`
              : found.image,
          });
          setProductLoadError("");
        }
      })
      .catch((error) => {
        if (active) {
          setRemoteProduct(null);
          setProductLoadError(error.message);
        }
      });

    return () => {
      active = false;
    };
  }, [id, routeProduct, legacyProduct]);

  const product =
    routeProduct && String(routeProduct._id || routeProduct.id) === id
      ? routeProduct
      : remoteProduct && String(remoteProduct._id || remoteProduct.id) === id
        ? remoteProduct
        : legacyProduct;

  const customization = product ? getCustomization(product) : [];

  const createDefaults = () => {
    const defaults = {};

    customization.forEach((group) => {
      defaults[group.key] = group.multiple
        ? []
        : group.options[0]?.label || "";
    });

    return defaults;
  };

  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState("");
  const [added, setAdded] = useState(false);
  const [offerApplied, setOfferApplied] = useState(false);
  const [selected, setSelected] = useState(createDefaults);

  useEffect(() => {
    setSelected(createDefaults());
    setQuantity(1);
    setInstructions("");
    setAdded(false);
    setOfferApplied(false);
  }, [product?.id]);

  const updateSingle = (key, value) => {
    setSelected((previous) => ({ ...previous, [key]: value }));
    setAdded(false);
  };

  const updateMultiple = (key, value) => {
    setSelected((previous) => {
      const current = previous[key] || [];

      return {
        ...previous,
        [key]: current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value],
      };
    });

    setAdded(false);
  };

  // ========================================
  // PRICE CALCULATION
  // ========================================

  const customizationPrice = product?._id ? 0 : customization.reduce((total, group) => {
    const chosen = selected[group.key];

    if (group.multiple) {
      return (
        total +
        (chosen || []).reduce((sum, label) => {
          const opt = group.options.find((item) => item.label === label);
          return sum + (opt?.price || 0);
        }, 0)
      );
    }

    const opt = group.options.find((item) => item.label === chosen);
    return total + (opt?.price || 0);
  }, 0);

  const unitPrice = Math.round(
    product?._id
      ? Number(product.price || 0)
      : (Number(product?.price || 0) + customizationPrice) * 100
  );

  const rawTotalPrice = unitPrice * quantity;
  const totalPrice = offerApplied
    ? Math.round(rawTotalPrice * 0.8)
    : rawTotalPrice;

  // ========================================
  // ADD TO CART
  // ========================================

  const addToCart = () => {
    if (!product) return;

    const cartItem = {
      id: `${product._id || product.id}-${Date.now()}`,
      productId: product._id || product.id,
      name: product.name,
      category: product.category,
      image: product.image,
      price: offerApplied ? Math.round(unitPrice * 0.8) : unitPrice,
      quantity,
      totalPrice,
      customization: selected,
      offerApplied,
      instructions,
    };

    let existingCart = [];

    try {
      existingCart = JSON.parse(localStorage.getItem("brewHavenCart") || "[]");
      if (!Array.isArray(existingCart)) existingCart = [];
    } catch (error) {
      console.error("Unable to read cart:", error);
      existingCart = [];
    }

    localStorage.setItem(
      "brewHavenCart",
      JSON.stringify([...existingCart, cartItem])
    );

    setAdded(true);
  };

  // ========================================
  // PRODUCT NOT FOUND
  // ========================================

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>{productLoadError || "Loading product..."}</h2>
        <Link to="/menu">Return to Menu</Link>
      </div>
    );
  }

  return (
    <div className="pd-page">
      {/* SOFT DRIFTING BLOBS & COFFEE BEAN FALL */}
      <div className="pd-bg" aria-hidden="true">
        <span className="pd-blob b1" />
        <span className="pd-blob b2" />
        <span className="pd-blob b3" />
        {BEAN_PARTICLES.map((bean, idx) => (
          <span
            key={idx}
            className="pd-bean"
            style={{
              left: bean.left,
              width: bean.size,
              height: `calc(${bean.size} * 1.4)`,
              animationDuration: bean.duration,
              animationDelay: bean.delay,
            }}
          />
        ))}
      </div>

      {/* TOP ROW: CHOCO COOKIE HERO + SIDE-BY-SIDE OFFERS */}
      <section className="pd-top-row" id="offers">
        <div className="pd-cookie-hero">
          <div className="pd-cookie-copy">
            <span className="pd-cookie-pill">✦ {CHOCO_COOKIE_FEATURE.badge}</span>
            <h1>{CHOCO_COOKIE_FEATURE.title}</h1>
            <p>{CHOCO_COOKIE_FEATURE.tagline}</p>
            <div className="pd-cookie-actions">
              <a href="#customize" className="pd-cookie-btn">
                Customize Now →
              </a>
              <span className="pd-cookie-meta">100% Real Cocoa • Warm Oven Batch</span>
            </div>
          </div>

          <div className="pd-cookie-visual">
            <img
              src={CHOCO_COOKIE_FEATURE.image}
              alt="Freshly baked chocolate chunk cookie"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src =
                  "https://placehold.co/600x420/3a2418/e9c9a5?text=Choco+Cookie";
              }}
            />
            <span className="pd-cookie-tag">HOT FROM OVEN</span>
          </div>
        </div>

        <aside className="pd-offer-side">
          <div className="pd-offer-card">
            <div className="pd-offer-top">
              <span className="pd-offer-badge">{CHOCO_COOKIE_FEATURE.offerTag}</span>
              <span className="pd-offer-code">CODE: {CHOCO_COOKIE_FEATURE.offerCode}</span>
            </div>
            <h2>{CHOCO_COOKIE_FEATURE.offerTitle}</h2>
            <p>{CHOCO_COOKIE_FEATURE.offerDesc}</p>

            <div className="pd-offer-perks">
              <div>
                <strong>20% OFF</strong>
                <span>Order Total</span>
              </div>
              <div>
                <strong>FREE</strong>
                <span>Gift Note</span>
              </div>
              <div>
                <strong>DAILY</strong>
                <span>Fresh Bake</span>
              </div>
            </div>

            <button
              type="button"
              className={`pd-offer-btn ${offerApplied ? "active" : ""}`}
              onClick={() => {
                setOfferApplied((prev) => !prev);
                setAdded(false);
              }}
            >
              {offerApplied ? "✓ 20% OFFER APPLIED" : "APPLY 20% OFFER →"}
            </button>
          </div>
        </aside>
      </section>

      <div className="pd-layout">

        {/* ============ LEFT : PRODUCT SHOWCASE ============ */}
        <section className="pd-showcase">

          <div className="pd-crumbs">
            <Link to="/menu">← Back to Menu</Link>
            <span className="pd-chip">{product.category}</span>
          </div>

          <div className="pd-photo">
            <img
              src={product.image}
              alt={product.name}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src =
                  "https://placehold.co/700x700/ead4b3/4a2f21?text=Brew+Haven";
              }}
            />
            <span className="pd-fresh">✦ FRESHLY MADE</span>
          </div>

          <div className="pd-info">
            <p className="pd-eyebrow">MADE FRESH, SERVED WITH LOVE</p>
            <h2>{product.name}</h2>

            <div className="pd-rating">
              ★★★★★ <span>Brew Haven Favourite</span>
            </div>

            <p className="pd-desc">{product.description}</p>

            <div className="pd-price">
              <small>STARTING FROM</small>
              <strong>
                {product._id
                  ? `LKR ${Number(product.price).toLocaleString("en-LK")}`
                  : formatPrice(product.price)}
              </strong>
            </div>
          </div>

          <div className="pd-promises">
            <div><span>✦</span><small>Freshly<br />Prepared</small></div>
            <div><span>☕</span><small>Artisan<br />Brewing</small></div>
            <div><span>❦</span><small>Quality<br />Ingredients</small></div>
          </div>

        </section>

        {/* ============ RIGHT : CUSTOMIZE ============ */}
        <section className="pd-custom" id="customize">

          <div className="pd-custom-head">
            <div>
              <p className="pd-eyebrow dark">YOUR CUP, YOUR RULES</p>
              <h2>Customize Your Order</h2>
              <p className="pd-sub">Make every little detail yours.</p>
            </div>
            <span className="pd-badge">✦ PERSONALIZE</span>
          </div>

          <div className="pd-groups">
            {customization.map((group, index) => (
              <div className="pd-group" key={group.key}>

                <div className="pd-group-head">
                  <span className="pd-num">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{group.title}</h3>
                    <p>
                      {group.multiple
                        ? "Choose your favourite extras"
                        : "Select your preference"}
                    </p>
                  </div>
                </div>

                {group.multiple ? (
                  <div className="pd-extras">
                    {group.options.map((opt) => {
                      const isChecked = (selected[group.key] || []).includes(opt.label);

                      return (
                        <label key={opt.label} className={isChecked ? "on" : ""}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => updateMultiple(group.key, opt.label)}
                          />
                          <span className="pd-tick">{isChecked ? "✓" : "+"}</span>
                          <span className="pd-extra-name">{opt.label}</span>
                          <span className="pd-extra-price">
                            {product._id ? "FREE" : opt.price > 0 ? `+${formatPrice(opt.price)}` : "FREE"}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="pd-choices">
                    {group.options.map((opt) => (
                      <button
                        type="button"
                        key={opt.label}
                        className={selected[group.key] === opt.label ? "on" : ""}
                        onClick={() => updateSingle(group.key, opt.label)}
                      >
                        {opt.label}
                        {!product._id && opt.price > 0 && <small>+{formatPrice(opt.price)}</small>}
                      </button>
                    ))}
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* NOTE */}
          <div className="pd-note">
            <label htmlFor="special-instructions">✎ A Little Note for Us</label>
            <textarea
              id="special-instructions"
              placeholder="Tell us how you would love your order..."
              value={instructions}
              onChange={(event) => {
                setInstructions(event.target.value);
                setAdded(false);
              }}
            />
          </div>

          {/* ORDER BAR */}
          <div className="pd-order">

            <div className="pd-qty">
              <span>QUANTITY</span>
              <div>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <strong>{quantity}</strong>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="pd-total">
              <span>{offerApplied ? "YOUR TOTAL (20% OFF)" : "YOUR TOTAL"}</span>
              <strong>{formatRupees(totalPrice)}</strong>
            </div>

            <button type="button" className="pd-add" onClick={addToCart}>
              {added ? "✓ ADDED TO CART" : "ADD TO CART →"}
            </button>

          </div>

          {added && (
            <div className="pd-success">
              <span>✓</span>
              <div>
                <strong>{product.name} added successfully!</strong>
                <p>Your delicious choice is waiting in your cart.</p>
              </div>
              <Link to="/cart">View Cart →</Link>
            </div>
          )}

        </section>
      </div>

    </div>
  );
}

export default ProductDetails;