import { NextRequest, NextResponse } from "next/server";
import { readConfig, writeConfig, getAllModels, addModelToProvider, removeModelFromProvider, updateAgentModel, getAgents } from "@/lib/openclaw-client";

/* Check if a provider is actually reachable */
async function checkProviderHealth(baseUrl?: string, api?: string): Promise<boolean> {
  if (!baseUrl) return true; // cloud providers like anthropic/openai are always "up"
  try {
    const url = api === "ollama"
      ? `${baseUrl}/api/tags`
      : `${baseUrl}/models`;
    const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

/* Fetch live models from Ollama */
async function fetchOllamaModels(baseUrl: string): Promise<{ id: string; name: string }[]> {
  try {
    const res = await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models || []).map((m: { name: string }) => ({ id: m.name, name: m.name }));
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const config = readConfig();
    const agents = getAgents();
    const providers = config.models?.providers || {};

    // Build provider list with live health checks
    const providerResults = await Promise.all(
      Object.entries(providers).map(async ([name, provider]) => {
        const online = await checkProviderHealth(provider.baseUrl, provider.api);

        // For Ollama: fetch live model list from the running server
        let models = provider.models || [];
        if (provider.api === "ollama" && online && provider.baseUrl) {
          const liveModels = await fetchOllamaModels(provider.baseUrl);
          if (liveModels.length > 0) {
            models = liveModels.map(m => ({
              id: m.id, name: m.name, contextWindow: 32768,
              cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
            }));
          }
        }

        return {
          provider: name,
          online,
          baseUrl: provider.baseUrl || "",
          api: provider.api || "openai",
          hasApiKey: !!(provider.apiKey && provider.apiKey !== "" && provider.apiKey !== "ollama-local"),
          models,
        };
      })
    );

    // Always include Anthropic (built-in, cloud)
    const builtIn = [
      {
        provider: "anthropic",
        online: true,
        baseUrl: "https://api.anthropic.com",
        api: "anthropic",
        hasApiKey: true,
        models: [
          { id: "claude-opus-4-6", name: "Claude Opus 4", contextWindow: 200000 },
          { id: "claude-sonnet-4-20250514", name: "Claude Sonnet 4", contextWindow: 200000 },
          { id: "claude-haiku-3-5-20241022", name: "Claude Haiku 3.5", contextWindow: 200000 },
        ],
      }
    ];

    // Merge - don't duplicate anthropic if already in config
    const configProviderNames = providerResults.map(p => p.provider);
    const allProviders = [
      ...builtIn.filter(b => !configProviderNames.includes(b.provider)),
      ...providerResults,
    ];

    // Agent model assignments — also read multi-model config from workspace
    const { join } = await import("path");
    const { existsSync, readFileSync } = await import("fs");

    const agentModels = agents.map(a => {
      const wsDir = a.workspace.replace("~", process.env.USERPROFILE || "");
      const multiConfigPath = join(wsDir, "model-config.json");
      let modelConfigs: Array<{ role: string; label: string; modelId: string; provider: string }> = [];
      try {
        if (existsSync(multiConfigPath)) {
          const raw = JSON.parse(readFileSync(multiConfigPath, "utf-8"));
          modelConfigs = raw.modelConfigs || [];
        }
      } catch {}
      return {
        agentId: a.id,
        name: a.identity?.name || a.name,
        model: a.model,
        modelConfigs,
      };
    });

    return NextResponse.json({ providers: allProviders, agentModels });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch models", detail: String(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === "add-provider") {
      // Add a completely new provider with API key + baseUrl
      const { provider, baseUrl, apiKey, api } = body;
      if (!provider) return NextResponse.json({ error: "Provider name required" }, { status: 400 });
      const config = readConfig();
      if (!config.models) config.models = { providers: {} };
      if (!config.models.providers) config.models.providers = {};
      config.models.providers[provider] = {
        baseUrl: baseUrl || "",
        apiKey: apiKey || "",
        api: api || "openai",
        models: [],
      };
      writeConfig(config);
      return NextResponse.json({ success: true, message: `Provider '${provider}' added to OpenClaw config` });
    }

    if (action === "add-model") {
      const { provider, model, baseUrl, apiKey, api } = body;
      if (!provider || !model?.id) return NextResponse.json({ error: "Provider and model.id required" }, { status: 400 });

      // Also ensure provider exists with credentials
      const config = readConfig();
      if (!config.models) config.models = { providers: {} };
      if (!config.models.providers) config.models.providers = {};
      if (!config.models.providers[provider]) {
        config.models.providers[provider] = { baseUrl: baseUrl || "", apiKey: apiKey || "", api: api || "openai", models: [] };
        writeConfig(config);
      } else {
        // Update apiKey/baseUrl if provided
        if (apiKey) config.models.providers[provider].apiKey = apiKey;
        if (baseUrl) config.models.providers[provider].baseUrl = baseUrl;
        writeConfig(config);
      }

      const success = addModelToProvider(provider, model);
      if (!success) return NextResponse.json({ error: "Model already exists" }, { status: 409 });
      return NextResponse.json({ success: true, message: `Model '${model.id}' added to ${provider} in OpenClaw config` });
    }

    if (action === "remove-model") {
      const { provider, modelId } = body;
      const success = removeModelFromProvider(provider, modelId);
      if (!success) return NextResponse.json({ error: "Model not found" }, { status: 404 });
      return NextResponse.json({ success: true });
    }

    if (action === "remove-provider") {
      const { provider } = body;
      const config = readConfig();
      if (!config.models?.providers?.[provider]) return NextResponse.json({ error: "Provider not found" }, { status: 404 });
      delete config.models.providers[provider];
      writeConfig(config);
      return NextResponse.json({ success: true, message: `Provider '${provider}' removed from OpenClaw config` });
    }

    if (action === "update-agent-model") {
      const { agentId, model } = body;
      const success = updateAgentModel(agentId, model);
      if (!success) return NextResponse.json({ error: "Agent not found" }, { status: 404 });
      return NextResponse.json({ success: true, message: `Updated ${agentId} to use ${model}` });
    }

    if (action === "update-agent-multi-model") {
      // Save multiple model configs for an agent in their workspace
      const { agentId, modelConfigs } = body;
      const config = readConfig();
      const agent = config.agents.list.find(a => a.id === agentId);
      if (!agent) return NextResponse.json({ error: "Agent not found" }, { status: 404 });

      // Store multi-model config in agent workspace
      const { join } = await import("path");
      const { writeFileSync, mkdirSync } = await import("fs");
      const wsDir = agent.workspace.replace("~", process.env.USERPROFILE || "");
      mkdirSync(wsDir, { recursive: true });
      writeFileSync(join(wsDir, "model-config.json"), JSON.stringify({ modelConfigs }, null, 2));

      // Set primary model in openclaw.json
      const primary = modelConfigs.find((m: { role: string }) => m.role === "primary") || modelConfigs[0];
      if (primary?.modelId) {
        agent.model = primary.modelId;
        writeConfig(config);
      }
      return NextResponse.json({ success: true });
    }

    if (action === "set-provider-apikey") {
      const { provider, apiKey } = body;
      const config = readConfig();
      if (!config.models?.providers?.[provider]) return NextResponse.json({ error: "Provider not found" }, { status: 404 });
      config.models.providers[provider].apiKey = apiKey;
      writeConfig(config);
      return NextResponse.json({ success: true, message: `API key updated for ${provider}` });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Failed", detail: String(error) }, { status: 500 });
  }
}