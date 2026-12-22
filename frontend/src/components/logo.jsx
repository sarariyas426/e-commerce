import React from "react";
import { Link } from "react-router-dom";

function logo() {
  return (
    <Link to="/" className="brand">
      Brew Haven
    </Link>
  );
}

export default logo;