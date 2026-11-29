// Reproducible Director V4 static gate. Node 18+; no dependencies.
import {readFileSync,writeFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
const home=dirname(fileURLToPath(import.meta.url)),root=resolve(home,"../..");
const read=p=>JSON.parse(readFileSync(resolve(home,p),"utf8"));
const cfg=read("config.json"),ds=["episodes-01-10.json","episodes-11-20.json","episodes-21-30.json"].flatMap(read);
function validateEpisodes(episodes,cfg){
 const errors=[],stats={episodes:episodes.length,shots:0,dialogue:0,sfx:0,cues:0,shotBoundaries:0,episodeBoundaries:0,timeJumps:0,visibleActorChecks:0,offscreenVoiceChecks:0},titles=new Set();
 const transitions=new Set(["idle>idle","idle>dial","idle>ring","idle>offline","dial>dial","dial>ring","dial>idle","live>live","ring>ring","ring>live","ring>idle","live>idle","live>busy","busy>live","busy>idle","live>dead","dead>dead","dead>idle","offline>offline","offline>idle"]);
 const phoneCall=new Set(["ring>live","ring>idle","live>live","live>idle","live>dead","live>busy"]);
 const err=(id,m)=>errors.push(id+": "+m);
 if(episodes.length!==30)err("season","expected 30");
 for(let i=0;i<episodes.length;i++){
 const e=episodes[i],id=epId(e.n);if(e.n!==i+1||titles.has(e.title)||!e.title||!e.context||!e.story||!e.exit)err(id,"episode metadata");titles.add(e.title);
 if(e.shots.length!==6)err(id,"expected six shots");
 if(i){stats.episodeBoundaries++;if(episodes[i-1].shots.at(-1).call.split(">")[1]!==e.shots[0].call.split(">")[0]&&!e.shots[0].timeJump)err(id,"unexplained episode phone-state boundary");}
 for(let j=0;j<e.shots.length;j++){
 const s=e.shots[j],label=id+"/"+shId(j+1);stats.shots++;const [a,b]=s.call.split(">");
 if(!cfg.locations[s.location])err(label,"unknown location");
 if(!transitions.has(s.call))err(label,"invalid transition "+s.call);
 if(!s.start||!s.action||!s.end||!s.camera)err(label,"missing blocking");
 if(j){stats.shotBoundaries++;if(e.shots[j-1].call.split(">")[1]!==a&&!s.timeJump)err(label,"unexplained shot-state boundary");}
 if(s.timeJump)stats.timeJumps++;
 if(s.cast.length>2||new Set(s.cast).size!==s.cast.length)err(label,"invalid cast size");
 const kinds=new Set();
 for(const who of s.cast){stats.visibleActorChecks++;if(!cfg.cast[who])err(label,"unknown actor "+who);else kinds.add(cfg.cast[who].kind);}
 if(kinds.size>1)err(label,"mixed human and magical layers");
 let end=0,speech=0;const voices=new Set();
 for(const c of s.cues){
 stats.cues++;const [t,u]=c.range.split("-").map(Number);
 if(!Number.isFinite(t)||!Number.isFinite(u)||t<0||u>8||t>=u||t<end-1e-8)err(label,"invalid/overlapping cue "+c.range);
 end=u;if(!c.line.trim())err(label,"empty cue");
 if(c.speaker==="FX"){stats.sfx++;continue;}
 stats.dialogue++;speech++;const [who,mode]=c.speaker.split("@");voices.add(who);
 if(!cfg.cast[who]&&!cfg.offscreen[who])err(label,"unknown voice "+who);
 if(mode){stats.offscreenVoiceChecks++;if(!["phone","room","memory"].includes(mode)||s.cast.includes(who))err(label,"invalid offscreen speaker "+c.speaker);if(mode==="phone"&&!phoneCall.has(s.call))err(label,"remote speech without connected call");}
 else if(!s.cast.includes(who))err(label,"visible speaker absent "+who);
 if(!/[\u0600-\u06ff]/.test(c.line))err(label,"dialogue must be Persian script");
 if(c.line.trim().split(/\s+/).length/(u-t)>3.5)err(label,"dialogue exceeds provisional 3.5 words/sec");
 }
 if(voices.size>2||speech>3)err(label,"too many voices/turns");
 if(a==="idle"&&b==="dial"&&s.location!=="LR_TRANSITION"&&(!/lift/i.test(s.action)||!/dial tone/i.test(s.action)))err(label,"analog dialing without pickup/tone");
 }}
 return {ok:errors.length===0,stats,errors};
}

function epId(n){return "EP"+String(n).padStart(2,"0")}

function shId(n){return "SH"+String(n).padStart(2,"0")}

function voiceFor(n,cfg){return cfg.cast[n]?.voice||cfg.offscreen[n]}

function propsFor(s){
 const t=[s.start,s.action,s.end].join(" ").toLowerCase(),p=[];
 if(s.location.startsWith("AMIR_"))p.push("AmirPhoneBlack");
 if(/yellow (phone|receiver|handset)|mustard|zangi|yellow rotary|old phone|handset cord/.test(t))p.push("ZangiPlain or animated Zangi, as layer dictates; same mustard hardware");
 if(/cream (phone|handset)|push-button|dokmei|cream telephone/.test(t))p.push("DokmeiPlain or animated Dokmei, as layer dictates");
 if(/brick|ghodrati|mobile in right/.test(t))p.push("GhodratiPlain or animated Ghodrati, as layer dictates");
 for(const [re,label] of [[/toolbox|wrench|cooler/,"borrowed cooler/toolbox/cap"],[/letter|envelope|note/,"matching folded note or envelope"],[/photo/,"fixed sepia photo insert"],[/phonebook|blue book/,"blue phonebook"],[/parcel/,"brown parcel"],[/sketch/,"fixed building sketch"],[/cardboard|frayed corner|storage shelf/,"same cardboard box"],[/bouquet|flower/,"same flowers"],[/wall plug|wall jack|wall line|line connector/,"actual wall line cable/jack"]])if(re.test(t))p.push(label);
 if(s.location.startsWith("CLINIC_"))p.push("separate modern SIP desk phone, antique unplugged, fictional dashboard");
 return p;
}

function shotPrompt(e,s,j,cfg){
 const lines=s.cues.map(c=>{if(c.speaker==="FX")return `${c.range} s — SFX: ${c.line}.`;const [who,mode]=c.speaker.split("@");const speaker=mode==="phone"?`${who}, offscreen voice through receiver (subtle phone filtering; listener mouth closed)`:mode==="room"?`${who}, offscreen room voice`:mode==="memory"?`${who}, memory voice-over`:`@${who}, visible speaker`;return `${c.range} s — ${speaker} says in native Iranian Persian: ${c.line}`}).join("\n");
 const layer=s.cast.some(x=>cfg.cast[x].kind==="object")?"Private magical object layer; no human visible or hearing objects. Keep handset/cord state; no duplicate handset.":s.cast.some(x=>cfg.cast[x].kind==="human")?"Human layer; any telephones are ordinary matching physical props, no face/limbs; no duplicate hardware.":"Insert/environment, no visible people.";
 return `Vertical 9:16, 8 seconds, cinematic stylized 3D Mytel animation. Location: ${cfg.locations[s.location].name}. ${layer} Visible cast only: ${s.cast.map(x=>"@"+x).join(", ")||"none"}.\nCamera: ${s.camera}.\nOpening at 0 s: ${s.start}\nAction in sequence: ${s.action}\nClosing at 8 s: ${s.end}\n${s.timeJump?"Editorial scope: "+s.timeJump+"\n":""}Native audio and acting targets, local clip time:\n${lines}\nUse the selected saved voices. Speak only the specified Persian dialogue; only the visible speaker articulates. Listener reacts after cause, mouth closed during remote speech. Keep the same geometry, wardrobe, lighting, axis and objects. No additional characters, dialogue, caption, music, fake logo, duplicate parts or unrelated movement.`;
}

function renderEpisode(e,cfg){
 const id=epId(e.n),cs=[...new Set(e.shots.flatMap(s=>s.cast))],os=[...new Set(e.shots.flatMap(s=>s.cues.filter(c=>c.speaker.includes("@")).map(c=>c.speaker.split("@")[0])))],ls=[...new Set(e.shots.map(s=>s.location))];
 const sections=e.shots.map((s,i)=>{
 const vs=[...new Set(s.cues.filter(c=>c.speaker!=="FX").map(c=>c.speaker.split("@")[0]))];
 return `### ${shId(i+1)} — ${i*8}–${(i+1)*8}s / ${id}_${shId(i+1)}_V4.mp4\n\n- **Environment:** \`${s.location}\` / ${cfg.locations[s.location].name}\n- **Visible references (select actual chips):** ${s.cast.map(x=>`@${x}${cfg.cast[x].file?` ([${cfg.cast[x].file}](../../../${cfg.cast[x].file}))`:" (pending approved variant)"}`).join("؛ ")||"none"}\n- **Saved voice references:** ${vs.map(x=>`${x}: ${voiceFor(x,cfg)}`).join("؛ ")||"none"}\n- **Continuity props (attach only if visible / needed):** ${propsFor(s).join("؛ ")||"fixed room props only"}\n- **Foreground telephone state:** \`${s.call}\`${s.timeJump?" — "+s.timeJump:""}\n- **Camera:** ${s.camera}\n- **Start (0s):** ${s.start}\n- **Action:** ${s.action}\n- **End (8s):** ${s.end}\n\n| Local s | Speaker/source | Exact dialogue or SFX |\n|---|---|---|\n${s.cues.map(c=>`| ${c.range} | ${c.speaker} | ${c.line.replace(/\|/g,"\\|")} |`).join("\n")}\n\n**Flow prompt (select actual references, one generation):**\n\n\`\`\`text\n${shotPrompt(e,s,i+1,cfg)}\n\`\`\`\n`;
 }).join("\n");
 return `# ${id} — ${e.title} | Director V4\n\n**وضعیت:** نسخه فعال فیلمنامه؛ کنترل ساختاری متن، نه تأیید ویدیو. دارایی‌ها، پیش‌نمایش صدا، استوری‌بورد و ویدیوی واقعی باید بررسی شوند. ۴۸ ثانیه روایت (۶ × ۸)، ۹:۱۶، پایان‌بندی اجباری دعوت به فالو + لوگو در تدوین، حداکثر ۲ ثانیه کارت پس از روایت (طبق CTA-POLICY). قبل از مصرف کردیت [گیت اجباری](../../../production/scenario-v4/QA-GATE.md).\n\n## داستان و اتصال\n- **زمان / ورود:** ${e.context}\n- **اتفاق:** ${e.story}\n- **خروج / قسمت بعد:** ${e.exit}\n\n## مراجع\n- Visible cast: ${cs.map(x=>"@"+x+(cfg.cast[x].pending?" (PENDING)":"")).join(", ")||"none"}.\n- Offscreen voices (voice-only, no remote image): ${os.map(x=>x+": "+voiceFor(x,cfg)).join("; ")||"none"}.\n- Environments: ${ls.map(x=>x+" / "+cfg.locations[x].name).join("; ")}. Verify actual assets; planned names are not proof of existence.\n- Read [asset registry](../../../production/scenario-v4/ASSETS.md) and [workflow](../../../production/scenario-v4/README.md). Timing targets below are clip-local, not guaranteed Flow controls. Use native audio with compatible Ingredients. Check every rendered clip before the next.\n\n## شش شات اجرایی\n\n${sections}\n## کنترل تحویل\n- [ ] Static preflight and actual asset/voice check; approved opening/closing blocking and 48s animatic before video credits.\n- [ ] Live budget and x1; actual clip-by-clip video/audio acceptance, including telephone state, correct speakers, native Persian, real lip sync and adjacent cuts.\n- [ ] Retiming from actual audio; assemble 48–50 s with accurate Persian subtitles, official logo only in edit, H.264/AAC; no placeholders or beep/test media.\n- [ ] Mandatory spoken follow CTA and matching Persian end-card text: «قسمت بعدی؟ پیج رو فالو کن!» Follow [CTA-POLICY](../../../production/scenario-v4/CTA-POLICY.md). Add in final editing, not as a seventh paid Flow shot. Verify the CTA is audible, no overlap with dialogue, final duration remains 48–50 s.\n- [ ] Preserve previous versions; export ${id}_FINAL_V4.mp4 and MYTEL_${id}_V4_COMPLETE.zip only after real media review.\n\nNo new video generated or approved by this document.\n`;
}

function renderOutline(ds){return "# فصل اول: الو... عشقم پشت خطه! — Director V4\n\n۳۰ قسمت، ۶ شات ۸ ثانیه‌ای در هر قسمت. ۴۸ ثانیه داستان، پایان‌بندی اجباری دعوت به فالو با کارت حداکثر ۲ ثانیه. فیلمنامه‌ها از JSON فعال ساخته می‌شوند؛ تأیید دارایی و ویدیو لازم است.\n\n"+ds.map(e=>`### ${String(e.n).padStart(2,"0")}. [${e.title}](episodes/${epId(e.n)}.md)\n\n**ورود:** ${e.context}\n\n**اتفاق:** ${e.story}\n\n**خروج:** ${e.exit}\n`).join("\n");}

function renderCSV(ds){const q=x=>'"'+String(x).replace(/"/g,'""')+'"';return "episode,title,story,cliffhanger,duration_seconds,status\n"+ds.map(e=>[e.n,e.title,e.story,e.exit,48,"v4_static_preflight_media_pending"].map(q).join(",")).join("\n")+"\n"}

function negativeTests(ds,cfg){
 const mutations=[d=>{d[0].shots[0].cues[1].range="0.1-2.0"},d=>{d[0].shots[0].cues.at(-1).speaker="Maliheh"},d=>{d[0].shots[2].call="idle>idle"},d=>{d[0].shots[0].location="UNKNOWN"},d=>{d[0].shots[0].cast.push("Zangi")},d=>{d[0].shots.pop()},d=>{d[0].shots[0].cues.at(-1).speaker="Amir@phone"}];
 return mutations.map((f,i)=>{const d=JSON.parse(JSON.stringify(ds));f(d);const x=validateEpisodes(d,cfg);return {case:i+1,rejected:!x.ok,error:x.errors[0]}});
}
const v=validateEpisodes(ds,cfg),neg=negativeTests(ds,cfg);
if(!v.ok||neg.some(x=>!x.rejected)){console.error(JSON.stringify({v,neg},null,2));process.exit(1);}
const files=ds.map(e=>[`seasons/season-01/episodes/${epId(e.n)}.md`,renderEpisode(e,cfg)]);
files.push(["seasons/season-01/season-outline.md",renderOutline(ds)],["seasons/season-01/episodes.csv",renderCSV(ds)]);
if(process.argv.includes("--render"))for(const [p,c] of files)writeFileSync(resolve(root,p),c,"utf8");
const normalizeEol=s=>s.replace(/\r\n/g,"\n");
const bad=files.filter(([p,c])=>normalizeEol(readFileSync(resolve(root,p),"utf8"))!==normalizeEol(c)).map(([p])=>p);
if(bad.length){console.error("JSON/Markdown drift",bad);process.exit(1);}
console.log(JSON.stringify({staticPreflight:"PASS",...v.stats,syncedFiles:files.length,negativeTests:neg,warning:"Static screenplay only; no media or credit authorization."},null,2));
