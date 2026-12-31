import {
 BookOpen, BookOpenCheck, BrainCircuit, CircleHelp, Database, FileCheck2,
 FlaskConical, GraduationCap, Layers3, MessageSquareText, Network, Scale,
 SearchCheck, ShieldCheck, Sparkles, TextCursorInput, Workflow, type LucideIcon
} from 'lucide-react';

export const moduleIcons:Record<string,LucideIcon>={
 foundations:BrainCircuit, practical:FlaskConical, responsible:ShieldCheck
};
export const moduleThemes:Record<string,string>={
 foundations:'foundation', practical:'practical', responsible:'responsible'
};
export const lessonIcons:Record<string,LucideIcon>={
 'what-is-ai':BrainCircuit,'machine-learning':Network,'how-ai-learns':Workflow,
 'generative-ai':Sparkles,algorithms:Layers3,models:Network,data:Database,
 prompts:MessageSquareText,tokens:TextCursorInput,'prompt-engineering':FlaskConical,
 'ai-for-studying':GraduationCap,'ai-for-research':BookOpen,'fact-checking':SearchCheck,
 bias:Scale,hallucinations:CircleHelp,privacy:ShieldCheck,copyright:FileCheck2,
 'academic-integrity':BookOpenCheck
};
