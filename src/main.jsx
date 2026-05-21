import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import FinWise from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <FinWise />
  </StrictMode>
);
