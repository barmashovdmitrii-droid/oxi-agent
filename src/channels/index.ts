// Built-in channel imports — self-registering on import.
import './telegram.js';
// WhatsApp-канал (кирпич @oxi/channel-whatsapp, обвязка в пакете —
// './wiring' с волны 9a) включается ПО ФЛАГУ ИНСТАНСА, а не правкой кода:
// OXI_WHATSAPP_CHANNEL_ENABLED=true в .env + учётка Baileys в store/auth
// (auth-CLI: npm run auth:whatsapp из корня инстанса). Без флага модуль не
// загружается, поэтому Telegram-only остаётся безопасным поведением по
// умолчанию.
import { readEnvFile } from '@oxi/shared/env';

const whatsappEnv = readEnvFile(['OXI_WHATSAPP_CHANNEL_ENABLED']);
if (
  /^(?:1|true|yes|on)$/i.test(
    (
      process.env.OXI_WHATSAPP_CHANNEL_ENABLED ||
      whatsappEnv.OXI_WHATSAPP_CHANNEL_ENABLED ||
      ''
    ).trim(),
  )
) {
  await import('./whatsapp.js');
}

// Собственный чат на этом устройстве, без внешнего мессенджера. Тоже по флагу
// (`oxi chat enable`), и флаг, и ключ читаются только из .env.
const localChatEnv = readEnvFile(['OXI_LOCAL_CHAT_ENABLED']);
if (/^(?:1|true|yes|on)$/i.test(localChatEnv.OXI_LOCAL_CHAT_ENABLED ?? '')) {
  await import('./local.js');
}
