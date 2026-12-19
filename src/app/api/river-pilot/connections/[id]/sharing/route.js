import "open-sse/index.js";

import { NextResponse } from "next/server";
import { getProviderConnectionById } from "@/models";
import { resolveConnectionProxyConfig } from "@/lib/network/connectionProxy";
import { refreshAndUpdateCredentials } from "@/app/api/usage/[connectionId]/route.js";
import { getRiverPilotSharing, setRiverPilotSharing } from "open-sse/services/riverPilotSharing.js";

async function prepareConnection(id) {
  const connection = await getProviderConnectionById(id);
  if (!connection) {
    return { error: NextResponse.json({ error: "Connection not found" }, { status: 404 }) };
  }
  if (connection.provider !== "river-pilot") {
    return { error: NextResponse.json({ error: "This setting is only available for River Pilot connections." }, { status: 400 }) };
  }
  if (connection.authType !== "oauth") {
    return { error: NextResponse.json({ error: "River Pilot data sharing requires an OAuth connection." }, { status: 400 }) };
  }
  const proxy = await resolveConnectionProxyConfig(connection.providerSpecificData);
  return {
    connection,
    proxyOptions: {
      connectionProxyEnabled: proxy.connectionProxyEnabled === true,
      connectionProxyUrl: proxy.connectionProxyUrl || "",
      connectionNoProxy: proxy.connectionNoProxy || "",
      vercelRelayUrl: proxy.vercelRelayUrl || "",
      strictProxy: proxy.strictProxy === true,
    },
  };
}

async function invoke(prepared, operation) {
  let connection = prepared.connection;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await operation(connection);
    } catch (error) {
      if (!error.authExpired || attempt > 0) throw error;
      const refreshed = await refreshAndUpdateCredentials(connection, true, prepared.proxyOptions);
      connection = refreshed.connection;
    }
  }
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const prepared = await prepareConnection(id);
    if (prepared.error) return prepared.error;
    const result = await invoke(prepared, (connection) => getRiverPilotSharing(connection.accessToken, prepared.proxyOptions));
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const prepared = await prepareConnection(id);
    if (prepared.error) return prepared.error;
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 });
    }
    if (typeof body?.enabled !== "boolean") {
      return NextResponse.json({ error: "Enabled must be a boolean." }, { status: 400 });
    }
    const versionValid = (
      (typeof body.version === "string" && body.version.trim().length > 0) ||
      (typeof body.version === "number" && Number.isFinite(body.version))
    );
    if (!versionValid) {
      return NextResponse.json({ error: "Refresh the data-sharing agreement before choosing." }, { status: 400 });
    }
    const { offer: current } = await invoke(prepared, (connection) => getRiverPilotSharing(connection.accessToken, prepared.proxyOptions));
    const shown = {
      version: body.version,
      epoch: typeof body.epoch === "string" ? body.epoch : undefined,
      subject: typeof body.subject === "string" ? body.subject : undefined,
      offered: current.offered,
      enabled: current.enabled,
    };
    const result = await invoke(prepared, (connection) => setRiverPilotSharing(
      connection.accessToken,
      shown,
      body.enabled,
      prepared.proxyOptions,
    ));
    return NextResponse.json(result, { status: result.changed ? 409 : 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: error.status || 500 });
  }
}
