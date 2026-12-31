// Title case for interface labels. Keep source values unchanged for scoring and storage.
const minor = new Set(['a','an','and','as','at','but','by','for','in','nor','of','on','or','per','the','to','via','vs','with']);
const acronyms = new Set(['AI','XP','API','PDF','TSA','ML','UI','URL','CSS','HTML','AI','GPT','LLM','NIST','UNESCO','IBM','US']);
export function titleCase(text:string):string {
  const words = [...text.matchAll(/[A-Za-z][A-Za-z0-9’']*/g)];
  let index=0;
  return text.replace(/[A-Za-z][A-Za-z0-9’']*/g,(word,offset:number)=>{
    const position=index++;
    const upper=word.toUpperCase(), lower=word.toLowerCase();
    if(acronyms.has(upper))return upper;
    // Preserve names with meaningful internal capitals, such as ChatGPT.
    if(/[a-z][A-Z]/.test(word))return word;
    const afterPunctuation=/[:—–]\s*$/.test(text.slice(0,offset));
    if(position>0 && position<words.length-1 && !afterPunctuation && minor.has(lower))return lower;
    return lower.charAt(0).toUpperCase()+lower.slice(1);
  });
}
