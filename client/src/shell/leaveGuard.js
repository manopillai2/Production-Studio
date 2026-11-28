// While something would be lost by leaving the screen (a video rendering in this tab), ask first.
let message = null;
const unload = (e) => { e.preventDefault(); e.returnValue = ''; };
/** Pass a question to switch the guard on, or null to switch it off. */
export function setLeaveGuard(text) {
  message = text;
  if (text) window.addEventListener('beforeunload', unload); else window.removeEventListener('beforeunload', unload);
}
export const guardLeave = () => !message || window.confirm(message);
