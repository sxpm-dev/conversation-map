import test from 'node:test';import assert from 'node:assert/strict';
import {createElement} from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {calculateConversation} from '@branch-conversation/sdk';
import {ConversationNavigator} from '@branch-conversation/react';
test('published browser-safe library can be consumed by a separate React host',()=>{
 const messages=[{id:'1',role:'user',text:'Fix icons'},{id:'2',role:'assistant',text:'Fixed: aligned'}];
 assert.equal(calculateConversation('custom-chat',messages).view().nodes[0].status,'completed');
 const html=renderToStaticMarkup(createElement(ConversationNavigator,{conversationId:'custom-chat',messages,onContinue:()=>{}}));
 assert.match(html,/Fix icons/);assert.match(html,/Continuation|Continue from here/);assert.match(html,/Conversation commits/);
});
