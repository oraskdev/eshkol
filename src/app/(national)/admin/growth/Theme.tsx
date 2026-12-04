"use client";
import { useEffect, useState } from "react";
export function Theme() {
  const [dark,setDark]=useState(false);
  useEffect(()=>{let saved: string|null=null;try{saved=localStorage.getItem("kita-growth-theme")}catch{}
    setDark(saved ? saved==="dark" : matchMedia("(prefers-color-scheme: dark)").matches)},[]);
  useEffect(()=>{const shell=document.querySelector<HTMLElement>(".growth-workspace");if(shell)shell.dataset.theme=dark?"dark":"light"},[dark]);
  return <button type="button" aria-pressed={dark} onClick={()=>{setDark(!dark);try{localStorage.setItem("kita-growth-theme",dark?"light":"dark")}catch{}}}>תצוגה כהה</button>;
}
