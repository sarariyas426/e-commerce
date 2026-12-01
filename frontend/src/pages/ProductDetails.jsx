import React, { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { products } from "./Menu";
import "./ProductDetails.css";

// ========================================
// PRICE FORMATTER
// ========================================

const formatPrice = (price) => {
  return `Rs. ${Math.round(Number(price || 0) * 100).toLocaleString("en-LK")}`;
};

const formatRupees = (price) => {
  return `Rs. ${Math.round(Number(price || 0)).toLocaleString("en-LK")}`;
};

// ========================================
// PRODUCT CUSTOMIZATION OPTIONS
// ========================================

const getCustomization = (product) => {
  const category = product.category;
  const name = product.name.toLowerCase();

  // 1. HOT COFFEE
  if (category === "Hot Coffee") {
    return [
      {
        title: "01. Choose Your Coffee Size",
        key: "Size",
        options: [
          { label: "Small", price: 0 },
          { label: "Medium", price: 0.75 },
          { label: "Large", price: 1.5 }
        ]
      },
      {
        title: "02. Choose Your Milk",
        key: "Milk",
        options: [
          { label: "Full Cream", price: 0 },
          { label: "Skimmed", price: 0 },
          { label: "Oat Milk", price: 0.75 },
          { label: "Almond Milk", price: 0.75 },
          { label: "Soy Milk", price: 0.5 }
        ]
      },
      {
        title: "03. Sweetness Level",
        key: "Sugar",
        options: [
          { label: "No Sugar", price: 0 },
          { label: "Less Sugar", price: 0 },
          { label: "Normal", price: 0 },
          { label: "Extra Sugar", price: 0 }
        ]
      },
      {
        title: "04. Espresso Shots",
        key: "Espresso",
        options: [
          { label: "1 Shot", price: 0 },
          { label: "2 Shots", price: 1 },
          { label: "3 Shots", price: 2 }
        ]
      },
      {
        title: "05. Extra Toppings",
        key: "Extras",
        multiple: true,
        options: [
          { label: "Caramel Syrup", price: 0.75 },
          { label: "Chocolate Syrup", price: 0.75 },
          { label: "Whipped Cream", price: 1 },
          { label: "Cinnamon Powder", price: 0.5 }
        ]
      }
    ];
  }

  // 2. COLD COFFEE
  if (category === "Cold Coffee") {
    return [
      {
        title: "01. Choose Your Cup Size",
        key: "Size",
        options: [
          { label: "Regular", price: 0 },
          { label: "Large", price: 1 },
          { label: "Extra Large", price: 1.75 }
        ]
      },
      {
        title: "02. Choose Your Milk",
        key: "Milk",
        options: [
          { label: "Full Cream", price: 0 },
          { label: "Oat Milk", price: 0.75 },
          { label: "Almond Milk", price: 0.75 },
          { label: "Coconut Milk", price: 0.75 }
        ]
      },
      {
        title: "03. Ice Level",
        key: "Ice",
        options: [
          { label: "No Ice", price: 0 },
          { label: "Less Ice", price: 0 },
          { label: "Regular Ice", price: 0 },
          { label: "Extra Ice", price: 0 }
        ]
      },
      {
        title: "04. Sweetness",
        key: "Sweetness",
        options: [
          { label: "No Sugar", price: 0 },
          { label: "Less Sweet", price: 0 },
          { label: "Regular", price: 0 },
          { label: "Extra Sweet", price: 0 }
        ]
      },
      {
        title: "05. Extra Flavours",
        key: "Extras",
        multiple: true,
        options: [
          { label: "Vanilla Syrup", price: 0.75 },
          { label: "Caramel Syrup", price: 0.75 },
          { label: "Chocolate Sauce", price: 0.75 },
          { label: "Whipped Cream", price: 1 }
        ]
      }
    ];
  }

  // 3. TEA & OTHER DRINKS
  if (category === "Tea & Other Drinks") {

    if (/smoothie|milkshake/.test(name)) {
      return [
        {
          title: "01. Choose Your Size",
          key: "Size",
          options: [
            { label: "Regular", price: 0 },
            { label: "Large", price: 1 },
            { label: "Extra Large", price: 1.75 }
          ]
        },
        {
          title: "02. Choose Your Base",
          key: "Base",
          options: [
            { label: "Regular Milk", price: 0 },
            { label: "Almond Milk", price: 0.75 },
            { label: "Oat Milk", price: 0.75 },
            { label: "Yogurt", price: 0.5 }
          ]
        },
        {
          title: "03. Extra Toppings",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Whipped Cream", price: 1 },
            { label: "Fresh Fruit", price: 1 },
            { label: "Chocolate Chips", price: 0.75 }
          ]
        }
      ];
    }

    if (/juice/.test(name)) {
      return [
        {
          title: "01. Choose Your Size",
          key: "Size",
          options: [
            { label: "Regular", price: 0 },
            { label: "Large", price: 1 }
          ]
        },
        {
          title: "02. Sweetness",
          key: "Sweetness",
          options: [
            { label: "No Added Sugar", price: 0 },
            { label: "Lightly Sweetened", price: 0 },
            { label: "Regular Sweet", price: 0 }
          ]
        },
        {
          title: "03. Add Extras",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Extra Fruit", price: 1 },
            { label: "Honey", price: 0.5 },
            { label: "Ginger", price: 0.5 }
          ]
        }
      ];
    }

    if (/hot chocolate/.test(name)) {
      return [
        {
          title: "01. Choose Your Cup Size",
          key: "Size",
          options: [
            { label: "Small", price: 0 },
            { label: "Medium", price: 0.75 },
            { label: "Large", price: 1.5 }
          ]
        },
        {
          title: "02. Choose Your Milk",
          key: "Milk",
          options: [
            { label: "Full Cream", price: 0 },
            { label: "Oat Milk", price: 0.75 },
            { label: "Almond Milk", price: 0.75 }
          ]
        },
        {
          title: "03. Chocolate Toppings",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Marshmallows", price: 0.75 },
            { label: "Whipped Cream", price: 1 },
            { label: "Chocolate Chips", price: 0.75 }
          ]
        }
      ];
    }

    return [
      {
        title: "01. Choose Your Cup Size",
        key: "Size",
        options: [
          { label: "Small", price: 0 },
          { label: "Medium", price: 0.75 },
          { label: "Large", price: 1.5 }
        ]
      },
      {
        title: "02. Tea Strength",
        key: "Strength",
        options: [
          { label: "Light", price: 0 },
          { label: "Regular", price: 0 },
          { label: "Strong", price: 0 }
        ]
      },
      {
        title: "03. Sweetness",
        key: "Sweetness",
        options: [
          { label: "No Sugar", price: 0 },
          { label: "Less Sugar", price: 0 },
          { label: "Normal", price: 0 },
          { label: "Extra Sugar", price: 0 }
        ]
      },
      {
        title: "04. Add Extras",
        key: "Extras",
        multiple: true,
        options: [
          { label: "Honey", price: 0.5 },
          { label: "Fresh Lemon", price: 0.5 },
          { label: "Ginger", price: 0.5 }
        ]
      }
    ];
  }

  // 4. BAKERY
  if (category === "Bakery") {

    if (/croissant/.test(name)) {
      return [
        {
          title: "01. Choose Your Filling",
          key: "Filling",
          options: [
            { label: "Plain", price: 0 },
            { label: "Chocolate", price: 0.75 },
            { label: "Almond Cream", price: 1 },
            { label: "Vanilla Cream", price: 0.75 }
          ]
        },
        {
          title: "02. Add Something Extra",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Extra Butter", price: 0.5 },
            { label: "Strawberry Jam", price: 0.5 },
            { label: "Whipped Cream", price: 0.75 }
          ]
        }
      ];
    }

    if (/muffin|brownie/.test(name)) {
      return [
        {
          title: "01. Choose Your Serving",
          key: "Serving",
          options: [
            { label: "Regular", price: 0 },
            { label: "Large", price: 1 }
          ]
        },
        {
          title: "02. Add Toppings",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Extra Chocolate Chips", price: 0.75 },
            { label: "Vanilla Cream", price: 0.75 },
            { label: "Ice Cream", price: 1.5 }
          ]
        }
      ];
    }

    return [
      {
        title: "01. Choose Your Preparation",
        key: "Preparation",
        options: [
          { label: "Regular", price: 0 },
          { label: "Lightly Toasted", price: 0 },
          { label: "Extra Toasted", price: 0 }
        ]
      },
      {
        title: "02. Add Extras",
        key: "Extras",
        multiple: true,
        options: [
          { label: "Butter", price: 0.5 },
          { label: "Strawberry Jam", price: 0.5 },
          { label: "Cream Cheese", price: 0.75 },
          { label: "Honey", price: 0.5 }
        ]
      }
    ];
  }

  // 5. DESSERTS
  if (category === "Desserts") {
    return [
      {
        title: "01. Choose Your Serving Size",
        key: "Serving",
        options: [
          { label: "Regular Slice", price: 0 },
          { label: "Large Slice", price: 1.5 },
          { label: "Double Portion", price: 3 }
        ]
      },
      {
        title: "02. Ice Cream",
        key: "IceCream",
        options: [
          { label: "No Ice Cream", price: 0 },
          { label: "Vanilla Ice Cream", price: 1.5 },
          { label: "Chocolate Ice Cream", price: 1.5 },
          { label: "Strawberry Ice Cream", price: 1.5 }
        ]
      },
      {
        title: "03. Dessert Extras",
        key: "Extras",
        multiple: true,
        options: [
          { label: "Chocolate Sauce", price: 0.75 },
          { label: "Caramel Sauce", price: 0.75 },
          { label: "Extra Cream", price: 1 },
          { label: "Fresh Strawberries", price: 1 }
        ]
      }
    ];
  }

  // 6. FOOD & SNACKS
  if (category === "Food & Snacks") {

    if (/fries/.test(name)) {
      return [
        {
          title: "01. Choose Your Portion",
          key: "Portion",
          options: [
            { label: "Regular", price: 0 },
            { label: "Large", price: 1.5 }
          ]
        },
        {
          title: "02. Seasoning",
          key: "Seasoning",
          options: [
            { label: "Classic Salt", price: 0 },
            { label: "Spicy", price: 0.5 },
            { label: "Cheese Seasoning", price: 0.75 }
          ]
        },
        {
          title: "03. Dipping Sauces",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Mayonnaise", price: 0.5 },
            { label: "BBQ Sauce", price: 0.5 },
            { label: "Cheese Dip", price: 0.75 }
          ]
        }
      ];
    }

    if (/salad/.test(name)) {
      return [
        {
          title: "01. Choose Your Salad Size",
          key: "Size",
          options: [
            { label: "Regular", price: 0 },
            { label: "Large", price: 1.5 }
          ]
        },
        {
          title: "02. Dressing",
          key: "Dressing",
          options: [
            { label: "Caesar", price: 0 },
            { label: "Ranch", price: 0 },
            { label: "Honey Mustard", price: 0 },
            { label: "Olive Oil", price: 0 }
          ]
        },
        {
          title: "03. Add Extras",
          key: "Extras",
          multiple: true,
          options: [
            { label: "Extra Chicken", price: 2 },
            { label: "Avocado", price: 1.5 },
            { label: "Extra Cheese", price: 1 }
          ]
        }
      ];
    }

    return [
      {
        title: "01. Choose Your Bread",
        key: "Bread",
        options: [
          { label: "White Bread", price: 0 },
          { label: "Whole Wheat", price: 0 },
          { label: "Sourdough", price: 0.75 },
          { label: "Multigrain", price: 0.75 }
        ]
      },
      {
        title: "02. Choose Your Cheese",
        key: "Cheese",
        options: [
          { label: "No Cheese", price: 0 },
          { label: "Cheddar", price: 0.75 },
          { label: "Mozzarella", price: 0.75 },
          { label: "Extra Cheese", price: 1.5 }
        ]
      },
      {
        title: "03. Preparation",
        key: "Preparation",
        options: [
          { label: "Regular", price: 0 },
          { label: "Lightly Toasted", price: 0 },
          { label: "Extra Toasted", price: 0 }
        ]
      },
      {
        title: "04. Add Extras",
        key: "Extras",
        multiple: true,
        options: [
          { label: "Extra Chicken", price: 2 },
          { label: "Extra Vegetables", price: 0.75 },
          { label: "Avocado", price: 1.5 },
          { label: "Extra Sauce", price: 0.5 }
        ]
      }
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

  const product =
    location.state?.product ||
    products.find((item) => String(item.id) === String(id));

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
  const [selected, setSelected] = useState(createDefaults);

  useEffect(() => {
    setSelected(createDefaults());
    setQuantity(1);
    setInstructions("");
    setAdded(false);
  }, [id]);

  const updateSingle = (key, value) => {
    setSelected((previous) => ({
      ...previous,
      [key]: value,
    }));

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
  // CUSTOMIZATION PRICE
  // ========================================

  // Original customization prices are source values.
  // Convert to Rupees only when calculating the final price.

  const customizationPrice = customization.reduce((total, group) => {
    const chosen = selected[group.key];

    if (group.multiple) {
      return (
        total +
        (chosen || []).reduce((sum, label) => {
          const option = group.options.find(
            (item) => item.label === label
          );

          return sum + (option?.price || 0);
        }, 0)
      );
    }

    const option = group.options.find(
      (item) => item.label === chosen
    );

    return total + (option?.price || 0);
  }, 0);

  // CONVERT PRODUCT + CUSTOMIZATION PRICE TO RUPEES ONCE

  const unitPrice = Math.round(
    (Number(product?.price || 0) + customizationPrice) * 100
  );

  const totalPrice = unitPrice * quantity;

  // ========================================
  // ADD TO CART
  // ========================================

  const addToCart = () => {
    if (!product) return;

    const cartItem = {
      id: `${product.id}-${Date.now()}`,
      productId: product.id,
      name: product.name,
      category: product.category,
      image: product.image,

      // Already in Rupees. Do not multiply again in Cart.
      price: unitPrice,

      quantity,
      totalPrice,

      customization: selected,
      instructions,
    };

    let existingCart = [];

    try {
      existingCart = JSON.parse(
        localStorage.getItem("brewHavenCart") || "[]"
      );

      if (!Array.isArray(existingCart)) {
        existingCart = [];
      }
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

  // PRODUCT NOT FOUND
  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product Not Found</h2>
        <Link to="/menu">Return to Menu</Link>
      </div>
    );
  }

  return (
    <div className="product-page">

      {/* HEADER */}

      <header className="product-topbar">

        <Link to="/" className="product-logo">
          B. BREW HAVEN
        </Link>

        <span className="topbar-tagline">
          CRAFTED WITH LOVE · SERVED WITH PASSION
        </span>

        <Link to="/menu" className="back-menu">
          ← Back to Menu
        </Link>

      </header>


      {/* MAIN ORDER LAYOUT */}

      <main className="product-main">

        {/* LEFT SIDE */}

        <section className="product-left">

          <div className="product-image-section">

            <img
              src={product.image}
              alt={product.name}
              className="main-product-image"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src =
                  "https://placehold.co/700x500/f7f3eb/35231c?text=Brew+Haven";
              }}
            />

            <span className="image-label">
              {product.category}
            </span>

          </div>

          <div className="product-intro">

            <p className="product-eyebrow">
              MADE FRESH, SERVED WITH LOVE
            </p>

            <h1>{product.name}</h1>

            <div className="product-rating">
              ★★★★★
              <span>Brew Haven Favourite</span>
            </div>

            <h2 className="product-price">
              {formatPrice(product.price)}
            </h2>

            <p className="product-description">
              {product.description}
            </p>

            <div className="product-mini-note">
              ✦ Premium ingredients · Freshly prepared
            </div>

          </div>

        </section>


        {/* RIGHT SIDE - CUSTOMIZATION */}

        <section className="product-right">

          <div className="customization-heading">

            <div>
              <p className="product-eyebrow">
                MAKE IT YOURS
              </p>

              <h2>Customize Your Order</h2>
            </div>

            <span className="customization-badge">
              PERSONALIZE
            </span>

          </div>


          {/* ALL OPTIONS GRID */}

          <div className="customization-grid">

            {customization.map((group, index) => (

              <div
                className="customization-group"
                key={group.key}
              >

                <h3>
                  <span className="group-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {group.title.replace(/^\d+\.\s*/, "")}
                </h3>


                {/* MULTIPLE OPTIONS */}

                {group.multiple ? (

                  <div className="extra-options">

                    {group.options.map((option) => {

                      const isChecked = (
                        selected[group.key] || []
                      ).includes(option.label);

                      return (

                        <label
                          key={option.label}
                          className={
                            isChecked ? "extra-selected" : ""
                          }
                        >

                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() =>
                              updateMultiple(
                                group.key,
                                option.label
                              )
                            }
                          />

                          <span className="extra-name">
                            {option.label}
                          </span>

                          <span className="extra-price">
                            {option.price > 0
                              ? `+${formatPrice(option.price)}`
                              : "Free"}
                          </span>

                        </label>

                      );
                    })}

                  </div>

                ) : (

                  /* SINGLE OPTIONS */

                  <div className="option-row">

                    {group.options.map((option) => (

                      <button
                        type="button"
                        key={option.label}
                        className={`choice-button ${
                          selected[group.key] === option.label
                            ? "selected"
                            : ""
                        }`}
                        onClick={() =>
                          updateSingle(
                            group.key,
                            option.label
                          )
                        }
                      >

                        <span>{option.label}</span>

                        {option.price > 0 && (
                          <small>
                            +{formatPrice(option.price)}
                          </small>
                        )}

                      </button>

                    ))}

                  </div>

                )}

              </div>

            ))}

          </div>


          {/* SPECIAL INSTRUCTIONS */}

          <div className="instructions-box">

            <label htmlFor="special-instructions">
              Special Instructions
            </label>

            <input
              id="special-instructions"
              type="text"
              placeholder="Any special requests? (Optional)"
              value={instructions}
              onChange={(event) => {
                setInstructions(event.target.value);
                setAdded(false);
              }}
            />

          </div>


          {/* ORDER BOTTOM BAR */}

          <div className="order-bottom">

            <div className="quantity-section">

              <span>QUANTITY</span>

              <div className="quantity-control">

                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((previous) => previous + 1)
                  }
                >
                  +
                </button>

              </div>

            </div>


            <div className="total-display">

              <span>TOTAL PRICE</span>

              <strong>
                {formatRupees(totalPrice)}
              </strong>

            </div>


            <button
              type="button"
              className="add-cart-button"
              onClick={addToCart}
            >

              {added
                ? "✓ ADDED TO CART"
                : "ADD TO CART →"}

            </button>

          </div>


          {added && (

            <div className="cart-success">

              ✓ {product.name} added successfully!

              <Link to="/cart">
                View Cart →
              </Link>

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default ProductDetails;