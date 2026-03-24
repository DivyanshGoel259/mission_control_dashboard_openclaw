"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { useUIStore } from "@/stores/ui-store";
import {
  Settings,
  Key,
  Bell,
  Bot,
  Shield,
  CreditCard,
  Palette,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Plus,
  AlertTriangle,
  Check,
  ChevronDown,
  Monitor,
  Moon,
  Sun,
  OctagonX,
  ChevronsRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

/* ─── Tab Types ─────────────────────────────────────────────── */
type SettingsTab =
  | "general"
  | "api-keys"
  | "notifications"
  | "agent-defaults"
  | "security"
  | "billing"
  | "appearance";

const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: "general", label: "General", icon: Settings },
  { id: "api-keys", label: "API Keys", icon: Key },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "agent-defaults", label: "Agent Defaults", icon: Bot },
  { id: "security", label: "Security", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "appearance", label: "Appearance", icon: Palette },
];

/* ─── Toggle Switch Component ───────────────────────────────── */
function Toggle({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
        enabled ? "bg-violet-600" : "bg-[var(--muted)]"
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm",
          enabled ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
}

/* ─── Select Component ──────────────────────────────────────── */
function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 pr-8 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
    </div>
  );
}

/* ─── Input Component ───────────────────────────────────────── */
function Input({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
    />
  );
}

/* ─── Slider Component ──────────────────────────────────────── */
function Slider({
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-violet-600"
      style={{
        background: `linear-gradient(to right, rgb(124 58 237) ${pct}%, var(--muted) ${pct}%)`,
      }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════
   GENERAL TAB
   ═══════════════════════════════════════════════════════════════ */
function GeneralTab() {
  const [orgName, setOrgName] = useState("Vanna Protocol");
  const [dashTitle, setDashTitle] = useState("Mission Control");
  const [timezone, setTimezone] = useState("America/New_York");
  const [language, setLanguage] = useState("en");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          General Settings
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Manage your organization and dashboard preferences.
        </p>
      </div>

      <div className="space-y-5">
        {/* Organization Name */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Organization Name
          </label>
          <Input value={orgName} onChange={setOrgName} placeholder="Your organization" />
        </div>

        {/* Dashboard Title */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Dashboard Title
          </label>
          <Input value={dashTitle} onChange={setDashTitle} placeholder="Dashboard title" />
        </div>

        {/* Timezone */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Default Timezone
          </label>
          <Select
            value={timezone}
            onChange={setTimezone}
            options={[
              { value: "America/New_York", label: "Eastern Time (ET)" },
              { value: "America/Chicago", label: "Central Time (CT)" },
              { value: "America/Denver", label: "Mountain Time (MT)" },
              { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
              { value: "Europe/London", label: "Greenwich Mean Time (GMT)" },
              { value: "Europe/Berlin", label: "Central European Time (CET)" },
              { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
              { value: "Asia/Shanghai", label: "China Standard Time (CST)" },
              { value: "UTC", label: "Coordinated Universal Time (UTC)" },
            ]}
          />
        </div>

        {/* Language */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Language
          </label>
          <Select
            value={language}
            onChange={setLanguage}
            options={[
              { value: "en", label: "English" },
              { value: "es", label: "Spanish" },
              { value: "fr", label: "French" },
              { value: "de", label: "German" },
              { value: "ja", label: "Japanese" },
              { value: "zh", label: "Chinese (Simplified)" },
            ]}
          />
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          {saved ? <Check className="h-4 w-4" /> : <ChevronsRight className="h-4 w-4" />}
          {saved ? "Saved!" : "Save Changes"}
        </button>
        {saved && (
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-sm text-emerald-500"
          >
            Settings updated successfully.
          </motion.span>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   API KEYS TAB
   ═══════════════════════════════════════════════════════════════ */
interface ApiKey {
  id: string;
  provider: string;
  maskedKey: string;
  fullKey: string;
  lastUsed: string;
  status: "active" | "expired";
}

const initialApiKeys: ApiKey[] = [
  {
    id: "1",
    provider: "Anthropic",
    maskedKey: "sk-ant-...****7f3a",
    fullKey: "sk-ant-api03-xxxxxxxxxxxxxxxxxxxx7f3a",
    lastUsed: "2 hours ago",
    status: "active",
  },
  {
    id: "2",
    provider: "OpenAI",
    maskedKey: "sk-...****b29e",
    fullKey: "sk-proj-xxxxxxxxxxxxxxxxxxb29e",
    lastUsed: "5 hours ago",
    status: "active",
  },
  {
    id: "3",
    provider: "Google AI",
    maskedKey: "AIza...****qR8m",
    fullKey: "AIzaSyXXXXXXXXXXXXXXXXqR8m",
    lastUsed: "3 days ago",
    status: "expired",
  },
];

function ApiKeysTab() {
  const [keys, setKeys] = useState<{ provider: string; maskedKey: string }[]>([]);
  const [newProvider, setNewProvider] = useState('');
  const [newKey, setNewKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const load = async () => {
    const res = await fetch('/api/settings');
    const data = await res.json();
    const loaded = Object.entries(data.apiKeys || {}).map(([p, m]) => ({ provider: p, maskedKey: m as string }));
    setKeys(loaded);
  };
  useState(() => { load(); });
  const handleSave = async () => {
    if (!newProvider || !newKey) return;
    setSaving(true);
    await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'set-api-key', provider: newProvider, apiKey: newKey }) });
    setSaving(false); setSaved(true); setNewProvider(''); setNewKey('');
    load();
    setTimeout(() => setSaved(false), 2000);
  };
  return (
    <div className='space-y-6'>
      <div>
        <h2 className='text-lg font-semibold text-[var(--foreground)]'>API Keys</h2>
        <p className='mt-1 text-sm text-[var(--muted-foreground)]'>Manage AI provider API keys stored in your OpenClaw config.</p>
      </div>
      <div className='flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4'>
        <AlertTriangle className='mt-0.5 h-5 w-5 shrink-0 text-amber-500' />
        <p className='text-sm text-amber-500/80'>Keys are stored in ~/.openclaw/openclaw.json — never share them publicly.</p>
      </div>
      <div className='space-y-3'>
        {keys.length === 0 && <p className='text-sm text-[var(--muted-foreground)]'>No API keys configured yet. Add one below.</p>}
        {keys.map(key => (
          <div key={key.provider} className='flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] px-5 py-4'>
            <div>
              <p className='text-sm font-semibold text-[var(--foreground)] capitalize'>{key.provider}</p>
              <p className='mt-0.5 font-mono text-xs text-[var(--muted-foreground)]'>{key.maskedKey}</p>
            </div>
            <span className='rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400'>ACTIVE</span>
          </div>
        ))}
      </div>
      <div className='rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4'>
        <h3 className='text-sm font-semibold text-[var(--foreground)]'>Add / Update API Key</h3>
        <div className='grid grid-cols-2 gap-3'>
          <div>
            <label className='mb-1 block text-xs font-medium text-[var(--muted-foreground)]'>Provider</label>
            <input value={newProvider} onChange={e => setNewProvider(e.target.value)} placeholder='e.g. anthropic, openai, google'
              className='w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none' />
          </div>
          <div>
            <label className='mb-1 block text-xs font-medium text-[var(--muted-foreground)]'>API Key</label>
            <input type='password' value={newKey} onChange={e => setNewKey(e.target.value)} placeholder='sk-ant-...'
              className='w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none' />
          </div>
        </div>
        <button onClick={handleSave} disabled={saving || !newProvider || !newKey}
          className='flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40'>
          {saved ? <Check className='h-4 w-4' /> : <Plus className='h-4 w-4' />}
          {saved ? 'Saved to OpenClaw!' : 'Save Key'}
        </button>
      </div>
    </div>
  );
}

function NotificationsTab() {
  const [agentStatus, setAgentStatus] = useState(true);
  const [taskCompletions, setTaskCompletions] = useState(true);
  const [errorAlerts, setErrorAlerts] = useState(true);
  const [costThreshold, setCostThreshold] = useState(true);
  const [costThresholdValue, setCostThresholdValue] = useState("100");
  const [workflowCompletions, setWorkflowCompletions] = useState(false);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [dailySummary, setDailySummary] = useState(false);
  const [slackWebhook, setSlackWebhook] = useState("");
  const [channels, setChannels] = useState({
    inApp: true,
    email: true,
    slack: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Notifications
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Configure what events trigger notifications and how you receive them.
        </p>
      </div>

      {/* Notification Toggles */}
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">
          Event Notifications
        </h3>
        <div className="space-y-0">
          {[
            {
              label: "Agent status changes",
              desc: "Get notified when agents go online, offline, or encounter errors",
              value: agentStatus,
              toggle: () => setAgentStatus(!agentStatus),
            },
            {
              label: "Task completions",
              desc: "Notification when tasks finish successfully",
              value: taskCompletions,
              toggle: () => setTaskCompletions(!taskCompletions),
            },
            {
              label: "Error alerts",
              desc: "Immediate alerts when agents encounter errors",
              value: errorAlerts,
              toggle: () => setErrorAlerts(!errorAlerts),
            },
            {
              label: "Cost threshold alerts",
              desc: "Alert when daily spend exceeds the configured threshold",
              value: costThreshold,
              toggle: () => setCostThreshold(!costThreshold),
              extra: (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-[var(--muted-foreground)]">
                    Threshold: $
                  </span>
                  <input
                    type="number"
                    value={costThresholdValue}
                    onChange={(e) => setCostThresholdValue(e.target.value)}
                    className="w-24 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
                  />
                  <span className="text-xs text-[var(--muted-foreground)]">
                    / day
                  </span>
                </div>
              ),
            },
            {
              label: "Workflow completions",
              desc: "Get notified when entire workflows complete",
              value: workflowCompletions,
              toggle: () => setWorkflowCompletions(!workflowCompletions),
            },
            {
              label: "Security alerts",
              desc: "Alerts for suspicious activity or unauthorized access attempts",
              value: securityAlerts,
              toggle: () => setSecurityAlerts(!securityAlerts),
            },
            {
              label: "Daily summary email",
              desc: "Receive a daily digest of all agent activity",
              value: dailySummary,
              toggle: () => setDailySummary(!dailySummary),
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between rounded-lg px-4 py-3.5 transition-colors hover:bg-[var(--muted)]/50"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {item.label}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {item.desc}
                </p>
                {item.extra}
              </div>
              <Toggle enabled={item.value} onToggle={item.toggle} />
            </div>
          ))}
        </div>
      </div>

      {/* Notification Channels */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Notification Channels
        </h3>
        <div className="space-y-0">
          {[
            { label: "In-app notifications", key: "inApp" as const },
            { label: "Email notifications", key: "email" as const },
            { label: "Slack integration", key: "slack" as const },
          ].map((ch) => (
            <div
              key={ch.key}
              className="flex items-center justify-between rounded-lg px-4 py-3 transition-colors hover:bg-[var(--muted)]/50"
            >
              <span className="text-sm font-medium text-[var(--foreground)]">
                {ch.label}
              </span>
              <Toggle
                enabled={channels[ch.key]}
                onToggle={() =>
                  setChannels((prev) => ({
                    ...prev,
                    [ch.key]: !prev[ch.key],
                  }))
                }
              />
            </div>
          ))}
        </div>

        {channels.slack && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-1.5 px-4"
          >
            <label className="text-sm font-medium text-[var(--foreground)]">
              Slack Webhook URL
            </label>
            <Input
              value={slackWebhook}
              onChange={setSlackWebhook}
              placeholder="https://hooks.slack.com/services/..."
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AGENT DEFAULTS TAB
   ═══════════════════════════════════════════════════════════════ */
function AgentDefaultsTab() {
  const [model, setModel] = useState("claude-sonnet-4-20250514");
  const [maxTokens, setMaxTokens] = useState(4096);
  const [temperature, setTemperature] = useState(0.7);
  const [autoRetry, setAutoRetry] = useState(true);
  const [maxRetries, setMaxRetries] = useState("3");
  const [timeout, setTimeout_] = useState("120");
  const [rateLimit, setRateLimit] = useState("60");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Agent Defaults
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Configure default parameters for new agents.
        </p>
      </div>

      <div className="space-y-5">
        {/* Default Model */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Default Model
          </label>
          <Select
            value={model}
            onChange={setModel}
            options={[
              { value: "claude-sonnet-4-20250514", label: "Claude Sonnet 4 (Default)" },
              { value: "claude-opus-4-20250514", label: "Claude Opus 4" },
              { value: "gpt-4o", label: "GPT-4o" },
              { value: "gpt-4o-mini", label: "GPT-4o Mini" },
              { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
              { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
            ]}
          />
        </div>

        {/* Max Tokens */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-[var(--foreground)]">
              Default Max Tokens
            </label>
            <span className="text-sm font-mono text-violet-500">
              {maxTokens.toLocaleString()}
            </span>
          </div>
          <Slider
            value={maxTokens}
            onChange={setMaxTokens}
            min={1000}
            max={100000}
            step={1000}
          />
          <div className="flex justify-between text-xs text-[var(--muted-foreground)]">
            <span>1,000</span>
            <span>100,000</span>
          </div>
        </div>

        {/* Temperature */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-[var(--foreground)]">
              Default Temperature
            </label>
            <span className="text-sm font-mono text-violet-500">
              {temperature.toFixed(2)}
            </span>
          </div>
          <Slider
            value={temperature}
            onChange={setTemperature}
            min={0}
            max={1}
            step={0.01}
          />
          <div className="flex justify-between text-xs text-[var(--muted-foreground)]">
            <span>0 (Precise)</span>
            <span>1 (Creative)</span>
          </div>
        </div>

        {/* Auto-retry */}
        <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3">
          <div>
            <p className="text-sm font-medium text-[var(--foreground)]">
              Auto-retry on failure
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Automatically retry failed agent tasks
            </p>
          </div>
          <Toggle enabled={autoRetry} onToggle={() => setAutoRetry(!autoRetry)} />
        </div>

        {autoRetry && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-1.5"
          >
            <label className="text-sm font-medium text-[var(--foreground)]">
              Max Retries
            </label>
            <Select
              value={maxRetries}
              onChange={setMaxRetries}
              options={[
                { value: "1", label: "1 retry" },
                { value: "2", label: "2 retries" },
                { value: "3", label: "3 retries" },
                { value: "4", label: "4 retries" },
                { value: "5", label: "5 retries" },
              ]}
            />
          </motion.div>
        )}

        {/* Timeout */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Default Timeout (seconds)
          </label>
          <Input
            value={timeout}
            onChange={setTimeout_}
            placeholder="120"
            type="number"
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Maximum time in seconds before an agent task is terminated.
          </p>
        </div>

        {/* Rate Limit */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Rate Limit per Agent (requests/min)
          </label>
          <Input
            value={rateLimit}
            onChange={setRateLimit}
            placeholder="60"
            type="number"
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Maximum number of API requests an agent can make per minute.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECURITY TAB
   ═══════════════════════════════════════════════════════════════ */
function SecurityTab() {
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("1h");
  const [ipWhitelist, setIpWhitelist] = useState("");
  const [auditRetention, setAuditRetention] = useState("90d");
  const [killSwitchConfirm, setKillSwitchConfirm] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Security
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Manage authentication, access controls, and audit settings.
        </p>
      </div>

      <div className="space-y-5">
        {/* Two-Factor Auth */}
        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              Two-Factor Authentication
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              Add an extra layer of security to your account
            </p>
          </div>
          <Toggle enabled={twoFactor} onToggle={() => setTwoFactor(!twoFactor)} />
        </div>

        {/* Session Timeout */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Session Timeout
          </label>
          <Select
            value={sessionTimeout}
            onChange={setSessionTimeout}
            options={[
              { value: "15m", label: "15 minutes" },
              { value: "30m", label: "30 minutes" },
              { value: "1h", label: "1 hour" },
              { value: "4h", label: "4 hours" },
              { value: "24h", label: "24 hours" },
            ]}
          />
        </div>

        {/* IP Whitelist */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            IP Whitelist
          </label>
          <textarea
            value={ipWhitelist}
            onChange={(e) => setIpWhitelist(e.target.value)}
            placeholder={"Enter allowed IP addresses, one per line\ne.g. 192.168.1.1\n10.0.0.0/24"}
            rows={4}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50 resize-none"
          />
          <p className="text-xs text-[var(--muted-foreground)]">
            Leave empty to allow all IPs. Supports CIDR notation.
          </p>
        </div>

        {/* Audit Log Retention */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-[var(--foreground)]">
            Audit Log Retention
          </label>
          <Select
            value={auditRetention}
            onChange={setAuditRetention}
            options={[
              { value: "30d", label: "30 days" },
              { value: "90d", label: "90 days" },
              { value: "1y", label: "1 year" },
            ]}
          />
        </div>

        {/* Emergency Kill Switch */}
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5">
          <div className="flex items-start gap-3">
            <OctagonX className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-500">
                Emergency Kill Switch
              </h3>
              <p className="mt-0.5 text-xs text-red-400/80">
                Immediately stop all running agents and pause all scheduled
                tasks. This action requires confirmation and can be reversed from
                the dashboard.
              </p>

              {!killSwitchConfirm ? (
                <button
                  onClick={() => setKillSwitchConfirm(true)}
                  className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                >
                  Stop All Agents
                </button>
              ) : (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium text-red-500">
                    Are you sure? This will stop all active agents immediately.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setKillSwitchConfirm(false)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                    >
                      Confirm - Stop All
                    </button>
                    <button
                      onClick={() => setKillSwitchConfirm(false)}
                      className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   BILLING TAB
   ═══════════════════════════════════════════════════════════════ */
function BillingTab() {
  const currentSpend = 2847.5;
  const limit = 5000;
  const pct = (currentSpend / limit) * 100;

  const costBreakdown = [
    { provider: "Anthropic (Claude)", spend: 1523.0, pctOfTotal: 53.5 },
    { provider: "OpenAI (GPT-4o)", spend: 892.3, pctOfTotal: 31.3 },
    { provider: "Google (Gemini)", spend: 312.2, pctOfTotal: 11.0 },
    { provider: "Other Services", spend: 120.0, pctOfTotal: 4.2 },
  ];

  const invoices = [
    { month: "February 2026", amount: 3124.8, status: "Paid", date: "Mar 1, 2026" },
    { month: "January 2026", amount: 2987.45, status: "Paid", date: "Feb 1, 2026" },
    { month: "December 2025", amount: 2654.1, status: "Paid", date: "Jan 1, 2026" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Billing
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Manage your subscription, usage, and payment methods.
        </p>
      </div>

      {/* Current Plan */}
      <div className="rounded-xl border border-violet-500/30 bg-gradient-to-br from-violet-600/10 to-rose-500/10 p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                Enterprise Plan
              </h3>
              <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-500">
                Current
              </span>
            </div>
            <ul className="mt-3 space-y-1.5">
              {[
                "Unlimited agents",
                "Priority model access",
                "Advanced analytics & audit logs",
                "Custom integrations",
                "24/7 dedicated support",
              ].map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]"
                >
                  <Check className="h-3.5 w-3.5 text-violet-500" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <button className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]">
            Manage Plan
          </button>
        </div>
      </div>

      {/* Current Month Usage */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Current Month Usage
          </h3>
          <span className="text-sm text-[var(--muted-foreground)]">
            March 2026
          </span>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[var(--foreground)]">
              ${currentSpend.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
            <span className="text-sm text-[var(--muted-foreground)]">
              / ${limit.toLocaleString("en-US", { minimumFractionDigits: 2 })} limit
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-rose-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
            {pct.toFixed(1)}% of monthly limit used
          </p>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">
          Cost Breakdown by Provider
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="pb-2 text-left font-medium text-[var(--muted-foreground)]">
                  Provider
                </th>
                <th className="pb-2 text-right font-medium text-[var(--muted-foreground)]">
                  Spend
                </th>
                <th className="pb-2 text-right font-medium text-[var(--muted-foreground)]">
                  % of Total
                </th>
              </tr>
            </thead>
            <tbody>
              {costBreakdown.map((row) => (
                <tr
                  key={row.provider}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="py-2.5 text-[var(--foreground)]">
                    {row.provider}
                  </td>
                  <td className="py-2.5 text-right font-mono text-[var(--foreground)]">
                    ${row.spend.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right text-[var(--muted-foreground)]">
                    {row.pctOfTotal}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Method */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-14 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 text-[10px] font-bold text-white tracking-widest">
              VISA
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--foreground)]">
                Visa ending in 4242
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">
                Expires 12/2028
              </p>
            </div>
          </div>
          <button className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]">
            Update
          </button>
        </div>
      </div>

      {/* Invoice History */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">
          Invoice History
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="pb-2 text-left font-medium text-[var(--muted-foreground)]">
                  Period
                </th>
                <th className="pb-2 text-right font-medium text-[var(--muted-foreground)]">
                  Amount
                </th>
                <th className="pb-2 text-right font-medium text-[var(--muted-foreground)]">
                  Status
                </th>
                <th className="pb-2 text-right font-medium text-[var(--muted-foreground)]">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr
                  key={inv.month}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="py-2.5 text-[var(--foreground)]">
                    {inv.month}
                  </td>
                  <td className="py-2.5 text-right font-mono text-[var(--foreground)]">
                    ${inv.amount.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right">
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-500">
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-right text-[var(--muted-foreground)]">
                    {inv.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   APPEARANCE TAB
   ═══════════════════════════════════════════════════════════════ */
function AppearanceTab() {
  const { resolvedTheme, setTheme: setNextTheme } = useTheme();
  const {
    accent, setAccent,
    sidebarPosition, setSidebarPosition,
    compactMode, setCompactMode,
    animationSpeed, setAnimationSpeed,
    theme: storedTheme, setTheme: setStoredTheme,
  } = useUIStore();

  const theme = (storedTheme as "light" | "dark" | "system");

  const setTheme = (t: "light" | "dark" | "system") => {
    setStoredTheme(t);
    setNextTheme(t);
  };

  const accentColors = [
    { name: "violet", color: "bg-violet-500", ring: "ring-violet-500" },
    { name: "blue", color: "bg-blue-500", ring: "ring-blue-500" },
    { name: "rose", color: "bg-rose-500", ring: "ring-rose-500" },
    { name: "emerald", color: "bg-emerald-500", ring: "ring-emerald-500" },
    { name: "amber", color: "bg-amber-500", ring: "ring-amber-500" },
  ];

  const themes = [
    { value: "light" as const, label: "Light", icon: Sun, desc: "Clean light interface" },
    { value: "dark" as const, label: "Dark", icon: Moon, desc: "Easy on the eyes" },
    { value: "system" as const, label: "System", icon: Monitor, desc: "Match OS preference" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Appearance
        </h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Customize the look and feel of your dashboard.
        </p>
      </div>

      {/* Theme */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-[var(--foreground)]">
          Theme
        </label>
        <div className="grid grid-cols-3 gap-3">
          {themes.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                  theme === t.value
                    ? "border-violet-500 bg-violet-500/10"
                    : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted-foreground)]/30"
                )}
              >
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    theme === t.value
                      ? "bg-violet-500/20 text-violet-500"
                      : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                  )}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium text-[var(--foreground)]">
                  {t.label}
                </span>
                <span className="text-[10px] text-[var(--muted-foreground)]">
                  {t.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Color */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-[var(--foreground)]">
          Accent Color
        </label>
        <div className="flex items-center gap-3">
          {accentColors.map((c) => (
            <button
              key={c.name}
              onClick={() => setAccent(c.name)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-all",
                accent === c.name ? `ring-2 ${c.ring} ring-offset-2 ring-offset-[var(--background)]` : ""
              )}
            >
              <span className={cn("h-7 w-7 rounded-full", c.color)} />
            </button>
          ))}
          <span className="ml-2 text-sm capitalize text-[var(--muted-foreground)]">
            {accent}
          </span>
        </div>
      </div>

      {/* Sidebar Position */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-[var(--foreground)]">
          Sidebar Position
        </label>
        <div className="flex items-center gap-2">
          {(["left", "right"] as const).map((pos) => (
            <button
              key={pos}
              onClick={() => setSidebarPosition(pos)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all",
                sidebarPosition === pos
                  ? "bg-violet-600 text-white shadow-sm"
                  : "border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--muted)]"
              )}
            >
              {pos}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Mode */}
      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            Compact Mode
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Reduce spacing and padding for a denser layout
          </p>
        </div>
        <Toggle enabled={compactMode} onToggle={() => setCompactMode(!compactMode)} />
      </div>

      {/* Animation Speed */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-[var(--foreground)]">
          Animation Speed
        </label>
        <div className="flex items-center gap-2">
          {(["normal", "fast", "reduced"] as const).map((speed) => (
            <button
              key={speed}
              onClick={() => setAnimationSpeed(speed)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all",
                animationSpeed === speed
                  ? "bg-violet-600 text-white shadow-sm"
                  : "border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--muted)]"
              )}
            >
              {speed}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SETTINGS PAGE
   ═══════════════════════════════════════════════════════════════ */
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const tabContent: Record<SettingsTab, React.ReactNode> = {
    general: <GeneralTab />,
    "api-keys": <ApiKeysTab />,
    notifications: <NotificationsTab />,
    "agent-defaults": <AgentDefaultsTab />,
    security: <SecurityTab />,
    billing: <BillingTab />,
    appearance: <AppearanceTab />,
  };

  return (
    <div className="flex flex-col md:h-[calc(100vh-7rem)]">
      <PageHeader
        title="Settings"
        description="Manage your dashboard configuration and preferences"
      />

      <div className="flex flex-col gap-4 md:flex-1 md:flex-row md:gap-6 md:overflow-hidden">
        {/* Tab Navigation — horizontal scroll on mobile, vertical sidebar on md+ */}
        <motion.nav
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="md:w-56 md:shrink-0"
        >
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-sm">
            <ul className="flex gap-1 overflow-x-auto md:flex-col md:space-y-0.5 md:overflow-visible">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <li key={tab.id} className="shrink-0 md:shrink">
                    <button
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all whitespace-nowrap md:w-full",
                        isActive
                          ? "bg-violet-600 text-white shadow-sm"
                          : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {tab.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.nav>

        {/* Right Content Area */}
        <div className="flex-1 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-6 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {tabContent[activeTab]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
