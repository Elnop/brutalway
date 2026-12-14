# @brutalway/check-doc-links

`check-doc-links` checks the Markdown files of the project: it fails when a relative link points to a file that does not exist, when a fragment matches no heading or anchor, when an inline-code path with a configured prefix does not exist, and when an `http` or `https` link is gone. The local checks always run, offline too; only the remote links are skipped when the machine is offline. It is fast enough for a pre-commit hook.

## Install

```sh
npm install --save-dev @brutalway/check-doc-links
```

Then run it from a script or a pre-commit hook:

```sh
check-doc-links
```

## Usage

### Skip some links

Add regular expressions under `docLinks.skip` in `package.json`:

```json
"docLinks": { "skip": ["^https://internal\\.company\\.dev/"] }
```

They are added to the default ones, so `localhost` and `example.com` stay skipped.

### Skip some targets

List under `docLinks.ignoreTargets` the targets of the offline checks that must not be reported, exactly as written in the doc: the destination of a link (`gone.md`, `docs/a.md#intro`) or the text of an inline code (`` src/generated.ts ``). They are dropped before any check:

```json
"docLinks": { "ignoreTargets": ["gone.md", "src/generated.ts"] }
```

### Check only some files

Give your own `include` or `ignore` list under `docLinks`. A list given for `include` or `ignore` replaces its default.

## Reference

### What fails and what does not

Each link is requested with `HEAD`, then with `GET` when the server refuses `HEAD`, redirects followed, 10 seconds at most, 8 at a time.

- A `404`, a `410` or a domain that does not exist fails the check, with the doc, the line and the link.
- A `401`, `403`, `429`, a `5xx`, a timeout or a lost connection prints a warning and does not fail.
- A link that answered is not requested again for 24 hours. The cache is `node_modules/.cache/check-doc-links.json`.
- Before requesting anything, it tries `https://registry.npmjs.org/`. Without an answer within 3 seconds, it prints how many links it did not check and exits with 0.

A relative link to a file or a folder that does not exist fails the check, with the doc, the line and the link. The target is resolved from the folder of the file that holds the link, or from the root of the project when it starts with `/`. A query is ignored, a folder counts, and links with a scheme (`https:`, `mailto:`) or starting with `//` are not relative. This part runs offline.

A fragment of a link to the same file or to a Markdown file of the project must match a heading or an HTML anchor (`<a id="...">` or `<a name="...">`) of the target. Headings are slugged as GitHub does, so repeated headings get `-1`, `-2` and so on, and the comparison ignores case and decodes percent-encoding. A target that is not a Markdown file, or that does not exist (already reported as a missing file), is not checked for fragments. This part runs offline.

An inline-code path that starts with one of the `docLinks.pathPrefixes` must exist in the project, resolved from its root: `` `src/a.ts` `` fails when `src/a.ts` is missing. A suffix starting at the first `:` or `#` is dropped (`` `src/a.ts:12` ``, `` `src/a.ts#L3` ``), a folder counts, and the prefix alone is not a path. A value with whitespace, or with one of `* ? { } < > [ ] $` or `...`, is a pattern and is not checked, and neither is a path in a fenced code block. A path that states a convention rather than a file is written as a pattern, such as `` `dir/*.ts` `` or `` `dir/<feature>/X.test.ts` ``, and is skipped. The list is empty by default, which turns this check off. This part runs offline.

With `--local`, only the offline checks run (relative links, fragments, inline-code paths): no link is requested and the registry is not tried.

### Keep the violations of an existing project

On a project with many missing links, the first run prints a lot. Write the current local findings to `.check-doc-links-known-violations.json` and commit it:

```sh
npx check-doc-links --write-known-violations
```

check-doc-links then skips the findings listed in that file, which it reads from the current folder. Each entry names the rule, the Markdown file and the number of findings of that rule in it:

```json
[
  { "rule": "broken-link", "path": "README.md", "count": 2 },
  { "rule": "missing-path", "path": "docs/setup.md", "count": 1 }
]
```

An entry stays known while the same rule fires in the same file with a count no higher than the one written. A third missing link in `README.md` reports all three lines of that rule and file. check-doc-links also fails on an entry whose rule no longer fires in its file, and on a count higher than the current one, such as 2 written when 1 is left: the list has to follow each fix. Only the local findings are recorded, a dead external link never is.

After a fix, `--shrink-known-violations` updates the file: it deletes the entries that no longer happen and lowers the counts that went down, then runs the check. It never adds an entry or raises a count.

```sh
npx check-doc-links --shrink-known-violations
```

The rules are `broken-link` (a relative link to a missing file), `broken-fragment` (a fragment that matches no heading or anchor) and `missing-path` (an inline-code path with a configured prefix that does not exist). `--write-known-violations` and `--shrink-known-violations` cannot be used together. With `--local`, the known violations are applied too.

### Links checked without the network

- `https://www.npmjs.com/package/<name>` is requested from `registry.npmjs.org`, since npmjs.com answers `403` to robots. A package of the project itself, the root `package.json` or one of its workspaces, is not requested at all: its page does not exist until it is published.
- A link to a file of this repository on GitHub (`https://github.com/<owner>/<repo>/blob/main/<path>`, or `tree`, on `main`, `master` or `HEAD`) is checked on disk, the repository being the `origin` remote. A file added in the same commit passes, and one that was moved fails before the push.

### Options

| Option    | Effect |
| --------- | ------ |
| `--local` | runs only the checks that need no network |
| `--write-known-violations` | writes the current local findings to `.check-doc-links-known-violations.json`, without any request |
| `--shrink-known-violations` | removes the fixed entries of that file and lowers its counts, then runs the check |

### Settings

Under `docLinks` in `package.json`:

| Setting   | Default                                                                                     |
| --------- | ------------------------------------------------------------------------------------------- |
| `include` | `["**/*.md"]`                                                                               |
| `ignore`  | `["**/node_modules/**", "**/dist/**", "**/CHANGELOG.md"]`                                   |
| `skip`    | links to `localhost`, `127.0.0.1` and `example.com`, `.org`, `.net`, as regular expressions |
| `pathPrefixes` | `[]`, the prefixes (`["src/", "docs/"]`) of the inline-code paths that must exist |
| `ignoreTargets` | `[]`, the link destinations and inline-code texts, as written, that the offline checks skip |

## Why

A link in a doc can die without any commit: a package gets renamed on npm, a repository moves, an article goes offline.

A `401`, `403`, `429` or `5xx` only warns because many sites answer robots that way (Medium sends `403`), and a site that is down for an hour is not a broken link.
