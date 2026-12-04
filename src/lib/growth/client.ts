"use client";
import { readTrafficChoice } from "@/lib/site-preferences";
import type {publicSignals} from "./signals";
export function signal(kind: typeof publicSignals[number], facts:Record<string,string|number>={}){
  if(readTrafficChoice()!=="allow")return;
  void fetch("/api/growth/signal",{method:"POST",headers:{"Content-Type":"application/json"},keepalive:true,
    body:JSON.stringify({kind,path:location.pathname,...facts})}).catch(()=>{});
}
