// ============================================================
// Dev Notes MCP Server
// A simple Model Context Protocol server that lets Claude Code
// save, list, and read developer notes as local markdown files.
// ============================================================

// --- Imports ---
// The MCP SDK gives us the building blocks to create a server.
import { Server } from "@modelcontextprotocol/sdk/server/index.js";

// StdioServerTransport lets Claude Code talk to this server
// through standard input/output (the way MCP servers communicate).
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// These schemas tell the SDK which types of requests we handle.
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Built-in Node.js modules — no installation needed.
import fs from "fs";         // File system: read, write, check files
import path from "path";     // Build file paths safely across OS
import os from "os";         // Get system info like the home directory


// ============================================================
// SETUP: Where notes will be stored
// ============================================================

// All notes are saved inside a "dev-notes" folder in your home directory.
// On Mac this will be: /Users/<yourname>/dev-notes/
const NOTES_DIR = path.join(os.homedir(), "dev-notes");

// If the folder doesn't exist yet, create it automatically.
// { recursive: true } means it won't crash if the folder already exists.
if (!fs.existsSync(NOTES_DIR)) {
  fs.mkdirSync(NOTES_DIR, { recursive: true });
}


// ============================================================
// CREATE THE SERVER
// ============================================================

// This creates the MCP server instance.
// The first argument is server metadata (name + version).
// The second argument declares what this server can do (tools).
const server = new Server(
  {
    name: "dev-notes-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {}, // This server exposes tools (as opposed to resources or prompts)
    },
  }
);


// ============================================================
// TOOL #1: list_notes
// Returns a list of all saved note titles.
// ============================================================

// TOOL #2: save_note
// Saves a markdown file with the given title and content.
// Accepts: title (string), content (string)

// TOOL #3: read_note
// Reads and returns the content of a specific note.
// Accepts: title (string)

// This handler tells Claude Code what tools are available.
// Claude will call this first to know what it can ask us to do.
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "save_note",
        description:
          "Save a developer note as a markdown file in ~/dev-notes/. " +
          "The title becomes the filename.",
        inputSchema: {
          type: "object",
          properties: {
            title: {
              type: "string",
              description: "The title of the note (used as the filename)",
            },
            content: {
              type: "string",
              description: "The markdown content to save inside the note",
            },
          },
          required: ["title", "content"], // Both fields are mandatory
        },
      },
      {
        name: "list_notes",
        description:
          "List all saved developer notes. Returns a list of note titles.",
        inputSchema: {
          type: "object",
          properties: {}, // No inputs needed — just list everything
        },
      },
      {
        name: "read_note",
        description:
          "Read the full content of a specific developer note by its title.",
        inputSchema: {
          type: "object",
          properties: {
            title: {
              type: "string",
              description: "The title of the note you want to read",
            },
          },
          required: ["title"],
        },
      },
    ],
  };
});


// ============================================================
// TOOL EXECUTION HANDLER
// This is where the actual logic runs when Claude calls a tool.
// ============================================================

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  // Pull out which tool was called and what arguments were passed
  const { name, arguments: args } = request.params;


  // ----------------------------------------------------------
  // save_note: Write a markdown file to ~/dev-notes/
  // ----------------------------------------------------------
  if (name === "save_note") {
    const { title, content } = args;

    // Turn the title into a safe filename.
    // e.g. "My API Tips!" → "my_api_tips_.md"
    // This removes characters that are invalid in filenames.
    const filename = title.replace(/[^a-z0-9]/gi, "_").toLowerCase() + ".md";
    const filepath = path.join(NOTES_DIR, filename);

    // Write the file. The note starts with a markdown H1 heading,
    // then a blank line, then the content the user provided.
    fs.writeFileSync(filepath, `# ${title}\n\n${content}`, "utf-8");

    // Return a success message back to Claude Code
    return {
      content: [
        {
          type: "text",
          text: `Note saved! File: ${filepath}`,
        },
      ],
    };
  }


  // ----------------------------------------------------------
  // list_notes: Read ~/dev-notes/ and return all .md filenames
  // ----------------------------------------------------------
  if (name === "list_notes") {
    // Get every file in the notes directory, keep only .md files
    const files = fs
      .readdirSync(NOTES_DIR)
      .filter((file) => file.endsWith(".md"));

    // If there are no notes yet, return a helpful message
    if (files.length === 0) {
      return {
        content: [
          {
            type: "text",
            text: "No notes found yet. Use save_note to create your first one!",
          },
        ],
      };
    }

    // Build a formatted list of note titles (strip the .md extension)
    const noteList = files
      .map((file) => `- ${file.replace(".md", "")}`)
      .join("\n");

    return {
      content: [
        {
          type: "text",
          text: `Your saved notes:\n\n${noteList}`,
        },
      ],
    };
  }


  // ----------------------------------------------------------
  // read_note: Find a note by title and return its contents
  // ----------------------------------------------------------
  if (name === "read_note") {
    const { title } = args;

    // Reconstruct the filename the same way save_note creates it,
    // so the lookup always matches what was saved.
    const filename = title.replace(/[^a-z0-9]/gi, "_").toLowerCase() + ".md";
    const filepath = path.join(NOTES_DIR, filename);

    // If the file doesn't exist, return a helpful error message
    if (!fs.existsSync(filepath)) {
      return {
        content: [
          {
            type: "text",
            text: `Note not found: "${title}"\n\nTip: use list_notes to see all available notes.`,
          },
        ],
      };
    }

    // Read the file and return its contents
    const noteContent = fs.readFileSync(filepath, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: noteContent,
        },
      ],
    };
  }


  // ----------------------------------------------------------
  // Fallback: unknown tool name
  // ----------------------------------------------------------
  return {
    content: [
      {
        type: "text",
        text: `Unknown tool: "${name}"`,
      },
    ],
    isError: true,
  };
});


// ============================================================
// START THE SERVER
// ============================================================

// StdioServerTransport connects the server to Claude Code
// via stdin/stdout — the standard way MCP servers communicate.
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Note: use console.error (not console.log) for server messages.
  // console.log writes to stdout, which MCP uses for data — that
  // would corrupt the communication channel.
  console.error("Dev Notes MCP server is running.");
}

// Start everything, and exit with an error code if something goes wrong
main().catch((err) => {
  console.error("Fatal server error:", err);
  process.exit(1);
});
