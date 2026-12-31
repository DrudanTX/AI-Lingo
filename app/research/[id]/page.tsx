import {titleCase} from '../../../lib/title-case';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {research} from '../../../lib/data';
import {ResearchSourceLink} from '../../../components/research-source-link';
import {ResearchReadControl} from '../../../components/research-read-control';
const examples:Record<string,{question:string;example:string;practice:string}>={
 fundamentals:{question:'How can we tell whether a model learned a useful pattern?',example:'A plant classifier trained on sunny photos may struggle with pictures taken in shade. Test it on new images from both settings.',practice:'What new examples would you collect before trusting the classifier?'},
 generative:{question:'How should a student review generated content?',example:'A generated history summary may include a plausible date. Compare the date with the assigned text and revise the summary.',practice:'Which sentence in a draft would you verify first, and where?'},
 education:{question:'When does AI support independent learning?',example:'A student asks for practice questions, answers them without looking and checks explanations against class notes.',practice:'Design a practice request that leaves the actual solving to you.'},
 tools:{question:'Which tool fits the task and school policy?',example:'A source-discovery tool can suggest articles. Open each article and check its author, date and evidence before citing it.',practice:'What data would you avoid entering into a public tool?'},
 ethics:{question:'Who could be affected by an AI decision?',example:'A school club uses an image classifier that performs poorly on low-light photos. Test different lighting conditions and give users a way to report errors.',practice:'Who should be able to challenge an incorrect result?'},
 society:{question:'How can readers evaluate AI-generated media?',example:'A circulating image may lack a reliable origin. Look for the original publication and independent reporting before sharing it.',practice:'What evidence would change your confidence in the image?'}
};
export default async function Brief({params}:{params:Promise<{id:string}>}){
 const {id}=await params; const article=research.find(a=>a.id===id); if(!article)notFound();
 const e=examples[id];
 return <article className="card article-detail"><Link className="btn secondary" href="/research">← Back to Research</Link>
 <h1 style={{marginTop:20}} className="page-title">{titleCase(article.title)}</h1><p className="page-sub">{article.summary}</p>
 {e&&<><h2>Research Question</h2><p>{e.question}</p></>}<h2>What to Know</h2><p>{article.body}</p>
 {e&&<div className="example-box"><b>Classroom example</b><p>{e.example}</p></div>}
 <h2>Key Takeaways</h2><ul>{article.takeaways.map(t=><li key={t}>{t}</li>)}</ul>
 {e&&<div className="key-idea"><b>Try it yourself</b><p>{e.practice}</p></div>}
 <h2>Source</h2><ResearchSourceLink url={article.source.url} label={article.source.label}/>
 <ResearchReadControl id={article.id}/>
 <p><Link className="source" href="/lab">Explore the Practice Lab →</Link></p>
 </article>
}
