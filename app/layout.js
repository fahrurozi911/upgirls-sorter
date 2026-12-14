import "./globals.css";

export const metadata = {
  title: "OBI SORTER",
  description: "fanmade UPGIRLS website to sort your favorite OBI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
