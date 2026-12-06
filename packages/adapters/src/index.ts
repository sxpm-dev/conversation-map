import {normalize,type Message} from '@branch-conversation/core';
export type Provider='codex'|'claude'|'generic';
export interface AdapterCapabilities {transcriptImport:boolean;liveCapture:boolean;nativeFork:boolean;embeddedUi:boolean;launch:boolean}
export interface ConversationAdapter {provider:Provider;capabilities:AdapterCapabilities;normalize(records:Record<string,unknown>[]):Message[]}
export function transcriptAdapter(provider:Provider):ConversationAdapter{
 return {provider,capabilities:{transcriptImport:true,liveCapture:false,nativeFork:false,embeddedUi:false,launch:false},normalize:records=>normalize(provider,records)};
}
