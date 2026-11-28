/* PHOSPHOR-9 terminal: machine "vms-1988", a VAX-11/785 running VAX/VMS V4.6.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   Same text format as the site files; see README.md. Do not type a backtick or a dollar sign
   followed by { between the two backticks below. */
Phosphor.content(String.raw`

badge:        PHOSPHOR-9
installed:    1987-09-14 09:12
user:         guest
home:         /guest
case:         ignore
shell:        dcl
unix:         no
hostname:     vaxa
login prompt: Username: 
root login:   system
root password: manager
root prompt:  "$ "
also root:    field/service
# SYSTEM and FIELD may wreck it (DELETE or SET PROTECTION of the system's own files), and it then does not come up until SET-UP's reset (wreck.js)
destroy:      yes
login failed: User authorization failure
closed door:  yes
mail notice:  You have 1 new Mail message.
offline:      %SYSTEM-F-UNREACHABLE, remote node is not currently reachable
disk full:    %SYSTEM-F-EXDISKQUOTA, disk quota exceeded

== banner ==
PHOSPHOR-9 VIDEO TERMINAL  ROM V1.07
~ line TXA2:, 9600 baud

== boot ==
>>>B/1 @400
SYSBOOT> CONTINUE @300
%% @100

   VAX/VMS Version V4.6  6-Jul-1987 17:00 @300


%%%%%%%%%%%  OPCOM   1-JAN-{year} 09:12:38.71  %%%%%%%%%%% @100
Logfile has been initialized by operator _OPA0:
Logfile is SYS$SYSROOT:[SYSMGR]OPERATOR.LOG;1 @200

%SET-I-INTSET, login interactive limit = 64, current interactive value = 0 @200
  SYSTEM       job terminated at  1-JAN-{year} 09:12:40.00 @300

== file: readme.txt ==
this is a phosphor-9 video terminal.
it is plugged into a vax, which is running the operating system that came with it.
every file here remembers its past. try dir, and notice the semicolons.

`);
