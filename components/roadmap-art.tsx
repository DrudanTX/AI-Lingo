/** Original vector illustrations for the three learning units. */
export function UnitArtwork({unit}:{unit:number}){
 return <svg className="roadmap-unit-art" viewBox="0 0 110 64" fill="none" aria-hidden="true">
  <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
   {unit===0&&<g transform="translate(5 0) scale(.9 1)">
    <rect x="4" y="17" width="25" height="30" rx="5" fill="var(--art-fill)"/>
    <path d="M10 25h13m-13 6h9m-9 6h13"/>
    <path d="M30 32h9m-4-4 4 4-4 4"/>
    <rect x="42" y="11" width="28" height="42" rx="6" fill="var(--art-fill)"/>
    <path d="M49 21h14m-14 8h14m-14 8h14M49 45h9"/>
    <path d="M71 32h9m-4-4 4 4-4 4"/>
    <rect x="82" y="17" width="24" height="30" rx="5" fill="var(--art-fill)"/>
    <path d="m88 32 5 5 8-10" strokeWidth="2.2"/>
   </g>}
   {unit===1&&<>
    <rect x="22" y="12" width="66" height="40" rx="7" fill="var(--art-fill)"/>
    <path d="M22 22h66M30 17h1m5 0h1m5 0h1M32 32h24m-24 7h37m-37 7h18"/>
    <path d="m76 34 11 8-7 1-3 7-1-16Z" fill="white"/>
    <path d="M14 31v9m80-28 5-5m-2 12h7"/>
   </>}
   {unit===2&&<>
    <path d="M55 8 82 18v15c0 13-11 22-27 28-16-6-27-15-27-28V18L55 8Z" fill="var(--art-fill)"/>
    <path d="M55 15 75 23v10c0 9-7 16-20 22-13-6-20-13-20-22V23l20-8Z"/>
    <path d="m44 33 8 8 15-17" strokeWidth="2.5"/>
    <path d="M18 23v12m-6-6h12m66 11 6 6m0-6-6 6"/>
   </>}
  </g>
 </svg>
}
export function TrackOrnament({side}:{side:'left'|'right'}){
 return <svg className={'roadmap-ornament '+side} viewBox="0 0 92 132" fill="none" aria-hidden="true">
  <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
   {side==='left'?<>
    <path d="M4 19h20l13 13h28l16 16v18M4 35h15l13 13h22l12 12v24l15 15h7M4 53h12l11 11v24l16 16h22l13 13h10"/>
    <circle cx="4" cy="19" r="3" fill="white"/><circle cx="81" cy="66" r="3" fill="white"/>
    <circle cx="4" cy="53" r="3" fill="white"/><circle cx="88" cy="117" r="3" fill="white"/>
   </>:<>
    <ellipse cx="46" cy="64" rx="34" ry="19" transform="rotate(-32 46 64)"/>
    <ellipse cx="46" cy="64" rx="34" ry="19" transform="rotate(32 46 64)"/>
    <path d="m46 53 11 11-11 11-11-11 11-11Z" fill="white"/>
    <circle cx="18" cy="48" r="3" fill="white"/><circle cx="74" cy="48" r="3" fill="white"/>
    <circle cx="46" cy="84" r="3" fill="white"/>
   </>}
  </g>
 </svg>
}

export function DetailArtwork(){
 return <svg className="roadmap-detail-art" viewBox="0 0 120 54" fill="none" aria-hidden="true">
  <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
   <path d="M2 38h19l12-12h18l12 12h22l15-15h18M4 25h13l12-12h29l12 12h17l12-12h18"/>
   <path d="m53 26 7-7 7 7-7 7-7-7Z" fill="white"/>
   <circle cx="3" cy="38" r="2.5" fill="white"/><circle cx="117" cy="23" r="2.5" fill="white"/>
   <circle cx="4" cy="25" r="2.5" fill="white"/><circle cx="117" cy="13" r="2.5" fill="white"/>
  </g>
 </svg>
}
