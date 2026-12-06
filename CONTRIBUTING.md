# Contributing

This is a personal portfolio, so it is not open to feature contributions. Issues and pull requests for bugs (broken layout, accessibility problems, typos, dependency problems) are welcome.

## Setup

Prerequisite: [Bun](https://bun.sh) >= 1.4.5.

```sh
git clone https://github.com/t-aize/portfolio.git
cd portfolio
bun install
bun run dev
```

## Before opening a pull request

Run the full check suite (format check, lint, typecheck, tests):

```sh
bun run check
```

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org), for example `fix: correct nav focus order` or `chore(deps): bump vite`.

## Conduct

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).
