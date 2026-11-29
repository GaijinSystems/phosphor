/* Your terminal's words: the welcome message, the about section, the letter and your SET-UP pages.
   The example text below is CC0 (public domain); replace it with your own. See README.md
   for the full list of sections and markup. Do not type a backtick, or a dollar sign
   followed by {, anywhere between the two backticks below. */
Phosphor.content(String.raw`

# Printed after login (and kept in /etc/motd, on the Unix machines).
== welcome ==
welcome to phosphor-9.
~ the terminal's own controls are under set-up.
~ set-up's connect tries another machine.

# What SET-UP's ABOUT page shows.
== about ==
this is the demo of phosphor-9, a terminal you can put on your own website.
it is always {year} in here.
~ read your mail to find out how.

# The letter: on SET-UP's MAIL page, and in the guest's mailbox on the machines that had mail, where their own mail
# program reads it. The machine's "you have mail." shows when the guest logs in, while it is there.
#
# Write each paragraph as ONE line: the glass wraps it to fit, phones included.
#
# Project rows: name, a run of spaces, then the status or date. Pad every row to the same
# width (41 characters here) so the right-hand column lines up. On a narrow screen the run of spaces shrinks to fit.
== mail ==
welcome to phosphor-9!

this is a video terminal for your website. it is plugged into thirteen machines, from version 7 unix, vm/370, a trs-80, multics, cp/m, an apple iie and a commodore 128 to tops-20, 4.3bsd, ms-dos, vax/vms, irix and a debian server of today, and it can dial a bulletin board. type connect to change machines. you fill them with your own words.

it is plain html, css and javascript: no build step, no frameworks, no server code. copy the folder to any web server, edit the files in site/, and it is yours.

take one home:
~ tap or click a title to visit.

source code                     on github -> https://github.com/GaijinSystems/phosphor
licence                      gnu agpl v3+ -> https://github.com/GaijinSystems/phosphor/blob/main/LICENSE
gaijin systems             gaijin.systems -> https://gaijin.systems

~ no terminal should be without one!


# A page of your own in SET-UP: == command: NAME | HELP TEXT == then what it shows. f6 shows it, titled
# NAME, and the HELP page lists it with its help text (optional). It is not typed at the prompt: there
# the name is the machine's. Several names: == command: projects, proj | ... ==, the first is its title.
== command: motto | words to live by ==
keep the tube warm.

`);
