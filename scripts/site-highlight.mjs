import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import json from 'highlight.js/lib/languages/json';
hljs.registerLanguage('bash',api=>{
 const grammar=bash(api);
 // Shell snippets in docs often consist of invocations rather than language keywords.
 grammar.contains.unshift(
  {scope:'built_in',begin:/^[ \t]*[A-Za-z0-9_./-]+(?=[ \t]|$)/},
  {scope:'attr',begin:/(?<=\s)--?[A-Za-z][\w-]*/}
 );
 return grammar;
});
hljs.registerLanguage('typescript',typescript);
hljs.registerLanguage('xml',xml);
hljs.registerLanguage('json',json);
for(const code of document.querySelectorAll('pre code[class*="language-"]'))hljs.highlightElement(code);
