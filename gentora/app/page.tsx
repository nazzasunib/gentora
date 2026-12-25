import MaisonHome from "@/components/maison/MaisonHome";
import { homeHtml } from "@/components/maison/html";
import { getDesign, listProducts } from "@/lib/db";

export default async function HomePage() {
  const [products, design] = await Promise.all([listProducts(), getDesign()]);
  return <MaisonHome html={homeHtml(products, design.hero)} />;
}
