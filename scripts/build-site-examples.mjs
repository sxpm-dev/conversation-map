import {readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {Graph} from '../packages/core/src/index.ts';
import {renderTree} from '../src/terminal.ts';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'site/examples');
mkdirSync(out,{recursive:true});
copyFileSync(resolve(root,'node_modules/highlight.js/LICENSE'),resolve(root,'site/assets/highlight-license.txt'));
await build({entryPoints:[resolve(root,'scripts/site-highlight.mjs')],outfile:resolve(root,'site/code-highlight.js'),bundle:true,minify:true,format:'iife',legalComments:'inline'});
const widget=readFileSync(resolve(root,'dist-widget/index.html'),'utf8');
const examples=[
 {id:'simple',title:'A weekend away',story:'Choose a destination, then plan the train journey. Compare guesthouses while you explore activities and prepare a rainy-day backup.',file:'weekend-demo.json'},
 {id:'large',title:'A community event',story:'Start with the venue, go deeper into suitability and booking terms, then return once invitations, catering and attendance are clearer. Several decisions depend on the same headcount.',file:'event-demo.json'},
 {id:'multi-topic',title:'A little bit of everything',story:'Plan the week, choose a birthday gift, then prepare a presentation. The gift booking and rehearsal both depend on a shared Thursday-evening plan. Dashed lines connect the threads.',file:'multi-topic-demo.json'},
 {id:'software',title:'A software release',story:'Work through preview fixes and readable errors while a database check is still blocked. Return to the publishing decision with its verification history.',file:'launch-demo.json'}
];
const chatMessages={
 simple:[
  {role:'You',text:'Help me plan a relaxed weekend away without spending too much. Somewhere near the sea, if possible.'},
  {role:'Assistant',text:'A small seaside town would suit a two-day trip better than a busy city. We can keep travel simple and leave Saturday fairly open.'},
  {role:'You',text:'Let’s go with the coast. What is the easiest way to get there?'},
  {role:'Assistant',text:'The morning train is the simplest option. It leaves enough time for lunch and a walk on arrival.'},
  {role:'You',text:'Sounds good. Let’s settle on the morning departure. Can you compare two guesthouses within the budget?'},
  {role:'Assistant',text:'Both guesthouses fit your budget. One is closer to the beach but slightly more expensive. We still need to confirm whether it has a room available.'},
  {role:'You',text:'While we wait for the guesthouse, let’s plan Saturday. I’d love a coastal walk and somewhere nice for coffee.'},
  {role:'Assistant',text:'I’ve shortlisted a coastal walk and a café. We should check the forecast before committing to the walk.'},
  {role:'You',text:'If it rains, could we visit a museum instead?'},
  {role:'Assistant',text:'Yes. Let’s keep the museum as the rainy-day option until the forecast is available.'},
  {role:'You',text:'Great. Back to the guesthouses: I prefer the one near the beach, if there’s a room.'},
  {role:'Assistant',text:'The beachside guesthouse is the leading choice and is within budget. Room availability is still pending; the train and Saturday shortlist are settled.'}
 ],
 large:[
  {role:'You',text:'Help me organize a community event for around 60 people. Where should we start?'},
  {role:'Assistant',text:'Let’s shortlist the community hall and library, compare suitability, accessibility and booking terms, then tackle food, invitations, activities and budget in parallel.'},
  {role:'You',text:'The hall sounds promising. Does it have step-free access?'},
  {role:'Assistant',text:'The hall meets the basic requirements, including step-free access. We still need to review cancellation terms and equipment before confirming a booking.'},
  {role:'You',text:'Okay. For food, we need vegetarian and gluten-free options.'},
  {role:'Assistant',text:'A clearly labelled buffet with alternatives fits those needs. Two catering quotes fit the budget, but the supplier needs the final headcount.'},
  {role:'You',text:'Let’s send invitations now, and ask people to RSVP.'},
  {role:'Assistant',text:'The invitation includes the date and venue. Invitations are out and responses are coming in. Close registration before confirming final numbers.'},
  {role:'You',text:'Can we plan some activities and invite two speakers while we wait?'},
  {role:'Assistant',text:'We have icebreakers, group activities and a break planned. Two speakers have been invited; the briefing includes the audience and time limit. We can schedule a run-through once they confirm.'},
  {role:'You',text:'How are we doing on costs?'},
  {role:'Assistant',text:'Venue, catering and equipment have been estimated. Final spending approval is waiting on the supplier quotes and attendance.'},
  {role:'You',text:'Let’s return to the hall. Can we confirm the booking yet?'},
  {role:'Assistant',text:'Not quite. Accessibility is confirmed, but the hall booking still needs final attendance and a signed quote. Catering depends on those numbers too.'}
 ],
 'multi-topic':[
  {role:'You',text:'Help me plan this week. I have errands to do and Thursday evening is pretty busy.'},
  {role:'Assistant',text:'I’ve mapped your work and personal commitments. Let’s move ordinary errands to Wednesday to free up some time on Thursday.'},
  {role:'You',text:'Also, I need a birthday gift. What about something handmade or an experience?'},
  {role:'Assistant',text:'An experience sounds more memorable. A pottery workshop is the leading idea.'},
  {role:'You',text:'I like the pottery workshop. Could we book it or pick up the gift on Thursday?'},
  {role:'Assistant',text:'Thursday might work, but confirm the time before booking so it doesn’t clash with your schedule.'},
  {role:'You',text:'Switching topics: I need to prepare a presentation for Friday. Can you help structure it?'},
  {role:'Assistant',text:'Use three main points and a short closing. I’ve drafted a slide outline, ready for your practice session.'},
  {role:'You',text:'The slide draft looks good. I need an hour to practice delivery.'},
  {role:'Assistant',text:'One hour at home should be enough. Thursday evening is a candidate, but we haven’t reserved it yet.'},
  {role:'You',text:'Wait, Thursday is also when we wanted to book the pottery workshop. Can we fit both in?'},
  {role:'Assistant',text:'That’s the overlap: the weekly plan, gift booking and rehearsal share one Thursday evening. Let’s finalize the order and timing before booking or reserving either.'}
 ],
 software:[
  {role:'You',text:'Let’s ship the new workspace. First, make sure preview rendering is consistent across published revisions.'},
  {role:'Assistant',text:'Published revisions now render consistently in previews, and the focused preview tests passed.'},
  {role:'You',text:'While we’re here, support the full icon catalog and make errors easier for customers to understand.'},
  {role:'Assistant',text:'The supported icon catalog is searchable. Errors now explain what to do next and include a trace reference.'},
  {role:'You',text:'Next, we need to keep the first published link stable even if two requests arrive together.'},
  {role:'Assistant',text:'The atomic publication transaction and regression test are implemented. The focused unit tests pass, but the test database is unavailable, so integration verification is blocked.'},
  {role:'You',text:'We should plan real-time collaboration later, but not as part of this release. Back to publishing—what still needs to happen?'},
  {role:'Assistant',text:'Collaboration remains a separate pending item. For this release, the publication transaction and focused tests are done. The integration check still needs a working test database before we can call the link behavior verified.'}
 ]
};
const data={};
for(const example of examples){
 const events=JSON.parse(readFileSync(resolve(root,'fixtures',example.file),'utf8')),graph=new Graph(events),view=graph.view();
 const html=widget.replace('</head>','<meta name="branch-theme" content="dark"><meta name="branch-demo" content="true"><script type="application/json" id="branch-snapshot">'+JSON.stringify({events}).replace(/</g,'\\u003c')+'</script></head>');
 writeFileSync(resolve(out,example.id+'.html'),html);
 data[example.id]={title:example.title,story:example.story,count:view.nodes.length,terminal:renderTree(view,view.head),messages:chatMessages[example.id]};
}
const hash=value=>createHash('sha256').update(value).digest('hex').slice(0,12);
const revision=hash(widget+JSON.stringify(data)+examples.map(example=>readFileSync(resolve(out,example.id+'.html'),'utf8')).join(''));
writeFileSync(resolve(out,'data.js'),'window.branchExamplesRevision = '+JSON.stringify(revision)+';\nwindow.branchExamples = '+JSON.stringify(data,null,2)+';\n');
// One header pattern for all public pages. Landing-page links retain same-document scrolling.
const navLinks=[['index.html#how-it-works','How it works'],['index.html#use-cases','Use cases'],['index.html#integrations','Integrations'],['demo.html','Demo'],['docs.html','User guide'],['developers.html','Developer guide']];
const sxpmCredit='<a class="sxpm-credit" href="https://sxpm.app" aria-label="by sxpm"><span>by</span><img src="assets/sxpm-logo.svg" alt="" width="24" height="24"><strong>sxpm</strong></a>';
function brandFor(file){
 return '<div class="brand-lockup"><a class="wordmark" href="./"'+(file==='index.html'?' aria-current="page"':'')+'>Conversation Tree<span>.</span></a>'+sxpmCredit+'</div>';
}
function headerFor(file){
 const links=navLinks.map(([href,label])=>'<a href="'+(file==='index.html'&&href.startsWith('index.html#')?href.slice(10):href)+'"'+(file===href?' aria-current="page"':'')+'>'+label+'</a>').join('');
 return '<header class="top"><div class="wrap nav">'+brandFor(file)+'<nav aria-label="Main navigation">'+links+'<a class="nav-cta" href="docs.html#install">Get started <span aria-hidden="true">↗</span></a></nav></div></header>';
}
const footer='<footer class="wrap footer"><div class="footer-brand">'+brandFor('footer')+'<p>Decision maps for AI conversations.</p></div><nav class="footer-group" aria-label="Explore Conversation Tree"><strong>Explore</strong><a href="index.html#how-it-works">How it works</a><a href="index.html#use-cases">Use cases</a><a href="demo.html">Interactive demo</a></nav><nav class="footer-group" aria-label="Documentation"><strong>Documentation</strong><a href="docs.html">User guide</a><a href="developers.html">Developer guide</a></nav><nav class="footer-group" aria-label="Project"><strong>Project</strong><a href="https://github.com/sxpm-dev/conversation-map">GitHub</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></nav></footer>';
// Cache-bust every public asset whenever its contents change.
for(const file of readdirSync(resolve(root,'site')).filter(name=>name.endsWith('.html'))){
 const path=resolve(root,'site',file);
 let html=readFileSync(path,'utf8').replace(/<header class="top">[\s\S]*?<\/header>/,()=>headerFor(file)).replace(/examples\/simple\.html(?:\?v=[a-f0-9]+)?"/g,'examples/simple.html?v='+revision+'"');
 if(/<footer class="wrap footer">/.test(html))html=html.replace(/<footer class="wrap footer">[\s\S]*?<\/footer>/,()=>footer);
 else html=html.replace('</body>',footer+'</body>');
 for(const asset of ['style.css','theme.js','navigation.js','explorer.js','code-highlight.js','examples/data.js']){
  const escaped=asset.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  html=html.replace(new RegExp('(["])'+escaped+'(?:\\?v=[a-f0-9]+)?(")','g'),'$1'+asset+'?v='+hash(readFileSync(resolve(root,'site',asset)))+'$2');
 }
 writeFileSync(path,html);
}

