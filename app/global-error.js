"use client";

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "sans-serif",
          textAlign: "center",
          padding: "6rem 1rem",
          background: "#0a0a0a",
          color: "#e5e5e5",
        }}
      >
        <h1>Something went wrong</h1>
        <p>Please try again.</p>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  );
}
