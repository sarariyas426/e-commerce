import React from "react";
import { Link as RouterLink, useInRouterContext } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/footer";
import "./index.css";

// Works with or without a Router
function Link({ to, children, ...props }) {
  const inRouter = useInRouterContext();

  return inRouter ? (
    <RouterLink to={to} {...props}>
      {children}
    </RouterLink>
  ) : (
    <a href={to} {...props}>
      {children}
    </a>
  );
}

function Home() {
  const drinks = [
    {
      name: "Velvet Cappuccino",
      desc: "Rich espresso, silky steamed milk, soft foam.",
      price: "RS.450.00",
      image:
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600",
    },
    {
      name: "Iced Caramel Latte",
      desc: "Cold espresso, fresh milk, golden caramel.",
      price: "RS.500.00",
      image:
        "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600",
    },
    {
      name: "Brew Haven Latte",
      desc: "Our signature smooth latte, made fresh.",
      price: "RS.650.00",
      image:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
    },
    {
      name: "Butter Croissant",
      desc: "Flaky, golden and baked fresh every morning.",
      price: "RS.375.00",
      image:
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
    },
  ];

  const stats = [
    { num: "50+", label: "ITEMS OF COFFEE" },
    { num: "20+", label: "ORDERS RUNNING" },
    { num: "2k+", label: "HAPPY CUSTOMERS" },
  ];

  const reviews = [
    {
      name: "Maya L.",
      text: "The best latte in town! Such a cozy place to relax.",
    },
    {
      name: "Daniel K.",
      text: "More than great coffee. It feels like a second home.",
    },
    {
      name: "Sophie R.",
      text: "Friendly staff, fresh pastries and lovely vibes.",
    },
  ];

  return (
    <div className="site">
      {/* BOX GRID */}
      <main className="grid">

        {/* HERO */}
        <section className="box hero" id="home">

          {/* REUSABLE HEADER */}
          <Header />

          <div className="hero-body">
            <div className="hero-text">
              <h1>
                Discover The
                <br />
                Art Of Perfect
                <br />
                Coffee
              </h1>

              <p>
                Experience the rich and bold flavors of our exquisite
                coffee blends, crafted to awaken your senses and start
                your day right.
              </p>

              <div className="hero-actions">
                <Link to="/menu" className="btn white">
                  Order Now →
                </Link>

                <a href="#story" className="btn ghost">
                  Explore More
                </a>
              </div>

              <div className="stats">
                {stats.map((s, i) => (
                  <div key={i}>
                    <strong>{s.num}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-visual">
              <span className="watermark">Brew</span>

              <div className="glow"></div>

              <img
                className="hero-cup"
                src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=900"
                alt="Latte art coffee"
              />
            </div>
          </div>
        </section>

        {/* FEATURED DRINKS */}
        <section className="box featured">
          <div className="featured-intro">
            <span className="tiny">FEATURED DRINKS</span>

            <h2>Crafted for Every Moment</h2>

            <Link to="/menu" className="link">
              View Full Menu →
            </Link>
          </div>

          <div className="drink-row">
            {drinks.map((d, i) => (
              <Link to="/menu" className="drink" key={i}>
                <img src={d.image} alt={d.name} />

                <div className="drink-info">
                  <h4>{d.name}</h4>

                  <p>{d.desc}</p>

                  <div className="drink-bottom">
                    <strong>{d.price}</strong>
                    <span className="plus">+</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* BEANS CARD */}
        <aside className="box beans">
          <h3>
            Better Beans,
            <br />
            Brighter Days
          </h3>

          <Link to="/menu" className="link light">
            Shop Now →
          </Link>
        </aside>

        {/* STORY */}
        <section className="box story" id="story">
          <div className="story-img"></div>

          <div className="story-body">
            <span className="tiny">OUR STORY</span>

            <h2>A Coffee Shop With a Bigger Purpose</h2>

            <p>
              Brew Haven was born from a simple belief: a great cup of
              coffee can make a day kinder. Come for the coffee, stay for
              the feeling.
            </p>

            <Link to="/menu" className="btn dark small">
              Our Story →
            </Link>
          </div>

          <ul className="story-list">
            <li>
              <b>Ethical Sourcing</b>
              Better for farmers, better for tomorrow.
            </li>

            <li>
              <b>Intentional Craft</b>
              Every cup made with purpose.
            </li>

            <li>
              <b>Community First</b>
              A welcoming space for all.
            </li>
          </ul>
        </section>

        {/* REVIEWS */}
        <section className="box reviews">
          <div className="reviews-title">
            <span className="tiny">KIND WORDS</span>

            <h2>What Our Customers Say</h2>
          </div>

          {reviews.map((r, i) => (
            <div className="review" key={i}>
              <span className="avatar">{r.name[0]}</span>

              <div>
                <p>“{r.text}”</p>

                <small>
                  — {r.name} <em>★★★★★</em>
                </small>
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* REUSABLE FOOTER */}
      <Footer />
    </div>
  );
}

export default Home;