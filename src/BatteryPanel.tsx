/*
 * BatteryPanel.tsx
 *		A foxglove Extension designed to allow for us to easy display battery percentage
 *
 *		 Author: Domenic Chao
 *		Company: UMRT (University of Manitoba Robotics Team)
 *		Updated: Dec. 27 2026
 */

//***** IMPORTS *****//
import { PanelExtensionContext, SettingsTreeNode, SettingsTreeAction } from "@foxglove/extension";
import { produce } from "immer";
import { ReactElement, useLayoutEffect, useCallback, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import set from "lodash/set";

/*import { PanelExtensionContext, SettingsTreeNode, SettingsTreeAction, Topic } from "@foxglove/extension";
import { produce } from "immer";
import { ReactElement, useLayoutEffect, useCallback, useState, useEffect, useRef  } from "react";
import { createRoot } from "react-dom/client";
import set from "lodash/set";
*/
import styles from "./batteryPanel.module.css";

//***** GLOBAL CONSTANTS ****//
const defColor = "#80808";

//**** CUSTOM TYPES *****//

/*
 * PanelConfig
 *		Used for the saving the configuration of foxglove panel 
 */
type PanelConfig = {
	general: {
		topic: string;
	};
  states: StateConfig[]
}

/*
 * StateConfig
 *		Used for saving the configuration of each state
 */
type StateConfig = {
	id: string;
	label: string;
	color: string;
	actPerc: number;
}

//***** FUNCTIONS *****//
function BatteryPanel ({ context }: { context: PanelExtensionContext }): ReactElement {	
	const statesChildren: Record<string, SettingsTreeNode> = {};
	const gridRef = useRef<HTMLDivElement>(null);
	const [batteryPerc, setBatteryPerc] = useState<number | undefined>(undefined);
	const [batteryColor, setBatteryColor] = useState<String | undefined>(undefined);
  const [renderDone, setRenderDone] = useState<(() => void) | undefined>();
  const [colorScheme, setColorScheme] = useState<"dark" | "light">("light");
	
	//***** FUNCTIONS *****//
	// Loading Initial State
	const [config, setConfig] = useState<PanelConfig>(() => {
    const initial  = context.initialState as Partial<PanelConfig> | undefined;
    return {
    		general: {
    			topic: initial?.general?.topic ?? ""
    		},
      states: initial?.states ?? []	  
    };
  });
  
  // The action handler for the settings tree
  const actionHandler = useCallback((action: SettingsTreeAction) => {
    if (action.action === "update") {
    		const { path, value } = action.payload;
    		setConfig((prev) => {
    			const next = produce(prev, (draft) => {
    				if (path[0] === "states" && path.length >= 2) {	
    					const foundStateIdx = draft.states.findIndex((item) => item.id === path[1]);
    					let resolvedPath = [];
    					
    					resolvedPath = ["states", foundStateIdx, ...path.slice(2)];
		  				set(draft, resolvedPath, value);
    				} else {
    					set(draft, path, value);
    				}
    			});
    			context.saveState(next);
				return next;
    		});
    }	else if (action.action === "perform-node-action") {
    	   const {id, path} = action.payload;
    	   if (id === "add-btn-states") {
    	   	const newState: StateConfig = {
    	   		id: crypto.randomUUID(),
					label: "new State",
					color: "#FF0000", 
					actPerc: 0
    	   	}
    	   	
    	   	setConfig((prev) => {
    	  			const next = {
    	  				...prev,
    	  				states: [...prev.states, newState	]
					};
					context.saveState(next);
					return next;
				}); 
    	   }  else if (id === "del-btn-states") {
    	  		if (path[0] === "states" && path.length === 2) {
    	  			setConfig((prev) => {
		  	  			const next = {
		  	  				...prev,
		  	  				states: prev.states.filter((item) => item.id != path[1])
						};
						
						context.saveState(next);
						return next;
					});
    	  		}
    	  }
    	} else if (action.action === "reorder-children") {
    		const {fromKey, path, position, toKey} = action.payload;
    		
    		if (path[0] === "states") {
    			setConfig((prev) => {
    				const updated = [...prev.states];
    				const fromKeyIdx = prev.states.findIndex((item) => item.id === fromKey);
    				if (fromKeyIdx === -1) return prev;
    				
    				const [moved] = updated.splice(fromKeyIdx, 1);
    				if (moved == null) return prev;
    				
    				const toKeyIdx = prev.states.findIndex((item) => item.id === toKey);
    				if (toKeyIdx === -1) return prev;
    				
    				const insertIdx = (position === "after" ? toKeyIdx + 1 : toKeyIdx);
    				updated.splice(insertIdx, 0, moved);
    				
    				const next = {...prev, states: updated};
    				context.saveState(next);
					return next;
    			});
			}
    	}
  }, [context]);
  
  //***** USELAYOUTEFFECT *****//
  // Watching for the messages about battery info and color scheme
  useLayoutEffect(() => {
  		context.watch("colorScheme");
  		context.onRender = (renderState, done) => {
  			if (renderState.colorScheme) {
        setColorScheme(renderState.colorScheme);
      }
  			setRenderDone(() => done);
  			
  			
  			if (renderState.currentFrame && renderState.currentFrame.length > 0) {
  				const [_topicName, ...fieldParts] = config.general.topic.split(".");
  				const latest = renderState.currentFrame[renderState.currentFrame.length - 1];
  				
  				if (latest != null) {
						let value: unknown = latest.message;
						
						for (const part of fieldParts) {
							if (value != null && typeof value === "object") {
								value = (value as Record<string, unknown>)[part];
							} else {
								value = undefined;
								break;
							}
						}
					
				  if (typeof value === "number") {
				  		if (Number.isNaN(value)) {
				  			setBatteryPerc(undefined);
				  		} else {
				  			const batPerc = value * 100;
				  			
				  			if (batPerc >= 100) {
				  				setBatteryPerc(100);
				  			} else if (batPerc <= 0) {
				  				setBatteryPerc(0);
				  			} else {
				  				setBatteryPerc(Math.round(batPerc));
				  			}
				  		}
				  }
				}
    	 	}
  		};
  		
  		context.watch("currentFrame");
	}, [context]);
	
	//***** USEEFFECT ****//
	// Updates the subscribe topic when context or config.general.topic changes
	useEffect(() => {
		const [topicName, ...fieldParts] = config.general.topic.split(".");
		
		if (topicName == null) {
			context.unsubscribeAll();
    		return;
		}
		
		const fieldName = fieldParts[0];
    context.subscribe([{ 
    		topic: topicName,
    		...(fieldName ? { fields: [fieldName] } : {}),
    	}]);
  }, [context, config.general.topic]);
  
  useEffect(() => {
    renderDone?.();
  }, [renderDone]);
  
  // Updates the battery color when batteryPerc or config changes
	useEffect(() => {
    if (batteryPerc != null) {
			const stateList = config.states.filter((item) => item.actPerc <= batteryPerc);
			if (stateList.length >= 1) {
				const state = stateList[stateList.length -1];
				if (state != null) {
					setBatteryColor(state.color)
				} else {
					setBatteryColor(defColor);
				}
			} else {
				setBatteryColor(defColor);
			}
		}
  }, [batteryPerc, config]);
  
  //***** BUILDING SETTINGS TREE *****//
  // Building the Settings tree menu
  config.states.forEach((state, stateInd) => {
  		statesChildren[state.id] = {
		    label: state.label || `State ${stateInd + 1}`,
				actions: [
			  		{
			    		id: "del-btn-states",
			    		type: "action",
			    		label: "Delete State",
			    		icon: "Delete",
			  	  		display: "inline"
		    		}
				],
		    fields: {
		      label: { label: "Label", input: "string", value: state.label },
		      color: {
		        label: "Color",
		        input: "rgb",
		        value: state.color ?? "#FF0000"
		      },
		      actPerc: {
		        label: "Activation Percentage",
		        input: "number",
		        min: 0,
		        max: 100,
		        value: state.actPerc ?? 0
		      }
		    }
		  };
  });
  
	context.updatePanelSettingsEditor({
		enableFilter: true,
		actionHandler,
    nodes: {
  			general: {
  				label: "General",
  				fields: {
  					topic: {
  						label: "Topic",
  						input: "messagepath",
  						value: config.general.topic,
  						validTypes: ["float32", "float64", "number"]
  					}
  				}
  			},
			states: {
				label: "States",
			 	actions: [
				 	{
						id: "add-btn-states",
						type: "action",
						label: "Add New State",
						icon: "Add",
						display: "inline"
					}
				],
				childrenReorderable: true,
				children: statesChildren
			}
    }
  });
  
  // Returning the React Element
  return (
  		<div
  			ref={gridRef}
  			style={{
  				height: "100%",
		    width: "100%",
		    overflowY: "auto",
		    overflowX: "hidden",
		    display: "flex",
		    flexDirection: "column",
		    alignItems: "center",
		    padding: "10px"
  			}}>
  			<div 
  				className={[styles?.batteryContainer].filter(Boolean).join(" ")}
  				style={{
  							"--charge": `${batteryPerc == null ? "100" : batteryPerc }%`,
							"--fill-color": `${batteryColor == null ? "#808080" : batteryColor}`,
							"--panel-bg": (colorScheme === "dark" ? "#121217" : "#ffffff"),
							"--text-on-fill": "#000000",
							"--text-on-bg":  (colorScheme === "dark" ? "#ffffff" : "#000000")
						  } as React.CSSProperties}
  				>
      		<div
      			className={[styles?.batteryInner].filter(Boolean).join(" ")}
				></div>
        	<p className={[styles?.batteryText].filter(Boolean).join(" ")}>{batteryPerc == null ? "Unknown" : `${batteryPerc}%`}</p>
      </div>
    </div>
  );
}

/*
 * initBatteryPanel
 *		Loads the inital battery panel
 *
 *		Parameter:
 *			context - PanelExtensionContext - The context of the panel
 *		Returns:
 *			Function - the removal function
 */
export function initBatteryPanel (context: PanelExtensionContext): () => void {
  const root = createRoot(context.panelElement);
  root.render(<BatteryPanel context={context} />);

  // Return a function to run when the panel is removed
  return () => {
    root.unmount();
  };
}
