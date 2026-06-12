import { prisma } from "../db/prisma.js";

export async function listSavedSearches(guestId) {
  if (!guestId?.trim()) throw new Error("guestId is required");
  const rows = await prisma.savedSearch.findMany({
    where: { guestId: guestId.trim() },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => ({
    id: r.id,
    guestId: r.guestId,
    name: r.name,
    filters: r.filters,
    createdAt: r.createdAt,
  }));
}

export async function createSavedSearch({ guestId, name, filters }) {
  if (!guestId?.trim()) throw new Error("guestId is required");
  if (!name?.trim()) throw new Error("name is required");
  if (!filters || typeof filters !== "object") {
    throw new Error("filters object is required");
  }
  const row = await prisma.savedSearch.create({
    data: {
      guestId: guestId.trim(),
      name: name.trim(),
      filters,
    },
  });
  return {
    id: row.id,
    guestId: row.guestId,
    name: row.name,
    filters: row.filters,
    createdAt: row.createdAt,
  };
}

export async function deleteSavedSearch(id, guestId) {
  const row = await prisma.savedSearch.findUnique({ where: { id: Number(id) } });
  if (!row) throw new Error("Saved search not found");
  if (guestId && row.guestId !== guestId) {
    throw new Error("Not allowed to delete this saved search");
  }
  await prisma.savedSearch.delete({ where: { id: Number(id) } });
  return { id: Number(id), deleted: true };
}
