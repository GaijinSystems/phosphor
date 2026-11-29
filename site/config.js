/* Your terminal's settings. Edit freely: this file is yours.
   The example values below are CC0 (public domain); see site/LICENSE.

   One setting per line, "name: value". Lines starting with # are notes and are ignored.
   Do not type a backtick, or a dollar sign followed by {, anywhere between the two
   backticks below: either one stops the file from loading. */
Phosphor.content(String.raw`

# Words in braces that any section's text can use, filled in when the terminal starts:
#   {owner}     the first word of name: below (letters and digits, up to 8, lower case)
#   {email}     email: below
#   {hostname}  hostname: if set here, else the machine's own (most have one), else the first
#               part of the page's address, else {owner}
#   {site}      the address the page was served from (not set here); {hostname} from a file
#   {year}      the connected machine's year, from its catalog entry (examples/machines.js, or live/live.js; not set here)

# The machine behind the glass is your own, from live/live.js, else V7 (see "Making your own
# machine" in README.md). machines: lists the ones SET-UP's CONNECT offers (see
# examples/machines.js), or all of them; unset, it has no machines to connect to.
# machines: v7, bsd
machines: all

# Your name. The first word (up to 8 letters and digits, in lower case) is the owner's login, shown in ls -l,
# who and on the mail. {owner} in any section's text becomes that word.
name:      gaijin

# Browser tab title, and the name on the monitor's bezel.
title:     PHOSPHOR-9
badge:     PHOSPHOR-9

# Typing speed: 1 = normal, 1.25 = 25% faster.
speed:     1.25

# yes = everything in capitals, like an uppercase-only teletype. Without this line: no.
uppercase: no

# on = keyclicks from the first tap or keypress; off = silent until turned on in SET-UP (without this line, off).
sound:     on

# Tube effects. full: the double glow, rolling band, flicker and swaying cable. lite: the same
# look for much less drawing. auto: lite when the browser draws without a graphics chip, or draws slowly.
# Visitors can switch in SET-UP.
effects:   auto

# yes = SET-UP offers a Teletype on the V7 machine: each visitor can have the V7 machine print
# as a Teletype Model 33 would (off until they turn it on). The other machines ignore it.
teletype:  yes

# Where SET-UP's SOURCE page sends people. The licence (GNU AGPL) asks that anyone using
# a changed copy can get its source: if you change the code, point this at your copy.
source:    https://github.com/GaijinSystems/phosphor

# Switch commands off (or back on): a comma list, minus to remove. Works on the built-in
# commands, the machine's (sudo) and the games (rogue). Your own == command: == sections are SET-UP's
# pages, not commands, so this leaves them alone.
# e.g.  commands: -ping      (ping, on the machines that have it, is the only command that
# makes network requests)
commands:

# Locked files and folders in the home directory: listed, but reading one is refused
# in each machine's own words, unless you are root where there is one. Paths work
# (.trash/core); a trailing / makes a locked folder.
protected: photo01.pic, photo02.pic, secrets, .trash/core

# Files and folders in the home that are the visitor's own, as their shell startup files are: they may
# change them, remove the ones at the top of the home or in a folder named here, and add to a folder named
# here. On the Unix machines every other file the site gives is read-only.
# guest files: .plan, .trash

# What visitors change in the files (their own, and whatever root changes) is kept in their
# browser for their next visit. Without this line: yes. no = a reload puts every file back.
# persist:  no

# The coiled cable under the monitor: turns is a count (desktop: the count on a wide screen;
# turns is used on phones and wherever desktop is unset); the rest are in screen pixels.
# Values outside a sensible range are pulled back into it.
cord turns:     7
cord desktop:   13
cord width:     18
cord thickness: 3.2
cord gap:       1.8
cord straight:  7.35
cord sway:      4

`);

/* SET-UP's CONNECT: after the machines, a line apart, the developer's own website, gaijin.systems, which runs Version 7
   Unix; choosing it opens that site in this tab. */
Phosphor.connectOffer=function(list){
  return list.concat([{text:''},{id:'gaijin',name:'developer website, version 7 unix',year:1979,go:function(){location.href='https://gaijin.systems/'}}]);
};
