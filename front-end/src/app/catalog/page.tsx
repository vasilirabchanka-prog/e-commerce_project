import { Suspense } from "react";
import CatalogClient from "@/components/CatalogClient";
import CatalogLoading from "@/components/CatalogLoading";
import CatalogTitle from "@/components/CatalogTitle";

export default function CatalogPage() {
  return (
    <div>
      <CatalogTitle />
      <Suspense fallback={<CatalogLoading />}>
        <CatalogClient />
      </Suspense>
    </div>
  );
}
