import { getPortfolioFeeds } from "@/lib/feeds";
import { PortfolioClient } from "@/components/PortfolioClient";

export const revalidate = 60;

export default async function HomePage() {
  const initialData = await getPortfolioFeeds();
  return <PortfolioClient initialData={initialData} />;
}
