import type { Metadata } from 'next';
import { Almarai, Cairo } from 'next/font/google';
import './globals.css';
import Providers from './Providers';
import { Theme } from '@radix-ui/themes';
import Header from '@/components/layout/header/Header';
import AppToaster from '@/components/ui/Toasters/AppToaster';

// const geistSans = Geist({
//   variable: '--font-geist-sans',
//   subsets: ['latin'],
// });
const almarai = Almarai({
  variable: '--font-almarai',
  weight: '700',
  subsets: ['arabic'],
});

const cairo = Cairo({
  variable: '--font-cairo',
  subsets: ['arabic', 'latin'],
});

export const metadata: Metadata = {
  title: {
    template: 'مانجا اونلاين | %s',
    default: 'مانجا اون لاين | الصفحة الرئيسية',
  },
  description:
    'مانجا اون لاين هو موقع عربي لمشاهدة المانجا مباشرة، البساطة والسرعة في تنزيل الفصول مترجمة عربي مع امكانية تحميل الفصول مباشرة من الموقع هي أبرز ما يميزنا. هدفنا الاول هو توفير محتوى يليق بالقارئ العربي',
  keywords:
    'manga, manga arab, manga online, read manga, Shingeki no Kyojin, Akatasuki no Yona, one piece, fairy tail, مانجا, مانجا اون لاين, مانجا مترجمة, موقع مانجا, مانجا العرب, هجوم العمالقة, فجر يونا, ون بيس, فيري تيل, مانكا, مانهوا, ساخن, سبويلر, مانها',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="dark" lang="ar" suppressHydrationWarning>
      <body className={`${cairo.variable} ${almarai.variable} antialiased`}>
        <Theme>
          <Providers>
            <Header />
            {children}
            <footer></footer>
            <AppToaster />
          </Providers>
        </Theme>
      </body>
    </html>
  );
}
