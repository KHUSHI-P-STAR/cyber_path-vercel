import { STORAGE_KEY } from "@/lib/storage/adapter";

/**
 * Runs in the page head before the first paint, so the right theme is used from the start
 * and the page does not flash the wrong colours.
 *
 * It reads only the theme from the saved state. If the saved data is missing, unreadable or
 * blocked, it follows the device setting. If matchMedia is missing it does nothing, and the CSS
 * falls back to the device setting. Keep the logic in step with resolveTheme.
 */
export const THEME_INIT_SCRIPT = `(function(){var t="system";try{var raw=window.localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)});if(raw&&raw.length<200000){var s=JSON.parse(raw);if(s&&(s.theme==="light"||s.theme==="dark"||s.theme==="system")){t=s.theme}}}catch(e){}try{var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",dark?"dark":"light")}catch(e){}})();`;