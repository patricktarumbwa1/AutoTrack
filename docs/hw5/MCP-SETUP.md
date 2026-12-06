# MCP Setup: GitHub MCP Server

## What it enables

The GitHub MCP server gives Claude Code direct access to this repository on GitHub: reading and creating issues, pull requests, branches, and commits. Before this, Claude Code could only work with local files and git. It couldn't see or change anything on GitHub itself.

Demonstrated workflow: Claude Code read the open questions in docs/PRD.md section 12, checked GitHub for duplicate issues, proposed three issues for approval, and created them as issues #1, #2, and #3. See docs/hw5/session-logs/mcp-github-demo.txt and the screenshots in docs/hw5/screenshots/.

## How to reproduce (Windows PowerShell)

### 1. Create a fine-grained GitHub personal access token

1. Go to https://github.com/settings/personal-access-tokens/new
2. Token name: AutoTrack Claude Code MCP. Expiration: 30 days.
3. Repository access: Only select repositories -> your AutoTrack repo.
4. Repository permissions: Contents (Read-only), Issues (Read and write), Pull requests (Read and write). Leave everything else off.
5. Generate the token and copy it. GitHub only shows it once.

### 2. Store the token as a user environment variable (not in the repo)

~~~
$t = Read-Host "Paste your GitHub token"
[Environment]::SetEnvironmentVariable("GITHUB_PAT", $t, "User")
~~~

Close all PowerShell windows, open a new one, and check:

~~~
if ($env:GITHUB_PAT) { "GITHUB_PAT is set" } else { "GITHUB_PAT is missing" }
~~~

### 3. Add the server (already done in this repo)

This repo already includes .mcp.json, so this step is only needed when setting up from scratch. From the repo root:

~~~
claude mcp add --scope project --transport http github https://api.githubcopilot.com/mcp -H 'Authorization: Bearer ${GITHUB_PAT}'
~~~

The single quotes matter: they write the placeholder ${GITHUB_PAT} into .mcp.json instead of the real token. Claude Code fills in the value from the environment variable at startup.

### 4. Approve and verify

1. Run claude from the repo root.
2. When asked about the new project MCP server "github", choose "Use this MCP server" (not "all future MCP servers").
3. Run /mcp. The github server should show a checkmark and a tool count.

### 5. If you're working in a fork

GitHub turns Issues off on forks by default. Turn them on under the repo's Settings -> General -> Features -> Issues.

## Security notes

- The real token lives only in the GITHUB_PAT user environment variable. .mcp.json contains only the placeholder, so it's safe to commit.
- The token is fine-grained: one repository, minimum permissions, 30-day expiration.
- Claude Code asks for approval on every MCP tool call, so nothing is created on GitHub without confirmation.
- The project MCP server was approved individually, not with "all future servers".

## Troubleshooting

- github shows as failed in /mcp: check that GITHUB_PAT is set in the window you started claude from, and that the token hasn't expired.
- 403 or "resource not accessible" errors: the token is missing a permission, or doesn't include this repository.
- Issue creation fails in a fork: turn on Issues (step 5).