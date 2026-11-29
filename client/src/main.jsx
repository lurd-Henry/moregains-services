import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Moregains rendering error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          padding: "25px",
          fontFamily: "Arial",
          color: "#b42318",
          background: "#fff",
          minHeight: "100vh",
          overflowWrap: "anywhere"
        }}>
          <h2>Moregains encountered an error</h2>
          <p>{this.state.error.message}</p>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {this.state.error.stack}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

window.addEventListener("error", (event) => {
  document.body.innerHTML = `
    <div style="padding:25px;font-family:Arial;color:#b42318">
      <h2>JavaScript Error</h2>
      <pre style="white-space:pre-wrap">${event.message}</pre>
      <p>${event.filename}:${event.lineno}</p>
    </div>
  `;
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
