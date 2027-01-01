"use client";
import {titleCase} from '../../lib/title-case';
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search, FileText } from "lucide-react";
import { courseSources } from "../../lib/course";
import { competitionDocuments } from "../../lib/competition-documents";
import { useStudent } from "../../lib/student";
import "./sources.css";
export default function SourcesPage() {
  const {recordAchievement}=useStudent();
  const recordSource=()=>recordAchievement("reference-source");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Unit 1", "Unit 2", "Unit 3", "Unit 4"];
  useEffect(() => {
    const unit = new URLSearchParams(window.location.search).get("unit");
    const selected =
      unit === "AI Foundations"
        ? "Unit 1"
        : unit === "AI Lingo"
          ? "Unit 2"
          : unit === "Using AI"
            ? "Unit 3"
            : unit === "Responsible AI"
              ? "Unit 4"
              : "All";
    setFilter(selected);
  }, []);
  const visible = useMemo(
    () =>
      courseSources.filter((source) => {
        const text =
          `${source.title} ${source.organization} ${source.description} ${source.units.join(" ")} ${source.lessons.join(" ").replaceAll("-", " ")}`.toLowerCase();
        return (
          text.includes(query.toLowerCase()) &&
          (filter === "All" ||
            source.units.includes(filter))
        );
      }),
    [query, filter],
  );
  return (
    <>
      <h1 className="sr-only">Research &amp; Sources</h1>
      <section className="card documentation-panel">
        <h2>Competition Documents</h2>
        <div className="competition-document-grid">
          {competitionDocuments.map(doc=><article className="competition-document-slot" key={doc.title}><span className="competition-document-icon"><FileText size={20}/></span><div><h3>{titleCase(doc.title)}</h3><p>{doc.description}</p></div>{doc.href?<a className="source" href={doc.href}>View PDF <ExternalLink size={14}/></a>:<span className="document-pending">PDF To Be Added</span>}</article>)}
        </div>
        <p>See the <a className="source" href="https://www.washingtontsa.org/high-school-events/webmaster" onClick={recordSource}>Washington TSA Event Page</a> for state requirements.</p>
      </section>
      <h2 id="references" className="reference-heading">Lesson References</h2>
      <label className="source-search">
        <Search size={19} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sources, organizations, or lessons"
          aria-label="Search sources"
        />
      </label>
      <div className="source-filters">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={filter === item ? "selected" : ""}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="source-grid">
                {visible.map((source) => (
                  <article className="source-card" key={source.id}>
                    <div className="step-label">
                      {source.organization} · {source.year}
                    </div>
                    <h2>{titleCase(source.title)}</h2>
                    <p>{source.description}</p>
                    <p className="supported">
                      <b>Supports:</b>{" "}
                      {source.lessons
                        .map((id) => id.replaceAll("-", " "))
                        .join(", ")}
                    </p>
                    <a href={source.url} target="_blank" rel="noreferrer" onClick={recordSource}>
                      Visit Source <ExternalLink size={14} />
                    </a>
                  </article>
                ))}
      </div>
      {!visible.length && (
        <div className="card" style={{ marginTop: 22 }}>
          <h2>No Sources Found</h2>
          <p className="page-sub">Try another search or filter.</p>
        </div>
      )}
      <section id="site-credits" className="card" style={{ marginTop: 28 }}>
        <h2>How This Site Was Built</h2>
        <p>AI Lingo is built with Next.js and React, using TypeScript and CSS. It also uses Framer Motion and Lucide icons. These projects are distributed under open-source licenses; their authors retain copyright.</p>
        <ul>
          <li><a className="source" href="https://github.com/vercel/next.js/blob/canary/license.md" onClick={recordSource}>Next.js License</a> and <a className="source" href="https://github.com/facebook/react/blob/main/LICENSE" onClick={recordSource}>React License</a></li>
          <li><a className="source" href="https://github.com/lucide-icons/lucide/blob/main/LICENSE" onClick={recordSource}>Lucide License</a> and <a className="source" href="https://github.com/motiondivision/motion/blob/main/LICENSE.md" onClick={recordSource}>Motion License</a></li>
          <li><a className="source" href="https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt" onClick={recordSource}>TypeScript License</a></li>
        </ul>
        <p>The sequential learning path draws design inspiration from <a className="source" href="https://blog.duolingo.com/new-duolingo-home-screen-design/" onClick={recordSource}>Duolingo’s learning-path design</a>. AI Lingo is independent and is not affiliated with Duolingo. The roadmap uses Lucide icons and original CSS and SVG layout elements.</p>
        <p>Lesson references link to original publications. Listing a source does not grant permission to reproduce copyrighted material.</p>
      </section>
    </>
  );
}
