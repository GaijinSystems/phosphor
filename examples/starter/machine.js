/* PHOSPHOR-9 terminal: machine "starter", the smallest machine there is: a prompt, five commands and one file.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   Copy this folder to make your own machine (to live/ for your site's own: see README.md, "Making your own
   machine"). A machine is a few files, which its catalog entry lists in the order they load:
     machine.js    this file: its settings and its text, in the same format as the files in site/
     commands.js   what can be typed at its prompt
     shell.js      what a line typed at its prompt does (leave it out and the machine has no shell)

   The text between the two backticks below is read as the site's files are: settings first, one per line, then
   sections, each starting with a == name == line. Anything the site sets wins over what is here. Do not type a
   backtick, or a dollar sign followed by {, between the two backticks. */
Phosphor.content(String.raw`

# When the machine was set up: the clock starts from it. It must fall before the catalog's year starts, or on
# January 1, so that the clock is never earlier than the machine.
installed: 1984-01-01 09:00

# unix: no: this is not a Unix system, so the shell and the files leave out Unix's ways (subshells, owners and
# modes). Its commands are its own, in commands.js; the Unix ones (ls, cat, vi and the rest) come only with a
# machine that lists them, as V7 lists the files in its unix/ folder.
unix:      no

# login: no boots straight to the prompt; leave it out and the machine shows its login prompt and logs in by itself
# as user: (guest).
login:     no
user:      guest
home:      /home/guest
hostname:  starter

# The prompt, and what an unknown command says (%s is the word typed).
prompt:    "> "
not found: %s? type help for the commands.

# Lines on the glass before the machine starts: the terminal's own, then the machine's boot. A number after @
# on a boot line is how long to wait after it, in milliseconds.
== banner ==
PHOSPHOR-9 VIDEO TERMINAL  ROM V1.07

== boot ==
STARTER MONITOR 1.0 @300
MEMORY 64K OK @400

# A file in the visitor's home folder, which the ls and cat commands of commands.js show.
== file: readme.txt ==
this is a phosphor-9 video terminal, plugged into the starter machine.
it knows five commands: type help to see them.
everything else about it is yours to write: see examples/starter/ in the template.

`);
