What I Built: 

I built a Dev Notes MCP Server, which is a simple server that lets AI coding tools like Claude Code save, list, and read developer notes as markdown files. The server has three tools: save_note to create a note, list_notes to view all saved notes, and read_note to read the content of a note by its title. This server helps developers organize their notes and makes them accessible to AI tools directly.

How Claude Helped:
Claude Code was extremely helpful in writing and structuring my server. I used it to generate the index.js code for the server with proper handling of file reading and writing. I also used Claude to create the README and usage examples, which made documenting the project much easier. Finally, Claude helped me with troubleshooting errors in the MCP configuration and suggested absolute paths to make sure the tools would connect properly!

My Debugging Journey:
I ran into a few issues while setting up the server. At first, my tools did not appear in Claude Code because I used a relative path instead of the full path to index.js. I fixed this by updating the MCP configuration with the absolute path. Another small issue was saving files on macOS, where I had to make sure the directories had the right permissions. Testing each of the tools individually did help me see what the problem was and fix it.

How MCP Works:
The MCP (model context protocol) is something that kets AI toold communicate with external servers. In this project, my server acts as an MCP server which listens for commands from claude and returns the results like they are saved notes. This lets different AI tools use the same server without have to rewrite.

What I Would Do Differently:

If I built this again, I would add more tools, like a delete_note or update_note and even add ways to handle errors like for duplicate titles. I could also make sure that the structure of the project is easier to add new tools to.
