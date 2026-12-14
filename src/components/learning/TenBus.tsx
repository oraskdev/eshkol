import { trips } from "@/lib/learning/ten-bus";

const navy = "#173651";

function Passenger({ rabbit }: { rabbit: boolean }) {
  const coat = rabbit ? "#fff9f0" : "#ff9557";
  return <g fill={coat} stroke={navy} strokeWidth="1.8" strokeLinejoin="round">
    {rabbit ? [-1,1].map(side => (
      <g key={side} transform={`rotate(${side*12} 0 4)`}>
        <ellipse cx={side*6} cy="-12" rx="4.8" ry="13" />
        <ellipse cx={side*6} cy="-13" rx="2" ry="8" fill="#f9889a" stroke="none" />
      </g>
    )) : <path d="M-17 1 L-17 -17 L-6 -10 H6 L17 -17 V1Z" />}
    <ellipse rx="17.5" ry="14" cy="3" />
    {!rabbit && <path d="M-5 -9v4 M0 -10v6 M5 -9v4" stroke="#ad431c" strokeLinecap="round" />}
    <g fill={navy} stroke="none">
      <circle cx="-7" cy="2" r="2.2"/><circle cx="7" cy="2" r="2.2"/>
      <path d="M-2 5h4L0 8Z"/>
      <ellipse cx="-12" cy="7" rx="3" ry="1.8" fill="#ff7881"/>
      <ellipse cx="12" cy="7" rx="3" ry="1.8" fill="#ff7881"/>
    </g>
    <path d="M-5 8 Q-2 12 0 8 Q2 12 5 8" fill="none" strokeWidth="1.3"/>
  </g>;
}

export function TenBus({ index, choice }: { index: number; choice: number }) {
  const { aboard } = trips[index];
  const total = aboard + choice;
  return <svg className="art-svg" viewBox="0 0 444 232">
    <rect width="444" height="232" rx="18" fill="#c6efff"/>
    <circle cx="402" cy="35" r="21" fill="#ffd25c"/>
    <path fill="#fff" d="M18 37a13 13 0 0 1 14-14 19 19 0 0 1 36 0 12 12 0 0 1 13 14Z M200 27a9 9 0 0 1 10-10 14 14 0 0 1 27 0 11 11 0 0 1 13 10Z"/>
    <path fill="#72ca9c" d="M0 125 Q60 33 154 126 T351 123 Q397 75 444 86V203H0Z"/>
    <path fill="#43637c" d="M0 185H444V214Q444 232 426 232H18Q0 232 0 214Z"/>
    <path stroke="white" strokeDasharray="24 18" strokeWidth="4" d="M0 219H444"/>
    <path fill="#ffbf34" stroke={navy} strokeWidth="4" d="M16 187V65Q16 43 38 43H309Q329 43 337 70L356 142V187Z"/>
    <path d="M298 61H314Q321 61 325 78L339 132H298Z" fill="#2b6380" stroke={navy} strokeWidth="3"/>
    <path d="M307 66L326 128H317L299 66Z" fill="#76b4ca"/>
    <path d="M17 166H354" stroke="#ee684a" strokeWidth="10"/>
    <rect x="338" y="149" width="17" height="13" rx="5" fill="white" stroke={navy} strokeWidth="2"/>
    <rect x="9" y="179" width="354" height="12" rx="6" fill={navy}/>
    {[69,294].map(x=><g key={x}><circle cx={x} cy="185" r="24" fill={navy}/><circle cx={x} cy="185" r="12" fill="#c3e5f2"/><circle cx={x} cy="185" r="5" fill={navy}/></g>)}
    {Array.from({ length:10 },(_,i)=>(
      <g key={i} transform={`translate(${263-i%5*52} ${81+Math.floor(i/5)*51})`}>
        <rect x="-23" y="-26" width="46" height="46" rx="9" stroke={navy} strokeWidth="2" fill={i < total ? "#327588" : "#fffae6"}/>
        {i < total ? <Passenger rabbit={i>=aboard}/> :
          <rect x="-16" y="-19" width="32" height="32" fill="none" stroke="#82601f" strokeWidth="2" strokeDasharray="5 4" rx="6"/>}
      </g>
    ))}
    <path stroke={navy} strokeWidth="5" d="M405 83V184"/>
    <circle cx="405" cy="79" r="21" fill="white" stroke="#b03352" strokeWidth="5"/>
    <text x="405" y="87" textAnchor="middle" fontWeight="800" fontSize="23" fill={navy}>10</text>
    {Array.from({length:Math.max(0,total-10)},(_,i)=>
      <g key={i} transform={`translate(${383+i*39} 168)`}><Passenger rabbit/></g>)}
  </svg>;
}
