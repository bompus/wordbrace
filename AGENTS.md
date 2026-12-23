# Wordbrace repository guidance

This file adds to your own rules for work on this repository.

Read [docs/brief.md](docs/brief.md) for the goals and [docs/design.md](docs/design.md) for how it works. The owner
approved the design on 2026-12-23; ask before you change what it promises to users. Speed claims follow
[docs/benchmark-rules.md](docs/benchmark-rules.md).

The checks are in [CONTRIBUTING.md](CONTRIBUTING.md); run `bun run check` before committing and before landing.

The default branch is `main`.

## Landing

The maintainer lands pull requests; contributors' commits keep their author (see CONTRIBUTING.md). When you
land for the maintainer, open a pull request for the record, then fast-forward `main` to the branch head with
`git push origin <branch>:main` and delete the branch; a script that runs that fast-forward push is fine.
GitHub's merge buttons and any command that merges through GitHub (`gh pr merge`, the merge API) are off
limits, because they write the account's profile name into a history that may become public.

Commits you write on `main` carry `bompus <bompus@users.noreply.github.com>` as author and committer, set per
commit with `git -c user.name=bompus -c user.email=bompus@users.noreply.github.com commit`. To land an outside
contributor's pull request, rebase it onto `main` with that committer identity and push the result to its
branch. If you cannot push there, close the pull request with a comment naming the landing commit.

## Releases

A change users will notice gets a `CHANGELOG.md` entry under `Unreleased` in the same commit. Changelog entries
describe completed changes. Publishing, tagging, making the repository public and announcing wait for the
maintainer's go.

A release is one commit: the version in `package.json`, a dated `## <version> - <YYYY-MM-DD>` section in `CHANGELOG.md`
in place of `Unreleased`, and a README whose figures and addresses are right. The benchmark was measured with the `src/`
that ships. `bun scripts/check-release.ts v<version>` checks the version, the date, the benchmark and the addresses, and
the tests compare the text of the chart with the chart. Compare the other figures of README § Speed and § Quick start with
`docs/benchmarks.md` by hand. When the commit is on `main`, the tag `v<version>` starts the publish workflow.

## Public repository

The repository is private now and may become public with its history. Write nothing that names a private
project, private repository, local path, home directory, customer data or credential.
