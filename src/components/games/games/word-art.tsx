// Pictures for the English word game, drawn in code. Shared garden pictures come from ./art.
import { GardenPicture } from "./art";

const OWN: Record<string, React.ReactNode> = {
  cat: (<g><path d="M16 22 14 8l11 8M48 22l2-14-11 8" fill="#ff8a3d" stroke="#231942" strokeWidth="2" strokeLinejoin="round" /><circle cx="32" cy="32" r="18" fill="#ff8a3d" stroke="#231942" strokeWidth="2" /><circle cx="25" cy="30" r="2.5" fill="#231942" /><circle cx="39" cy="30" r="2.5" fill="#231942" /><path d="M30 36h4l-2 2Z" fill="#ff5fa2" /><path d="M14 36h10M14 40h10M40 36h10M40 40h10" stroke="#231942" strokeWidth="1.2" /></g>),
  dog: (<g><ellipse cx="16" cy="30" rx="7" ry="13" fill="#8b5a2b" /><ellipse cx="48" cy="30" rx="7" ry="13" fill="#8b5a2b" /><circle cx="32" cy="32" r="17" fill="#d9a066" stroke="#231942" strokeWidth="2" /><circle cx="26" cy="29" r="2.5" fill="#231942" /><circle cx="38" cy="29" r="2.5" fill="#231942" /><ellipse cx="32" cy="38" rx="5" ry="3.5" fill="#231942" /><path d="M32 41v5" stroke="#231942" strokeWidth="2" /></g>),
  bird: (<g><ellipse cx="30" cy="36" rx="18" ry="13" fill="#35b8ff" stroke="#231942" strokeWidth="2" /><circle cx="44" cy="24" r="9" fill="#35b8ff" stroke="#231942" strokeWidth="2" /><path d="m52 24 9 3-9 3Z" fill="#ffc531" /><circle cx="46" cy="22" r="2" fill="#231942" /><path d="M14 32q10-10 20 2" fill="#1d6fa5" /><path d="M26 49v7M34 49v7" stroke="#ff8a3d" strokeWidth="2" /></g>),
  moon: (<path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8Z" fill="#ffe27a" stroke="#d99a00" strokeWidth="2" />),
  car: (<g><path d="M6 40v-8l8-2 8-10h20l10 10 6 2v8Z" fill="#e53935" stroke="#231942" strokeWidth="2" strokeLinejoin="round" /><path d="M25 22h7v8H18ZM36 22h5l7 8H36Z" fill="#cfe9ff" /><circle cx="18" cy="42" r="6" fill="#231942" /><circle cx="46" cy="42" r="6" fill="#231942" /></g>),
  book: (<g><path d="M8 14q12-4 24 2v36q-12-6-24-2Z" fill="#7c3aed" stroke="#231942" strokeWidth="2" /><path d="M56 14q-12-4-24 2v36q12-6 24-2Z" fill="#a78bfa" stroke="#231942" strokeWidth="2" /><path d="M14 24q8-2 14 1M14 32q8-2 14 1M36 25q6-3 14-1M36 33q6-3 14-1" stroke="#fff" strokeWidth="1.5" fill="none" /></g>),
  bus: (<g><rect x="6" y="14" width="52" height="30" rx="5" fill="#ffc531" stroke="#231942" strokeWidth="2" /><path d="M10 18h10v10H10zM23 18h10v10H23zM36 18h10v10H36zM49 18h6v20h-6z" fill="#cfe9ff" /><circle cx="18" cy="46" r="5" fill="#231942" /><circle cx="46" cy="46" r="5" fill="#231942" /></g>),
  cup: (<g><path d="M14 18h30l-4 32H18Z" fill="#ff5fa2" stroke="#231942" strokeWidth="2" /><path d="M44 24q12 0 10 10t-12 6" fill="none" stroke="#231942" strokeWidth="3" /><path d="M24 8q-3 4 0 8M32 6q-3 4 0 8" stroke="#9a95b5" strokeWidth="2" fill="none" /></g>),
  cake: (<g><rect x="10" y="30" width="44" height="22" rx="3" fill="#ffd1e6" stroke="#231942" strokeWidth="2" /><path d="M10 34q5 6 11 0t11 0 11 0 11 0" fill="#ff5fa2" /><rect x="30" y="16" width="4" height="14" fill="#35b8ff" /><path d="M32 8q4 4 0 8-4-4 0-8Z" fill="#ff8a3d" /></g>),
  banana: (<path d="M10 20q4 30 36 30 10 0 12-6-24 2-34-26Z" fill="#ffe27a" stroke="#b08400" strokeWidth="2" strokeLinejoin="round" />),
  key: (<g><circle cx="18" cy="32" r="11" fill="none" stroke="#d99a00" strokeWidth="5" /><path d="M29 32h28M48 32v8M54 32v6" stroke="#d99a00" strokeWidth="5" /></g>),
  bed: (<g><rect x="6" y="30" width="52" height="12" rx="2" fill="#35b8ff" stroke="#231942" strokeWidth="2" /><rect x="6" y="18" width="6" height="34" fill="#8b5a2b" /><rect x="52" y="26" width="6" height="26" fill="#8b5a2b" /><rect x="14" y="24" width="14" height="8" rx="3" fill="#fff" stroke="#231942" strokeWidth="1.5" /></g>),
  chair: (<g><path d="M18 8v48M18 32h28v24M18 32V8" stroke="#8b5a2b" strokeWidth="5" fill="none" /><rect x="16" y="28" width="32" height="6" fill="#c48a4a" /><path d="M18 14h10" stroke="#c48a4a" strokeWidth="4" /></g>),
  hat: (<g><path d="M18 40V20q0-8 14-8t14 8v20Z" fill="#231942" /><rect x="6" y="38" width="52" height="8" rx="4" fill="#231942" /><rect x="18" y="32" width="28" height="5" fill="#e53935" /></g>),
  egg: (<path d="M32 8c-11 0-18 18-18 28a18 18 0 0 0 36 0C50 26 43 8 32 8Z" fill="#fff8e8" stroke="#b08400" strokeWidth="2" />),
  shoe: (<g><path d="M6 36q2-14 14-14l8 6q14 4 26 4 6 0 6 8v6H6Z" fill="#e53935" stroke="#231942" strokeWidth="2" /><path d="M6 44h54" stroke="#fff" strokeWidth="3" /><path d="M24 28l4 4M28 26l4 4" stroke="#fff" strokeWidth="1.5" /></g>),
};

export function WordPicture({ word }: { word: string }) {
  if (OWN[word]) return <svg viewBox="0 0 64 64" aria-hidden="true">{OWN[word]}</svg>;
  return <GardenPicture name={word} />;
}
