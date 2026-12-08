/** After checkout, owners who came from "Publish" go back to that menu's
 * publish page, which publishes on its own. Only this exact shape is accepted
 * as a return path, so the parameter can't send anyone elsewhere. */
export const PUBLISH_RETURN_PATH = /^\/dashboard\/r\/[\w-]+\/menus\/[\w-]+\/publish\?autopublish=1$/;
