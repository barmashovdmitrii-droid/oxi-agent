// The label of the main service: OXI_SERVICE_LABEL, else the instance
// profile (launchd.mainLabel). The resolver lives in
// @oxi/shared/launchd-services, next to the job list, because the Telegram
// /status command asks launchd about the same label as the panel.
export {
  resolveMainServiceLabel,
  validateMainServiceLabel,
} from '@oxi/shared/launchd-services';
