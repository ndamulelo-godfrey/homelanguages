import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Venda Encyclopedia',
  description: 'Ensaiklopidia khulwane ya Tshivenḓa — words, proverbs, song lyrics, animals, and plants.',
};

export default function VendaEncyclopediaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
