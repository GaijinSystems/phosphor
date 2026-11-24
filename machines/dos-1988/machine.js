/* PHOSPHOR-9 terminal: machine "dos-1988", an IBM PC/AT clone running MS-DOS 3.30 (1987), its
   console on a serial line through CTTY, which is why it can talk to this terminal at all.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   Same text format as the site files; see README.md. Do not type a backtick or a dollar sign
   followed by { between the two backticks below.
   The banner: the BIOS's memory count and the line the terminal is on. MS-DOS 3.30 shows its heading only when there
   is no AUTOEXEC.BAT, and this one's CTTY COM1 brings nothing down the line but the prompt (commands.js, dos) */
Phosphor.content(String.raw`

badge:     PHOSPHOR-9
installed: 1987-07-24 00:00
user:      guest
home:      /
case:      ignore
shell:     dos
unix:      no
login:     no
hostname:  pc
not found: Bad command or file name
disk full: Insufficient disk space
offline:   no modem detected.
destroy:   yes

== banner ==
640K OK
~ on serial line com1, 9600 baud

== file: readme.txt ==
this is a phosphor-9 video terminal.
it is plugged into the serial port of a pc.
ctty com1 is the only thing holding this together.

`);
