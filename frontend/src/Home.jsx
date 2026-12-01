import React from "react";
import { Link } from "react-router-dom";
import "./App.css";

function App() {

  const products = [
    {
      name: "Signature Cappuccino",
      category: "SPECIALTY COFFEE",
      price: "$4.50",
      image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=700"
    },
    {
      name: "Caramel Macchiato",
      category: "CUSTOMER FAVORITE",
      price: "$5.25",
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700"
    },
    {
      name: "Classic Croissant",
      category: "FRESHLY BAKED",
      price: "$3.75",
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700"
    },
    {
      name: "Chocolate Delight",
      category: "DESSERT COLLECTION",
      price: "$6.00",
      image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700"
    }
  ];

  return (
    <div className="website">

      {/* ANNOUNCEMENT BAR */}

      <div className="announcement">
        FRESHLY BREWED. LOCALLY LOVED. &nbsp; | &nbsp;
        ENJOY 15% OFF YOUR FIRST ONLINE ORDER.
      </div>

      {/* HEADER */}

      <header className="header">

        <a href="#home" className="brand">
          <span className="brand-icon">B.</span>
          <div>
            <h2>BREW HAVEN</h2>
            <small>COFFEE • COMMUNITY • COMFORT</small>
          </div>
        </a>

        <nav className="navigation">
          <a href="#home">Home</a>
          <a href="/menu">Our Menu</a>
          <a href="#about">Our Story</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="header-actions">

          <Link to="/Birthday-party" className="reserve-link">
            The celebration Ateliar
          </Link>

          <Link to="/menu" className="order-link">
            Order Online ↗
          </Link>

        </div>

      </header>

      {/* HERO SECTION */}

      <section className="hero" id="home">

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <span className="eyebrow">
            YOUR NEIGHBORHOOD COFFEE HOUSE
          </span>

          <h1>
            A Little More
            <br />
            <em>Comfort.</em>
            <br />
            A Lot More Coffee.
          </h1>

          <p>
            Exceptional coffee, thoughtfully crafted food,
            and moments worth slowing down for.
            Welcome to your new favorite place.
          </p>

          <div className="hero-actions">

            <Link to="/menu" className="gold-button">
              EXPLORE OUR MENU ↗
            </Link>

            <Link to="/Birthday-party" className="light-button">
              The celebration Ateliar
              
            </Link>

          </div>

          <div className="hero-bottom">
            <span>CRAFTED WITH PASSION</span>
            <span>EST. 2026</span>
          </div>

        </div>

        <div className="hero-caption">
          <span>01 / 03</span>
          <span>THE ART OF GOOD COFFEE</span>
        </div>

      </section>

      {/* INTRODUCTION */}

      <section className="intro-section" id="about">

        <div className="intro-small">
          <span>WELCOME TO BREW HAVEN</span>
          <div className="small-line"></div>
        </div>

        <div className="intro-content">

          <h2>
            Not Just Another Coffee Shop.
            <br />
            <em>A Place to Feel at Home.</em>
          </h2>

          <p>
            We believe great coffee is about more than what's in your cup.
            It's about the conversations, the connections and the little
            moments that make an ordinary day extraordinary.
            From carefully selected beans to freshly prepared treats,
            everything at Brew Haven is made with love.
          </p>

          <a href="#experience" className="text-link">
            DISCOVER OUR STORY ↗
          </a>

        </div>

      </section>

      {/* MENU SECTION */}

      <section className="menu-section" id="menu">

        <div className="section-top">

          <div>
            <span className="section-label">A TASTE OF BREW HAVEN</span>
            <h2>Our Signature <em>Collection</em></h2>
            <p>Thoughtfully crafted. Beautifully served. Always delicious.</p>
          </div>

          <Link to="/menu" className="text-link">
            VIEW FULL MENU ↗
          </Link>

        </div>

        <div className="product-grid">

          {products.map((product, index) => (

            <div className="product-card" key={index}>

              <div className="product-image">
                <img src={product.image} alt={product.name} />

                <span className="product-number">
                  0{index + 1}
                </span>
              </div>

              <div className="product-details">

                <span>{product.category}</span>

                <div className="product-title">
                  <h3>{product.name}</h3>
                  <strong>{product.price}</strong>
                </div>

                <Link to="/menu">
                  EXPLORE MENU +
                </Link>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* ONLINE ORDER SECTION */}

      <section className="order-section" id="order">

        <div className="order-image"></div>

        <div className="order-content">

          <span className="section-label">YOUR FAVORITES, YOUR WAY</span>

          <h2>
            Good Coffee.
            <br />
            <em>Just a Click Away.</em>
          </h2>

          <p>
            Your favorite coffee and delicious treats are just a few clicks
            away. Browse our menu, customize your order and enjoy the
            Brew Haven experience wherever you are.
          </p>

          <Link to="/menu" className="dark-button">
            START YOUR ORDER ↗
          </Link>

          <div className="order-note">
            <span>✓</span> Easy Online Ordering
            <span>✓</span> Freshly Prepared
          </div>

        </div>

      </section>

      {/* EXPERIENCE SECTION */}

      <section className="experience-section" id="experience">

        <div className="experience-heading">
          <span className="section-label">THE BREW HAVEN DIFFERENCE</span>
          <h2>Made for the Moments <em>That Matter.</em></h2>
        </div>

        <div className="experience-grid">

          <div className="experience-card">
            <span>01</span>
            <h3>Exceptional Coffee</h3>
            <p>
              Carefully selected beans and expertly crafted drinks
              in every single cup.
            </p>
          </div>

          <div className="experience-card">
            <span>02</span>
            <h3>Fresh Every Day</h3>
            <p>
              Freshly prepared pastries, delicious desserts and
              quality ingredients.
            </p>
          </div>

          <div className="experience-card">
            <span>03</span>
            <h3>A Cozy Escape</h3>
            <p>
              A welcoming space to relax, work, connect and
              enjoy life's simple pleasures.
            </p>
          </div>

        </div>

      </section>

      {/* RESERVATION SECTION */}

      <section className="reservation-section" id="reservation">

        <div className="reservation-overlay"></div>

        <div className="reservation-content">

          <span>MAKE TIME FOR SOMETHING SPECIAL</span>

          <h2>
            Your Table.
            <br />
            Your Moment.
          </h2>

          <p>
            Coffee dates, friendly catch-ups or a little time for yourself.
            Whatever the occasion, there's always a place for you at
            Brew Haven.
          </p>

          <Link to="/reservation" className="gold-button">
            RESERVE YOUR TABLE ↗
          </Link>

        </div>

      </section>

      {/* CUSTOMER REVIEWS */}

      <section className="testimonial-section">

        <span className="section-label">KIND WORDS FROM OUR COMMUNITY</span>

        <h2>A Few Words <em>of Love.</em></h2>

        <div className="testimonial-grid">

          <div className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "Beautiful atmosphere, amazing coffee and the
              kindest staff. My favorite place to unwind!"
            </p>
            <h4>Sarah M.</h4>
            <small>HAPPY CUSTOMER</small>
          </div>

          <div className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "The cappuccino is incredible and their desserts
              are absolutely worth coming back for."
            </p>
            <h4>James R.</h4>
            <small>COFFEE LOVER</small>
          </div>

          <div className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "A perfect little escape. Great food, lovely
              interiors and a genuinely welcoming experience."
            </p>
            <h4>Emily K.</h4>
            <small>REGULAR CUSTOMER</small>
          </div>

        </div>

      </section>

      {/* NEWSLETTER */}

      <section className="newsletter">

        <div>
          <span>STAY IN THE LOOP</span>
          <h2>A Little Something <em>In Your Inbox.</em></h2>
          <p>Get café updates, special offers and a little coffee inspiration.</p>
        </div>

        <form className="newsletter-form">
          <input
            type="email"
            placeholder="Enter your email address"
          />
          <button type="button">SUBSCRIBE ↗</button>
        </form>

      </section>

      {/* FOOTER */}

      <footer className="footer" id="contact">

        <div className="footer-main">

          <div className="footer-brand">

            <a href="#home" className="brand footer-logo">
              <span className="brand-icon">B.</span>
              <div>
                <h2>BREW HAVEN</h2>
                <small>COFFEE • COMMUNITY • COMFORT</small>
              </div>
            </a>

            <p>
              More than coffee. A place to connect,
              unwind and enjoy the little things.
            </p>

            <div className="social-links">
              <a href="#contact">Instagram</a>
              <a href="#contact">Facebook</a>
            </div>

          </div>

          <div className="footer-column">
            <h3>EXPLORE</h3>
            <a href="#home">Home</a>
            <Link to="/menu">Our Menu</Link>
            <a href="#about">Our Story</a>
            <a href="#experience">Our Experience</a>
          </div>

          <div className="footer-column">
            <h3>QUICK SERVICES</h3>
            <Link to="/menu">Order Online</Link>
            <Link to="/reservation">Table Reservation</Link>
            <Link to="/menu">Special Collection</Link>
            <a href="#contact">Contact Us</a>
          </div>

          <div className="footer-column">
            <h3>FIND US</h3>
            <p>123 Coffee Street</p>
            <p>Colombo, Sri Lanka</p>
            <p>hello@brewhaven.com</p>
            <p>+94 77 123 4567</p>
            <br />
            <h3>OPENING HOURS</h3>
            <p>Monday – Sunday</p>
            <p>8:00 AM – 10:00 PM</p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 BREW HAVEN. ALL RIGHTS RESERVED.</p>
          <p>MADE WITH LOVE & COFFEE.</p>
        </div>

      </footer>

    </div>
  );
}

export default App;