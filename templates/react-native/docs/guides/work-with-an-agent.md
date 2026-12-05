# Working with an agent

`.claude/settings.json` runs `@brutalway/agent-hook` after each edit made by Claude Code: Oxlint on the edited file, plus check-repo and check-tree when a file is created, and check-doc-links (offline checks only) when a file is created or a Markdown file is edited. Errors go back to the agent, which fixes them before moving on. Every message says what to change, so the agent does not need to know the convention beforehand.

When a check looks wrong to the agent, `AGENTS.md` and the hook messages tell it to stop and offer you an issue or a pull request on [brutalway](https://github.com/Elnop/brutalway), with a draft, instead of turning the rule off. Nothing is sent before you agree.
