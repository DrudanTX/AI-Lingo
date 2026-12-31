export function ResearchSourceLink({url,label}:{url:string;label:string}){
 return <a className="source" href={url} target="_blank" rel="noreferrer">{label} ↗</a>;
}
