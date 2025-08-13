import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Handle unhandled promise rejections (mostly from cancelled requests)
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason?.message?.includes('cancelled') || 
      event.reason?.message?.includes('aborted') ||
      event.reason?.name === 'AbortError' ||
      (event.reason instanceof Error && event.reason.name === 'AbortError')) {
    // Prevent the unhandled rejection error from appearing in console for cancelled requests
    event.preventDefault();
    return;
  }
  // Log other unhandled rejections for debugging
  console.warn('Unhandled promise rejection:', event.reason);
});

createRoot(document.getElementById("root")!).render(<App />);
