// Both children use the existing Render service. Restart a failed radar without interrupting HTTP traffic.
import {spawn} from "node:child_process";
const web=spawn("node",["node_modules/next/dist/bin/next","start"],{stdio:"inherit"});
let radar,stopping=false;
function startRadar(){
 radar=spawn("node",["--import","tsx","scripts/editorial/runner.ts"],{stdio:"inherit"});
 radar.once("exit",()=>{if(!stopping)setTimeout(startRadar,15000).unref();});
}
if(process.env.KITA_RADAR_ENABLED!=="off")startRadar();
for(const signal of ["SIGTERM","SIGINT"])process.on(signal,()=>{stopping=true;radar?.kill(signal);web.kill(signal);});
web.once("exit",(code)=>{stopping=true;radar?.kill("SIGTERM");process.exitCode=code??1;});
