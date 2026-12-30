const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
let source=fs.readFileSync(path.join(__dirname,'../web/app.js'),'utf8');
const marker="\ndocument.querySelectorAll('#nav button')";
assert(source.lastIndexOf(marker)>0,'App initialization boundary must be explicit');
source=source.slice(0,source.lastIndexOf(marker));
function app(){const context=vm.createContext({document:{querySelector(){return null}},console});vm.runInContext(source,context);return context;}
function details(result){const context=app();context.input=result;return vm.runInContext('answerDetails(input)',context);}
test('renders unknown findings and unresolved questions',()=>{
 const html=details({facts:{confirmed_hearing:null,required_documents:['signed contract']},clarification_questions:['Was the order received?']});
 assert.match(html,/Unknown \/ not established/);assert.match(html,/Was the order received\?/);assert.match(html,/signed contract/);
});
test('escapes untrusted output in every evidence section',()=>{
 const attack='<img src=x onerror=alert(1)>';
 const html=details({facts:{[attack]:attack},claims:[{claim:attack,quote:attack,source_id:attack,support:attack}],plan:[{task_id:attack,objective:attack,tool:attack,depends_on:[attack]}],evidence_ids:[attack],clarification_questions:[attack],next_steps:[attack]});
 assert(!html.includes('<img'));assert(html.includes('&lt;img'));assert(!html.includes('undefined'));
});
test('quotation matching remains separate from claim support',()=>{
 const html=details({claims:[{claim:'Unproven conclusion',exact_source_match:true,support:'unsupported',quote:'Source text',source_id:'doc-new',source_version:'v3',start:4,end:15}]});
 assert.match(html,/Quotation matched/);assert.match(html,/Agent assessment: unsupported/);assert.match(html,/separate evidence review/);assert.match(html,/doc-new/);assert.match(html,/v3/);
});
test('handles missing and malformed optional collections',()=>{
 assert.doesNotThrow(()=>details({plan:{},claims:null,next_steps:'unexpected',facts:[]}));
 assert.match(details({}),/0 tasks/);
});
test('every main page renders an empty permitted workspace',()=>{
 const context=app();
 context.fixture={configured:false,key_name:'GROQ_API_KEY',provider:'groq',model:'test-model',units:[],people:[],story_jobs:[],usage:{model_calls:0,tool_calls:0},trace:[],workspace:{actor:{matter:'A',name:'Example actor',role:'Lawyer',allowed_visibility:['matter_shared']},documents:[],sessions:[],tasks:{},calendar:{},proposals:{},approval_records:[],ledger:[],memory:{},memory_records:[],artifact_records:[],lessons:[]}};
 vm.runInContext('data=fixture',context);
 for(const name of ['overview','assistant','documents','research','memory','workflow','evaluation']){
  const html=vm.runInContext(name+'()',context);assert.equal(typeof html,'string',name);assert(!html.includes('undefined'),name);
 }
});

function workFixture(){
 const payload={operation:'create_calendar_reminder',title:'Preparation reminder',owner:'elena',hearing_at:'2032-09-18T11:00:00+05:30',remind_at:'2032-09-17T10:00:00+05:30',location:'Room 8',matter:'Z'};
 return {people:[{actor_id:'elena',name:'Elena'}],workspace:{actor:{may_approve_story_sandbox_actions:true,may_execute_approved_story_actions:true},documents:[{document_id:'notice-z',version:'v7',current:true,source_key:'notice-z:v7'}],proposals:{p:{status:'awaiting_approval',payload:{...payload,owner:'Elena'},sources:['notice-z:v7']}},approval_records:[{approval_id:'approval-z',action_id:'reminder-z',payload:{...payload},source_versions:[{document_id:'notice-z',version:'v7'}]}],ledger:[{status:'committed',kind:'calendar',action_id:'reminder-z',approval_id:'approval-z',sources:['notice-z:v7']}],calendar:{'reminder-z':{...payload}},tasks:{}}};
}
function workRender(fixture){const context=app();context.fixture=fixture;vm.runInContext('data=fixture',context);return vm.runInContext('workflow()',context)}
test('workflow separates hearing from reminder and displays IST dates',()=>{
 const html=workRender(workFixture());assert.match(html,/>Hearing</);assert.match(html,/>Reminder</);assert.match(html,/18 September 2032/);assert.match(html,/17 September 2032/);assert.match(html,/11:00 am IST/);assert.match(html,/10:00 am IST/);
});
test('completed equivalent work is associated without changing proposal status',()=>{
 const fixture=workFixture(),before=JSON.stringify(fixture),html=workRender(fixture);assert.match(html,/Saved after approval/);assert.match(html,/Related action already saved/);assert(!html.includes('data-approve='));assert(!html.includes('data-execute='));assert.equal(JSON.stringify(fixture),before);assert.equal(fixture.workspace.proposals.p.status,'awaiting_approval');
});
test('changed pending payload stays actionable rather than matching an old receipt',()=>{
 const fixture=workFixture();fixture.workspace.proposals.p.payload.location='Room 9';assert.match(workRender(fixture),/data-approve="p"/);
});
test('stale approval cannot be executed from the workflow page',()=>{
 const fixture=workFixture();fixture.workspace.ledger=[];fixture.workspace.documents[0].current=false;fixture.workspace.proposals.p.status='stale';const html=workRender(fixture);assert(!html.includes('data-execute='));assert(!html.includes('data-approve='));assert.match(html,/Outdated/);
});
test('current uncommitted approval shows a save control only for authorised actors',()=>{
 const fixture=workFixture();fixture.workspace.ledger=[];let html=workRender(fixture);assert.match(html,/data-execute="approval-z"/);fixture.workspace.actor.may_execute_approved_story_actions=false;html=workRender(fixture);assert(!html.includes('data-execute='));
});
test('receipt without the matching saved effect does not hide pending work',()=>{
 const fixture=workFixture();fixture.workspace.calendar={};const html=workRender(fixture);assert(!html.includes('Related action already saved'));assert.match(html,/data-execute="approval-z"/);
});
test('workflow escapes names, titles and unknown payload fields',()=>{
 const fixture=workFixture();fixture.workspace.calendar['reminder-z'].title='<img src=x>';fixture.workspace.proposals.p.payload.note='<script>alert(1)</script>';const html=workRender(fixture);assert(!html.includes('<img'));assert(!html.includes('<script>'));assert.match(html,/&lt;img/);assert.match(html,/&lt;script&gt;/);
});
