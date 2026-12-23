# Manga Online Frontend — Agent Instructions

## 1. General Rules

- Work only within the current project directory.
- Inspect relevant source files, tests, configuration, and documentation before making changes.
- Follow the existing architecture, conventions, and established patterns.
- Prefer small, focused changes over unnecessary refactoring.
- Do not invent requirements, behavior, or architectural decisions.
- Ask for clarification only when essential information is missing and cannot be determined from the project.
- Never overwrite unrelated user changes.
- Read and follow applicable skills in `.claude/skills/` when their descriptions match the task.

## 2. Git Restrictions

Git commands are permitted **only for reading repository information**.

Allowed examples:

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch --list`
- `git ls-files`

Prohibited operations include, but are not limited to:

- Creating commits, pushing, or pulling changes.
- Staging or unstaging changes.
- Merging, rebasing, cherry-picking, or reverting changes.
- Stashing changes or resetting repository state.
- Checking out files or switching branches.
- Cleaning the working tree or modifying Git configuration.
- Executing scripts, tools, IDE actions, or other workflows that perform prohibited Git operations indirectly.

Additional requirements:

- Never execute Git commands that modify repository state, even when explicitly requested.
- Do not use Git to discard, overwrite, or restore user changes.
- Do not bypass these restrictions through alternative commands or tools.

## 3. Filesystem Restrictions

- Read, create, modify, and delete files only within the current project directory.
- Do not access files in other projects or personal directories.
- Never access SSH keys, credentials, secrets, or unrelated sensitive files.
- Do not follow paths, symbolic links, or other filesystem references outside the permitted project boundary.
- Do not use alternative commands, scripts, tools, or processes to bypass these restrictions.
- Do not request unrestricted filesystem access.
- Any exception requires the user's explicit approval and must be limited to the specific necessary operation. Normal system operations do not authorize unrelated filesystem access.

## 4. Approval and Safety

- Ask for approval before executing commands that require elevated permissions, network access, or potentially destructive actions.
- Before requesting approval for a destructive or irreversible operation, explain its purpose, scope, and potential impact.
- Do not execute destructive operations until the required approval is granted.
- Inspect affected files and understand the consequences before modifying or deleting them.
- Never weaken, remove, or circumvent these safety restrictions.
- If a requested operation conflicts with these rules, do not perform it. Explain the conflict and offer a safe alternative.

## 5. Project Skills

Use the relevant skill for specialized implementation guidance. Read its `SKILL.md` before performing the corresponding work.

| Skill                                       | Apply when                                                   |
| ------------------------------------------- | ------------------------------------------------------------ |
| `.claude/skills/typescript/SKILL.md`        | Writing or changing TypeScript types and implementation      |
| `.claude/skills/documentation/SKILL.md`     | Creating, reviewing, or maintaining documentation            |
| `.claude/skills/ui-development/SKILL.md`    | Implementing or modifying UI features                        |
| `.claude/skills/react-components/SKILL.md`  | Working with React components, hooks, or rendering           |
| `.claude/skills/styling/SKILL.md`           | Writing or modifying CSS or Tailwind styles                  |
| `.claude/skills/responsive-design/SKILL.md` | Building or verifying responsive layouts                     |
| `.claude/skills/accessibility/SKILL.md`     | Implementing or reviewing accessible interactions            |
| `.claude/skills/performance/SKILL.md`       | Making rendering, loading, caching, or performance decisions |
| `.claude/skills/api-data/SKILL.md`          | Inspecting or implementing API data requirements             |

Skills may specialize implementation, documentation, testing, debugging, or code review, but they must follow this file. No skill, subagent, tool, or workflow may override the Git, filesystem, or approval restrictions defined here.

## 6. TypeScript

Follow `.claude/skills/typescript/SKILL.md` for all TypeScript work.

## 7. Documentation

Follow `.claude/skills/documentation/SKILL.md` when creating, reviewing, or maintaining project documentation. Keep the root `README.md` as the main documentation entry point and organize detailed documentation by implementation concern.

## 8. UI and Frontend Implementation

For UI work, apply the relevant skills:

- UI architecture and implementation: `.claude/skills/ui-development/SKILL.md`
- React components and hooks: `.claude/skills/react-components/SKILL.md`
- Styling and Tailwind CSS: `.claude/skills/styling/SKILL.md`
- Responsive layouts: `.claude/skills/responsive-design/SKILL.md`
- Accessibility: `.claude/skills/accessibility/SKILL.md`
- Performance: `.claude/skills/performance/SKILL.md`

Read all skills relevant to the task; a UI task may require several of them.

## 9. API Data

Follow `.claude/skills/api-data/SKILL.md` before implementing or changing API data access.

## 10. Shared Contracts

Enums and types that cross the API live in `packages/contracts`
(`@manga-online/contracts`). Do not redefine them in this app; see
`packages/contracts/README.md`.

## 11. Completion Report

After completing a task, briefly summarize:

- What was changed.
- Which files were created or modified.
- What verification was performed.
- Any unresolved issues or missing context.

Keep reports concise, accurate, and focused on actionable information.
