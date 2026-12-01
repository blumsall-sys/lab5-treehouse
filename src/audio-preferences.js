// Separate device defaults from old settings that saved the former universal mute.
export function soundPreference(mobile,saved={}){
 const value=saved?.[mobile?'mobile':'desktop'];return typeof value==='boolean'?value:!mobile;
}
