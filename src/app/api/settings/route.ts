import { NextRequest, NextResponse } from "next/server";
import { readConfig, writeConfig } from "@/lib/openclaw-client";

export async function GET() {
  try {
    const config = readConfig();
    const providers = config.models?.providers || {};
    // Return api keys (masked) and gateway info
    const apiKeys: Record<string, string> = {};
    for (const [name, provider] of Object.entries(providers)) {
      if (provider.apiKey) apiKeys[name] = provider.apiKey.slice(0,8) + "••••••••";
    }
    return NextResponse.json({
      gateway: { port: config.gateway?.port || 18789, token: config.gateway?.auth?.token ? "••••••••" : "" },
      apiKeys,
      defaultModel: config.agents?.defaults?.model?.primary || "",
      version: config.meta?.lastTouchedVersion || "",
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const config = readConfig();

    if (body.action === "set-api-key") {
      const { provider, apiKey } = body;
      if (!config.models) config.models = { providers: {} };
      if (!config.models.providers) config.models.providers = {};
      if (!config.models.providers[provider]) config.models.providers[provider] = {};
      config.models.providers[provider].apiKey = apiKey;
      writeConfig(config);
      return NextResponse.json({ success: true });
    }

    if (body.action === "set-default-model") {
      const { model } = body;
      if (!config.agents.defaults.model) config.agents.defaults.model = {};
      config.agents.defaults.model.primary = model;
      writeConfig(config);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}