# Badge Planning

The rules in `lib/badges.ts` drive the profile and unlock notifications.

| Badge | Requirement |
| --- | --- |
| AI Foundations | Complete all lessons in AI Foundations, including AI Lingo |
| Practical AI | Complete all Practical AI lessons |
| Responsible AI | Complete all Responsible AI lessons |
| Goal Getter | Meet the daily learning goal once |
| Three-Day Streak | Meet the daily goal on three consecutive calendar days |
| Glossary Master | Learn every glossary term |
| Prompt Builder | Complete all three prompt fields and select Complete Prompt in the Practice Lab |
| Research Explorer | Read every Research brief and select Mark as Read |
| Tool Scout | Open every official AI tool link in the Practice Lab |
| Reference Explorer | Open an external source from the References page |

A streak counts only days when the learning-time goal is met. It remains
current through the following day until that day ends. A streak badge stays
earned after a gap. Existing daily reward records are used to migrate
previously met goals. Earlier activity-only streaks are recalculated.

Badge IDs should remain stable after release. Update the icon mapping in
`components/badge-icons.ts` and tests in `tests/badges.test.ts` when changing rules.

Lesson, glossary, and Research totals are calculated from the current content lists.
Research progress records each brief ID once. The former external-link action
does not count as reading, so earlier Research Explorer unlocks are recalculated.
