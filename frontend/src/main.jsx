import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import { applyAppearance, loadAppearance } from "./utils/appearance"
import App from "./App.jsx"

applyAppearance(loadAppearance())

const themeMedia = window.matchMedia("(prefers-color-scheme: dark)")
themeMedia.addEventListener("change", () => {
  const current = loadAppearance()
  if (current.theme === "system") {
    applyAppearance(current)
  }
})

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
)

