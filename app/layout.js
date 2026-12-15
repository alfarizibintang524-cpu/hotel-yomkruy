import "./globals.css";

export const metadata = {
  title: "Hotel Kita | Sistem Booking",
  description: "Sistem booking dan manajemen kamar Hotel Kita",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
