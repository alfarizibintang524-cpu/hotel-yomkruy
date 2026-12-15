"use client";

export default function ConfirmButton({ children = "Hapus", message, className = "button button-danger button-small" }) {
  return (
    <button
      className={className}
      type="submit"
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
