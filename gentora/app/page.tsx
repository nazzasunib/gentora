import MaisonHome from "@/components/maison/MaisonHome";
import { homeHtml } from "@/components/maison/html";
import { listProducts } from "@/lib/db";

export default async function HomePage() {
  return <MaisonHome html={homeHtml(await listProducts())} />;
}
