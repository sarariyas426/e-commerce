
import React from "react";
import { Routes, Route, Outlet } from "react-router-dom";

// Website Components
import Header from "./components/Header.jsx";
import Footer from "./components/footer.jsx";

// Website Pages
import Home from "./pages/Home.jsx";
import Menu from "./pages/Menu.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import BirthdayParty from "./pages/BirthdayParty.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Reservation from "./pages/Reservation.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";
import Dashboard from "./pages/Dashboard.jsx";

// Admin Components
import AdminLayout from "./admin/AdminLayout.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import AdminProducts from "./admin/AdminProducts.jsx";
import AdminOrders from "./admin/AdminOrders.jsx";
import AdminCustomers from "./admin/AdminCustomers.jsx";
import AdminBookings from "./admin/AdminBookings.jsx";
import AdminPaymentSettings from "./admin/AdminPaymentSettings.jsx";
import AdminLogin from "./admin/AdminLogin.jsx";
import AdminProtectedRoute from "./admin/AdminProtectedRoute.jsx";
import PaymentResult from "./pages/PaymentResult.jsx";

// Website Layout
function SiteLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      {/* Home Page */}
      <Route path="/" element={<Home />} />

      {/* Website Routes */}
      <Route element={<SiteLayout />}>
        <Route path="/menu" element={<Menu />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/birthday-party" element={<BirthdayParty />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Route>

      {/* Customer Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Login */}
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/payment/return" element={<PaymentResult />} />
      <Route path="/payment/cancel" element={<PaymentResult cancelled />} />

      {/* Protected Admin Routes */}
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="payment-settings" element={<AdminPaymentSettings />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
