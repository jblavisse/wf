# Workflowy CLI

> Fast terminal-based workflows for Workflowy power users

A command-line interface for managing Workflowy nodes using the official API. Create, update, search, and organize your notes without leaving the terminal.

---

**⚠️ STATUS: IN DEVELOPMENT**

This project is currently under active development. The features and commands described below represent the **vision and roadmap** for v1.0.

**What exists now:**
- Project structure and documentation
- Architecture design and specifications
- User stories and technical planning

**Coming soon:**
- Core implementation
- CLI commands
- API integration
- Testing suite

Star/watch this repo to follow progress!

---

## Why?

Workflowy's web interface requires browser navigation, mouse interactions, and context switching. For developers and terminal users, this friction slows down rapid note-taking, automation, and scripting workflows.

**wf** brings Workflowy to your terminal with:
- Sub-second node operations
- Filesystem-like navigation (`cd`, `pwd`)
- Visual tree output with completion indicators
- JSON output for scripts and automation

## Vision

The following sections describe the planned functionality for v1.0.

## Installation _(Coming Soon)_

```bash
npm install -g wf
```

Verify installation:
```bash
wf --version
```

## Quick Start _(Planned Features)_

```bash
# Configure API key (first time)
wf config

# Create a node
wf create "Meeting notes"

# View hierarchy as tree
wf tree

# Search for nodes
wf search "meeting"

# Navigate and work in context
wf cd <node-id>
wf create "Agenda item"
wf list
```

## Core Features

### ✅ CRUD Operations
Full create, read, update, delete support for Workflowy nodes

### 🧭 Context Navigation
Navigate hierarchy like a filesystem with `cd`, `pwd`, `..`

### 🌲 Tree Visualization
Beautiful ASCII trees with visual indicators:
- ✓ Completed tasks
- ☐ TODO items
- • Bullets
- # Headers (h1/h2/h3)

### 🔍 Search & Filter
Find nodes by text, completion status, or layout mode

### 🤖 Scriptable Output
JSON output mode (`--json`) for automation and integration

## Usage

### Authentication

Set API key via environment variable:
```bash
export WORKFLOWY_API_KEY="your-api-key"
```

Or use interactive setup:
```bash
wf config
```

API key stored in `~/.wfrc`

### Create Nodes

```bash
# Create at root
wf create "Task name"

# Create with parent
wf create "Subtask" --parent <parent-id>

# Create TODO item
wf create "Buy milk" --layout todo

# Create with note
wf create "Project" --note "Implementation details"

# Position control
wf create "Urgent" --position top
```

### Navigate & List

```bash
# Set current context
wf cd <node-id>

# Go to root
wf cd ~

# Go up one level
wf cd ..

# Show current location
wf pwd

# List children in current context
wf list

# List specific node's children
wf list <node-id>

# Tree view from root
wf tree

# Tree view from specific node
wf tree <node-id>
```

### Update & Complete

```bash
# Update text
wf update <id> --name "New text"

# Update note
wf update <id> --note "New details"

# Move node
wf update <id> --parent <new-parent-id>

# Change layout
wf update <id> --layout todo

# Mark complete
wf complete <id>

# Mark incomplete
wf uncomplete <id>
```

### Search

```bash
# Search by text
wf search "query"

# Search in subtree
wf search "query" --parent <id>

# Filter by completion
wf search --completed
wf search --incomplete

# Filter by layout
wf search --layout todo

# Case-sensitive search
wf search "Query" --case-sensitive
```

### Delete

```bash
# Delete with confirmation
wf delete <id>

# Force delete (skip confirmation)
wf delete <id> --force
```

## Configuration

### Environment Variables
- `WORKFLOWY_API_KEY` - API authentication key

### Config File
`~/.wfrc` stores API key and preferences

### Context State
`~/.wf-context` stores current navigation context

## Examples

**Quick capture workflow:**
```bash
wf create "Research AI tools"
wf create "Draft proposal" --layout todo
wf create "Review PR #123" --layout todo
```

**Task management:**
```bash
# See all incomplete TODOs
wf search --layout todo --incomplete

# Complete a task
wf complete <task-id>

# Verify completion
wf search --layout todo --completed
```

**Scripting with JSON output:**
```bash
# Get all incomplete tasks as JSON
wf search --layout todo --incomplete --json | jq '.[] | .name'

# Export tree structure
wf tree --json > backup.json
```

## Tech Stack

- **Runtime**: Node.js 24.x (LTS)
- **Language**: TypeScript 5.9
- **CLI Framework**: Commander.js 14
- **HTTP Client**: Axios
- **Terminal Colors**: Chalk
- **Tree Rendering**: treeify

## Development

### Current Status

This project is in the planning/design phase. Documentation, architecture, and specifications are complete.

### Setup

```bash
git clone https://github.com/jblavisse/wf.git
cd wf
pnpm install
```

### Roadmap

- [ ] Core TypeScript setup (tsconfig, build tooling)
- [ ] API client implementation (Axios + Workflowy API)
- [ ] Commander.js command structure
- [ ] CRUD operations (create, read, update, delete)
- [ ] Context navigation system
- [ ] Tree visualization with treeify
- [ ] Search & filter functionality
- [ ] Testing suite (unit, integration, E2E)
- [ ] Error handling & validation
- [ ] npm package publishing

## License

MIT

---

Built with ❤️ for Workflowy power users
