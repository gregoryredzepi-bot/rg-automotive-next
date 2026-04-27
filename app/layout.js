export const metadata = {
  title:       'RG Automotive',
  description: 'Vendez votre véhicule en toute sérénité, au meilleur prix.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
