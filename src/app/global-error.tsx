"use client";

/**
 * Last-resort error boundary for failures in the root layout itself. This
 * replaces the entire document, so it must render its own <html>/<body> and
 * cannot depend on global CSS, fonts, or providers that may have caused the
 * crash - kept intentionally plain and dependency-free.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "1.5rem",
          textAlign: "center",
          fontFamily: "system-ui, -apple-system, sans-serif",
          background: "#121212",
          color: "#ffffff",
        }}
      >
        <h1 style={{ fontSize: "1.125rem", fontWeight: 700 }}>Design Companion hit an unexpected error</h1>
        <p style={{ fontSize: "0.875rem", color: "#b3b3b3", maxWidth: 420 }}>
          The application failed to load. Your project data is stored locally in this browser and was not affected.
          Try reloading the page.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            borderRadius: "9999px",
            background: "#1ed760",
            color: "#0a0a0a",
            padding: "0.5rem 1.5rem",
            fontSize: "0.875rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            border: "none",
            cursor: "pointer",
          }}
        >
          Reload
        </button>
      </body>
    </html>
  );
}
