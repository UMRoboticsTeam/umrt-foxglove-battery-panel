/*
 * 	index.ts
 *  The module that imports the panel into foxglove
 *
 *		 Author: Domenic Chao
 *		Company: UMRT (University of Manitoba Robotics Team)
 *		Updated: Dec. 27 2026
 */

//***** IMPORTS *****//
import { ExtensionContext } from "@foxglove/extension";
import { initBatteryPanel } from "./BatteryPanel";

/*
 * activate
 *		The class used to import the foxglove extension into foxglove 
 *
 *		Parameter:
 *			extensionContext - ExtensionContext - The extension context of the panel
 *		Return:
 *			None
 */
export function activate(extensionContext: ExtensionContext): void {
  extensionContext.registerPanel({ name: "Battery Panel", initPanel: initBatteryPanel });
}
