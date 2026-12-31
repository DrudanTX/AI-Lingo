export function LabIllustration({kind}:{kind:'prompt'|'conversation'|'audit'}){
 return <svg className={'lab-illustration '+kind} viewBox="0 0 132 76" fill="none" aria-hidden="true">
  <g stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
   {kind==='prompt'&&<>
    <path d="M27 12h42l13 13v38H27a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5Z" fill="var(--lab-art-fill,#fff)"/>
    <path d="M69 12v10a4 4 0 0 0 4 4h9"/><path d="M35 34h34M35 42h24M35 50h30"/>
    <circle cx="95" cy="42" r="19" fill="var(--lab-art-fill,#fff)"/><path d="m87 42 6 6 12-14" strokeWidth="2.4"/>
    <path d="M10 29h8m-4-4 4 4-4 4M111 17h10m-5-5 5 5-5 5"/>
   </>}
   {kind==='conversation'&&<>
    <path d="M18 17a7 7 0 0 1 7-7h38a7 7 0 0 1 7 7v21a7 7 0 0 1-7 7H40l-11 9v-9h-4a7 7 0 0 1-7-7V17Z" fill="var(--lab-art-fill,#fff)"/>
    <path d="M28 23h31M28 31h22"/><path d="M67 35h23a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7h-9l-9 7v-7h-5a7 7 0 0 1-7-7v-8" fill="var(--lab-art-fill,#fff)"/>
    <circle cx="76" cy="48" r="1.5" fill="currentColor"/><circle cx="83" cy="48" r="1.5" fill="currentColor"/><circle cx="90" cy="48" r="1.5" fill="currentColor"/>
    <path d="M104 18h12m-6-6v12M12 59h10"/>
   </>}
   {kind==='audit'&&<>
    <path d="M27 11h49a5 5 0 0 1 5 5v43a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5V16a5 5 0 0 1 5-5Z" fill="var(--lab-art-fill,#fff)"/>
    <path d="M34 24h32M34 32h24M34 40h17M34 51h14"/>
    <circle cx="83" cy="47" r="17" fill="var(--lab-art-fill,#fff)"/><path d="m95 59 14 12" strokeWidth="3"/>
    <path d="m76 47 5 5 10-12" strokeWidth="2.2"/><path d="M99 17h13m-6-6v13M13 39h7"/>
   </>}
  </g>
 </svg>
}
