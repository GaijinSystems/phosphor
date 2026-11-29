# PHOSPHOR-9

A 1979 video terminal for your website. Visitors land at a glowing green screen with a
coiled cable, log in as `guest`, and poke around a small Version 7 Unix machine: `ls`,
`cat`, `mail`, `man`, `who`, `ps`, a few secrets. You fill it with your own words. Twelve more
machines can be plugged in, from an IBM mainframe, Multics, a TRS-80, an Apple IIe and a Commodore 128 to a Debian server of today, and a dial-up bulletin board too; most of them come with [their games](GAMES.md).
They are examples: a starter machine shows how to make your own, which then runs in V7's place.
[Try the live demo](https://phosphor.gaijin.systems/).

Plain HTML, CSS and JavaScript. The terminal needs no build step, no frameworks, no server code,
and no requests to anyone else's servers. A few optional files for the Debian machine (groff, the
manual pages, NetHack and others) are built from source with podman (from 2.0.0, each release's zip has
them built in); see [Building](#building).

## Quick start

1. Download or clone this repository.
2. Open `index.html` in a browser. Double-clicking it works; no web server is needed.
3. Edit the files in `site/`, reload, repeat.
4. Copy the whole folder to any web server. It works at a domain's root or in a
   subfolder (`example.com/terminal/`), because every path is relative.

## What goes where

```
index.html            the page; lists the files to load. Edit only the <title>
                      (shown before the script runs; "title:" in config.js wins after).
site/                 YOURS: everything you are meant to change
  config.js           settings: your name, email, speed, sound, locked files
  content.js          the welcome message, the about section, the letter, your commands
  home.js             the visitor's home folder: files, folders, hidden things
  theme.css           colours (optional)
  CUSTOMIZE.md        every example and placeholder line above, to replace (not loaded)
live/                 YOURS, optional: your own machine, which then runs instead of V7
  live.js             registers it: Phosphor.machines({...}), as in examples/machines.js
examples/             the example machines: machines.js lists them, one folder for each
  machines.js         the catalog: each machine's name, year, folder and files
  v7-1979/            one machine (the default):
    shell.js            its shell: what a typed line does (a copy of the one the examples share)
    machine.js          its settings and text: self-test, boot log, dmesg, ps
    fs.js               its system folders and files
    commands.js         commands of its own (not every machine has one; V7's loads when first run, through later.js)
    later.js            loaded at start: names what loads when first run (its games, with their manual pages,
                        and on some machines bigger programs too)
    v7.css              how its glass shows bold, underline, reverse and blink (some machines)
    games/              the games themselves, one file each
    wreck.js            how it is wrecked, and what its start does then (most machines; see Wrecking a machine)
    unix/               its Unix commands (ls, cat, ed, mail, ps, grep and the rest, a few
                        per file, the same on V7, 4.3BSD, IRIX and Linux; vi.js on all but V7, ed.js on all but Linux, csh.js on 4.3BSD and IRIX
                        only), and unix.js, the helpers its Unix programs load (diff, pr, more,
                        the manual pages; not on Linux)
tools/                copies.sh: the copies of shared code, and how they differ (see Copies below)
engine/               the terminal itself; you should not need to touch it
  phosphor.css
  phosphor.js
  export.js           SET-UP's FILES key: the visitor's files, downloaded
```

`index.html` loads the engine, SET-UP's FILES key, the catalog of example machines and
your site; the engine then looks for `live/live.js` and loads the chosen machine. Anything you set wins
over the machine.

## What loads when

1. **The page.** `index.html` loads the engine,
   SET-UP's FILES key (`engine/export.js`), the catalog (`examples/machines.js`) and your `site/`
   files. No machine yet.
2. **Your machine, if there is one.** The engine tries `live/live.js`. If it is not there, nothing
   is said; if it is there and registers no machine (or a stray `` ` `` or `${` stops it loading), a
   line on the glass says so.
3. **The machine.** The engine picks one (see [Choosing machines](#choosing-machines)): the one
   `?machine=` in the address asks for (one `machines:` offers, or any machine when it is unset), else yours from `live/`, else the catalog's default (V7,
   marked `default:true`), else the oldest. It loads the files its catalog entry lists, in the order
   listed: usually its shell (`shell.js`) first; on the Unix machines, their Unix commands (`unix/files.js` and the
   rest) next; then usually `later.js`, where there is one (it names the games and the programs that load when first
   run, and holds their manual pages), then its settings and text (`machine.js`), its commands (`commands.js`) and its
   file tree (`fs.js`), in whichever order that machine's entry gives, and last, on most machines, `wreck.js`.
   SET-UP's CONNECT to `bsd` reloads the page with `?machine=bsd`, so each machine starts from cold and
   nothing of the last one is left behind (an entry of a site's `connectOffer` with a `go()` of its own runs that
   instead; see [SET-UP and the power button](#set-up-and-the-power-button)).
4. **A game.** A game's own files load the first time someone runs it, and then stay for the
   visit. Until then, on 4.3BSD, `ls /usr/games`, `man rogue` and `which rogue` already work, and a visitor
   who never plays downloads none of it. If a game's file fails to arrive, the program says
   it cannot execute (on VMS, that the image could not be activated; on TOPS-20, that the program
   could not be loaded) and the prompt comes back;
   Ctrl-C stops the wait.

## Writing content

The files `site/config.js`, `content.js` and `home.js` look like JavaScript, but you only ever edit the text between the
two backticks:

```
Phosphor.content(String.raw`

name:  operator

== welcome ==
welcome to {site}.

`);
```

This is what lets `index.html` work when opened straight from your disk. It costs you two
things you cannot type inside the backticks: a backtick (`` ` ``), and a dollar sign
followed by `{`. If either slips in, that file stops loading and the terminal says so on
the screen when it starts.

### Settings

At the top of a file, before its first `== section ==`, one per line:

| Setting | What it does |
|---|---|
| `name:` | Your name. The first word (up to 8 letters and digits, in lower case) is the owner's login, shown in `ls -l`, `who` and on the mail. |
| `email:` | Your address. `{email}` in any section's text becomes this. |
| `title:` | The browser tab title. |
| `badge:` | The name on the monitor's bezel (desktop only). |
| `speed:` | Typing speed. `1` is normal, `1.25` is 25% faster; from `0.1` to `10`. |
| `uppercase:` | `yes` prints everything in capitals, like an uppercase-only teletype; `no` does not. Without this line, `no`. |
| `prompt:` | The shell prompt, normally `$ `. Use quotes to keep a trailing space: `prompt: "% "`. It replaces the prompt on V7, 4.3BSD, VMS and the starter machine (and a machine of your own made from it); the other machines make their own. |
| `sound:` | `on`: keyclicks from the first tap or keypress. `off`: silent until the visitor turns them on in [SET-UP](#set-up-and-the-power-button); their browser remembers. Without this line, `off`. |
| `teletype:` | `yes` offers visitors of the V7 machine a Teletype Model 33 instead of the video terminal, on SET-UP's Teletype row (off until they turn it on, and their browser remembers): paper speed, capitals only and its sounds; see [Version 7 Unix](#version-7-unix). The other machines ignore it. Without this line, `no`. |
| `effects:` | `auto` (the default), `full` or `lite`; see [Looks](#looks). A visitor's own choice in SET-UP wins in their browser. |
| `source:` | Where SET-UP's SOURCE page points. Must start with `http://` or `https://`. See [Licence](#licence). |
| `commands:` | Switch commands off or on: `commands: -ping, -sudo`. Works on the shared Unix commands, the machine's (`-sudo`) and the games (`-rogue`); see [Switching a game off](#switching-a-game-off). Without the `-`, it switches back on one the machine has switched off (`commands: vi`). Your own `== command: ==` sections are SET-UP's pages, not commands, so it does not touch them: delete one to remove it. |
| `protected:` | Locked files and folders: listed (by `ls`, `DIR` and the like), but they will not open, and each machine says so in its own words: `cat: can't open secrets` on V7, `secrets: Permission denied` on 4.3BSD, `cat: secrets: Permission denied` on Debian, `-RMS-E-PRV` on VMS, `Access denied` on MS-DOS. Paths work (`.trash/core`); a trailing `/` makes a locked folder. |
| `guest files:` | Files and folders in the home that are the guest's own: `guest files: .plan, .trash`. On the Unix machines they belong to the guest, with ordinary modes (`-rw-r--r--`): the guest can change them and `chmod` them, and add to a folder named here (which covers everything in it); what they change is kept like the rest of their files (see [Saves](#saves)). One named at the top of the home, and anything under a folder named here, the guest can also rename or remove. One named inside a folder that stays the site owner's (`notes/todo`) the guest can change but not rename or remove, since that folder is not theirs, as on Unix. A locked file stays the site owner's, even in one of these folders. The shell startup files (`.profile`, `.bashrc`, `.cshrc` and so on) are the guest's already. Unset, everything else the site gives is the site owner's and read-only; see [Commands](#commands). |
| `persist:` | `yes` (the default) keeps what visitors do to the files in their browser, so their next visit finds it; see [Saves](#saves). `no`: a reload puts every file back as the site gave it. |
| `machines:` | The machines SET-UP's CONNECT offers: `machines: v7, bsd`, or `machines: all`. The machine that runs is your own (`live/`), else V7; it is always on the list. Unset, CONNECT says there are no machines to connect to. See [Choosing machines](#choosing-machines). (`machine:`, which chose the machine before 2.0, is gone; a line still setting it is reported on the glass.) |
| `hostname:` | The machine's name. Most machines have their own (VMS's `vaxa`, IRIX's `crimson`); V7, 4.3BSD, Debian, the C128 and the bulletin board take it from your domain (`example.com` becomes `example`, cut to 8 characters). Set here, it is the name on every machine. |
| `domain:` | The machine's domain, if it has one: its full name is then `hostname.domain`, as its `/etc/hosts` and Debian's `hostname -f` and `hostname -d` show it. Empty by default. |
| `root password:` | The password of the privileged account on each machine that has one (`root`, and VMS's SYSTEM, TOPS-20's OPERATOR, VM/370's MAINT and Multics's Repair), in place of the one in its `machine.js`; the places where each machine's administrator left the password lying about give yours instead. On the bulletin board, see [The bulletin board](#the-bulletin-board). |
| `destroy:` | Visitors can wreck the machines as the real ones could be wrecked (see [Wrecking a machine](#wrecking-a-machine)). The example machines that can be wrecked turn it on (their `machine.js` says `destroy: yes`); `destroy: no` turns it off on every machine. |
| `cord turns:` `cord desktop:` `cord width:` `cord thickness:` `cord gap:` `cord straight:` `cord sway:` | The coiled cable under the monitor: `turns` is a count, and `desktop` is the count on a wide screen (`turns` is used on phones, and wherever `desktop` is unset); the rest are in screen pixels. Values outside a sensible range are pulled back into it. |

A machine's year lives in its catalog entry (`examples/machines.js`, or `live/live.js`), and `{year}` in any text follows it.
There is no `fill:` setting: fill is the visitor's choice, in SET-UP, and their browser remembers it (`phosphor-9/fill`);
commands are switched off with `commands:`. The
machine sets a few more (`installed:`, `user:`, `homes:`, `case:`, `offline:`, `destroy:`, and the `guest files:` it
ships), and most set their own `hostname:` and `badge:`; you can override those too. `case:` is `sensitive`, where
`FILE` and `file` differ, as on Unix, or `ignore`, where they are the same, as on DOS.

### Sections

A line like `== welcome ==` starts a section; the lines after it are printed as written.

| Section | What it is |
|---|---|
| `== welcome ==` | Printed after login (also `/etc/motd`, on the Unix machines). |
| `== about ==` | SET-UP's ABOUT page (no about file; the C128's disk also has an `ABOUT` program that prints it). |
| `== mail ==` | The letter: SET-UP's MAIL page, and the guest's mail on the machines that had mail, delivered into their mailbox as their own mailer wrote it (see [Commands](#commands)). `you have mail.`, in the machine's words, shows when the guest logs in, while it is there. |
| `== file: NAME ==` | A file in the home folder. `NAME` may be a path (`notes/todo`); folders are made as needed. A name starting with a dot is hidden (`ls -a`). A path starting with `/` goes anywhere. |
| `== dir: NAME ==` | An empty folder. |
| `== command: NAME \| HELP ==` | A page of your own in [SET-UP](#set-up-and-the-power-button): f6 shows it, titled with its name, and the HELP page (f1) lists it with its help text. The help text is optional. It is not a command: typed at a machine's prompt, the name gets whatever that machine makes of it (`source` is csh's and bash's own command, `source: not found` on V7). `NAME, OTHER` gives it two names; the first is its title. The bulletin board also shows the ones with help text among its bulletins. |
| `== man: NAME ==` | The description part of a manual page. Replaces a built-in page or adds a new one. |
| `== boot ==` | A machine coming up after power-on, a line at a time; `text @300` waits 300 ms after the line. |
| `== boot: ID ==` | The boot for the machines named, by the ids `machines:` and `?machine=` use: `== boot: linux, bsd ==`. On those machines it is used in place of a plain `== boot ==`, whichever comes first in the file. An id that no machine has is reported on screen at start. |
| `== aliases ==` | Shortcuts, one per line: `ll = ls -l`, or `cl = clear ; ls`. Only useful on a machine whose shell had aliases; the 1979 machine has none. |
| `== board ==` | The bulletin board's settings, one per line: `name:` (Afterglow BBS), `number:` (555-0142), `sysop:` ({owner}), `node:` (1, the node number in the box a caller sees first) and `password:` (the sysop's; unset, the one in `bbs.js`, or on the bulletin board machine your `root password:`). Unset, the defaults in brackets. |

### Inside a section

| You write | You get |
|---|---|
| `~ text` | dim green |
| `! text` | red |
| `~~text~~` | ~~struck through~~, anywhere in a line |
| `text -> https://example.com` | the whole line is a link (also `mailto:`; nothing else is accepted) |
| `{site}` `{hostname}` `{owner}` `{email}` `{year}` | filled in when the terminal starts; `{year}` follows the machine, so use it rather than writing a year |
| `# note` | a note to yourself, not printed |

Blank lines and leading spaces are kept. **Write each paragraph as one line**: the glass
wraps long lines to fit its width, phones included, so line breaks typed into the middle
of a paragraph look ragged on a small screen.

### The project list in the letter

A line in `== mail ==` with a run of two or more spaces in the middle is a *project row*:
name, spaces, status or date. Pad every row to the same width so the right-hand column
lines up (`~~` marks are not printed and do not count). On a screen too narrow for the
rows, the run of spaces shrinks, down to two, until each row fits. Project rows also get
a little extra space between them.

The example letter dates a project twice: the real date struck through, then the same day in the
machine's own year (`~~2025-06-01~~ {year}-06-01`), so each machine seems to have had it in its own
time. On a machine that keeps the visitor's own time (the Debian server), a struck date followed by a
`{year}` date shows only the real date, not struck, in the same column.

## Commands

Each machine has the commands its real system had, and no others: on the 1979 machine there is no `vi`, and `whoami` is
`who am i`. Explore; you know if you know. The terminal's own controls (fill, sound, effects, the teletype), its help, the
other machines, the about section, the letter and where the source is are not typed: they are in the monitor's
[SET-UP](#set-up-and-the-power-button). A word that names one of the terminal's controls (`help`, `fill`, `connect` and the rest)
gets the answer the machine gives any word it does not know (`help: not found` on V7, `Bad command or file name` on
MS-DOS, `?SYNTAX ERROR` on the Apple), unless the machine really had that command, or has one of its own (the starter
machine's `help`): then it is the machine's own (HELP on
VMS, TOPS-20, Multics, the TRS-80 and the C128, bash's `help` on Debian, TOPS-20's `CONNECT`, csh's and bash's `source`,
`mail` where there was mail). Your own `== command: ==` sections are SET-UP's pages too, and are not typed either.

The letter is real mail where the machine had mail. When the machine starts it is delivered into the guest's mailbox
as that machine's mailer wrote it, and the machine's own mail program reads it, links and all:

| Machine | Mailbox | As delivered by | Read with |
|---|---|---|---|
| V7 | `/usr/spool/mail/guest` | `mail` (a `From operator` line, no headers) | V7's `mail`: each letter, newest first, then `?` (`d`, `p`, `s`, `w`, `x`, `q`, `?`) |
| 4.3BSD | `/usr/spool/mail/guest` | sendmail 5.51 (Received, Date, From, Message-Id, To, Subject) | `mail` and `Mail` (Berkeley Mail 5.2, the `&` prompt), `/bin/mail` (as V7's), `from` |
| IRIX | `/usr/mail/guest` | `/bin/mail`, which hands it to sendmail 920330.SGI (Received, Date, From, Message-Id, Apparently-To) | `mail`, System V's: `?`, `h`, `d`, `u`, `s`, numbers; `/usr/sbin/Mail` (Berkeley Mail 5.2, SGI's) |
| Debian | `/var/mail/guest` | exim4 | `mail` (bsd-mailx 8.1.2, the `&` prompt) |
| VMS | `SYS$LOGIN:MAIL.MAI` (the NEWMAIL folder) | VAX/VMS V4.6 MAIL (From, To, Subject) | `MAIL`, the `MAIL>` prompt (`READ`, `DIRECTORY`, `SEND`, `HELP` and the rest) |
| TOPS-20 | `MAIL.TXT.1` | DEC's MAILER (Sender, Date, From, To, Cc, Subject) | `RDMAIL`, DEC's: the messages since a date, or since it last read them |
| Multics | `Guest.mbx` | `send_mail` | `read_mail`, `print_mail` |

On the machines with mail, `mail user` (or the machine's own way of sending) sends what is typed next to a user of the
same machine. Elsewhere (VM/370's reader aside, where the
letter arrives as a card file) the letter is on SET-UP's MAIL page only.

The Unix machines' shell understands pipes, redirection, here-documents, quotes, variables, wildcards and scripts (and bash's
arithmetic and arrays). Visitors can make files in their home folder and `/tmp`, and change or remove the ones they
made. On the Unix machines (V7, 4.3BSD, IRIX and Debian) the home folder is the guest's (`guest` in `ls -la`, and
`guest guest` on Debian), and so are the shell startup files in it, the machine's or the site's (`.profile` for sh,
`.cshrc`, `.login` and `.logout` for csh on 4.3BSD and IRIX, `.bashrc`, `.profile` and `.bash_logout` on Debian), and
whatever `guest files:` names: the guest may change them like their own, and rename or remove them where the folder they are in is the guest's too. Every other file and folder the site gives (your `== file: ==` sections, and the
machine's `readme`) is the site owner's (`{owner}`) and read-only in its mode: `-r--r--r--` for a file, `dr-xr-xr-x` for
a folder, so nothing can be added to it or taken from it, and `-r--------` for a locked one. On Debian they also carry
the immutable attribute an administrator would set to keep a file in someone else's home safe (`chattr +i`; `lsattr`
shows `----i---------e-------`): writing, removing, renaming or `chmod`-ing one is refused as Linux refuses it
(`rm: cannot remove 'readme': Operation not permitted`, `bash: readme: Operation not permitted`), even for root, until
root clears it with `chattr -i`. V7, 4.3BSD and IRIX had no such attribute: there a file of someone else's in your own
folder could be removed (after a question about its mode), and these machines refuse it anyway, in their own words
(`cannot create` and `not removed` on V7, `Permission denied` on 4.3BSD and IRIX). That is where they part from the
real systems. The system's files are root's, and refused the same way. On the other machines the files the site gives
(and the home files each machine ships, such as `LOGIN.COM`) are someone else's in the same way (`-RMS-E-PRV` on VMS,
`?Delete access required` on TOPS-20). On MS-DOS and CP/M, which have no owners, they carry the read-only
attribute instead (`ATTRIB` shows `R`, `STAT` shows `R/O`), and `Access denied`, `File creation error` and
`Bdos Err On A: File R/O` refuse them, but as on the real thing anyone may take it off with `ATTRIB -R NAME` or
`STAT NAME $R/W`. The machine's privileged user (`root` after `su` on the Unix machines, or `login root` on 4.3BSD, whose `su` admits only the wheel group, `SYSTEM` on VMS, an `ENABLE`d
`OPERATOR` on TOPS-20) can change, overwrite or remove anything (on Debian, after `chattr -i`): root can break things. What visitors change is kept in
their browser (see [Saves](#saves)) unless `persist: no` is set, in which case a reload puts everything back. A file
holds at most 4 MB; past that, the write stops and the machine says its disk is full.
After `exit` on the Unix machines, the login prompt takes a new name, which gets the guest's home folder and what
was the guest's in it (a reload logs in as the guest again, with those files); `root` asks for the root password. The
site owner's name, another user's home and the system's own accounts in `/etc/passwd` and `/etc/group` (`bin`,
`daemon`, `uucp`, Debian's `nobody` and the rest) ask for a password too and, like the real systems for an account
whose password nothing typed can match (`*`), say `Login incorrect`.
On the Unix machines, the commands SET-UP's HELP page lists have a manual page (`man ls`) and a usage
line (`ls -h`), except that `echo -h` prints `-h`, as it should; on Linux, where `-h` means
something else to GNU's tools, the usage line is `ls --help`. The Linux machine's bash also
completes names with tab (twice lists the choices), repeats with `!!` and takes `$(command)`, `[[ ]]`, `(( ))`,
`let`, `printf` and `{a,b}` brace expansion; the C shell of 4.3BSD and IRIX has `!!`, `history` and `{a,b}` too, and on
4.3BSD `set filec` makes Escape complete a file name and ^D list the choices, as its csh did. On 4.3BSD, `sh` starts the
Bourne shell, as `/bin/sh` did there; `exit` or ^D goes back to the C shell. PageUp and PageDown scroll back through the output
once it has finished typing. Tab stays in the terminal on every machine; to move the browser's focus out of it, press Escape and then Tab (Shift-Tab to go back).

To add a command that prints text, use a `== command: ==` section in the machine's own
files (as V7's `sudo` in `examples/v7-1979/machine.js`); in `site/` the same section is a SET-UP page instead. To add one that does
something, write a small file like the ones in a machine's `unix/` folder and add a `<script>`
tag for it in `index.html`, after the `site/` lines and before `Phosphor.start()`; a command of the site's wins over the machine's of the same name:

```js
Phosphor.command({names:['roll'],help:'roll a die',
  man:{what:'roll a die',syn:'roll',desc:['prints a number from 1 to 6.']},
  run:function(args){ Phosphor.typeLine(String(1+Math.floor(Math.random()*6))) }});
```

`man` may also be a function of the machine's settings that returns the page, for a page that differs by machine
(see `ls` in `examples/v7-1979/unix/files.js`).

## SET-UP and the power button

Beside the badge on the bezel are a SET-UP button, the power lamp and a round power button. On a phone, or in a
window too narrow for the bezel's badge, the two buttons are in the row of soft keys on the glass instead (without the
lamp). Both are ordinary buttons with labels for screen readers, and they come first after the terminal in the page's order:
Escape then Tab (the usual way out of the terminal) reaches SET-UP, and Tab again the power button.

**SET-UP** draws the terminal's own set-up screen on the glass, in the glass's font, over the machine's: a header with
the ROM version the self-test shows, the machine it is connected to, the settings, and eight labelled keys along the
bottom.

| Setting | Values | |
|---|---|---|
| Fill | on, off | the monitor, bezel and all, as big as the window allows, with the cable put away |
| Sound | on, off | the keyclicks |
| Effects | auto, full, lite | the tube effects; see [Looks](#looks) |
| Teletype | on, off | only where the site offers it (`teletype: yes`) and the machine had one (V7) |

Up and Down choose a setting, Left, Right, Enter or Space change it, and its underlined letter (F, S, E, T) changes it
directly; a click or tap on a setting or one of its values does the same. Each takes effect at once, and the browser
remembers it (`phosphor-9/fill`, `sound`, `effects` and `teletype`, kept only when they differ from the site's).

| Key | |
|---|---|
| f1 HELP | the terminal's help: the machine's commands that have a manual page or a few words here, and apart from them your own `== command: ==` pages, with their help text |
| f2 CONNECT | the machines on the line (the ones `machines:` lists, with the one the terminal starts on always among them, oldest first), the one in use marked; Up and Down choose one, Enter or a click plugs the terminal into it, which boots from cold. With none listed it says there are no machines to connect to |
| f3 ABOUT | the `== about ==` section (off when there is none) |
| f4 MAIL | the letter, its links clickable (on the machines that had mail it is in the guest's mailbox too) |
| f5 SOURCE | where the source is (`source:`) |
| f6 | your own `== command: ==` pages, every one, each titled with its name: the first; with several, once one is showing f6 reads MORE and steps to the next |
| f7 | the machine's own keys, the owner's hands at it: DISKS on the CP/M machine, the TRS-80, the Apple and the Commodore, RESET on the Commodore (DISKS only while `destroy:` is on); and first, the terminal's own FILES, below. With several, f7 shows the first and then reads MORE, as f6 does. The HELP page lists them |
| f8 DEFAULTS | the settings back to the site's own, after a Y/N question |

F1 to F8 press the keys while SET-UP is up (and only then: otherwise they are the machine's, as on the C128), and so does
a click or tap. Escape goes back from a page to the settings, and from the settings closes SET-UP, as the SET-UP button
does again. While SET-UP is up the machine gets no keys at all and nothing is typed into it; whatever it was doing goes on
underneath, and it is where it was once SET-UP closes. Screen readers hear SET-UP and each page as they open.

**FILES** (f7, before the machine's own keys) downloads the visitor's own files on this machine: the ones the browser
keeps for them, which they made or changed (not `/tmp`). The page lists them, with "all of them" first: one tar file
named after the machine and the day, `phosphor-v7-1979-files-2026-11-25.tar`. Up and Down choose, and Enter or a click
downloads the one chosen; a single file comes under its own name. The tar file is POSIX ustar, which any tar reads:
paths from the machine's root (`usr/guest/hello.c`), each with its mode, owner, size and modification time as the
machine has them, the visitor's own folders, symbolic links, and a second name for a file as a hard link. Programs are
their bytes exactly: a V7 `a.out` is the PDP-11 a.out its `cc` made, and runs on a real V7. Text is its lines, each
ending in a newline (LF), in UTF-8, on every machine: on MS-DOS, CP/M, VMS and TOPS-20 too, the text is as the terminal
keeps it, not as their disks held it (CR LF, records). A program whose bytes the machine does not keep, only its size (a
copy of one of the system's own programs, a 4.3BSD `a.out`), is left out, and the page says so; with no files of the
visitor's, the page says that instead. The file is made in the page and handed to the browser's own download: nothing
is sent anywhere. A machine file can list more there with `Phosphor.offerDownload({name, about, get})`, `get()` giving
the bytes as a string, or null for nothing (VMS offers what its line printer has printed, `LPA0.LIS`). A machine that keeps
some files' bytes its own way gives them through `Phosphor.exportBytes = function(file){...}`, returning a `Uint8Array`,
null to leave the file out, or undefined for a file that is not one of those (V7's `later.js` does it for its a.out). The machines that
keep their files their own way (the TRS-80, the Apple, the Commodore, VM/370,
Multics and the bulletin board) have no FILES key, nor has any machine when the site sets `persist: no`.

What CONNECT offers can be changed by a machine or site file, before or after the terminal starts:

```js
Phosphor.connectOffer = function (list) {        // list: [{id:'v7', name:'pdp-11/70, ...', year:1979, current:true}, ...]
  return list.concat([
    {id: 'far', name: 'a machine elsewhere', year: 1999, note: 'demo site',
     go: function () { location.href = 'https://example.org/?machine=far' }},
    {text: 'demo site: example.org', href: 'https://example.org/'}   // a line that is not a machine: dim, a link if href is set
  ]);
};
```

The function may add, drop or reorder machines; an entry's `note` is shown after the year, and its `go()` replaces what
choosing it does, even for the machine that is on (normally this page again with `?machine=id`, see [Choosing machines](#choosing-machines)).

A machine file gives SET-UP a key of its own (on f7) with `Phosphor.setupKey`, usually from its `Phosphor.setup` hook,
where it can see the site's settings. A key with the label of one already given replaces it (and moves to the end of f7's keys).

```js
Phosphor.setupKey({
  label: 'DISKS',                          // the key's label, in capitals
  help: 'the disk in drive 1, and the others to put in',   // one line, on the HELP page; may be a function
  run: function (su) {                     // pressed: su is what the key may do in SET-UP
    su.choose('disks', [
      {text: 'drive 1: this machine\'s own disk'},          // no value: a line of text
      {text: 'the backup, as it came', value: 'backup'},
      {text: 'the system master', value: 'master', current: false, disabled: false}
    ], function (v) {                      // the value chosen, or null on Escape (SET-UP is at its settings again)
      if (!v) return;
      if (busy()) { su.say('not now.'); return }            // a word on SET-UP's hint line
      su.close();                          // SET-UP goes, and the machine has the keyboard again
      swap(v);
    });
  }
});
```

`su.page(title, lines)` shows a page of text in SET-UP, the lines as the machine's own output takes them (strings,
or `[text, class, {href}]` for a link); Escape goes back to the settings. `su.choose(title, items, done)` shows a pick
list: `current` marks the item in use with a `*`, `disabled` shows it dim and passes it over. `su.say(msg)` puts a word on
the hint line, and `su.close()` leaves SET-UP.

**The power button.** A quick press switches the machine off and on: the picture collapses and the machine boots
again, as a reload does, with the visitor's saved files kept. Holding it for a second and a half (a ring fills in round
it and the lamp blinks amber; Enter or Space held on it does the same) opens the reset menu instead, unless the site has
turned the hold off with `Phosphor.resetMenu(false)` (see [Starting on a program of your own](#starting-on-a-program-of-your-own)):

- **This machine**: this machine's files, its disks and any damage are erased, so it comes back as it came; the settings are kept.
- **This machine and the settings**: the same, and Fill, Sound, Effects and Teletype go back to the site's.
- **All machines**, and **All machines and the settings**: the same for every machine (and every game's saves).
- **Cancel**, chosen to begin with; Escape cancels too.

Up, Down, Left and Right choose, Enter, Space or a click confirms, and, unless it was Cancel, the machine boots again. What "this machine" clears is
everything the browser keeps under `phosphor-9/` and the machine's id (`phosphor-9/v7/files`, `phosphor-9/apple2/disk`,
its damage), and every other key that machine has read or written since 1.0.0 of the terminal, which it notes
under `phosphor-9/<id>/keys` (a game's saves and scores; a game save shared with another machine, such as Zork's, goes
too). The files of another site on the same host, in another folder, are left alone. See [Saves](#saves).

## The machines

| Name | Machine | Year | Its games ([all of them](GAMES.md)) |
|---|---|---|---|
| `v7` | PDP-11/70, Version 7 Unix | 1979 | `/usr/games` |
| `vm370` | IBM System/370 Model 158, VM/370 Release 6 with CMS | 1980 | none: Release 6 came with no games |
| `trs80` | Radio Shack TRS-80 Model III, TRSDOS 1.3 and Level II BASIC | 1981 | on its disk: `DIR` lists them; `BASIC` then `RUN"NAME/BAS"`, and `ZORK1`, `ZORK2` |
| `multics` | Honeywell Level 68, Multics MR8.0 | 1981 | none |
| `cpm` | S-100 Z80, CP/M 2.2 | 1982 | `ZORK1` in user area 0, `ZORK2` in user area 3 |
| `apple2` | Apple IIe, DOS 3.3 | 1984 | `ZORK I`, `ZORK II`, `ZORK III` and four BASIC games on the disk, started with `RUN` |
| `starter` | The starter machine: a prompt, five commands, one file and a small shell of its own, to copy for your own (see [Making your own machine](#making-your-own-machine)) | 1984 | none |
| `tops20` | DECSYSTEM-2060, TOPS-20 V6.1 | 1986 | `<GAMES>`, started by name |
| `c128` | Commodore 128 with a 1571 drive, BASIC 7.0; `GO 64` makes it a Commodore 64 | 1986 | on its disk: `DIRECTORY` lists them |
| `bsd` | VAX-11/780, 4.3BSD | 1987 | `/usr/games` |
| `dos` | IBM PC/AT, MS-DOS 3.30 | 1988 | `C:\ZORK` |
| `vms` | VAX-11/785, VAX/VMS V4.6 | 1988 | `[GAMES]`, started with `RUN` |
| `bbs` | A bulletin board, dialled on a 2400 bps modem | 1990 | two doors: Star Haul and Deep Mine |
| `irix` | Silicon Graphics Crimson, IRIX 4.0.5 | 1993 | graphics demos, which need a display it doesn't have |
| `linux` | KVM virtual server, Debian 13 "trixie" | the visitor's own | `frotz`, `sl`, `cowsay`, `fortune` and `nethack` in `/usr/games`, and `cmatrix` |

Each one has the commands, messages and file tree of its real system (the bulletin board is invented); V7 and 4.3BSD were
checked side by side with the real systems running in a simulator, and the Debian machine's
package versions and `apt`'s messages were checked against Debian 13. The Debian machine is reached on its serial console, boots
when the terminal does, and follows the visitor's clock, year and all; its guest is not in
the sudoers file, so `sudo` and `apt install` say no, as they would. `su` (or `su -`) asks for root's password as Debian's does, and says `su: Authentication failure` when it is wrong; `exit` goes back, and `su -c` runs a single command instead. The password is the `root password:` in `examples/linux/machine.js`, and the administrator was careless with it. As root, `su` and `sudo` ask nothing (`sudo -u`, `sudo -i` and `su` to another user work too), `systemctl start`, `stop` and the rest are accepted without a word, `halt`, `poweroff`, `reboot` and `shutdown now` stop the machine, and `shutdown` with a later time says when it is scheduled.

Each machine's folder in `examples/` has a `machine.js` with its settings and text (the
self-test, the boot log, `dmesg`, the `ps` table); `fs.js`, where it has one, builds its system folders, and
`later.js`, where it has one, names its games and any other programs that load when first run.

### Version 7 Unix

With `teletype: yes` in `site/config.js`, SET-UP has a Teletype row on the V7 machine: on puts the visitor on a
Teletype Model 33 ASR, as many PDP-11 consoles were, and off goes back to the glass. It is off until the visitor turns
it on; their browser remembers the choice, as it does the effects. The other machines, and V7 without the setting,
have no such row. The teletype is set up the way V7's `getty` set
the console teletype, again at each login (`stty` says `speed 110 baud`, `erase = '#'; kill = '@'`,
`even odd -nl echo lcase -tabs cr1`):

- It prints ten characters a second (110 baud with two stop bits), and every line ends with a carriage return
  and a line feed, with the five clock ticks V7 waited for the carriage (`cr1`, which `stty tty33` sets). Ctrl-S stops
  the printer and Ctrl-Q, or any other key, starts it again; Ctrl-C (or Delete, the teletype's RUB OUT) stops the
  output and, as V7 did, throws away what was typed ahead.
- The paper is 72 columns wide and V7 did no wrapping: what goes past the 72nd column strikes over it. V7 sent seven
  bits a character, so a character beyond ASCII prints as the low seven bits of each of its bytes (`é` as `C)`). A tab
  goes out as spaces to the next eighth column, as the driver did for a teletype without tab stops (`-tabs`).
- Capitals only. The keyboard has no small letters and no `` ` { | } ~ `` keys; with V7's `lcase` the capitals it sends
  are taken as small letters, a capital is typed as `\A`, and `` ` { | } ~ `` are typed and printed as `\'`, `\(`,
  `\!`, `\)` and `\^` (so a pipe is `\!`). Small letters print as capitals. `stty -lcase` turns this off, after which
  `ECHO` is not `echo`, and there is no small letter to type `stty lcase` with: log out, and the login turns it on again.
- There is no backspace: `#` erases the character before it and `@` the whole line, as V7 did; Backspace types the
  erase character. They are printed, not rubbed out, as on paper, and typing goes on only at the end of the line;
  `\#` and `\@` are the characters themselves. The `@` is followed by a new line, even after a `\`, as V7 echoed it.
- `stty erase x` and `stty kill x` (`^h` for a control character) change the two, and `stty ek` puts them back.
  `stty -echo` stops the echo, the RETURN's new line too, so what comes next is printed straight after the prompt;
  `stty cbreak` and `stty raw` hand over what is typed as it is, with nothing erased or
  killed, and `raw` sends `` ` { | } ~ `` out unescaped. The shell still reads a line at a time, and Ctrl-C still
  interrupts. `stty 0` hangs up the line, which logs out. The up and down arrows give back lines as they were typed on
  the teletype.
- With the sound on, every character clacks, the carriage thunks back and a BEL rings the bell (Ctrl-G at the prompt
  puts one in the line), all made in the browser and silent until the visitor's first tap or key. There is no
  self-test (a teletype has none), and logging out leaves the paper as it is.

The page still shows the monitor and its glowing tube; only the way the text comes out changes.

### TOPS-20

The DEC-20's EXEC finishes words for you. Type the start of a command and press Escape (Tab
does the same here): it fills in the rest, with guide words in parentheses, as in
`DIRECTORY (OF FILES)`; Escape again gives the default, `*.*.*`. `?` lists what can come next
and gives you your line back. File names are `NAME.TYP.n` in directories like `<GUEST>`;
`DELETE` only marks a file, `UNDELETE` brings it back and `EXPUNGE` makes it go. `SYSTAT`,
`RDMAIL` (the mail) and `LOGOUT` are there, and after `LOGOUT`, `LOGIN GUEST` with any
password. `HELP ?` lists the topics; bare `CONNECT` goes back to the login directory, and `CONNECT <DIR>` moves you to a
directory you own.
`ENABLE` turns the `@` prompt into `$` and `DISABLE` turns it back, for anyone, as the real EXEC does; only
OPERATOR has the WHEEL and OPERATOR capabilities that make it matter, and with them the locked files open and any
directory can be written.
`LOGIN OPERATOR` takes the `root password:` in `examples/tops20-1986/machine.js` (with `root login: operator`;
OPERATOR still starts at `@` until `ENABLE`); the site keeps it less carefully than it should. The
messages were checked against TOPS-20 running under KLH10 (the Panda distribution) and the
6.1 EXEC's source. The recognition is the machine's: its `commands.js` sets
`Phosphor.recognize(key, line)`, which the engine asks about Escape, Tab and `?` at the prompt.

### VM/370

IBM's virtual machine system, as a university or company ran it at the end of the 1970s: a System/370 Model 158
running VM/370 Release 6 (1979), reached from a typewriter terminal, so everything comes a line at a time. CP, the
Control Program, says `VM/370 ONLINE` and logs the guest on; the log message (the site's `== welcome ==`, under the
operator's own lines) and `LOGON AT` follow, CMS is loaded, and the first line after that, an empty one the terminal
types on arrival, runs the guest's `PROFILE EXEC`. After that each command is answered with the ready message,
`R; T=0.01/0.01 10:21:55` (processor time and the time of day), or `R(00028); ...` when it failed, and the messages
are CP's and CMS's own (`FILE NOT FOUND.`; `CP SET EMSG ON` adds their codes, `DMSLST002E`); a command it does not
know gets `UNKNOWN CP/CMS COMMAND`. An empty line gets `CMS`, or `CP` in CP mode.

Files are `NAME TYPE MODE` on minidisks: `LISTFILE` (or `L`) lists the A-disk, `LISTFILE * * *` every disk,
`TYPE README MEMO` shows a file, and `COPYFILE`, `RENAME`, `ERASE`, `STATE`, `QUERY DISK`, `ACCESS`, `RELEASE`,
`FORMAT`, `PRINT`, `PUNCH`, `DISK DUMP` and `DISK LOAD` do what they did. `EDIT` is the CMS editor of 1979 on a
typewriter: `INPUT` (an empty line ends it), `TOP`, `NEXT`, `UP`, `LOCATE /x/`, `FIND`, `CHANGE /a/b/ * *`,
`DELETE`, `REPLACE`, `TYPE`, `SAVE`, `FILE` and `QUIT`. `EXEC` runs the CMS EXEC language of the time (`&TYPE`,
`&IF`, `&GOTO`, `&LOOP`, `&READ`, `&STACK`, `&1` to `&30`), and an EXEC runs by its name alone. The site's files are
on the guest's A-disk (`notes/todo` is `TODO NOTES`, `src/hello.c` is `HELLO C`), and what the visitor writes,
renames or erases there is kept in the browser (see [Saves](#saves)); the files the site gives come back afresh
unless the visitor has replaced or erased them.

The letter arrives in the reader, as mail did: `QUERY READER ALL` shows it, `READCARD *` reads it onto the A-disk as
`LETTER MEMO`. The CP commands are there from CMS as they are (`QUERY TIME`,
`QUERY NAMES`, `MSG`, `SPOOL`, `LINK`, `DETACH`, `DEFINE`, `PURGE`, `ORDER`, `CHANGE`, `TRANSFER`, `IPL CMS`,
`LOGOFF`), `CP` alone or `#CP` gives CP the terminal until `BEGIN`, and CP's line editing works: `#` ends a line
and starts another, `@` takes back a character, `"` makes the next one plain. `LINK MAINT 191 291 RR` and then
`ACCESS 291 B` reach another user's disk. Release 6 had no CMS `HELP`, so `HELP` is an unknown command
here, as any other. After `LOGOFF`, `LOGON GUEST` takes the password the log message gives.

MAINT, the system programmer, has classes B, C, E and G, as in IBM's Release 6 starter directory: `LOGON MAINT` with
CPCMS, the password IBM shipped VM/370 with
(the `root password:` in `examples/vm370-1980/machine.js`, or in site/). He keeps the CP directory, `USER DIRECT`,
passwords and all, on his 191 disk, which anyone may link to, and it shows other ways in. AUTOLOG1 too still has the
password VM/370 came with, AUTOLOG,
and classes A to E and G, so it can `SET LOGMSG`, which replaces the log message for the rest of the visit
(and with it the line that gives the guest's password), send `MSG ALL` and `WNG ALL` to everyone, and `SHUTDOWN` the
machine. CMSBATCH, the batch machine, sits disconnected with the password BATCH, and an ordinary user's classes.
OPERATOR's password is there too, but the operator is logged on at the console. Only MAINT opens the locked files.
The empty line is the machine's:
its `cms.js` sets `Phosphor.blank`, which the engine calls instead of starting a new prompt when a line is empty.
Ctrl-C is the attention key. At a running CMS command or EXEC it gives a read, and the command goes on typing above the
line being typed in, as Release 6 does; of the lines it had worked out, only the one being typed when the attention came
is cut short: `HX` ends it, `HT` and `RT` stop and resume its typing (`HT` holds until the command is done), and any
other line is stacked for CMS to read once the command is done, or for the command's own read, even one it had still to
ask, as FORMAT's and SORT's questions are when the attention cuts them short. When the command is done its ready message
comes, and CMS reads what is stacked first and waits for the attention's read only when nothing is left (DMSCRD), so
those commands run beside it too, also after an attention while the ready message is being typed, and `HX` then ends
only what is still running. The rest of a line split with the line end `#` waits in the console stack too, ahead of the
line typed after an attention (DMSCRD stacks it), also when the attention comes while the ready message is being typed.
The line typed after an attention is an Immediate command only when it is nothing else (`x#hx` is stacked), and a rest
of just `HT` or `RT` is not stacked but acts as soon as CMS reads the line (DMSCAT): `type` of a long file with `#ht`
after it types nothing. `#CP` alone at that read stops the virtual machine where it is, and `BEGIN` lets it go on, the
read up again, with no ready message of its own (a line CMS had taken from the stack but not yet begun runs then).
Another attention at that read only puts it up again. `LOGOFF`, `IPL` or `SYSTEM RESET` typed there, or done by an EXEC
running beside it, ends all that was going on beside it once CP has typed what it says. `DISCONN` keeps the virtual
machine: what it was doing runs on unseen (its output is lost, as on VM/370 without a spooled console), and a `LOGON` of the
same user within 15 minutes (VM/370 logs a disconnected machine off 15 minutes after it reads from the terminal; here the time
counts from DISCONN) reconnects to it (`RECONNECTED AT`) in CP mode, where `BEGIN` lets it go on; another user's `LOGON` ends it. A read it makes
meanwhile, an EXEC's or the editor's, waits for that and then takes the next line typed. `DISCONN HOLD`, which kept a
dial-up line from being dropped, looks the same here.
For this `cms.js` uses `Phosphor.aside`, which runs a machine's own steps beside a pending read, their output above
the line being typed. At every attention CP types an exclamation point and starts a new line (`TERMINAL ATTN OFF`
leaves out both, so the next read goes on in the same line, after the text an attention cut short too, and what the
command or EXEC types meanwhile comes below that line, where the carriage stayed: `cms.js` has
`Phosphor.onInterrupt` answer `{says: '', same: true}`). A line half typed in when the attention comes is cancelled
(CP signals it, and CMS's DMSCIT reads again): the half-typed line is thrown away, not sent, and an EXEC at its
`&READ`, or the editor, carries on, taking the next line; at an empty read, or while the editor types, the attention
is CMS's, so `HX` then ends the EXEC or the edit.
The messages were checked against VM/370 Release 6 running under Hercules (the "SixPack"), and against IBM's
Release 6 manuals wherever the SixPack has changed them. There is no 3270 full-screen terminal, and XEDIT,
FILELIST, RDRLIST and REXX are not here: they came later, with VM/SP. A few words from the batch side of the machine
room, typed at CMS, get an answer from the VM side (`OSV` in `cms.js`), and the operators have more to say than
their replies to `MSG OPERATOR`.

### Multics

The Honeywell runs Multics MR8.0, installed here in June 1980, so its clock says 1981. The terminal is on a line to
it: the banner gives the load and the users, `login Guest` (any password; `help` before logging in says so) prints
`Password:` and the mask a printing terminal typed the password over, then the login messages, and the guest's
`start_up.ec` prints the site's welcome as the message of the day and `You have mail.` There is no prompt: after
every command line comes the ready message, `r 12:34 0.123 4`, the time, the CPU seconds and the page faults. Ctrl-C
is the QUIT key: the command stops, and the ready message says `level 2` until `release` (`rl`) or `start` (`sr`),
which goes back into a qedx that was interrupted.

Commands have long and short names: `list` (`ls`), `print` (`pr`), `print_wdir` (`pwd`), `change_wdir` (`cwd`),
`create_dir` (`cd`), `delete` (`dl`), `delete_dir` (`dd`), `rename` (`rn`), `copy` (`cp`), `move` (`mv`), `add_name`
(`an`), `status` (`st`), `list_acl` (`la`), `set_acl` (`sa`), `who`, `where` (`wh`), `qedx` (`qx`), `exec_com` (`ec`),
`read_mail` (`rdm`), `print_mail` (`prm`), `send_mail` (`sdm`), `send_message` (`sm`), `help` and `list_help` (`lh`),
`logout`, and more. Pathnames run down from the root with `>`: the guest's home is `>user_dir_dir>Guest>Guest`
(`>udd>Guest>Guest` for short), a leading `<` goes up one directory, and `*` and `**` are star names. Command lines
take `;` between commands, quotes, active functions in brackets (`string [wd]`, `[date]`, `[user name]`) and
parentheses (`dl (a b)` runs `dl` twice), and, as Multics did, `#` erases the character before it and `@` the whole
line. `qedx` is a real editor, with no prompt: `a` to type lines, `\f` to stop, `1,$p`, `s/old/new/`, `w name`, `q`.
An `exec_com` segment (`name.ec`) runs with `&1` to `&9`, `&if [...] &then ... &else`, `&goto`, `&print` and `&quit`.

The letter is the mail in `Guest.mbx`; `help` prints the few info segments in `>doc>info` that date from the machine's own
time a block at a time. What the guest writes, renames or deletes in the home
directory is kept in the browser (see [Saves](#saves)), up to the guest's quota of 1024 records, 4 MB; past that a
write says `Record quota overflow.` `Repair.SysAdmin` is the privileged account that reads and changes nearly
everything: `login Repair` takes the `root password:` in `examples/multics-1981/machine.js` (with
`root login: repair`), and the operators left it in an exec_com anyone may print. QUIT is the machine's: its
`commands.js` sets `Phosphor.onInterrupt`, which the engine calls on Ctrl-C and whose answer it shows instead of `^C`
(an answer `{says, same: true}` also keeps the next prompt or read in the same line).

The messages and formats were checked against Multics MR12.8 running under the DPS8M simulator, and against the
MR8.0 manuals where the two differ: the 1980 banner, `Segment foo not found.`, `You are protected from preemption
until 1007.8.`, the mail and help dialogues and the `qedx` requests are the manuals'. Multics is case sensitive:
`LIST` is not `list`, and the terminal's words are typed in lower case. A few other systems' commands get a word from
a Multics hand after `Segment ... not found.` (`ELSEWHERE` in `commands.js`), and there is more in the hierarchy
than the guest is shown.

### TRS-80 Model III

The Model III has no terminal: the glass is its own screen, 64 columns by 16 rows, with its block graphics. It boots
TRSDOS 1.3 from drive 0, with Tandy's notices and the questions every boot asked, `Enter Date` and `Enter Time`, which
the owner answers from the clock (it is 1981 in there), and then `TRSDOS Ready` and its row of dots. `DIR` lists the
disk, `FREE` shows its free space map, `LIST` dumps a file in hex as TRSDOS 1.3 did, `KILL`, `RENAME`, `TIME`, `DATE`,
`CLOCK`, `CLS`, `LIB`, `HELP` and `ERROR n` work, and most of the rest of TRSDOS's library answers with its own error
numbers. `BASIC` asks `How Many Files?` and `Memory Size?` (Enter for both) and brings up Disk BASIC at `READY` and
`>`: type numbered lines to make a program, `LIST`, `RUN`, `NEW`, `SAVE"NAME/BAS"`, `LOAD`, `KILL`, and `CMD"S"` to go
back to TRSDOS. The disk lives in your browser. `CSAVE"A"` and `CLOAD"A"` use the cassette, also kept in the browser,
with the relay's click and the two asterisks in the corner, one blinking, as it loads; `SYSTEM` gives its `*?` prompt
for a machine-language tape. Ctrl-C (or Escape) is BREAK. Held while the machine starts (press it during the first
second), BREAK skips the disk, as on the real one: `Cass?` and `Memory Size?`, then the ROM's Level II BASIC, with its
two-letter messages (`?SN Error`) where Disk BASIC spells them out (`Syntax Error`). Both BASICs have Level II's three
kinds of number (`A%`, `A!`, `A#`, and `DEFINT` and the rest), `PRINT @`, `PRINT USING`, `SET`, `RESET` and `POINT` on
the 128 by 48 block grid, `INKEY$`, `STRING$` and `TIME$`, and drop into EDIT mode at a line with a syntax error. The
up arrow (or `^`) types the power sign, which the Model III shows as an arrow.

`PHOSPHOR/CMD`, which TRSDOS runs at boot (its `AUTO`), as utilities of the time hooked themselves in, prints the
site's welcome; killing or overwriting it leaves that out from the next boot, and clearing the site's data in the
browser brings the disk back as it came. Your own `== command: ==` sections are SET-UP's pages, not words typed here. `ZORK1` and `ZORK2` start Infocom's games, the releases sold at the end of 1981 (Zork I release 15, Zork II release 7). BASIC, TRSDOS and the disk are
written for this terminal and contain nothing of Tandy's or Microsoft's, and the boot screen's
picture is drawn for it; the screens, prompts, messages and what BASIC prints were checked against a Model III running
TRSDOS 1.3 in xtrs, and its ROM BASIC in MAME. A few Commodore words, and a few others, typed at a prompt get an answer
from a Model III owner of 1981 (the `JOKES` table in `trs80.js`).

### Apple IIe

The Apple has no terminal: the glass is its own monitor, 40 columns by 24 rows, and it boots from its disk with
the Apple ][ title, DOS 3.3 and the `]` prompt. Caps lock is down, as the manual asks, so everything typed comes out in
capitals. Applesoft BASIC works as it did: type numbered lines to make a program, `LIST`, `RUN`, `NEW`, `SAVE NAME`
and `LOAD NAME`, `CATALOG` to see the disk, and the messages are the real ones, down to `?SYNTAX ERROR IN 10`. Escape
then I, J, K or M moves the cursor about the screen, and the right arrow copies what it passes over into the line,
which is how you mend a line you have listed. Ctrl-C stops a program (`BREAK IN 20`), and is also the reset that starts the Apple again after Zork's `End of session.`, which leaves it stopped as Infocom's interpreter did. `CALL -151` gives the monitor's `*`
(`300.30F` to look at memory, `300:A9 C1` to change it, `300L` to list it, `300G` to run it), and `3D0G` goes back to
BASIC. The disk lives in your browser: what you save, delete or lock is still there next time, and clearing the site's
data gives you the original disk back.

`PHOSPHOR`, the program the disk's `HELLO` loads at boot, hooks the terminal to DOS and to `&`, the way a utility of
the time hooked itself in: `& "WELCOME"` prints the site's welcome again. Your own `== command: ==` sections are
SET-UP's pages, not words typed here.

`RUN ZORK I`, `RUN ZORK II` and `RUN ZORK III` start Infocom's games, the releases of 1984 (88, 48 and 17). The BASIC interpreter, the 6502 behind `CALL` and the monitor's
`G`, and the disk are written for this terminal and contain nothing of Apple's or Microsoft's; the ROM is not there,
so memory above `$C000` reads as zeros, and the `GR` and `HGR` graphics are accepted but draw nothing. Its output
was checked line for line against an Apple IIe running DOS 3.3 in MAME. `XYZZY`, `PLUGH` and `PR#7` (or `IN#7`) at the `]`
prompt get the terminal's own answers (the `JOKES` table in `apple.js`).

### Commodore 128

The C128 has no shell and no login: it comes up at `READY.` on its 40-column screen, light green
on dark grey, after booting the disk in drive 8, whose `WELCOME` program prints your
`== welcome ==`. It was bought for Christmas 1985, so its clock says 1986. Typing goes onto the
screen, not into a line: the cursor keys move anywhere, and Return enters whichever line the
cursor is on, so a line listed above can be changed and entered again. Home is HOME (with Shift,
CLR), Insert is INST, Ctrl-C is RUN/STOP (twice within a second, RUN/STOP and RESTORE), F1 to F8 are the function keys, and Ctrl-1 to Ctrl-8,
Ctrl-9, Ctrl-0 and Alt-1 to Alt-8 are the colour and reverse keys. Capitals type as letters, so
caps lock does no harm.

`DIRECTORY` lists the disk. `ABOUT` and `LETTER` are programs that print those sections
(`RUN"ABOUT"`), your files are sequential files on it (`RUN"READ"` shows one), and the games are
there too. `DSAVE"NAME"` keeps a program, `DLOAD"NAME"` brings it back, and `SCRATCH`, `RENAME`
and `HEADER` work on the disk, which is kept in the browser (see [Saves](#saves)). Escape then X
switches to the 80-column screen, light cyan on black. `GO 64`, answered with Y, makes it a
Commodore 64, light blue on blue, with BASIC V2 (`LOAD"$",8` then `LIST` for the directory,
`LOAD"NAME",8`), until the reset button (SET-UP's RESET key) or a reload. Typed, `RESET` is a
`?SYNTAX ERROR`, as it was.

`HELP` is BASIC 7.0's own: after an error in a
program it lists the line the error was in, the error shown in reverse, and otherwise prints nothing; in C64 mode it is a
syntax error. Both BASICs
were written for this terminal and checked against a C128 running in the VICE emulator: the boot
screens, the messages, the editor's ways and what programs print. The characters are drawn for
this terminal too; Commodore's ROMs are not used. `SOUND`, `PLAY` and the SID's registers make
their notes while the keyclicks are on, and `FAST` blanks the 40-column screen, as it did, until
`SLOW`. Bitmap graphics and sprites are not there: `GRAPHIC 1` to `4` answer `?UNIMPLEMENTED
COMMAND ERROR`, and `DRAW` and the rest `?NO GRAPHICS AREA ERROR`. `SYS 32800,123,45,6`, in C128 mode, shows the credits
that Commodore's programmers hid in the ROM, as the real machine does. A few other machines' commands typed at
`READY.` get an answer from a Commodore owner of 1985; their texts are the `RIVALS` table in `screen.js`.

### The bulletin board

Choosing the bulletin board (`bbs`) in SET-UP's CONNECT plugs the terminal into a 2400 bps modem instead of a computer. It types the board's number at the
modem, `ATDT555-0142`; with the sound on, the return that dials is the visitor's, because a browser plays nothing
until someone has pressed a key, and then the modem's speaker plays the dial tone, the digits, the ring, the answer
tone and the handshake before `CONNECT 2400`. The board, Afterglow BBS, is filled from the site: the letter, the
about section and the `now` file are its General messages, each project row in the letter is a message of its
own, the home folder's files (nothing hidden or locked) are the sysop's notes and the first file area, and the
welcome, the about section and your own `== command: ==` sections with help text are among its bulletins. A
`== board ==` section changes its name, number, node and sysop.

A caller picks a handle and, on a board of 1986 or later, ANSI colour or plain ASCII; the board then has
bulletins, message bases to read and post in, a file area whose downloads end as they would on a terminal with
no disk (the text files can be shown with ASCII), a graffiti wall, the user list and last callers, a sysop who is
never there when paged, an hour a call, and two doors, Star Haul and Deep Mine. `?` lists the board's commands,
and `+++` on a line by itself talks to the modem: `ATH` hangs up, `ATO` goes back on line. Goodbye ends in
`NO CARRIER`, and after it, or a hang-up, the terminal goes back to the machine the visitor came from, or, with none, waits at the modem, where
`ATDT` dials again. What a caller adds (handle, posts, wall, comments, door games) is kept in the
browser only. The sysop is `{owner}`, and the password is set by `var PASSWORD` in each copy of `bbs.js` (or `password:` in
`== board ==`, or, on the bbs machine, a `root password:` in site/); someone left it in a log in the file area, and
the owner's own logon for the board is in his terminal program's files: `C:\COMM\TERM.DIR` and its script on MS-DOS,
`TERM.PHN` on CP/M.

The board can also be reached from MS-DOS and CP/M: `TERM` is a terminal program on each, which lists the numbers
and passes AT commands to the modem; ^C goes back to the prompt. On DOS it is `C:\COMM\TERM.EXE`, on the `PATH`, so
`TERM` runs it from anywhere, as does its path (`C:\COMM\TERM`, with or without `.EXE`); on CP/M it is `TERM.COM` in
user area 0, where `TERM` or `A:TERM` runs it. The PC's
modem is a 2400 and the CP/M machine's a 1200, so the board comes up at that speed, in that machine's year: in
1982 it talks plain ASCII. The board, modem and doors are in `examples/bbs-1990/` (`bbs.js`, `modem.js`,
`bbs-doors.js`, `bbs.css`), and the DOS and CP/M machines each have their own copy for `TERM`; its board, text, callers and files are all invented for this terminal. The colours are
the machine's to ask for: `\u0005` and a hex digit in a line types the rest of it in that colour, which the
machine's CSS gives as `.k0` to `.kf`, and `\u0005` with anything else goes back to plain. A few words the main
menu does not offer get an answer from the board too (`ASIDE` in `bbs.js`).

### Wrecking a machine

The machines can be wrecked the way the real ones could, by whoever has the power to do it there. A guest can only
harm what was a guest's to harm. It is part of what the terminal does, and on for the example machines that can be wrecked (their
`machine.js` says `destroy: yes`); `destroy: no` in `site/config.js` turns it off on all of them.

A wrecked machine stays wrecked across reloads. On V7, 4.3BSD, IRIX, Debian, MS-DOS, VMS, TOPS-20, VM/370 and Multics
nobody comes to put it right: what the damage stopped stays stopped, and a start that failed on the real one fails here and shows only what the machine itself
printed (V7's boot program asking at `:` for a system it never finds, the PROM's error, the kernel stopping), and
nothing more comes. The reset menu's **This machine** (hold the power button; see
[SET-UP and the power button](#set-up-and-the-power-button)) puts it back as it came, the site's files there and the
visitor's gone, and so does clearing the site's data in the browser. The personal machines can also be put right
from their owner's diskettes, and the bulletin board from its nightly backup, as their owners would have.

| Machine | What wrecks it | Afterwards |
|---|---|---|
| V7, 4.3BSD, IRIX, Debian | root: `rm -rf /` (Debian's needs `--no-preserve-root`), removing the kernel, `init`, the shell or `/etc/passwd`, writing onto the disk devices, a new file system on the root | it stays wrecked until the reset |
| MS-DOS | `FORMAT C:`, FDISK, DEBUG writing over the disk's system sectors | it stays wrecked until the reset |
| VMS | SYSTEM deleting the files the system starts from, or shutting their protection | it stays wrecked until the reset |
| TOPS-20 | an `ENABLE`d OPERATOR deleting or replacing the monitor or the EXEC | it stays wrecked until the reset |
| VM/370 | the guest's `FORMAT` of its own A-disk; MAINT erasing modules on the 190 or formatting the whole pack | the guest's files are gone; MAINT's damage stays until the reset (a pack formatted: no IPL) |
| Multics | the guest's own files; Repair.SysAdmin deleting the answering service's tables | the guest's files are gone; with the tables gone, no login until the reset |
| CP/M | `ERA *.*`, SYSGEN of a bad image, a program writing raw sectors | DISKS in SET-UP: the distribution diskette, SYSGEN and PIP, then DISKS again for the own disk |
| TRS-80 | `FORMAT` or `BACKUP` over drive 0, `PURGE (SYS)` with the master password | hold BREAK at power-on (Escape in the first second) for ROM BASIC; DISKS in SET-UP puts the backup diskette in |
| Apple IIe | `DELETE HELLO`, `INIT`, a disk left unformatted | DISKS in SET-UP: the DOS 3.3 System Master boots, for `INIT HELLO`; or the backup, the disk as it came |
| Commodore 128 | `HEADER`, `SCRATCH`, a disk left unformatted | DISKS in SET-UP: the backup |
| Bulletin board | the sysop, from the `*` menu: the user file, the message bases, the file area | the menu's restore from the nightly backup |

SET-UP's DISKS key (f7) on the CP/M machine, the TRS-80, the Apple and the Commodore is the owner's hand at the drive:
it shows what is in each drive and offers the diskettes to put in (on the Apple and the Commodore also a new one,
never formatted, as the real drive could have). Choosing one swaps it, and boots or resets where the owner would
have, and the machine goes on. The machines answer `DISK`, typed, as they do any word they don't know. The Commodore,
the Apple and the TRS-80 still start from their ROMs with nothing usable on the disk, as the real ones did.

### Choosing machines

In `site/config.js`:

```
machines: v7, bsd, vms
```

The machine the terminal starts on is your own, if `live/live.js` registers one (see
[Making your own machine](#making-your-own-machine)), else the catalog's default (V7, marked `default:true` in
`examples/machines.js`), else the oldest machine. `machines:` is the list SET-UP's CONNECT offers, oldest first;
when it is set, the machine the terminal starts on is always on it, and `machines: all` offers every one. Unset, CONNECT says there are no
machines to connect to.
`?machine=vms` on the page's address starts on that machine instead, which is how CONNECT switches: with
`machines:` set, only a machine on the list; unset, any machine in the catalog (anything else starts the
default).

### Making your own machine

Your own machine lives in `live/`, outside `examples/`, so upgrading the template never touches it. The quickest
start is the starter machine, `examples/starter/`: a prompt, five commands (`help`, `hello`, `date`, `ls`,
`cat`), one file and a small shell of its own, in three short files that explain themselves.

1. Copy `examples/starter/machine.js`, `examples/starter/commands.js` and `examples/starter/shell.js` into a new
   folder `live/` (or copy the whole folder of any other example into `live/`, and give `live/live.js` the `files` list
   its line in `examples/machines.js` has).
2. Make `live/live.js`, which registers it, as the catalog does:

   ```js
   Phosphor.machines({
     mine:{name:'my own machine',year:1984,dir:'live',files:['machine.js','commands.js','shell.js']}
   });
   ```

3. Reload. The engine looks for `live/live.js` by itself (nothing to add to `index.html`), and the machine it
   registers runs instead of V7. Without `live/live.js` nothing is said; one that registers no machine (a stray `` ` `` or `${` in it also
   stops it) is named on the glass.
4. Change `machine.js` (its settings, banner, boot lines and files), `commands.js` (one
   `Phosphor.command({...})` for each command) and, if you like, `shell.js` (what a typed line does), and reload.
   Leave `shell.js` out and the machine has no shell: the glass says "no system installed." and SET-UP still
   works. For the Unix-like shell the examples use, take one of their `shell.js` files instead.

The id (`mine`) is what the browser keeps the visitor's files and saves under, so choose it once. `?machine=` and
`machines:` still reach the examples (see [Choosing machines](#choosing-machines)).

### Starting on a program of your own

A machine or site file can give the terminal a start program: something that has the glass at power-on, before any
boot line, instead of the self-test, the boot and the login (a title screen, say). The examples have none.

```js
Phosphor.poweron(function (S) {
  if (new URLSearchParams(location.search).has('machine')) return false;   // false: the usual start instead
  Phosphor.setupButton(false);                // SET-UP's button away (the bezel's and the phone row's), its place kept
  Phosphor.resetMenu(false);                  // holding the power button opens no reset menu; a quick press still restarts
  document.getElementById('out').textContent = 'press ^C';                    // the glass is the program's to draw on
  document.getElementById('log').textContent = 'press Control-C';            // and #log is what a screen reader hears
  S.onkey = function (key, event) {           // every key, wherever the focus is: 'a', 'Enter', 'Delete', 'C-c' for ^C ...
    if (key !== 'C-c') return false;          // false: the browser keeps it (Tab, Enter on a link)
    Phosphor.setupButton(true);
    Phosphor.resetMenu(true);
    S.login();                                // the guest logged in at once, the prompt at the top left
    return true;                              // true: the browser does nothing more with it
  };
});
```

It runs at every start: a visit, a reload, and the power button's restart too. Until the program lets go, nothing
typed reaches the machine: `S.onkey(key, event)`, if it sets one, gets each key typed anywhere on the page (not SET-UP's
own keys, a modifier key on its own (Shift, Ctrl, Alt, AltGr, Meta, Caps Lock), an Alt or Meta chord, a key still being composed, nor Enter or Space on the
monitor's own buttons) and each of the phone's soft keys (`event` null). It lets go with one of:

- `S.boot()`: the usual start, the warm-up, self-test, boot lines and login. It does not clear the glass: empty `#out`
  first if the program drew on it.
- `S.login()`: the glass cleared and the guest logged in at once, with none of the login's lines (the welcome, the mail
  notice, the phone's tap hint): the machine's prompt at the top left. A content mistake is still shown first, and a
  wrecked machine still fails to start as it does.

A wrecked machine whose `wreck.js` says so (`Phosphor.wreck.fails()`, as V7's, 4.3BSD's, IRIX's, Debian's, VMS's and TOPS-20's do) gets no start program: its
failing start comes straight away. A start program that returns `false` gets SET-UP's button and the reset menu back if it
took them away; one that never lets go keeps the glass, and no key reaches the machine until the page is reloaded.

`Phosphor.setupButton(false)` hides the SET-UP button at any time, and `Phosphor.setupButton(true)` shows it again; the
power button and the other soft keys stay. `Phosphor.resetMenu(false)` makes holding the power button do nothing (no
ring, no amber lamp, no reset menu) while a quick press still restarts, and `Phosphor.resetMenu(true)` gives the hold
back. Keep the way out obvious to everyone, screen readers included: the terminal's own `#log` region is what they
hear.

### Adding a machine

1. Copy the folder of the machine nearest to what you want, say `examples/v7-1979/` to
   `examples/pdp-1975/`.
2. Add a line for it to `examples/machines.js`:

   ```js
   pdp:{name:'pdp-11/45, sixth edition',year:1975,dir:'examples/pdp-1975',files:['shell.js','unix/files.js','unix/shell.js',
     'unix/people.js','unix/system.js','unix/text.js','unix/ed.js','v7.css','later.js','machine.js','fs.js','wreck.js']},
   ```

   `name` is what CONNECT shows. `year` is the machine's clock and `{year}`; its
   `installed:` date must fall before that year starts, or on January 1. A machine of today
   can take the visitor's own year with `year:new Date().getFullYear()`, as `linux` does. `files` load in
   this order, from the folder (a path like `games/zork.js` reaches a folder inside it). A `.css`
   file in `files` is added as a stylesheet before `site/theme.css`, so the site's colours still win.
   Machines are listed oldest first, and CONNECT always lists them by year, whatever order
   a site's `machines:` gives. `default:true` marks the machine that runs when the site has none of
   its own in `live/` (V7 in the template); with none marked, the oldest is the default.
3. Change its files:
   - `shell.js` is its shell, a copy of the one the other examples share (the starter's is its own; see [Copies](#copies)): keep it in `files`, or
     the machine has no shell.
   - `machine.js` is text in the same format as `site/`: set its `installed:` to suit the new year (V7's,
     1979-01-01, is after 1975 starts); settings first, then sections
     (`== banner ==`, `== boot ==`, `== dmesg ==` and the rest). The settings a machine can
     set besides the site's are `installed`, `user`, `homes` or `home`, `case`, `offline`,
     `shell` (`dos`, `dcl` or `bash`), `unix: no` (not a Unix system: the shell and the files leave out
     Unix's ways, such as `( )` subshells and owners and modes), `csh`, `perror`,
     `login`, `login prompt`, `login failed`, `root login`, `root prompt`, `root password`, `also root`,
     `backdoor`, `closed door`, `not found`, `mail notice`, `ls columns`, `disk full`, `signals`
     (`irix`: IRIX's signal numbers and names), `sysv` (System V's sh and the ways of its tools),
     `immutable` (yes: the site's files carry Linux's immutable attribute), `core mode` (a core dump's
     mode, as `-rw-------`), `tty` (the terminal's name in `who` and `tty`) and `destroy` (yes: the
     machine can be wrecked; one without it cannot); the machines between them use nearly every one,
     so look there for an example. `root login` (normally
     `root`) with `root password` is an account that logs in as the super-user, at the `root prompt`
     (normally `# `), and the Unix machines' `su` takes the same password; at the login prompt it
     counts case unless the machine has `case: ignore`. `also root: name/password` adds a second
     such account, and `disk full` is what a write says when a file passes 4 MB.
     `commands: -vi, -whoami` leaves out the shared Unix commands the real system did not have.
   - `fs.js` builds the system folders with `P.sys(path,'d')` for a folder and
     `P.sys(path,'f',{body:[...]})` for a file, and `P.programs(...)` makes a program file for
     every command that has a `path`.
   - `commands.js`, if it has one, adds the machine's own commands with
     `Phosphor.command({...})`, written like the ones in its `unix/` folder. A Unix machine's
     `unix/` folder holds the Unix commands it shares with the others (each file a copy, with an
     `origin:` line; see [Copies](#copies)): list them right after `shell.js` in its `files`, as V7 does, or leave out
     the ones it should not have.
   - `later.js` lists its games, and any other program that loads when first run; see
     [Games](#games). An empty one is fine; or take `later.js` out of `files`.
4. Open the page with `?machine=pdp`. A file that fails to load is named on the glass.

### Removing a machine

To keep a machine off your site, set `machines:` to a list that leaves it out (with `machines:` unset, `?machine=` can
reach every machine). To take it out of the
template, delete its line from `examples/machines.js` and its folder: each machine
keeps its own copies of what it uses, so no other machine needs it. `?machine=` with a name that is not in the catalog starts the default
machine.

### Copies

The example machines share no code: where several use the same thing (Zork and its Z-machine, the bulletin board,
the games V7 and 4.3BSD both have), each keeps its own copy, so a machine folder can be copied, changed or deleted
on its own. Every copy starts with a line saying where it came from:

```js
/* origin: phosphor:machines/shared/zmachine.js @ v1.0.0 */
```

The shell is one of them: each example's `shell.js` (the starter's aside) is a copy of the shell that was built into
the engine, with the origin `phosphor:engine/phosphor.js`, so the engine holds only the terminal.

`sh tools/copies.sh` lists every origin and its copies; `sh tools/copies.sh examples/dos-1988/games/zmachine.js`
lists that file's siblings, and its original where that file is still in the repository (a copy of
`examples/v7-1979/games/wump.js`, say), and shows how each differs from it. Check every copy: a bug found in one may be in
its siblings too, so look at each and fix it where it applies. Copies may differ on purpose, as each machine needs.

### Keeping Linux current

The other machines are fixed in their year. `linux` takes the visitor's year, but what it
shows (Debian 13.7, kernel 6.12.117, its package versions, and the apt and
unattended-upgrades logs, last run on 13 November 2026) was taken from Debian when this
release was made. Left alone, it ages into a server nobody patches, which is believable for
a while. Refresh it about once per Debian release, when a new major version comes out (Debian
14 "forky" is expected around 2027), or sooner if you like. In `examples/linux/`:

1. Start the current Debian in a container, for example
   `podman run --rm -it debian:trixie` (or the new release's name), and run `apt-get update`.
2. Take the release and versions from it, not from memory: `/etc/os-release`,
   `/etc/debian_version`, `bash --version`, `ls --version`, `apt --version`,
   `apt-cache policy` for each package the machine lists (in `commands.js`), and the
   kernel package's version and date (`apt-cache show linux-image-amd64`).
3. Update the kernel release and build string, the point release and systemd's version, kept once at
   the top of `commands.js` (`krel`, `kbuild`, `debian`, `systemd`); then the boot text in `machine.js`,
   `os-release` and the kernel's config in `fs.js`.
4. Update the package list and versions (`PKGS` in `commands.js`, the status records in `dpkg.js`), and the logs in `/var/log` (`apt/history.log`,
   `dpkg.log`, `unattended-upgrades/`) so their last run is a few weeks before the refresh.
5. Recapture the texts taken from a running trixie (`helps.js`, the `sd*.js` files, `pmaps.js`,
   `terminfo.js`, the `progs-*.js` files; `grep -rl 6.12.117` finds those that name the kernel),
   update `examples/linux/_build/` for the new packages, and run `sh examples/linux/_build/build.sh` (see [Building](#building)).
6. Check the messages a visitor is likely to see against the container, as a non-root user:
   `sudo`, `su`, `apt install`, `apt update`, `dpkg`, and `man` for a missing page. Check that
   each program the machine runs is still packaged (`neofetch`, for example, was dropped in
   Debian 13, and `fastfetch` took its place).
7. For a new major release, also update the codename and the major version everywhere (`grep -ri trixie`, `grep -ri 'debian 13'`),
   the `name:` in `examples/machines.js`, and the Debian rows in this README.
8. Run the machine and check its boot, `uname -a`, `cat /etc/os-release`, `apt list --installed`
   and `fastfetch`, then add a line to the changelog.

Its folder, `examples/linux`, has no year in its name, unlike the others, because its year is
the visitor's. A refresh changes only the files inside it (and, for a new major release, its `name:` in the catalog and the Debian
rows here).

## Games

The machines come with their games, ported from the originals: [GAMES.md](GAMES.md) lists every one, machine by
machine, with how they behave on a phone and the hours some of them keep. This section is about running them on
your site.

### Saves

Games that kept a save file or a score file in their day keep it in the visitor's own
browser (`localStorage`), under keys starting `phosphor-9/` and then the game's name:
`phosphor-9/rogue/...`, `phosphor-9/moria/files`, `phosphor-9/nethack/files`, `phosphor-9/adventure/...`,
`phosphor-9/startrek/...`, `phosphor-9/empire/save`, `phosphor-9/monster/...`, `phosphor-9/conquest/common` and so on.
A game on more than one machine keeps one set for all of them: Zork I, II and III releases 119, 63 and 25 save under
`phosphor-9/zork1/save/...` (`zork2`, `zork3`) on DOS and Linux, and each earlier release (the TRS-80's, CP/M's and the
Apple's) under its own name, such as `phosphor-9/zork1-r88/save/...`, so no release is offered another's saves; Adventure's saves are the same on
4.3BSD and VMS (VMS file names have no case, so there `ADVENTURE CAVE` finds a game saved as
`Cave`; on 4.3BSD the case must match, and VMS finds a 4.3BSD save
with capitals only when its name is typed the same way; TOPS-20's ADVENTURE is the DEC-20's own and keeps its
suspended game as a saved program in the guest's directory, under `phosphor-9/advent/...`),
and 4.3BSD's `zork` keeps its game under `phosphor-9/zork/dsave`, TOPS-20's DUNGEON (a later version) under `phosphor-9/dungeon/dsave`.
Nothing is sent anywhere, and clearing the site's data in the browser clears them.
The C128's disk is a save file too: what the visitor writes, renames or scratches is
kept under `phosphor-9/c128/disk`; the files the disk came with (the games, and the programs and files
made from `site/`) are made again at each power-on. The Apple IIe's disk is kept under `phosphor-9/apple2/disk`.
The TRS-80's disk is kept under `phosphor-9/trs80/disk`, and its cassette under `phosphor-9/trs80/tape`.
VM/370's A-disk, what the guest wrote, renamed or erased on it, is kept under `phosphor-9/vm370/guest191`, and the
Multics guest's home directory under `phosphor-9/multics/home`: only what the guest made, changed or deleted, so the
site's own files come back fresh, with any changes laid over them. The bulletin board keeps its callers, posts,
wall lines, comments and door games under `phosphor-9/bbs/`.
On the other machines (V7, 4.3BSD, IRIX, Debian, MS-DOS, CP/M, VMS, TOPS-20 and the starter), what changed in the files is kept under
`phosphor-9/` and the machine's id, `phosphor-9/v7/files`, `phosphor-9/linux/files` and so on (one machine open in two
tabs shares this key: when one tab changes the machine's files, the other says so once and keeps no more until it is
reloaded); a site that is not at the
top of its web address adds its folder (`phosphor-9/v7/files:/mysite/` for `https://example.github.io/mysite/`), so
sites that share one host keep apart. What is kept: what the visitor made, changed or removed in their home folder
(or anywhere on the disk on MS-DOS and CP/M), the guest's own files there among them (their startup files and
`guest files:`), and what root changed anywhere, system files included, and on Debian the immutable attribute root set
or cleared. A second name made
with `ln` is kept as a link to the same file and comes back as one after a reload, and a moved file keeps what its old
place gave it: a moved story file still plays, a moved device is still a device, and a file whose text is made as it is
read (`/etc/passwd` and the like) still makes it, unless root wrote new text into it. A file moved and not changed is
kept by where it came from, so it costs nothing from the room below. `/tmp` is not kept: a reload is a
reboot, and each of these systems emptied `/tmp` when it booted. Only the changes are kept, each with a note of what the
file was when it booted, so when you change a file in `site/` (or a new release changes a system file) a visitor's copy
of that file is dropped and your new version shows; their other changes stay. That goes for a file they moved and
did not change, too: the move is dropped and your new version is back in its own place. Where you add a file with the
name of a folder the visitor made, their folder and what is in it are left out, and at the next boot the machine says
so as its own `mkdir` says a name is taken (`mkdir: cannot make directory foo` on V7, `Unable to create directory` on
MS-DOS, `%CREATE-E-DIRNOTCRE` on VMS), once. To start a machine over, hold the power button
and reset it (see [SET-UP and the power button](#set-up-and-the-power-button)), or clear the site's
data in the browser; `persist: no` stops the keeping (what a browser has kept stays there, unused). Each machine keeps
up to 2M characters (a file of a megabyte and more fits), less when what the site keeps for everything else would leave
under 1M spare, but never less than 384K, so the other machines and the games keep their room in the browser's storage
(about 5 MB for each web address). When the changes outgrow that, or the browser's storage is full, the largest changed
files are left out (they stay for the visit, and the rest is kept), and the machine says its disk is full in its own words
(`no space on dev 6/0` on V7, `write error: No space left on device` after the name of the program that wrote the file
on 4.3BSD, IRIX and Debian,
`Insufficient disk space` on MS-DOS, `DISK WRITE ERROR` on CP/M, `%SYSTEM-F-EXDISKQUOTA` on VMS, `?Quota exceeded` on
TOPS-20), once each time another file is left out; removing files says nothing. What the full browser left out is kept
at the next prompt that finds room. When the browser has no room left, the disks of the TRS-80, the Apple IIe and the
C128 fail as a full disk did, and what was being saved is not written: the TRS-80's BASIC says `Disk full` (and `CSAVE`,
that it is out of memory), and a `KILL` or `RENAME` that cannot be kept fails as a directory write did (`Disk I/O error`
in BASIC, `* * ERROR 18 * *` at TRSDOS); the Apple's `SAVE`, `BSAVE`, `OPEN` of a new text file and the `CLOSE` after a
`WRITE` say `DISK FULL`, and its `DELETE`, `RENAME`, `LOCK`, `UNLOCK` and `INIT` say `I/O ERROR`; and on the C128
`DSAVE` ends as usual but the drive status, `DS$`, says `72,DISK FULL,36,00`. A browser that keeps nothing at all still
has the disk for the rest of the visit.

### Switching a game off

`commands: -rogue, -hunt` in `site/config.js` switches games off like any other command.
The program file stays in `/usr/games`, as it would on a machine where it was there and
not working, and running it gives `rogue: Command not found.` On VMS, `RUN [GAMES]MORIA` for a game
switched off says `%DCL-W-ACTIMAGE, error activating image DUA0:[GAMES]MORIA.EXE;1` and then
`-SITE-F-PRIMESHIFT, games are disabled during prime shift - see your system manager`, and so does its name on its
own, which `LOGIN.COM` defines as a foreign command for that image (with the symbol deleted, the name gets
`%DCL-W-IVVERB, unrecognized command verb`). This is the way to do it that survives an upgrade.

### Putting a stub back

A stub is a game that is listed and won't run, with a message in the style of the machine,
which is what every game was before the ports. Two ways:

- **As a text command**, in the machine's own `machine.js`, in its `Phosphor.content` text (V7's, 4.3BSD's and IRIX's
  already have `== command: ==` sections there, such as `sudo`):

  ```
  == command: hunt ==
  hunt: load average too high. try again after hours.
  ```

  It replaces the game on that machine only. The same section
  in `site/` would not do this: there it is a SET-UP page, and `hunt` stays the game.
- **In the machine**, in its `commands.js` on 4.3BSD, Debian, VMS and TOPS-20, which load it after `later.js`; on V7,
  whose `commands.js` loads only when first needed, and on any other machine, in a new file added to its `files` in
  `examples/machines.js` (after `later.js` where it has one):

  ```js
  P.stubs(['hunt','sail'],function(n){
    P.typeLine(n+': load average too high. try again after hours.');
  },{hidden:true,noHelpFlag:true});
  ```

  A stub defined after `later.js` wins over the game; its manual page stays. To drop the
  page as well, delete the game's line from `later.js`.

### Adding a game

A game is a file that defines a command, and an entry that names it:

1. Write the game as `examples/bsd-1987/games/coin.js`:

   ```js
   Phosphor.command({names:['coin'],run:function(args){
     Phosphor.typeLine(Math.random()<0.5?'heads':'tails');
   }});
   ```

   `Phosphor.ask(prompt, function(line){...})` reads a line; `Phosphor.program(...)` takes
   the whole screen (see `engine/phosphor.js` and the games already there for both). A
   full-screen program that shows part of a wider screen can pass its view through
   `S.pan(left, max, cursorColumn)`, so a sideways swipe pans it.
2. Add it to the machine's `later.js`:

   ```js
   game('games/coin.js','coin',{what:'toss a coin',syn:'coin',desc:['prints heads or tails.']});
   ```

   The first argument is the file, or a list of files that load in order, relative to the
   machine's folder. On V7, 4.3BSD and Linux the `game`
   helper, defined in that `later.js` before the games, gives the program file its path
   (`/usr/games`), so it shows in `ls` and `which`; a new `later.js` defines its own or calls
   `Phosphor.later` directly.
   On VMS and TOPS-20 the helper is `image('games/coin.js','coin')`. On VMS, `RUN [GAMES]COIN` also needs
   `['coin',1024]` added to the list of images in its `fs.js`; on TOPS-20, `RUN GAMES:COIN` needs `['coin.exe',8]`
   in the list of games in its `fs.js` and `coin:1` in `GAMES` in its `commands.js`. DOS, CP/M, IRIX, VM/370, Multics,
   the TRS-80, the Apple IIe, the C128, the starter and the bulletin board have no `later.js`; add one to the machine's `files` in `examples/machines.js` to give them games.

Edits inside `examples/` are replaced when you upgrade. To keep a game of your own across
upgrades, put both parts in `site/`: the game in, say, `site/games/coin.js`, and the entry in
a new `site/games.js`, with a `<script src="site/games.js"></script>` line after the other
`site/` lines in `index.html`:

```js
Phosphor.later('site/games/coin.js',{names:['coin'],path:'/usr/games',
  enabled:function(){return Phosphor.machine==='bsd'},
  man:{what:'toss a coin',syn:'coin',desc:['prints heads or tails.']}});
```

A path that starts with `site/` is the site's, from the page, whatever folder the machine is in
(`examples/` or `live/`); any other path is relative to the machine's folder. (The `../../site/...` of
1.x still works.) Without `enabled`, the game is on every machine.

### Removing a game

Delete its line from the machine's `later.js`, and the files that line names, unless something else loads them too
(V7's `games/cstdio.js` and `games/dict.js`, 4.3BSD's `games.js` and `games/curses43.js`, VMS's `help.js`). Its entry in `fs.js`, if it has one, keeps the
program file listed; delete that too if you want no trace.

Zork on DOS and CP/M is not a command, so `commands:` can't switch it off: it runs when its
`.COM` file is there. To remove it, delete its files from that machine's `fs.js` (on DOS,
the `/zork` folder line and the three after it; on CP/M, the three-line `forEach` statement
that puts the `zork` files), then `'games/zork.js'` from its `files` in
`examples/machines.js`.

On the Apple IIe, the games are files on its disk: delete their entries from `examples/apple2-1984/disk.js` (a
visitor who has saved, deleted or renamed a file on that disk keeps the disk they have until its site data is cleared). The C128's games are entries in
`examples/c128-1986/games.js`; delete one there. The TRS-80's games are entries in `examples/trs80-1981/disk.js`;
delete one there (a visitor who has saved, killed or renamed a file on that disk keeps the disk they have until
its site data is cleared).

## Looks

`site/theme.css` overrides the engine's colours. It includes a ready-made amber monitor:
remove the comment marks around it.

The tube effects come in two strengths. `full` draws a double glow round the text, a bright
band rolling down the glass, a flicker, and a cable that sways. `lite` looks much the same for
far less drawing: one small glow, the band moving in small steps (five a second) without
blending, the flicker held at its average, one inner shadow on the glass instead of two,
and no afterglow behind scrolling text (`clear` still fades). It is for browsers that draw the page without a graphics chip, where `full`
keeps half a processor core or more busy even while nothing is typed. The `effects:` setting picks one; `auto`, the default, uses `full`
unless the browser's WebGL is a software renderer (SwiftShader, llvmpipe and the like) or
missing, or the screen's warm-up draws at under 25 frames a second; then `lite`. Visitors can
switch in SET-UP, and their browser remembers. A reduced-motion setting in the
browser or system also stops the band, the flicker, the sway, the cursor blink and the afterglow,
whichever effects are in use. The styles are in `engine/phosphor.css`, under `html.lite`.

## Privacy

The terminal makes no requests to other servers: no fonts, analytics or trackers. The one
exception is `ping`, on the machines that had it, which, when a visitor pings your own domain,
sends small `HEAD` requests for the page to your own server and times the answers. Switch it
off with `commands: -ping` if you would rather it did not.

Games that kept a save or a score file in their day keep them in the visitor's own browser
(`localStorage`; see [Saves](#saves)), as do the disks of the Apple IIe, the TRS-80 and the C128, the guest's files on
VM/370 and Multics, and, unless `persist: no` is set, what visitors change in the files of the other machines. The
bulletin board keeps the handle a caller picks, and what they post, there too. SET-UP's settings are remembered there as well, with a list of the keys each machine has used
(so the power button's reset can clear them), and so are a wrecked machine's damage and what some machines keep of
their own (VMS's printer output and its MAIL settings, for example). Nothing is sent anywhere, and nothing else is stored.

## Building

The terminal itself has no build step. Five files of the Debian machine are generated, and `main` does not
keep them: `examples/linux/groff.js` (groff and its data files compiled from source), `examples/linux/kmods.js`
(`modinfo`'s data for every kernel module), `examples/linux/tzdata.js` (Debian's time zone files, for `zdump`),
`examples/linux/manpages.js` (the manual pages of the machine's packages and man-db's index of them, which `man`
formats with groff.js, and `whatis` and `apropos` search) and `examples/linux/games/nethack.js` (NetHack translated from its
C source). To make them, run `sh examples/linux/_build/build.sh` with podman installed (and the network, the first time). [`examples/linux/_build/README.md`](examples/linux/_build/README.md)
lists the sources, versions, checksums and licences, and explains each step. Without these files the Debian
machine still works: groff and its programs give their first answers, `modinfo` finds no modules, `man`,
`whatis` and `apropos` give short summaries of the commands instead of the real pages, `nethack`
reports that the game is missing, and `zdump` uses the browser's own time zone data. The live demo has them.
From 2.0.0, so does the zip attached to each [release](https://github.com/GaijinSystems/phosphor/releases),
`phosphor-vX.Y.Z.zip`: the release's files, ready to serve, without the build sources, which are in the repository at
the release's tag and in the release's source code archives.

## Upgrading

Replace `engine/` and `examples/` (and `index.html`, putting your `<title>` back in it, and any
`site/` script lines you added) with the new release. Leave `site/` and `live/` alone. Changes made inside
`examples/` are lost, so keep a note of them, or do them from `site/` or `live/` where this README shows
how. The release's zip has the Debian machine's generated files built in; if you upgrade from the repository instead
and want them, run `sh examples/linux/_build/build.sh` again (see [Building](#building)). From 1.x: delete `machines/`
and the `_build/` at the top (both replaced by `examples/`), take any `machine:` line out of `site/config.js`, and set
`machines:` to what CONNECT should offer (unset, it offers none); a machine of your own moves to `live/` (see
[Making your own machine](#making-your-own-machine)). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Licence

- **The terminal** (`engine/`, `index.html`, and `examples/` apart from the games and the other parties' files listed below) is free software under the
  [GNU Affero General Public License, version 3 or later](LICENSE).
- **V7's manual pages** (the text in `examples/v7-1979/man.js`, which `man` prints) are the UNIX Programmer's Manual, Seventh
  Edition, as V7's own `nroff` formatted them. They are under Caldera's licence for Ancient UNIX, whose notice is kept in the
  file: this product includes software developed or owned by Caldera International, Inc. The program in that file that prints them is under the AGPL.
- **V7's compiler and its tools** (`examples/v7-1979/v7bin.js`: cc, cpp, c0, c1, c2, as and as2, ld, size, nm, strip, the
  start-up files crt0.o, mcrt0.o, fcrt0.o and fmcrt0.o, libc.a and libm.a, and the a.out headers and name lists of the
  system's other programs; `examples/v7-1979/include.js`: `/usr/include`) are V7's own PDP-11 binaries and files, unchanged, which the PDP-11
  in `examples/v7-1979/pdp11.js` runs. They are under Caldera's licence for Ancient UNIX, whose notice is kept in each file;
  the emulator is under the AGPL.
- **4.3BSD's manual pages** (the text in `examples/bsd-1987/man.js`, which `man` prints on the 4.3BSD machine) are 4.3BSD's UNIX
  Programmer's Manual, as 4.3BSD's own `nroff` formatted them. The Berkeley pages are under the Regents' BSD licence, and the pages from
  UNIX/32V under Caldera's licence for Ancient UNIX; both notices, and which pages each covers, are kept in the file, which also holds 4.3BSD's `/usr/lib/whatis` for `whatis` and `apropos`. 4.3BSD's word list (`examples/bsd-1987/dict.js`, for `look`) is the UNIX/32V one, under Caldera's licence, with its notice. The program in that file that prints them is under the AGPL.
- **CP/M's DRI programs** (`examples/cpm-1982/dri.js`: ASM, DDT, DUMP, ED, LOAD, PIP, STAT, SUBMIT and XSUB, and the CCP and
  BDOS of a 64K CP/M 2.2, Digital Research's own CP/M 2.2 binaries, which the 8080 in `i8080.js` runs) are under the licence DRDOS, Inc. gave for CP/M in 2022
  (http://www.cpm.z80.de/license.html), whose notice is kept in the file.
- **The Debian machine's texts taken from Debian 13's packages** (the cows in `examples/linux/fs.js`, the `/etc/skel` files,
  the configuration files in `etc.js`, the package records in `dpkg.js`, nano's screens and help in `nano.js`, bash's
  help texts in `bashhelp.js`, the unit files in `sdunits.js`, the programs' texts captured in `helps.js` and the
  `progs-*.js` files, the `--version` and usage texts, and `LS_COLORS`) are under their packages' own licences:
  GPL-family, Artistic or compatible, as each package's `/usr/share/doc/*/copyright` says; bsd-mailx's `mail.help`, which its `mail` prints for `help`
  (in `examples/linux/unix/people.js`), is under its BSD licence. The terminal descriptions in `terminfo.js` are ncurses'
  terminfo.src, under its licence (`/usr/share/doc/ncurses-base/copyright`). The word list in `examples/linux/dict.js` is wamerican's,
  from SCOWL, under SCOWL's own permissive licence.
- **The Debian machine's zstd** (`examples/linux/zstd.js`) is a port of zstd 1.5.7's compressor, whose C source is
  Copyright (c) Meta Platforms, Inc. and affiliates, under the BSD licence whose text is kept in the file; the port is
  under the AGPL.
- **The Debian machine's groff** (`examples/linux/groff.js`, made by `examples/linux/_build/build.sh`): GNU groff 1.23.0 with Debian's
  patches, compiled to WebAssembly, and groff-base's macro and font files, under the GNU GPL version 3 or later (the macro
  files keep their own notices). Its `preconv` includes uchardet 0.0.8, under the Mozilla Public License 1.1 or the GNU GPL
  version 2 or later or the GNU LGPL version 2.1 or later. Emscripten's runtime in it is under the MIT licence. The complete
  source is in `examples/linux/_build/`.
- **The Debian machine's time zone data** (`examples/linux/tzdata.js`, made by `examples/linux/_build/build.sh` from tzdata 2026f in
  `examples/linux/_build/tzdata/`) is in the public domain, as the tz database is.
- **The Debian machine's manual pages** (`examples/linux/manpages.js`, made by `examples/linux/_build/build.sh` from the page sources in
  `examples/linux/_build/manpages/`) are the pages Debian 13's packages ship, each under its package's licence, as the package's
  `/usr/share/doc/*/copyright` says.
- **The Debian machine's module data** (`examples/linux/kmods.js`, made by `examples/linux/_build/build.sh` from the captures in
  `examples/linux/_build/kmods/`) is what `modinfo` prints for the Linux kernel's modules: the modules' own fields, under the kernel's
  licence, GPL version 2.
- **4.3BSD's own programs ported from its sources** (`examples/bsd-1987/calc.js`: bc and dc, with bc's `lib.b`;
  `roff.js`: nroff, tbl, eqn, col and the rest, with the -man and -me macros; `ucb.js`: compress, units, spell and the
  others, with units', spell's and eign's data; `cc.js`, `pcc.js` and `c2.js`: cc, pcc and c2, with the headers of
  /usr/include, the lint library's declarations and the names in libc and libm; `f77.js` and `f77gen.js`: f77;
  `lisp.js`: Franz Lisp, liszt, lxref and fp; `learn.js`: learn; and the words of `commands.js`) keep their origins' terms: the Regents' BSD licence for the Berkeley code,
  and Caldera's licence for Ancient UNIX for what came from AT&T (lib.b, the units, spell and eign data), as each file notes.
- **4.3BSD's /usr/lib texts and the programs' data** (`examples/bsd-1987/libdata.js`: the -ms, -me and -man macros and the
  other files of /usr/lib/tmac and /usr/lib/ms, units' table, lib.b, diction's and explain's tables; `learndata.js`: learn's
  lessons; `tools.js`: style's and diction's dictionaries) are the distribution's own files, under the Regents' BSD licence for
  the Berkeley ones and Caldera's licence for Ancient UNIX for those from AT&T's UNIX/32V, with the notices kept in each file.
  Berkeley Mail's `/usr/lib/Mail.help` and `/usr/lib/Mail.rc` (in `examples/bsd-1987/fs.js`) are the tape's too, under the
  Regents' BSD licence.
- **The Multics sources the terminal draws on** (in `examples/multics-1981/`: `calendar.js`'s letters, from letseg_.alm;
  `lang.js`'s diagnostics, from pl1_error_messages_ and fort_message_table; `runoff.js`, a port of RUNOFF's filling,
  adjusting and paging routines) keep the notices of Honeywell Information Systems, Honeywell Limited and MIT, and the
  permission Bull HN released the Multics sources with, quoted in each file: use, copying, changes and distribution for
  any purpose and without fee, provided the notices, the historical background and the permission appear, and the names
  of MIT, HIS, Bull and Bull HN are not used in advertising. RUNOFF's own notice also allows copying and use, but not
  selling it. The rest of each file is under the AGPL.
- **Multics's info segments and Emacs documentation** (`examples/multics-1981/infosegs.js`: Multics MR12.8's info segments
  dated 1980 or earlier, their own text with the dates in 1980's form; `emacsdoc.js`: the documentation MR12.8's Emacs
  12.10 shows for its commands, unchanged) carry no notice or licence in their files, and are not under the AGPL.
- **VMS's help libraries and system files** (`examples/vms-1988/helplib.js`, `edthelp.js`, `mailhelp.js`, `phonehelp.js`
  and `anlrmshlp.js`: VAX/VMS V4.6's help libraries for DCL, EDT, MAIL, PHONE and ANALYZE/RMS_FILE; `blocks.js` and
  `blocks/`: the system disk's images and libraries, and SYSUAF.DAT) are, as each file says, DIGITAL's text and bytes,
  unchanged, read off a V4.6 system installed from the VAXVMS046A kit. No licence comes with them, and they are not
  under the AGPL.
- **TOPS-20's help files** (`examples/tops20-1986/hlp.js`) are the .HLP files of DEC's TOPS-20 6.1 distribution and of
  FORTRAN-20 V10, the text of DEC and of the programs' authors, unchanged, with the notices some of them carry
  (copyright Digital Equipment Corporation). No licence comes with them, and they are not under the AGPL.
- **IRIX's manual entries and headers** (`examples/irix-1993/man.js`: IRIX 4.0.5's own preformatted manual entries, from
  the 4.0.5 CD, and cc(1) from the 4.0.5F maintenance CD, as nroff printed them for Silicon Graphics, copyright Silicon
  Graphics, Inc.; `include.js`: the /usr/include headers of the IRIS Development Option for IRIX 4.0.5, each with its own
  notices, from Silicon Graphics, MIPS Computer Systems, AT&T and the Regents) come with no licence. Some of the headers
  say they hold unpublished proprietary information of Silicon Graphics and may not be disclosed to third parties or
  copied without its prior written consent, and others that their use, disclosure or reproduction is prohibited without
  the prior express written consent of MIPS. The program in `man.js` that shows the entries is under the AGPL.
- **The games** keep the notices they came with, in their own files, and each is under
  those terms, not the AGPL; the new code written for them (the Z-machine, the DDL
  interpreter, the robots in `hunt` and Conquest's scheduler, the five V7 games rewritten
  without source, Debian's `frotz`, `sl`, `cowsay`, `fortune` and `cmatrix` programs, the Apple's, the TRS-80's and the Commodores' BASICs and TRSDOS, the C128's READ program, and the bulletin board's doors) is under the AGPL with the rest.
  NetHack is the exception: its file, including the C library, file system and vt100 written for
  its port, is under the NetHack General Public License, as the file says; `examples/linux/_build/build.sh` makes it, and its complete
  source (the release, the patches and the translator) is in `examples/linux/_build/nethack/`. The table below sums up what each notice
  says and where the doubts are. It is a summary, not legal advice: if you publish the games,
  read the notices and decide for yourself, and remove any you are not comfortable with
  (see [Removing a game](#removing-a-game)).

| Games | Source | Terms | Caveats |
|---|---|---|---|
| V7: `backgammon`, `fortune`, `hangman`, `quiz`, `wump`, and the word list; 4.3BSD: `wump` (the V7 program); V7 and 4.3BSD: `arithmetic`, `bcd`, `chess`; 4.3BSD: `quiz` (98% the V7 program, with no notice of its own) | Version 7 Unix (`bcd` from the Sixth Edition) | Caldera's licence for Ancient UNIX, kept in each file | Its advertising clause conflicts with GPL-family licences such as the AGPL, and whether Caldera could grant it at all is disputed. Fortunes and quiz answers quote other people's words |
| V7: `bj`, `moo`, `ttt`, `ppt`, `words` | 2.11BSD | No notice | Very probably Bell Labs code, so as above |
| `ching` (V7 and 4.3BSD) | V7, with logic from NetBSD | Caldera and the Regents, kept | The hexagram text is the Wilhelm/Baynes translation of the I Ching (1950), which is likely still in copyright and covered by neither notice |
| 4.3BSD: `backgammon`, `battlestar`, `boggle`, `canfield`, `cfscores`, `cribbage`, `fish`, `hunt`, `rain`, `sail`, `snscore`, `teachgammon`, `trek`, `worms` | 4.3BSD | The Regents' notice, kept | The 4.3BSD notices point to the Berkeley Software License Agreement, which is not in the source, so there is no explicit grant; the later NetBSD versions carry a BSD licence. `trek` adds its authors' own permission. Boggle, Mille Bornes, Monopoly and Wooden Ships and Iron Men are trademarks named in the games' text |
| 4.3BSD: `mille`, `monop`, `fortune` | 4.3BSD | No notice in the files | As above, with nothing in the files at all |
| 4.3BSD: `btlgammon` | 4.3BSD | No notice | The old V7 program, so if it is Bell Labs code the Caldera question above applies |
| 4.3BSD: `doctor` | 4.3BSD's `doctor.l`, which has no notice | The Regents' four-clause BSD licence from Net/2's almost identical copy, kept | Net/2 is the release AT&T's Unix Systems Laboratories sued over |
| 4.3BSD: `aardvark` | 4.3BSD | No notice on the game; the Regents' and UCLA's on what was around it | No grant for the game text |
| 4.3BSD: `zork` (Dungeon V2.0a), TOPS-20: `DUNGEON` (Dungeon V2.6A) | 4.3BSD: New Mexico Tech's DEC-20 FORTRAN of V2.0a (Usenix 1987 tape, TUHS), with the text of 4.3BSD's `lib/dtext.dat`; TOPS-20: Dungeon 2.5.6 with 2.5A's text (DEC's RT-11 source disk) | Infocom's notice, kept: *commercial usage strictly prohibited* | Non-commercial, and no grant to copy or change it. Microsoft's 2025 MIT release of Zork I to III does not name Dungeon |
| Colossal Cave (4.3BSD and VMS) | NetBSD | BSD licence, kept | |
| TOPS-20: `ADVENTURE` (`advent.js`) | Crowther and Woods' ADVENT.FOR and ADVENT.DAT, 350 points (1977) | No notice in the source; the credits are kept in the file | The program's data file is included as it is |
| 4.3BSD: `number`, `primes`, `factor`, `banner`, `hangman`, `worm`, `robots`, `snake` (`games.js`, `banner-font.js`) | NetBSD | BSD licence, kept | |
| Rogue | Rogue 5.4.4 | BSD licence, kept, with the notice for the parts based on the work of Nicholas J. Kisseberth | |
| Zork I, II and III (DOS, Linux) | Infocom's story files, releases 119, 63 and 25 | MIT licence (Microsoft, 2025), kept | The licence covers the software, read here as including the story files; Zork is a trademark and the licence does not cover the name |
| Zork I and II on the TRS-80 (releases 15 and 7, 1981) and CP/M (28 and 19, 1982), Zork I, II and III on the Apple IIe (88, 48 and 17, 1984) | Infocom's story files as sold, from The Obsessively Complete Infocom Catalog (eblong.com/infocom); the source and SHA-256 of each are in its file | No licence: Infocom's copyright, kept as period files | Microsoft's MIT release covers the final releases above, not these; Zork is a trademark |
| Apple IIe: `GUESS`, `BAGELS`, `LANDER`, `KINGDOM` | New, for this terminal | AGPL, with the rest of `examples/` | |
| C128: `HELLO`, `NICOMACHUS`, `ONE CHECK`, `BUZZWORD`, `DIAMOND`, `SINE WAVE` | *BASIC Computer Games* (1978), the listings Vintage BASIC carries | Public domain: on 15 June 2022 David Ahl placed everything he had written or edited in the public domain; the book credits each of these to him alone. Quoted in `games.js` | He asks that his work be used for educational and historical purposes and not for profit, which is a wish, not a condition. Only his own programs are used: the book's other games are other people's |
| TRS-80: `BULLSEYE`, `BUZZWORD` | *BASIC Computer Games* (1978), the listings coding-horror/basic-computer-games carries | Public domain: on 15 June 2022 David Ahl placed everything he had written or edited in the public domain; the book credits both to him alone. Quoted in `disk.js` | He asks that his work be used for educational and historical purposes and not for profit, which is a wish, not a condition. Typed in as a Model III owner would: `RND(0)` for `RND(1)`, `CLEAR 500` in `BULLSEYE`, the titles centred in 64 columns |
| TRS-80: `WORM` | New, for this terminal | AGPL, with the rest of `examples/` | |
| The bulletin board: Star Haul, Deep Mine | New, for this terminal | AGPL, with the rest of `examples/` | |
| VMS: Star Trek | SST2K 2.10 | BSD licence, kept | It descends from older programs whose authors' grant to relicense is not on record; Star Trek is a trademark |
| VMS: Empire | Chuck Simmons's C Empire, in Walter Bright's VMS release | Simmons's Empire General Public License, kept, with Bright's statement | Bright calls it a copy of his copyrighted Empire, whose own sources are non-commercial |
| VMS: Monster | Rich Skrenta's VAX Pascal | "You may freely copy, distribute and change Monster", kept | No warranty disclaimer |
| VMS: Moria | Moria 4.8, VAX Pascal | Robert Alan Koeneke's notice, kept: may be copied and changed, not sold | Non-commercial, and it calls itself public domain while keeping all rights. This is not Umoria, the later GPL version |
| VMS: Conquest | Conquest 4.22, Ratfor | Poskanzer and Leres's permission notice, kept | Keep the notice in all copies and supporting documentation |
| Linux: the cows in `/usr/share/cowsay/cows` (`fs.js`) | cowsay 3.03+dfsg2 as Debian ships it, Tony Monroe; each cow's own credits are in it | The same terms as Perl, the Artistic License or the GNU GPL version 1 or later, noted in the file | The `cowsay` program reading them is new |
| Linux: `fortune`'s sayings (`fs.js`) | Quotations from works published before 1912 | Public domain | The program is new; none of BSD's or fortune-mod's files are used |
| Linux: `sl` | New, after Toyoda Masashi's `sl` | AGPL | Behaviour follows the original; the program and the drawings are new, so his notice is not needed, and he is credited |
| Linux: `nethack` | NetHack 3.6.7 (`nethack-367-src.tgz` from nethack.org) | NetHack General Public License, kept, with every source file's notice; the patch against 3.6.7, the new `fakecap.c` and the C library headers it was built against are in a comment at the end of the file | Copyleft: the NGPL wants the whole of any work containing NetHack under identical terms, so it is kept in its own file, loaded only when it runs. The file points to the upstream source for the rest, and the NGPL allows that pointer only for noncommercial distribution: a commercial site must offer the complete source itself |

- **The example content** in `site/` is dedicated to the public domain under
  [CC0 1.0](site/LICENSE). Copy any of it without credit.
- **Your own content** is yours. Replacing the examples in `site/` with your own words
  does not put them under any of these licences.

The AGPL asks that people using a changed version can get its source. SET-UP's SOURCE
page handles that: it shows the address set by `source:` in `site/config.js`. If
you change the terminal's code, point that setting at wherever your changed copy lives.
