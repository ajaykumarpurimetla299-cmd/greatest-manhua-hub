
import { getPublishedComics } from "@/lib/catalog/comics";
import SearchCatalog from "@/components/comic/SearchCatalog";

export const instant = false;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string }>;
}) {
  const params = await searchParams;
  const comics = await getPublishedComics();

  return (
    <SearchCatalog
      items={comics}
      initialGenre={params.genre || ""}
    />
  );
}
