import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import SeatSwapApp from "../app/SeatSwapApp";
import "../app/globals.css";

const root = document.getElementById("root");

if (!root) throw new Error("Missing application root");

createRoot(root).render(
  <StrictMode>
    <SeatSwapApp />
  </StrictMode>,
);
