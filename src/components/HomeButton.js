
import React from "react";
import { useNavigate } from "react-router-dom";

function HomeButton() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className="home-button"
      onClick={() => navigate("/")}
    >
      🏠 Home
    </button>
  );
}

export default HomeButton;
