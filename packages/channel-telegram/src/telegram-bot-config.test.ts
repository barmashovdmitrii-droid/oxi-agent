import { describe, expect, it } from 'vitest';

import { parseTelegramBotRuntimeConfigs } from './telegram-bot-config.js';

describe('Telegram bot runtime config', () => {
  it('keeps the legacy single-token setup as the default', () => {
    expect(
      parseTelegramBotRuntimeConfigs({
        defaultToken: 'token-main',
        defaultBotId: 'telegram_default',
      }),
    ).toEqual([{ botId: 'telegram_default', token: 'token-main' }]);
  });

  it('loads multiple persona bot configs from JSON without exposing token env names as identity', () => {
    const configs = parseTelegramBotRuntimeConfigs({
      json: JSON.stringify([
        {
          bot_id: 'oxi_friend',
          persona_id: 'friend',
          token_env: 'TELEGRAM_BOT_TOKEN_FRIEND',
        },
        {
          bot_id: 'oxi_lawyer',
          persona_id: 'lawyer',
          token_env: 'TELEGRAM_BOT_TOKEN_LAWYER',
        },
      ]),
      tokenLookup: (name) =>
        name === 'TELEGRAM_BOT_TOKEN_FRIEND'
          ? 'friend-token'
          : name === 'TELEGRAM_BOT_TOKEN_LAWYER'
            ? 'lawyer-token'
            : undefined,
    });

    expect(configs).toEqual([
      {
        botId: 'oxi_friend',
        personaId: 'friend',
        token: 'friend-token',
        tokenEnv: 'TELEGRAM_BOT_TOKEN_FRIEND',
      },
      {
        botId: 'oxi_lawyer',
        personaId: 'lawyer',
        token: 'lawyer-token',
        tokenEnv: 'TELEGRAM_BOT_TOKEN_LAWYER',
      },
    ]);
  });

  it('adds configured persona bots without disabling the legacy default bot', () => {
    const configs = parseTelegramBotRuntimeConfigs({
      defaultToken: 'main-token',
      defaultBotId: 'telegram_default',
      json: JSON.stringify([
        {
          bot_id: 'oxi_friend',
          persona_id: 'friend',
          token_env: 'TELEGRAM_BOT_TOKEN_FRIEND',
        },
      ]),
      tokenLookup: (name) =>
        name === 'TELEGRAM_BOT_TOKEN_FRIEND' ? 'friend-token' : undefined,
    });

    expect(configs.map((config) => config.botId)).toEqual([
      'telegram_default',
      'oxi_friend',
    ]);
  });

  it('skips disabled bot configs with missing tokens', () => {
    expect(
      parseTelegramBotRuntimeConfigs({
        json: JSON.stringify([
          {
            bot_id: 'oxi_friend',
            persona_id: 'friend',
            token_env: 'MISSING_TOKEN',
          },
        ]),
        tokenLookup: () => undefined,
      }),
    ).toEqual([]);
  });

  it('does not start a bot under the id reserved for the local chat', () => {
    expect(
      parseTelegramBotRuntimeConfigs({
        defaultToken: 'token-main',
        defaultBotId: 'local',
        json: JSON.stringify([
          { bot_id: 'local', token_env: 'A' },
          { bot_id: 'oxi_friend', token_env: 'A' },
        ]),
        tokenLookup: () => 'token-a',
      }).map((config) => config.botId),
    ).toEqual(['oxi_friend']);
  });
});
