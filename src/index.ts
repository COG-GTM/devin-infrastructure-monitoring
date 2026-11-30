import { serve } from "bun";
import DevinPlatform from "../devin-platform-typescript/src";
import type {
  EnterpriseListAuditLogsParams,
  EnterpriseListHypervisorsParams,
} from "../devin-platform-typescript/src/resources/enterprise/enterprise";
import type { GitProviderListConnectionsParams } from "../devin-platform-typescript/src/resources/enterprise/git-providers";
import index from "./index.html";

const DEFAULT_DEVIN_API_BASE_URL = "https://api.devin.ai";

function getOptionalNumber(searchParams: URLSearchParams, key: string) {
  const value = searchParams.get(key);
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isJsonMediaType(contentType: string | null) {
  const mediaType = contentType?.split(";")[0]?.trim();
  return Boolean(mediaType?.includes("application/json") || mediaType?.endsWith("+json"));
}

// Forward the upstream JSON body as-is instead of parsing it and serializing it again.
async function proxyJson(request: { asResponse(): Promise<Response> }) {
  const upstream = await request.asResponse();
  if (upstream.status === 204) return Response.json(null);
  if (!isJsonMediaType(upstream.headers.get("content-type"))) return Response.json(await upstream.text());
  if (upstream.headers.get("content-length") === "0") return Response.json(undefined);
  return new Response(await upstream.arrayBuffer(), {
    headers: { "Content-Type": "application/json;charset=utf-8" },
  });
}

async function listAuditLogs(req: Request) {
  if (!process.env.DEVIN_PLATFORM_API_KEY) {
    return Response.json({ error: "DEVIN_PLATFORM_API_KEY is not configured." }, { status: 500 });
  }

  const url = new URL(req.url);
  const query: EnterpriseListAuditLogsParams = {
    action: (url.searchParams.get("action") || undefined) as EnterpriseListAuditLogsParams["action"],
    after: url.searchParams.get("after") || undefined,
    first: getOptionalNumber(url.searchParams, "first"),
    order: (url.searchParams.get("order") || undefined) as EnterpriseListAuditLogsParams["order"],
    time_after: getOptionalNumber(url.searchParams, "time_after"),
    time_before: getOptionalNumber(url.searchParams, "time_before"),
  };

  try {
    const client = new DevinPlatform({
      apiKey: process.env.DEVIN_PLATFORM_API_KEY,
      baseURL: process.env.DEVIN_PLATFORM_BASE_URL || DEFAULT_DEVIN_API_BASE_URL,
    });
    return await proxyJson(client.enterprise.listAuditLogs(query));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

async function listHypervisors(req: Request) {
  if (!process.env.DEVIN_PLATFORM_API_KEY) {
    return Response.json({ error: "DEVIN_PLATFORM_API_KEY is not configured." }, { status: 500 });
  }

  const url = new URL(req.url);
  const query: EnterpriseListHypervisorsParams = {
    after: url.searchParams.get("after") || undefined,
    first: getOptionalNumber(url.searchParams, "first"),
    status: (url.searchParams.get("status") || undefined) as EnterpriseListHypervisorsParams["status"],
  };

  try {
    const client = new DevinPlatform({
      apiKey: process.env.DEVIN_PLATFORM_API_KEY,
      baseURL: process.env.DEVIN_PLATFORM_BASE_URL || DEFAULT_DEVIN_API_BASE_URL,
    });
    return await proxyJson(client.enterprise.listHypervisors(query));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

async function getQueueStatus() {
  if (!process.env.DEVIN_PLATFORM_API_KEY) {
    return Response.json({ error: "DEVIN_PLATFORM_API_KEY is not configured." }, { status: 500 });
  }

  try {
    const client = new DevinPlatform({
      apiKey: process.env.DEVIN_PLATFORM_API_KEY,
      baseURL: process.env.DEVIN_PLATFORM_BASE_URL || DEFAULT_DEVIN_API_BASE_URL,
    });
    return await proxyJson(client.enterprise.getQueueStatus());
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

async function listGitConnections(req: Request) {
  if (!process.env.DEVIN_PLATFORM_API_KEY) {
    return Response.json({ error: "DEVIN_PLATFORM_API_KEY is not configured." }, { status: 500 });
  }

  const url = new URL(req.url);
  const query: GitProviderListConnectionsParams = {
    after: url.searchParams.get("after") || undefined,
    first: getOptionalNumber(url.searchParams, "first"),
  };

  try {
    const client = new DevinPlatform({
      apiKey: process.env.DEVIN_PLATFORM_API_KEY,
      baseURL: process.env.DEVIN_PLATFORM_BASE_URL || DEFAULT_DEVIN_API_BASE_URL,
    });
    return await proxyJson(client.enterprise.gitProviders.listConnections(query));
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },

    "/api/admin/audit-logs": {
      GET: listAuditLogs,
    },

    "/api/admin/hypervisors": {
      GET: listHypervisors,
    },

    "/api/admin/queue": {
      GET: getQueueStatus,
    },

    "/api/admin/git-connections": {
      GET: listGitConnections,
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
