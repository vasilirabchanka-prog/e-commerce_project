import { prisma } from "../db/prisma.js";
import { toApiCategory } from "../utils/serializers.js";

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function listCategories() {
  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });
  return rows.map(toApiCategory);
}

export async function getCategoryById(id) {
  const row = await prisma.category.findUnique({
    where: { id: Number(id) },
  });
  return toApiCategory(row);
}

export async function listCategoryTree() {
  const rows = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const map = new Map(
    rows.map((r) => [r.id, { ...toApiCategory(r), children: [] }])
  );
  const roots = [];
  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

export async function getCategoryBySlug(slug) {
  const row = await prisma.category.findUnique({ where: { slug } });
  return toApiCategory(row);
}

export async function createCategory({ name, description, parentId }) {
  if (!name?.trim()) {
    throw new Error("Category name is required");
  }

  const slug = slugify(name);
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    throw new Error("Category with this name already exists");
  }

  const row = await prisma.category.create({
    data: {
      name: name.trim(),
      slug,
      description: description?.trim() ?? "",
      parentId: parentId ? Number(parentId) : null,
    },
  });
  return toApiCategory(row);
}

export async function deleteCategory(id) {
  const category = await getCategoryById(id);
  if (!category) {
    throw new Error("Category not found");
  }

  const productCount = await prisma.product.count({
    where: { categoryId: Number(id) },
  });
  if (productCount > 0) {
    throw new Error(
      `Cannot delete category: ${productCount} product(s) still use it`
    );
  }

  await prisma.category.delete({ where: { id: Number(id) } });
  return { id: Number(id), deleted: true };
}
