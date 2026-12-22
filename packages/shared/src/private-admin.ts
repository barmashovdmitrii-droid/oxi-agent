import fs from 'fs';
import path from 'path';

import YAML from 'yaml';

import { readEnvFile } from './env.js';
import type { OwnerAllowlistConfig } from './telegram-identity.js';

// State lives in the current working directory — the directory IS the
// instance (same semantics as the orchestrator's config.ts STATE_ROOT).
const STATE_ROOT = process.cwd();

const PRIVATE_ADMIN_ENV_KEYS = [
  'OXI_RUNTIME_MODE',
  'OXI_PRIVATE_ADMIN_MODE',
  'OXI_PRIVATE_ADMIN_TELEGRAM_USER_IDS',
  'OXI_CONFIG_FILE',
];

export type PrivateAdminConfig = {
  enabled: boolean;
  trustedTelegramUserIds: Set<string>;
};

function readOptionalYamlConfig(): any {
  const env = readEnvFile(['OXI_CONFIG_FILE']);
  const configPath =
    env.OXI_CONFIG_FILE || path.join(STATE_ROOT, 'oxi.yaml');
  if (!fs.existsSync(configPath)) return {};
  try {
    return YAML.parse(fs.readFileSync(configPath, 'utf8')) || {};
  } catch {
    return {};
  }
}

function boolFrom(value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  const normalized = String(value).trim().toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(normalized)) return true;
  if (['0', 'false', 'no', 'off'].includes(normalized)) return false;
  return fallback;
}

function idSetFrom(value: unknown): Set<string> {
  const parts: string[] = [];
  if (Array.isArray(value)) {
    for (const item of value) parts.push(String(item));
  } else if (typeof value === 'string') {
    parts.push(...value.split(/[,\s]+/));
  }
  return new Set(
    parts
      .map((item) => item.trim())
      .filter((item) => /^\d+$/.test(item)),
  );
}

export function loadPrivateAdminConfig(
  overrides: Partial<PrivateAdminConfig> = {},
): PrivateAdminConfig {
  const yamlConfig = readOptionalYamlConfig();
  const env = readEnvFile(PRIVATE_ADMIN_ENV_KEYS);
  const runtime =
    yamlConfig.runtime?.private_admin ||
    yamlConfig.runtimes?.private_admin ||
    yamlConfig.oxi_private_admin ||
    {};
  const mode = String(
    env.OXI_RUNTIME_MODE ||
      process.env.OXI_RUNTIME_MODE ||
      runtime.mode ||
      '',
  )
    .trim()
    .toLowerCase();
  const enabled =
    overrides.enabled ??
    boolFrom(
      env.OXI_PRIVATE_ADMIN_MODE ??
        process.env.OXI_PRIVATE_ADMIN_MODE ??
        runtime.enabled,
      mode === 'private_admin',
    );
  const envIds = idSetFrom(
    env.OXI_PRIVATE_ADMIN_TELEGRAM_USER_IDS ||
      process.env.OXI_PRIVATE_ADMIN_TELEGRAM_USER_IDS,
  );
  const yamlIds = idSetFrom(runtime.telegram_user_ids || runtime.telegramUserIds);
  const trustedTelegramUserIds =
    overrides.trustedTelegramUserIds ??
    new Set([...envIds, ...yamlIds]);

  return {
    enabled,
    trustedTelegramUserIds,
  };
}

export function privateAdminModeEnabled(
  config = loadPrivateAdminConfig(),
): boolean {
  return config.enabled === true;
}

export function isPrivateAdminTelegramUser(input: {
  telegramUserId?: string | number | null;
  ownerAllowlist?: OwnerAllowlistConfig;
  config?: PrivateAdminConfig;
}): boolean {
  const config = input.config ?? loadPrivateAdminConfig();
  if (!config.enabled) return false;
  const id =
    input.telegramUserId === undefined || input.telegramUserId === null
      ? ''
      : String(input.telegramUserId).trim();
  if (!id) return false;
  if (config.trustedTelegramUserIds.has(id)) return true;
  return input.ownerAllowlist?.telegram_user_ids.has(id) === true;
}

export function privateAdminClosedBotText(): string {
  return 'Это закрытый private/admin бот. Доступ есть только у доверенных владельцев/admin users.';
}
