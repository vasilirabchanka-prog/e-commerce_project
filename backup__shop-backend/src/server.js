import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { connectDb, disconnectDb, prisma } from "./db/prisma.js";
import { runSeed } from "./db/seed.js";
import * as productService from "./services/productService.js";
import { initOpenSearch, isOpenSearchReady, pingOpenSearch } from "./search/opensearch.js";
import searchRouter from "./routes/search.js";
import savedSearchesRouter from "./routes/savedSearches.js";
import categoriesRouter from "./routes/categories.js";
import productsRouter from "./routes/products.js";
import { buildProductSvg } from "./utils/productImages.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const app = express();

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

app.get("/products/:file", async (req, res, next) => {
  try {
    const slug = req.params.file.replace(/\.svg$/i, "");
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) {
      return res.status(404).json({ success: false, error: "Image not found" });
    }
    const svg = buildProductSvg(product.slug, product.name, product.brand);
    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(svg);
  } catch (err) {
    next(err);
  }
});

app.use(express.static(path.join(__dirname, "../public")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.get("/api/health", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    let opensearch = "ok";
    try {
      await pingOpenSearch();
    } catch {
      opensearch = "unavailable";
    }
    const count = await productService.countProducts();
    res.json({
      success: true,
      status: "ok",
      products: count,
      postgres: "ok",
      opensearch,
      searchEngine: isOpenSearchReady() ? "opensearch" : "postgres",
    });
  } catch (err) {
    next(err);
  }
});

app.use("/api/categories", categoriesRouter);
app.use("/api/products", productsRouter);
app.use("/api/search", searchRouter);
app.use("/api/saved-searches", savedSearchesRouter);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

async function bootstrap() {
  await connectDb();

  const osOk = await initOpenSearch();
  if (osOk) {
    console.log("OpenSearch connected:", process.env.OPENSEARCH_URL || "http://localhost:9200");
  } else {
    console.warn(
      "OpenSearch is not reachable — API will use PostgreSQL for product search."
    );
    console.warn(
      "  Start OpenSearch, then run: npm run search:reindex"
    );
    console.warn(
      "  Check OPENSEARCH_URL in .env (default http://localhost:9200)"
    );
  }

  const count = await productService.countProducts();
  if (count === 0) {
    console.log("Empty database — seeding random sample data...");
    await runSeed({ randomCount: 250 });
  }

  const server = app.listen(PORT, () => {
    console.log(`Shop API running at http://localhost:${PORT}`);
    console.log(`Documentation: http://localhost:${PORT}/`);
    console.log("Storage: PostgreSQL + OpenSearch");
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${PORT} is already in use. Stop the other process or set PORT to another value.`
      );
      process.exit(1);
    }
    throw err;
  });

  const shutdown = async () => {
    await disconnectDb();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
