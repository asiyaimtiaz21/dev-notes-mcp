# Dev Notes MCP Server

## Description
Dev Notes MCP Server is a simple MCP server that allows AI coding tools like Claude Code to save, list, and read developer notes as local markdown files. This helps developers keep organized notes that can be accessed directly by AI tools for reference or code documentation.

## Installation
1. Clone or download this project.
2. Install dependencies:
   ```bash
   npm install

## Usage Examples

### Save a Note
Use the `save_note` tool to create a note:
- Title: "My First Note"
- Content: "This is a test note for my dev-notes MCP server"

### List Notes
Use the `list_notes` tool to see all saved notes:
- Output: `my_first_note`

### Read a Note
Use the `read_note` tool to read a note by title:
- Title: "My First Note"
- Output:
  ```markdown
  # My First Note
  This is a test note for my dev-notes MCP server

