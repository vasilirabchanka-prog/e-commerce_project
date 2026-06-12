# OpenSearch 3.x on Windows (local dev, no Docker)

## Error: `No SSL configuration found`

OpenSearch 3.6 ships with the **Security** plugin enabled. Without TLS certificates it fails to start.

### Fix (recommended for local development)

Edit `c:\opensearch-3.6.0\config\opensearch.yml` and add at the **end**:

```yaml
# Local development — disable Security plugin (plain HTTP on :9200)
plugins.security.disabled: true

discovery.type: single-node
network.host: 127.0.0.1
http.port: 9200
```

Save the file, then start again:

```powershell
cd c:\opensearch-3.6.0\bin
.\opensearch.bat
```

Wait until you see `started`. Test:

```powershell
Invoke-WebRequest http://localhost:9200 -UseBasicParsing
```

### Backend `.env`

```env
OPENSEARCH_URL="http://localhost:9200"
# No username/password when security is disabled
```

Then:

```powershell
cd backup__shop-backend
npm run search:unblock
npm run search:reindex
npm start
```

---

## Error: `index_create_block_exception` / `create-index blocked (api)`

OpenSearch blocked new indexes (often **low disk space on C:** or **read-only cluster**).

**Automatic fix (from project):**

```powershell
npm run search:unblock
npm run search:reindex
```

**Manual fix (PowerShell):**

```powershell
Invoke-RestMethod -Method Put -Uri "http://localhost:9200/_cluster/settings" `
  -ContentType "application/json" `
  -Body '{"transient":{"cluster.blocks.read_only":false,"cluster.blocks.create_index":false,"cluster.routing.allocation.disk.threshold_enabled":false}}'
```

Free at least **5–10 GB** on drive `C:` if disk watermark triggered the block.

Check blocks:

```powershell
Invoke-RestMethod http://localhost:9200/_cluster/settings?include_defaults=true
```

`GET http://localhost:3000/api/health` should show `"opensearch": "ok"`.

---

## Alternative: remove Security plugin

```powershell
cd c:\opensearch-3.6.0\bin
.\opensearch-plugin.bat remove opensearch-security
```

Restart OpenSearch. Use only for local dev.

---

## If you keep Security enabled (HTTPS)

You must configure PEM certificates in `opensearch.yml` (see [OpenSearch Security TLS docs](https://docs.opensearch.org/latest/security/configuration/tls/)).

Then in backend `.env`:

```env
OPENSEARCH_URL="https://localhost:9200"
OPENSEARCH_SSL_VERIFY=false
OPENSEARCH_USERNAME=admin
OPENSEARCH_PASSWORD=your_admin_password
```

This is more work; for this course project, disabling security locally is enough.
