// Pure offline helper. Does not launch a browser, press keys, submit jobs or spend credits.
// Usage: node production/scenario-v4/prepare-flow-prompt.mjs EP01 SH01 <output.txt>
// To compare composer text captured BEFORE submission:
// node production/scenario-v4/prepare-flow-prompt.mjs EP01 SH01 <output.txt> --verify <captured.txt>
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
function flat(s){return s.replace(/[\r\n\u2028\u2029]+/g," ").replace(/[ \t]+/g," ").trim()}
function extract(md){const blocks=[...md.replace(/\r\n/g,"\n").matchAll(/\*\*Flow prompt \(select actual references, one generation\):\*\*\n\n```text\n([\s\S]*?)\n```/g)].map(x=>x[1]);if(blocks.length!==6)throw Error("Expected six exact V4 prompt blocks");return blocks.map(flat)}
const root=resolve(dirname(fileURLToPath(import.meta.url)),"../..");
const [episode,shot,out,flag,captured]=process.argv.slice(2);
try{
 if(!/^EP(?:0[1-9]|[12][0-9]|30)$/.test(episode||"")||!/^SH0[1-6]$/.test(shot||"")||!out||(flag!==undefined&&(flag!=="--verify"||!captured)))throw Error("Usage: EPnn SHxx <output.txt> [--verify <captured.txt>]");
 const md=readFileSync(resolve(root,"seasons/season-01/episodes",episode+".md"),"utf8");
 const prompt=extract(md)[Number(shot.slice(2))-1];
 if(!prompt||/[\r\n\u2028\u2029]/.test(prompt))throw Error("Prompt must be a nonempty single line");
 if(flag==="--verify"&&resolve(captured)===resolve(out))throw Error("Captured UI text must be a separate independently read file");
 if(flag==="--verify"&&flat(readFileSync(captured,"utf8"))!==prompt)throw Error("Composer readback differs; DO NOT GENERATE");
 mkdirSync(dirname(resolve(out)),{recursive:true});
 writeFileSync(out,prompt,"utf8"); // deliberately NO trailing newline
 console.log(JSON.stringify({episode,shot,characters:prompt.length,sha256:createHash("sha256").update(prompt,"utf8").digest("hex"),singleLine:true,readbackVerified:flag==="--verify",warning:"Offline text check only. Verify actual reference chips, cost, x1, and live job count separately. Never submit via Enter."},null,2));
}catch(e){console.error("HOLD: "+e.message);process.exit(1)}
