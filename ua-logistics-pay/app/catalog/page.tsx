import { ServiceCatalog } from "@/shared/components/ServiceCatalog";
import { getCatalogServices } from "@/shared/lib/db-services";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const services = await getCatalogServices();
  return (
    <main>
      <ServiceCatalog initialServices={services} />
    </main>
  );
}
