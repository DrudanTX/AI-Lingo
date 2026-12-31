"use client";
import {titleCase} from '../../lib/title-case';
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { courseSources } from "../../lib/course";
import { competitionDocuments } from "../../lib/competition-documents";
import { useStudent } from "../../lib/student";
export default function SourcesPage() {
  const {recordAchievement}=useStudent();
  const recordSource=()=>recordAchievement("reference-source");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<string | null>("Unit 1");
  const filters = ["All", "Unit 1", "Unit 2", "Unit 3", "Unit 4", "Research"];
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
    setOpen(selected === "All" ? "Unit 1" : selected);
  }, []);
  const visible = useMemo(
    () =>
      courseSources.filter((source) => {
        const text =
          `${source.title} ${source.organization} ${source.description} ${source.units.join(" ")} ${source.lessons.join(" ").replaceAll("-", " ")}`.toLowerCase();
        return (
          text.includes(query.toLowerCase()) &&
          (filter === "All" ||
            filter === "Research" ||
            source.units.includes(filter))
        );
      }),
    [query, filter],
  );
  const units = ["Unit 1", "Unit 2", "Unit 3", "Unit 4"];
  return (
    <>
      <h1 className="sr-only">References &amp; Copyright</h1>
      <section className="card documentation-panel">
        <h2>Competition Documentation</h2>
        <p>Completed documents are linked below when available.</p>
        <ul>
          {competitionDocuments.map(doc=><li key={doc.title}><b>{doc.title}</b> · {doc.description} · {doc.href?<a className="source" href={doc.href}>View Document</a>:<span>Pending team upload</span>}</li>)}
        </ul>
        <p>See the <a className="source" href="https://www.washingtontsa.org/high-school-events/webmaster" onClick={recordSource}>Washington TSA Event Page</a> for state requirements.</p>
      </section>
      <h2 className="reference-heading">Research and Lesson Sources</h2>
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
            onClick={() => { setFilter(item); setOpen(item === "All" || item === "Research" ? null : item); }}
            className={filter === item ? "selected" : ""}
          >
            {item}
          </button>
        ))}
      </div>
      {filter !== "Research" && units.map((unit) => {
        const unitSources = visible.filter((source) =>
          source.units.includes(unit),
        );
        if (!unitSources.length) return null;
        return (
          <section className="source-unit" key={unit}>
            <button
              className="source-unit-head"
              onClick={() => setOpen(open === unit ? null : unit)}
              aria-expanded={open === unit}
            >
              <span>{unit} Sources</span>
              <b>{open === unit ? "−" : "+"}</b>
            </button>
            {(open === unit || (filter === "All" && (!!query || open === null))) && (
              <div className="source-grid">
                {unitSources.map((source) => (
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
            )}
          </section>
        );
      })}
      {filter === "Research" && (
        <section className="source-unit">
          <div className="source-unit-head">
            <span>Research Sources</span>
          </div>
          <div className="source-grid">
            {visible.map((source) => (
              <article className="source-card" key={source.id}>
                <div className="step-label">
                  {source.organization} · {source.year}
                </div>
                <h2>{titleCase(source.title)}</h2>
                <p>{source.description}</p>
                <a href={source.url} target="_blank" rel="noreferrer" onClick={recordSource}>
                  Visit Source <ExternalLink size={14} />
                </a>
              </article>
            ))}
          </div>
        </section>
      )}
      {!visible.length && (
        <div className="card" style={{ marginTop: 22 }}>
          <h2>No Sources Found</h2>
          <p className="page-sub">Try another search or filter.</p>
        </div>
      )}
      <section className="card" style={{ marginTop: 28 }}>
        <h2>Additional Research References</h2>
        <p>The Research Center also refers to these resources:</p>
        <ul>
          <li><a className="source" href="https://www.nist.gov/itl/ai-risk-management-framework" onClick={recordSource}>NIST: AI Risk Management Framework</a></li>
          <li><a className="source" href="https://www.unesco.org/en/artificial-intelligence/recommendation-ethics" onClick={recordSource}>UNESCO: Recommendation on the Ethics of Artificial Intelligence</a></li>
          <li><a className="source" href="https://aiindex.stanford.edu/report/" onClick={recordSource}>Stanford HAI: AI Index Report</a></li>
        </ul>
      </section>
      <section className="card" style={{ marginTop: 16 }}>
        <h2>How This Site Was Built</h2>
        <p>AI Lingo is built with Next.js and React, using TypeScript and CSS. It also uses Framer Motion and Lucide icons. These projects are distributed under open-source licenses; their authors retain copyright.</p>
        <ul>
          <li><a className="source" href="https://github.com/vercel/next.js/blob/canary/license.md" onClick={recordSource}>Next.js License</a> and <a className="source" href="https://github.com/facebook/react/blob/main/LICENSE" onClick={recordSource}>React License</a></li>
          <li><a className="source" href="https://github.com/lucide-icons/lucide/blob/main/LICENSE" onClick={recordSource}>Lucide License</a> and <a className="source" href="https://github.com/motiondivision/motion/blob/main/LICENSE.md" onClick={recordSource}>Motion License</a></li>
          <li><a className="source" href="https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt" onClick={recordSource}>TypeScript License</a></li>
        </ul>
        <p>The sequential learning path draws design inspiration from <a className="source" href="https://blog.duolingo.com/new-duolingo-home-screen-design/" onClick={recordSource}>Duolingo’s learning-path design</a>. AI Lingo is independent and is not affiliated with Duolingo. The roadmap uses Lucide icons and original CSS and SVG layout elements.</p>
        <p>Research sources are linked for readers to consult. Source listings do not by themselves establish permission to reproduce copyrighted material.</p>
      </section>
    </>
  );
}
