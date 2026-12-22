import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  apiRequest,
  getApiOrigin,
  normalizeProductCategory,
} from "../api";
import "./Menu.css";

// Product data — keep this export, other pages import it
export const products = [
  // HOT COFFEE
  { id: 1, name: "Signature Cappuccino", category: "Hot Coffee", price: 4.50, description: "Rich espresso topped with silky steamed milk and foam.", image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=700" },
  { id: 2, name: "Classic Americano", category: "Hot Coffee", price: 3.50, description: "Bold espresso softened with hot water.", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700" },
  { id: 3, name: "Vanilla Latte", category: "Hot Coffee", price: 5.00, description: "Smooth espresso blended with sweet vanilla and milk.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700" },
  { id: 4, name: "Caramel Macchiato", category: "Hot Coffee", price: 5.25, description: "Espresso, steamed milk and rich caramel drizzle.", image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=700" },
  { id: 5, name: "Classic Flat White", category: "Hot Coffee", price: 4.75, description: "Double espresso with velvety microfoam.", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700" },
  { id: 6, name: "Hazelnut Cappuccino", category: "Hot Coffee", price: 5.50, description: "Creamy cappuccino with a delicious hazelnut flavour.", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700" },
  { id: 7, name: "Mocha Delight", category: "Hot Coffee", price: 5.75, description: "Espresso combined with chocolate and steamed milk.", image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=700" },
  { id: 8, name: "Pumpkin Spice Latte", category: "Hot Coffee", price: 5.95, description: "A seasonal favourite with warm pumpkin spice.", image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=700" },
  { id: 9, name: "Double Espresso", category: "Hot Coffee", price: 3.25, description: "Two rich shots of freshly extracted espresso.", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=700" },
  { id: 10, name: "White Chocolate Latte", category: "Hot Coffee", price: 5.95, description: "Espresso with creamy white chocolate and milk.", image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=700" },

  // COLD COFFEE
  { id: 11, name: "Iced Caramel Macchiato", category: "Cold Coffee", price: 5.75, description: "Chilled milk, espresso and caramel over ice.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700" },
  { id: 12, name: "Classic Cold Brew", category: "Cold Coffee", price: 4.50, description: "Slow-steeped coffee served chilled.", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700" },
  { id: 13, name: "Iced Spanish Latte", category: "Cold Coffee", price: 5.50, description: "Smooth espresso with sweet creamy milk.", image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=700" },
  { id: 14, name: "Vanilla Iced Coffee", category: "Cold Coffee", price: 4.75, description: "Refreshing iced coffee with vanilla flavour.", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700" },
  { id: 15, name: "Chocolate Frappe", category: "Cold Coffee", price: 6.25, description: "Blended coffee with chocolate and whipped cream.", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700" },
  { id: 16, name: "Iced Mocha", category: "Cold Coffee", price: 5.75, description: "Chilled espresso with chocolate and milk.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700" },
  { id: 17, name: "Hazelnut Iced Latte", category: "Cold Coffee", price: 5.50, description: "Iced espresso with smooth hazelnut syrup.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700" },
  { id: 18, name: "Iced Americano", category: "Cold Coffee", price: 3.75, description: "Refreshing espresso poured over cold water and ice.", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=700" },
  { id: 19, name: "Caramel Coffee Frappe", category: "Cold Coffee", price: 6.50, description: "Blended coffee with caramel and cream.", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700" },
  { id: 20, name: "Coconut Iced Latte", category: "Cold Coffee", price: 5.95, description: "Espresso and refreshing coconut milk over ice.", image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=700" },

  // TEA & OTHER DRINKS
  { id: 21, name: "Classic English Breakfast Tea", category: "Tea & Other Drinks", price: 3.25, description: "A traditional full-bodied breakfast tea.", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700" },
  { id: 22, name: "Matcha Latte", category: "Tea & Other Drinks", price: 5.00, description: "Premium Japanese matcha with creamy milk.", image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=700" },
  { id: 23, name: "Chai Tea Latte", category: "Tea & Other Drinks", price: 4.75, description: "Black tea infused with warm aromatic spices.", image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700" },
  { id: 24, name: "Fresh Lemon Tea", category: "Tea & Other Drinks", price: 3.50, description: "Refreshing tea with fresh lemon.", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700" },
  { id: 25, name: "Peach Iced Tea", category: "Tea & Other Drinks", price: 4.25, description: "Refreshing chilled tea with peach flavour.", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=700" },
  
  { id: 27, name: "Strawberry Milkshake", category: "Tea & Other Drinks", price: 5.50, description: "Creamy milkshake blended with strawberries.", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=700" },
  { id: 28, name: "Mango Smoothie", category: "Tea & Other Drinks", price: 5.25, description: "A refreshing smoothie made with ripe mango.", image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=700" },
  { id: 29, name: "Fresh Orange Juice", category: "Tea & Other Drinks", price: 4.00, description: "Freshly squeezed orange juice.", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700" },
  { id: 30, name: "Blueberry Smoothie", category: "Tea & Other Drinks", price: 5.75, description: "A delicious blend of blueberries and yogurt.", image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=700" },

  // BAKERY
  { id: 31, name: "Butter Croissant", category: "Bakery", price: 3.75, description: "Golden, flaky pastry baked fresh every morning.", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700" },
  { id: 32, name: "Chocolate Croissant", category: "Bakery", price: 4.25, description: "Flaky pastry filled with rich chocolate.", image: "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=700" },
  { id: 33, name: "Blueberry Muffin", category: "Bakery", price: 3.50, description: "Soft muffin filled with juicy blueberries.", image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=700" },
  { id: 34, name: "Chocolate Chip Muffin", category: "Bakery", price: 3.75, description: "Fresh muffin packed with chocolate chips.", image: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=700" },
  { id: 35, name: "Cinnamon Roll", category: "Bakery", price: 4.50, description: "Soft cinnamon pastry with sweet icing.", image: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=700" },
  
  { id: 37, name: "Almond Danish", category: "Bakery", price: 4.50, description: "Buttery Danish pastry with almond filling.", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700" },
  
  { id: 39, name: "Chocolate Brownie", category: "Bakery", price: 4.00, description: "Rich, fudgy brownie with chocolate chunks.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700" },
 

  // DESSERTS
  { id: 41, name: "New York Cheesecake", category: "Desserts", price: 6.50, description: "Classic creamy cheesecake with a buttery crust.", image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700" },
  { id: 42, name: "Chocolate Fudge Cake", category: "Desserts", price: 6.00, description: "Rich chocolate cake layered with fudge frosting.", image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700" },
  { id: 43, name: "Red Velvet Cake", category: "Desserts", price: 6.25, description: "Soft red velvet sponge with cream cheese frosting.", image: "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=700" },
  { id: 44, name: "Tiramisu", category: "Desserts", price: 6.75, description: "Italian-inspired dessert with coffee and mascarpone.", image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=700" },
  { id: 45, name: "Blueberry Cheesecake", category: "Desserts", price: 6.75, description: "Creamy cheesecake finished with blueberry topping.", image: "https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=700" },
  { id: 46, name: "Chocolate Lava Cake", category: "Desserts", price: 6.95, description: "Warm chocolate cake with a soft molten centre.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700" },
  { id: 47, name: "Carrot Cake", category: "Desserts", price: 5.95, description: "Moist carrot cake with cream cheese frosting.", image: "https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=700" },
  { id: 48, name: "Strawberry Shortcake", category: "Desserts", price: 6.50, description: "Light sponge layered with cream and strawberries.", image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=700" },
  { id: 49, name: "Chocolate Donut", category: "Desserts", price: 3.50, description: "Soft donut finished with chocolate glaze.", image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=700" },
  { id: 50, name: "Vanilla Panna Cotta", category: "Desserts", price: 5.75, description: "Silky Italian-style vanilla cream dessert.", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700" },

  // FOOD & SNACKS
  { id: 51, name: "Classic Club Sandwich", category: "Food & Snacks", price: 7.50, description: "Toasted sandwich with chicken, lettuce and fresh tomato.", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700" },
  { id: 52, name: "Avocado Toast", category: "Food & Snacks", price: 6.50, description: "Smashed avocado served on artisan toasted bread.", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=700" },
  { id: 53, name: "Grilled Cheese Sandwich", category: "Food & Snacks", price: 6.25, description: "Golden toasted bread filled with melted cheese.", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700" },
 
  { id: 55, name: "Classic French Fries", category: "Food & Snacks", price: 4.50, description: "Crispy golden fries served with house sauce.", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700" },
  { id: 56, name: "Chicken Caesar Wrap", category: "Food & Snacks", price: 7.95, description: "Fresh wrap with chicken, lettuce and Caesar dressing.", image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700" },
  { id: 57, name: "Margherita Flatbread", category: "Food & Snacks", price: 8.25, description: "Flatbread with tomato, mozzarella and basil.", image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700" },
  { id: 58, name: "Chicken Quesadilla", category: "Food & Snacks", price: 8.50, description: "Grilled tortilla filled with chicken and melted cheese.", image: "https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=700" },
  { id: 59, name: "Garden Fresh Salad", category: "Food & Snacks", price: 7.25, description: "Fresh seasonal vegetables with house dressing.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700" },
  { id: 60, name: "Breakfast Croissant Sandwich", category: "Food & Snacks", price: 7.75, description: "Buttery croissant filled with egg and cheese.", image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=700" }
];

const categories = [
  "All Items",
  "Hot Coffee",
  "Cold Coffee",
  "Tea & Other Drinks",
  "Bakery",
  "Desserts",
  "Food & Snacks",
];

// One card style for every category
const sections = [
  { category: "Hot Coffee", title: "Coffee" },
  { category: "Cold Coffee", title: "Signature Drinks" },
  { category: "Tea & Other Drinks", title: "Tea & More" },
  { category: "Bakery", title: "Perfect Bites" },
  { category: "Desserts", title: "Sweet Endings" },
  { category: "Food & Snacks", title: "Light Bites" },
];

const PREVIEW = 4;

// Prices in the data are in dollars; shown as rupees (x100)
const formatPrice = (price) =>
  `Rs. ${Math.round(price * 100).toLocaleString("en-LK")}`;

const FALLBACK_IMG = "https://placehold.co/400x300/ead4b3/4a2f21?text=Brew+Haven";

// floating coffee beans for the moving background
const beans = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 9 + 4) % 97}%`,
  size: 11 + (i % 4) * 4,
  duration: 24 + (i % 5) * 7,
  delay: -(i * 3.7),
}));

function Menu() {
  const [menuProducts, setMenuProducts] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [menuRetry, setMenuRetry] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All Items");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    setMenuLoading(true);
    setMenuError("");
    apiRequest("/products")
      .then((data) => {
        setMenuProducts(
          (data.products || []).map((product) => ({
            ...product,
            id: product._id,
            category: normalizeProductCategory(product.category),
            image: product.image?.startsWith("/")
              ? `${getApiOrigin()}${product.image}`
              : product.image,
          }))
        );
      })
      .catch((error) => setMenuError(error.message))
      .finally(() => setMenuLoading(false));
  }, [menuRetry]);

  const searching = search.trim() !== "";
  const single = activeCategory !== "All Items";

  const countFor = (category) =>
    category === "All Items"
      ? menuProducts.length
      : menuProducts.filter((p) => p.category === category).length;

  const visibleSections = sections
    .filter((s) => !single || s.category === activeCategory)
    .map((s) => ({
      ...s,
      items: menuProducts.filter(
        (p) =>
          p.category === s.category &&
          p.name.toLowerCase().includes(search.trim().toLowerCase())
      ),
    }))
    .filter((s) => s.items.length > 0);

  const totalShown = visibleSections.reduce((n, s) => n + s.items.length, 0);
  const pick = menuProducts[0];

  const toggle = (category) =>
    setExpanded((prev) => ({ ...prev, [category]: !prev[category] }));

  const itemLink = (product) => ({
    to: `/product/${product._id || product.id}`,
    state: { product },
  });

  return (
    <div className="mn-page">

      {/* MOVING BACKGROUND */}
      <div className="mn-bg" aria-hidden="true">
        <span className="mn-blob b1"></span>
        <span className="mn-blob b2"></span>
        <span className="mn-blob b3"></span>
        {beans.map((bean, i) => (
          <i
            key={i}
            className="mn-bean"
            style={{
              left: bean.left,
              width: bean.size,
              height: bean.size * 1.5,
              animationDuration: `${bean.duration}s`,
              animationDelay: `${bean.delay}s`,
            }}
          />
        ))}
      </div>

      {/* HERO */}
      <section className="mn-hero">
        <div className="mn-hero-bg"></div>

        <div className="mn-hero-in">
          <div className="mn-hero-text">
            <span className="mn-eyebrow">SPECIALTY COFFEE · COLOMBO</span>
            <h1>Sip. Savour. <em>Brew.</em></h1>
            <p>Specialty coffee crafted for moments that matter.</p>

            <div className="mn-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="What are you craving today?"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">✕</button>
              )}
            </div>
          </div>

          {/* cute glass corner */}
          <div className="mn-corner">
            <div className="mn-quote">
              <span className="mn-quote-mark">❝</span>
              <p>Good coffee, good mood.</p>
              <small>☕ EVERYDAY AT BREW HAVEN</small>
            </div>
            <div className="mn-open">
              <b>◔</b>
              <span>Open daily<br /><strong>8:00 AM – 10:00 PM</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY TABS */}
      <div className="mn-tabs-wrap">
        <section className="mn-tabs-bar" id="menu-collection">
          <div className="mn-tabs">
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? "on" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
                <span>{countFor(category)}</span>
              </button>
            ))}
          </div>
          <p className="mn-count">SHOWING <strong>{totalShown}</strong></p>
        </section>
      </div>

      <main className="mn-main">

        {/* TODAY'S PICK + PASTRY */}
        {!searching && !single && pick && (
          <section className="mn-feature">
            <Link {...itemLink(pick)} className="mn-pick">
              <img
                src={pick.image}
                alt={pick.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMG;
                }}
              />
              <div className="mn-pick-text">
                <span className="mn-eyebrow">TODAY'S PICK</span>
                <h3>{pick.name}</h3>
                <p>{pick.description}</p>
                <div className="mn-pick-row">
                  <strong>{pick._id ? `LKR ${Number(pick.price).toLocaleString("en-LK")}` : formatPrice(pick.price)}</strong>
                  <em>ORDER →</em>
                </div>
              </div>
            </Link>

            <div className="mn-pastry">
              <span className="mn-eyebrow dark">ADD A PASTRY</span>
              <h3>Pair it with something sweet.</h3>
              <p>Fresh croissants, muffins and rolls, baked every morning.</p>
              <button onClick={() => setActiveCategory("Bakery")}>SEE BAKERY →</button>
            </div>
          </section>
        )}

        {/* ONE CARD STYLE FOR EVERYTHING */}
        {menuLoading ? (
          <div className="mn-empty"><h3>Loading the menu...</h3></div>
        ) : menuError ? (
          <div className="mn-empty" role="alert">
            <h3>Menu unavailable</h3>
            <p>{menuError}</p>
            <button type="button" onClick={() => setMenuRetry((retry) => retry + 1)}>
              RETRY CONNECTION
            </button>
          </div>
        ) : visibleSections.map((section) => {
          const showAll = single || searching || expanded[section.category];
          const canToggle = !single && !searching && section.items.length > PREVIEW;
          const items = showAll ? section.items : section.items.slice(0, PREVIEW);

          return (
            <section className="mn-section" key={section.category}>
              <header className="mn-section-head">
                <h2>{section.title}</h2>
                <span>{section.items.length} items</span>
                <i></i>
              </header>

              <div className="mn-grid">
                {items.map((product, index) => (
                  <Link
                    {...itemLink(product)}
                    className="mn-card"
                    key={product.id}
                    style={{ "--i": index }}
                  >
                    <div className="mn-card-img">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                      <b className="mn-price">
                        {product._id
                          ? `LKR ${Number(product.price).toLocaleString("en-LK")}`
                          : formatPrice(product.price)}
                      </b>
                    </div>

                    <div className="mn-card-body">
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                      <span className="mn-cta">Customize →</span>
                    </div>
                  </Link>
                ))}
              </div>

              {canToggle && (
                <button className="mn-toggle" onClick={() => toggle(section.category)}>
                  {expanded[section.category]
                    ? "SHOW LESS ▴"
                    : `SEE ALL ${section.items.length} ▾`}
                </button>
              )}
            </section>
          );
        })}

        {!menuLoading && !menuError && visibleSections.length === 0 && (
          <div className="mn-empty">
            <span>✳</span>
            <h3>Nothing brewing here.</h3>
            <p>We couldn't find that item. Try another search.</p>
            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("All Items");
              }}
            >
              VIEW ALL ITEMS
            </button>
          </div>
        )}

        {/* ORDER BAND */}
        <section className="mn-band">
          <div>
            <span className="mn-eyebrow">SOMETHING DELICIOUS IS CALLING</span>
            <h2>Your table. Your favourite <em>flavours.</em></h2>
          </div>
          <div className="mn-band-actions">
            <Link to="/cart" className="mn-btn solid">Start Your Order →</Link>
            <Link to="/reservation" className="mn-btn ghost">Reserve a Table</Link>
          </div>
        </section>

        {/* STORY */}
        <section className="mn-story" id="story">
          <div className="mn-story-intro">
            <span className="mn-eyebrow dark">BREW HAVEN</span>
            <h2>Our story</h2>
            <p>
              A neighbourhood coffeehouse built around beautiful coffee, good
              food and the simple joy of spending time together.
            </p>
          </div>

          <div><b>✦</b><h4>Premium Beans</h4><p>Carefully sourced and freshly roasted.</p></div>
          <div><b>☕</b><h4>Expertly Crafted</h4><p>Every cup made with care.</p></div>
          <div><b>❦</b><h4>Made For You</h4><p>Every cup crafted to brighten your day.</p></div>
        </section>

      </main>

    </div>
  );
}

export default Menu;