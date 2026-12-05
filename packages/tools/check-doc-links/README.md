# @brutalway/check-doc-links

`check-doc-links` requests every `http` and `https` link of the Markdown files of the project and fails when one of them is gone, or when a relative link points to a file that does not exist. It is fast enough for a pre-commit hook, and does nothing when the machine is offline.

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

An inline-code path that starts with one of the `docLinks.pathPrefixes` must exist in the project, resolved from its root: `` `src/a.ts` `` fails when `src/a.ts` is missing. A suffix starting at the first `:` or `#` is dropped (`` `src/a.ts:12` ``, `` `src/a.ts#L3` ``), a folder counts, and the prefix alone is not a path. A value with whitespace, or with one of `* ? { } < > [ ] $` or `...`, is a pattern and is not checked, and neither is a path in a fenced code block. The list is empty by default, which turns this check off. This part runs offline.

With `--local`, only the offline checks run (relative links, fragments, inline-code paths): no link is requested and the registry is not tried.

### Links checked without the network

- `https://www.npmjs.com/package/<name>` is requested from `registry.npmjs.org`, since npmjs.com answers `403` to robots. A package of the project itself, the root `package.json` or one of its workspaces, is not requested at all: its page does not exist until it is published.
- A link to a file of this repository on GitHub (`https://github.com/<owner>/<repo>/blob/main/<path>`, or `tree`, on `main`, `master` or `HEAD`) is checked on disk, the repository being the `origin` remote. A file added in the same commit passes, and one that was moved fails before the push.

### Options

| Option    | Effect |
| --------- | ------ |
| `--local` | runs only the checks that need no network |

### Settings

Under `docLinks` in `package.json`:

| Setting   | Default                                                                                     |
| --------- | ------------------------------------------------------------------------------------------- |
| `include` | `["**/*.md"]`                                                                               |
| `ignore`  | `["**/node_modules/**", "**/dist/**", "**/CHANGELOG.md"]`                                   |
| `skip`    | links to `localhost`, `127.0.0.1` and `example.com`, `.org`, `.net`, as regular expressions |
| `pathPrefixes` | `[]`, the prefixes (`["src/", "docs/"]`) of the inline-code paths that must exist |

## Why

A link in a doc can die without any commit: a package gets renamed on npm, a repository moves, an article goes offline.

A `401`, `403`, `429` or `5xx` only warns because many sites answer robots that way (Medium sends `403`), and a site that is down for an hour is not a broken link.
