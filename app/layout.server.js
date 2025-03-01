export const metadata = {
  title: "Report Generator",
  description: "Generate reports easily",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

import RootLayout from "./layout"; // Import the Client Component layout

export default function ServerLayout({ children }) {
  return <RootLayout>{children}</RootLayout>;
}
