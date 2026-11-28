// V4 fail-closed review/metadata gate. Does NOT watch media or certify the review.
// Node 18+ and ffprobe. No network or generation; does not consume credits.
import {readFileSync,writeFileSync,existsSync,statSync,mkdirSync} from "node:fs";
import {resolve,dirname,relative,isAbsolute} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
function normalizeFA(s){return String(s||"").normalize("NFKC").replace(/[\u064B-\u065F\u0670\u200C\u200D\u200E\u200F\u202A-\u202E]/g,"").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/ۀ/g,"ه").replace(/[\s\p{P}\p{S}]/gu,"")}

function reviewErrors(review,shot,episode,id){
 const errors=[],checks=["visualReview","audioReview","lipSyncReview","continuityReview","phoneMechanicsReview","timingReview","placeholderReview"];
 if(review.episode!==episode||review.shot!==id||review.revision!=="V4")errors.push("wrong episode/shot/revision");
 if(review.accepted!==true||checks.some(k=>review[k]!=="PASS"))errors.push("missing real review PASS");
 if(typeof review.reviewEvidence!=="string"||!review.reviewEvidence.trim()||typeof review.reviewerCapability!=="string"||!review.reviewerCapability.trim())errors.push("missing reviewer/evidence");
 if(typeof review.flowAssetId!=="string"||!review.flowAssetId.trim()||typeof review.model!=="string"||!review.model.trim()||typeof review.sourceResolution!=="string"||!review.sourceResolution.trim())errors.push("missing real production metadata");
 if(review.observedCallIn!==shot.call.split(">")[0]||review.observedCallOut!==shot.call.split(">")[1])errors.push("observed call state mismatch");
 if(!/^[a-f0-9]{64}$/i.test(review.sha256||""))errors.push("invalid source SHA-256");
 const trim=review.trim;
 if(!trim||!Number.isFinite(trim.start)||!Number.isFinite(trim.end)||trim.start<0||trim.end-trim.start<7.5||trim.end-trim.start>8.5)errors.push("invalid accepted trim");
 const expected=shot.cues.filter(c=>c.speaker!=="FX"),actual=review.actualDialogue;
 if(!Array.isArray(actual)||actual.length!==expected.length){errors.push("actual dialogue count mismatch");return errors;}
 let last=trim?.start??0;
 for(let i=0;i<actual.length;i++){const a=actual[i],e=expected[i];if(a.speaker!==e.speaker||normalizeFA(a.heard)!==normalizeFA(e.line))errors.push("wrong speaker or words at dialogue "+(i+1));if(!Number.isFinite(a.start)||!Number.isFinite(a.end)||a.start<last||a.end<=a.start||a.end>(trim?.end??0))errors.push("invalid actual timing at dialogue "+(i+1));last=a.end;}
 return errors;
}

function formatSrt(t){const ms=Math.round(t*1000),p=x=>String(x).padStart(2,"0");return `${p(Math.floor(ms/3600000))}:${p(Math.floor(ms/60000)%60)}:${p(Math.floor(ms/1000)%60)},${String(ms%1000).padStart(3,"0")}`}
const home=dirname(fileURLToPath(import.meta.url));
const [episode,workArg,mode]=process.argv.slice(2);
if(!/^EP(?:0[1-9]|[12][0-9]|30)$/.test(episode||"")||!workArg){console.error("Usage: node production/scenario-v4/media-gate.mjs EP01 <working-dir> [--preflight]");process.exit(1)}
const work=resolve(workArg);
const err=m=>{throw Error(m)};
const read=p=>JSON.parse(readFileSync(p,"utf8"));
function local(path){if(typeof path!=="string"||!path.trim()||isAbsolute(path))err("Expected relative evidence path");const q=resolve(work,path),rel=relative(work,q);if(rel.startsWith("..")||isAbsolute(rel))err("Evidence outside working directory");if(!existsSync(q)||!statSync(q).isFile()||statSync(q).size===0)err("Missing/empty evidence: "+path);return q}
function hash(p){return createHash("sha256").update(readFileSync(p)).digest("hex")}
function probe(p){return JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-show_format","-of","json",p],{encoding:"utf8",maxBuffer:1024*1024}))}
try{
 const data=["episodes-01-10.json","episodes-11-20.json","episodes-21-30.json"].flatMap(p=>read(resolve(home,p)));
 const e=data.find(x=>"EP"+String(x.n).padStart(2,"0")===episode);if(!e)err("Episode missing");
 const pre=read(local("preflight_V4.json"));
 if(pre.episode!==episode||pre.revision!=="V4")err("Wrong preflight scope");
 for(const k of ["G0","G1","G2","G3"]){const g=pre[k];if(g?.status!=="PASS"||!Array.isArray(g.evidence)||!g.evidence.length)err(k+" not passed");g.evidence.forEach(local)}
 const p=pre.settings;
 if(!p||p.aspect!=="9:16"||p.duration!==8||p.outputs!==1||p.nativeAudio!==true||typeof p.model!=="string"||!p.model.trim()||typeof p.resolution!=="string"||!p.resolution.trim())err("Preflight settings invalid");
 const budget=pre.budget;
 if(!budget||!Array.isArray(budget.shotCosts)||budget.shotCosts.length!==6||budget.shotCosts.some(x=>!Number.isFinite(x)||x<0)||!Number.isFinite(budget.authorizedTotal)||budget.authorizedTotal<budget.shotCosts.reduce((a,b)=>a+b,0))err("Budget plan invalid");
 if(mode==="--preflight"){console.log("PREFLIGHT RECORD PASS — still verify live cost/settings/available credits before each shot. Evidence records only.");process.exit(0)}
 const records=[],cues=[];let offset=0;
 for(let i=0;i<6;i++){
  const id="SH"+String(i+1).padStart(2,"0"),r=read(local("qa/"+id+"_V4.json")),s=e.shots[i];
  const problems=reviewErrors(r,s,episode,id);if(problems.length)err(id+": "+problems.join("; "));
  const name=episode+"_"+id+"_V4.mp4",expectedPath="source_clips/"+name;
  if(r.sourceFile!==expectedPath)err(id+" incorrect V4 filename/path");
  const p=local(expectedPath);if(hash(p)!==r.sha256.toLowerCase())err(id+" source hash mismatch");
  local(r.openingFrame);local(r.closingFrame);local(r.audioEvidence);
  const info=probe(p),v=info.streams.find(x=>x.codec_type==="video"),a=info.streams.find(x=>x.codec_type==="audio"),duration=Number(info.format.duration);
  if(!v||!a||!Number.isFinite(duration)||!v.height||Math.abs(v.width/v.height-9/16)>0.025)err(id+" lacks vertical video/audio");
  if(r.trim.end>duration+0.03)err(id+" trim outside actual source");
  for(const c of r.actualDialogue)cues.push({shot:id,speaker:c.speaker,start:offset+c.start-r.trim.start,end:offset+c.end-r.trim.start,text:c.heard});
  const used=r.trim.end-r.trim.start;
  records.push({shot:id,sourceFile:r.sourceFile,sha256:r.sha256,flowAssetId:r.flowAssetId,model:r.model,sourceResolution:r.sourceResolution,trim:r.trim,actualDuration:duration,used,creditsCharged:r.creditsCharged??null});
  offset+=used;
 }
 if(offset<47.8||offset>48.4)err("Story duration must be ~48s; actual "+offset.toFixed(3));
 mkdirSync(resolve(work,"qa"),{recursive:true});
 const payload={episode,revision:"V4",storyDuration:offset,cues,records,warning:"Review-record + metadata gate only; full final viewing/listening still required."};
 writeFileSync(resolve(work,"qa",episode+"_APPROVED_EDIT_V4.json"),JSON.stringify(payload,null,2)+"\n","utf8");
 writeFileSync(resolve(work,episode+"_SUBTITLES_V4.srt"),cues.map((c,i)=>String(i+1)+"\n"+formatSrt(c.start)+" --> "+formatSrt(c.end)+"\n"+c.text+"\n").join("\n"),"utf8");
 console.log("SIX CLIP RECORDS PASS — actual V4 edit list and subtitles written; not final release approval.");
}catch(e){console.error("HOLD: "+e.message);process.exit(1)}
