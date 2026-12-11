# Running the engine

The engine is the plugin's own program for the numbers. It needs the free JavaScript runtime, version 18 or later, and nothing else. Cowork and Claude's code environment usually include it. It only reads the owner's no-surprises folder, and writes two files into it: the page (dashboard.html) and the morning summary (summary.md).

How to run it, in words:

- The program is the file build.mjs, in the src folder of the engine folder, inside the folder where this plugin is installed.
- Run it with the JavaScript runtime from the owner's working folder, and give it one thing: the name of the owner's folder, no-surprises.
- When the page has been saved as a private page, run it again and also give it the page's address after the word url, written with two dashes before it. The summary then ends with that address.

It prints one line with a short report: how many items, which sources are old or missing, and any file it could not read. Tell the owner about anything missing or unreadable, in plain words.

Never compute the numbers yourself instead of running it.
