# Changelog

## 2.0.1 (2026-11-28)

- `Phosphor.version` says the release it is (it still said 1.0.0).
- Sound is off by default: a site without a `sound:` line, and the template's own `site/config.js`, start silent;
  visitors turn the keyclicks on in SET-UP, and their browser remembers.
- SET-UP's reset menu says that the teletype setting is kept too, on the machines that have one.
- 4.3BSD's `wump` and TOPS-20's DUNGEON no longer load files from another machine's folder: 4.3BSD keeps its own
  copies of V7's `wump.js` and `cstdio.js`, and DUNGEON moves to `examples/tops20-1986/dungeon.js`.
- `sh tools/copies.sh FILE` also compares a copy with its original when that file is still in the repository.
- The documentation was checked against the code throughout: the README, `GAMES.md`, `site/CUSTOMIZE.md`, the build
  notes and the comments in `site/` and the starter machine say what the code does.
- A wrecked shared machine (V7, 4.3BSD, IRIX, Debian, MS-DOS, VMS, TOPS-20, VM/370, Multics) stays wrecked until
  SET-UP's reset (hold the power button): nobody comes to restore it. The in-console recoveries are gone (the tapes, CD
  and DVD, stand-alone BACKUP, DDR, BOS, KLINIT and DUMPER, DOS's A: diskette, VMS's CONSOLE key), and a failed start
  shows only what the machine itself prints. The personal machines' DISKS key is unchanged.
- Nothing a visitor types can freeze the page any more:
  - the shells: brace expansion of huge products, counted over the whole line (bash: "brace expansion: failed to
    allocate memory for N elements", which real bash would only reach out of memory; csh: "Arguments too long.", as its glob counts
    every word of the command), thousands of braces deep, a self-feeding `eval` (ends as bash's stack overflow does),
    very long lines with Tab completion or history expansion;
  - regular expressions: V7's and 4.3BSD's `find -name` (and 4.3BSD's `find name`), Debian's `find -name`, `-path` and
    `-lname`, IRIX's `man -r`, 4.3BSD `egrep`, `awk` and `explain`, Debian's `fortune -m`, `whatis` and
    `apropos -r`/`-w`, `nl`, `tac`, `csplit`, `pgrep`, `sysctl -r` and NetHack's options, VMS symbol substitution,
    Multics qedx and star names; Debian's own safe matcher takes every risky pattern and
    never falls back to the browser's; Perl's patterns never use the browser's matcher when they are risky (`-0777` too);
  - a crafted `.bz2` (a block longer than its header allows is bad data, as in bzip2; the output is capped);
  - programs: 4.3BSD `m4` powers and Lisp printing a circular list, Multics emacs keyboard macros (BREAK stops them),
    runoff `.gb` and FORTRAN/PL/I format repeats, TOPS-20 FORTRAN (zero-step implied DO, huge arrays, DATA repeats and
    field widths), VM/370 an EXEC variable that names itself, MS-DOS DEBUG writing far past a file's end, Apple IIe
    BLOAD over the text window, an Apple GET loop (a second ^C within a second stops it).
- Names such as `__proto__` and `constructor` can no longer change every object on the page (4.3BSD `cc` and `f77`,
  Debian `useradd`, `chsh` and `chfn`) or be taken as character classes, commands or keywords (`[[:constructor:]]`,
  GNU `tr`, IRIX `cc`, CP/M, VM/370 EXECs, Multics FORTRAN).
- Saved state is trusted less: a tampered list of compiled programs can no longer delete other saves (V7, 4.3BSD),
  and tampered TOPS-20 tapes and ADVENTURE images, Apple disks and Multics or CP/M damage records are refused.
- The engine: a slow server no longer makes a site start the wrong machine (live/live.js is waited for, and a machine
  that registers late reloads the page once); one machine open in two tabs no longer has one silently overwrite the
  other's files; folders thousands deep no longer break the prompt; a start program that returns `false` gets SET-UP
  and the reset menu back; `speed:` is kept between 0.1 and 10; site paths with `..` are worked out; the afterglow no
  longer piles up in a hidden tab.
- Fixed:
  - Apple IIe: EXEC files ran every line as empty.
  - Commodore 128: a RUN/STOP at a program's end stopped the next RUN; arrays now count toward memory (FRE,
    ?OUT OF MEMORY ERROR).
  - Debian: `/usr/games/frotz-launcher` is a script again; GNU `tr` knows `[:xdigit:]`, `[:blank:]`, `[:cntrl:]`,
    `[:print:]` and `[:graph:]`, and `[:space:]` includes the newline; `sed` past memory says so; `gunzip` output is
    capped.
  - MS-DOS: BREAK ON works; ^C stops a long DEBUG trace; a batch file run from another no longer returns to it; the
    empty A: no longer shows the DOS diskette's files.
  - VMS: MAIL.MAI shows the same protection in every display; EMPIRE's replay takes much less storage.
  - 4.3BSD: backgammon, aardvark, zork and battlestar say when a save fails; `tsort`, `apply -a` and `window` crashes.
  - 4.3BSD: its tools open a file by its exact name, as Unix does (`sort photo01` no longer opens `photo01.pic`), and not
    through a locked folder.
  - The modem's S-registers are S0 to S255, with values 0 to 255.
  - Debian: `seq` writes its numbers a chunk at a time, with no limit on how many (it stopped silently after 100001);
    ^C or a closed pipe ends it.
  - Debian: `timeout` ends a full-screen program it started (`cmatrix`, `nethack`, `nano`, `vi`, `man`, `frotz`) as
    SIGTERM does, status 124 (a program may set `S.onKill` to tidy up); `/etc/shadow` has its lines, matching
    `/etc/passwd` and `passwd -S`, root's to read.
  - MS-DOS: batch files take `%0` to `%9`, `%%` and `%NAME%`, and there is SHIFT; ^C in EDLIN goes back to its `*`
    prompt and keeps the lines entered; the empty A: drive answers "Not ready error reading drive A" for every command.
  - TRS-80: strings from DATA and literals stay in the program text, as in Level II, so BUZZWORD/BAS runs.
  - TOPS-20: MAIL sends on CTRL/Z as on ESCAPE; EDIT's F and S keep the first string when ESCAPE separates them;
    NOUT and RDTTY into memory use real PDP-10 byte pointers.
  - The starter's `cat` refuses a protected file.
  - bash: a brace inside a brace keeps what comes before it as typed, as bash does (`{1..{3..5}}` is `{1..3} {1..4}
    {1..5}`).
  - TOPS-20: saved ADVENTURE games are accepted again (the new check took its true/false tables for damage); EDIT's
    F and S typed with ESCAPE run at RETURN.
  - Debian: `timeout` that ends a program ^Z had stopped ends its job too; `/etc/shadow` no longer breaks when root has
    removed `/etc/passwd`.
  - The Apple IIe's and C128's put-off disk saves are made when the page goes.
  - V7: compiled programs kept in folders more than 40 deep are no longer forgotten.
- Faster: the Commodore 128 and TRS-80 redraw only what changed; the TOPS-20 and MS-DOS processors, TOPS-20 FILCOM,
  VMS ANALYZE SEARCH and MONSTER's saves, VM/370's disk saves, and Debian's start do less work.
- V7 no longer loads `vi.js`, nor Debian `ed.js`: neither machine had the command. VMS's `monster.js` marks the Pascal
  runtime it copies from `moria.js` with an `origin:` line.

## 2.0.0 (2026-11-28)

The engine is the terminal; every machine is an example beside it, and a site's own machine has a folder of its own.

- The machines move from `machines/` to `examples/`, and the catalog to `examples/machines.js`. V7 is still the
  default, marked `default:true` there rather than by being the oldest.
- A site's own machine goes in `live/`: `live/live.js` registers it with `Phosphor.machines({...})`, and the engine
  finds it without a line in `index.html`. It runs instead of V7. Without `live/live.js` nothing is said; one that
  registers no machine is named on the glass.
- `machine:` and `machine: random` are gone; a line still setting `machine:` is reported on the glass. `machines:`
  now only lists what SET-UP's CONNECT offers, and `machines: all` offers every machine; unset, CONNECT says there
  are no machines to connect to. `?machine=` reaches the listed machines, or, with `machines:` unset, any machine.
- After a hang-up the bulletin board goes back to the site's default machine when it cannot tell where the caller
  came from, else to another machine CONNECT offers, and stays at the modem when there is none.
- `machines/shared/` is gone: each machine keeps its own copies of what it used from there (Zork and its Z-machine,
  with only the story releases that machine has, the bulletin board and its modem, eight-dot-three names, V7's and
  4.3BSD's shared games, `unix.js`, adventure). Every copy starts with an `origin:` line, and `tools/copies.sh`
  lists the copies of each file and how they differ.
- A starter machine, `examples/starter/`: a prompt, five commands and one file, commented, to copy for your own.
- The shell, what a line typed at the prompt does, leaves the engine, which is now the terminal alone: a machine
  brings its own with `Phosphor.shell(factory)` in one of its files. Each example keeps a copy of the shell that was
  built in, in its `shell.js`, with an `origin:` line (`tools/copies.sh` lists them; check every copy), and the
  starter has a small shell of its own. A machine without one, or whose factory returns nothing, has no system (the
  glass says so, and SET-UP still works). What the terminal lends a shell, and asks of it, is internal and may change.
- The Debian machine's build sources move from `_build/` to `examples/linux/_build/`, beside the files they make.
- From 2.0.0, each release on GitHub has a zip of its files with the Debian machine's generated files built in,
  ready to serve.
- The shared Unix commands leave `engine/commands/`, which is gone, and `index.html` no longer loads them: V7, 4.3BSD,
  IRIX and Linux each keep copies in their `unix/` folder (`csh.js` only on 4.3BSD and IRIX), listed in their
  `files` right after `shell.js`, with an `origin:` line. `unix: no` now only marks a machine that is not Unix, for
  its shell, its files and the escape sequences the glass takes.
- SET-UP's FILES key no longer knows about V7's a.out: a machine gives the bytes of files it keeps its own way through
  `Phosphor.exportBytes`, as V7's `later.js` now does.
- A command that a file of the site's defines with `Phosphor.command` wins over the machine's own of the same name, as
  it already did over the shared Unix commands; the machine's files are taken first, whatever order they load in.
- A machine's file that starts with `site/` (a game of the site's own, say) is loaded from the page, whatever folder
  the machine is in; `../../site/...` still works from `examples/`, and now from `live/` too.
- A start program: `Phosphor.poweron(fn)` has the glass at power-on instead of the boot and the login (a title screen,
  say), and lets go with the usual start or with the guest logged in at once. `Phosphor.setupButton(false)` hides the
  SET-UP button and `Phosphor.resetMenu(false)` makes holding the power button open no reset menu, each until turned
  back on. A machine whose `wreck.js` says its start will fail (`Phosphor.wreck.fails()`; so far only V7's does) gets
  no start program.
- In SET-UP's CONNECT, an entry of a site's `connectOffer` with its own `go()` is followed even for the machine that is
  on now, instead of "already on".

## 1.0.0 (2026-11-27)

First public release of PHOSPHOR-9 as a template, split out of the single-file terminal
behind gaijin.systems.

- On a desktop the monitor sits at the top of the window, centred across, and the cable hangs below it. A new
  `cord desktop:` setting gives the coil its own number of turns on a wide screen.
- Split into `engine/` (the terminal), `machines/v7-1979/` (the imaginary computer) and
  `site/` (your content), loaded by plain `<script>` tags: works opened from disk.
- Built-in commands live in `engine/commands/`; switch any of them off with `commands:`.
- The whole letter is content now (`== mail ==`), not just its project list.
- `{site}`, `{hostname}`, `{owner}`, `{email}` and `{year}` placeholders in any section's text. On the machine that keeps
  the visitor's own time, a struck date followed by a `{year}` date (`~~2025-06-01~~ {year}-06-01`) shows only the real date.
- New settings: `title`, `badge`, `source`, `commands`, `hostname`, `domain`, `prompt`; machine settings
  `installed`, `user`, `offline`.
- A SOURCE page in SET-UP (f5), pointing at the terminal's source code (GNU AGPL).
- Files that fail to load (missing, or a stray backtick inside) are named on the screen
  at start, including when the page is opened from disk.
- A machine's text commands (`== command: ==` in its own files) never take a core command's name; `commands: -name`
  removes them too. The site's own `== command: ==` sections are SET-UP pages (see below).
- SET-UP's ABOUT key is off when there is no `== about ==` section.
- Optional `site/theme.css` for colours, with an amber example.
- Screen readers hear each finished line; links show a focus outline and open with Enter;
  reduced-motion settings also stop the cursor blink and the afterglow.
- PageUp and PageDown scroll back through the output.
- Some things to find, if you know where to look.
- SET-UP's Fill setting puts the cable away and makes the monitor, bezel and all, as big as the window allows; the
  browser remembers.
- `lite` tube effects for browsers that draw without a graphics chip: one small glow, a stepped,
  unblended band, a still flicker, a lighter inner shadow, no afterglow when scrolling. New setting `effects:` (`auto`,
  `full`, `lite`); `auto` picks `lite` for a software or missing WebGL, or a slow warm-up. Visitors
  switch it in SET-UP's Effects row, and the browser remembers.
- On touch screens, a small row of keys on the glass: esc, ^C, ^D, ^Z and tab.
- Several machines: `machines/machines.js` lists them, `machine:` and `machines:` choose,
  and SET-UP's CONNECT (f2) or `?machine=name` switches; `Phosphor.connectOffer` can change what CONNECT lists.
  New machine setting `homes`.
- A real shell: pipes, `<` `>` `>>`, `2>` `2>&1`, `&&` `||`, quotes, `$VARIABLES`, wildcards, `#`
  comments, and shell scripts (`sh file`, or `chmod +x` and `./file`). Each command on a line runs
  after the one before has finished, and its backticks and variables are worked out when its turn
  comes.
- The file system can be written: `>`, `touch`, `mkdir`, `cp`, `mv`, `rm`. Unless `persist: no` is set, a visitor's
  changes are kept for their next visit (see below). A file holds up to 4 MB; past that, the machine says its disk is
  full. `cat` and friends read the keyboard until Ctrl-D.
- `ed`, the standard editor, with its addresses, regular expressions and `?`.
- `vi`, the visual editor, on the machines that had it, drawn on the glass.
- Colossal Cave, the 350-point version, on the 4.3BSD machine: `adventure`, in `/usr/games`, with
  `suspend` and resume, kept in the browser. VMS has it too, as `RUN [GAMES]ADVENTURE`.
- Small Berkeley games there too: `wump` (V7's, as 4.3BSD shipped it), `hangman`, `worm`, `robots`, `snake`, `banner`, `number`,
  `primes`, `factor`. `robots` and `snake` keep their scores in the browser.
- Rogue on the 4.3BSD machine, ported from the C of version 5.4.4, with `S` and the top ten kept in the
  browser. It shrinks its type to show the whole 80x24 where that stays readable, and pans where not.
- Each machine's year is set once, in `machines/machines.js`, and `{year}` follows it.
- More machines: a VAX-11/780 running 4.3BSD; a PC running MS-DOS 3.30 with `C:\>`, `dir`, `edlin`
  and `Abort, Retry, Fail?`; a Silicon Graphics Crimson running IRIX 4.0.5 with `hinv` and `fsn`;
  an S-100 box running CP/M 2.2 with `A>`, `PIP` and `STAT`; and a VAX running VMS, with versioned
  files and DCL. New machine settings: `home`, `shell`, `unix`, `login`, `csh`, `login prompt`,
  `root login`, `root prompt`, `root password`, `login failed`, `closed door`, `backdoor`, `also root`,
  `not found`, `mail notice`, `ls columns`, `disk full`.
- Every game in V7's `/usr/games` plays: `arithmetic`, `backgammon`, `banner`, `bcd`, `bj`, `checkers`,
  `chess`, `ching`, `cubic`, `fortune`, `hangman`, `maze`, `moo`, `ppt`, `quiz`, `reversi`, `ttt`, `words`
  and `wump`, ported from their source, or from 2.11BSD's sources checked against the V7 programs.
  `banner`, `checkers`, `cubic`, `maze` and `reversi`, whose source is lost, are rewritten to match the
  real programs' output.
- So does all of 4.3BSD's: also `aardvark`, `battlestar`, `boggle`, `btlgammon`, `canfield`,
  `cfscores`, `cribbage`, `doctor`, `fish`, `hunt` (with robot players), `mille`, `monop`, `rain`,
  `sail`, `snscore`, `teachgammon`, `trek`, `worms` and `zork`, which is Dungeon, as on the tape.
- VMS runs the games in `[GAMES]`: Adventure, Conquest, Empire, Monster, Moria and Star Trek.
  Moria and Conquest keep their sites' play hours, by the visitor's clock. Moria's help is VMS HELP on its
  own help library, recovered from the damaged copy of MORIAHLP.HLB that survives, with its blank lines placed
  as in Moria UB 5.00's MORIAHLP.HLP, where it has the topic.
- DOS and CP/M run the real Zork I and II on a Z-machine interpreter, and keep some of its replies
  at the prompt. DOS has Zork III too; CP/M, set up before it came out in 1982, does not.
- Games load the first time they run. Each machine's `later.js` names its games and holds their
  manual pages, so `ls`, `man` and `which` work before then. `commands: -name` switches a game
  off; the README shows how to add, remove and stub one.
- CP/M's `USER` areas keep their files apart.
- 4.3BSD checked against the real system: its error messages and usage lines, `ls` in columns with
  `-F`, `-s` and `-i`, `ps aux`, csh variables, `setenv`, one-line `if`, `which`, `whereis`, `last` and
  `limit`, and the real `/usr/games`. New machine setting `perror`.
- Text tools: `grep`, `wc`, `sort`, `uniq`, `tail`, `tr`, `tee`, `cal`, `file`, `du` and others.
- Each machine has only the commands its real system had; SET-UP's HELP page lists just the essentials.
- Scripts and the prompt understand `for`, `while`, `until`, `if`, `case`, `test`, `expr`, `read`, `shift`, `$1` and
  backticks; on csh machines, `foreach`, `while`, `>&`, `$status`, `$#name`, `$z[2-]`, and `if` and `@` with 4.3BSD's
  expressions: `&&`, `||`, `!`, arithmetic, `=~`, `-r` `-w` `-x` `-e` `-d` `-f` `-z` `-o` and `{ command }` (right to
  left, with `Divide by 0.`), and `@ z[2] = 5`; `|&` in csh and bash. `2>&1 >file` keeps the shell's order, an inner
  `>&2` follows an outer `2>`, and a quote opens anywhere in a word: an unclosed one waits for the rest (`Unmatched '.`
  in csh). `&` prints the job's number and process id, as each shell did, and `ps &` (Linux's and IRIX's too) shows
  itself with that id; an `exit`, `break` or `cd` in the background leaves the shell alone. Machines boot with their own
  `== boot ==`, and a site's `== boot: linux, bsd ==` gives the machines it names a boot of their own.
- Locked files stay locked through `mv`, `rm -r`, links and every machine's own copy commands, and
  `rm -r` and `rmdir` leave alone a folder that `su` will return to.
- What visitors do to the files on V7, 4.3BSD, IRIX, Debian, MS-DOS, CP/M, VMS and TOPS-20 is kept in their browser
  and is there at their next visit (`persist: no` turns this off): the guest's own files, and whatever root changed,
  anywhere. `/tmp` starts empty, as at a boot. When the site changes a file, a visitor's copy of it gives way to the new
  one. The site's files and the system's are read-only to the guest, refused in each machine's words; root (`SYSTEM`,
  an enabled `OPERATOR`) can change or remove them. MS-DOS and CP/M mark them read-only instead, and `ATTRIB -R` and
  `STAT NAME $R/W` take that off, as they did. Debian's root can now write outside its home folder. A second name
  made with `ln` is kept as a link and comes back as one after a reload, and a moved file keeps what made it work (a
  story file, a device); one moved and not changed is kept by where it came from, and gives way as the file does.
  A folder of the visitor's where the site has since put a file is left out, and the machine's `mkdir` says so at
  boot. Each machine keeps up to 2M characters (less when the site's other saves need the room, but never under
  384K); what does not fit is left out, largest first,
  and the disk is said to be full once for it, naming the program that wrote it. A site keeps its own saves when other sites share its host
  (`https://example.github.io/`).
- On the Unix machines the guest's home folder is the guest's, and so are the shell startup files in it (`.profile`,
  `.cshrc`, `.bashrc` and the rest): the guest may change or remove them, and their changes are kept
  like any other. A new `guest files:` setting gives the guest more of the site's files and folders the same way,
  though one named inside a folder that stays the site owner's (`notes/todo`) can be changed but not renamed or removed. Every
  other site file and folder stays the site owner's, read-only in its mode (`-r--r--r--`, `dr-xr-xr-x`, `-r--------`
  when locked), so the guest cannot add to or take from its folders. On Debian they also carry the immutable attribute:
  new `lsattr` and `chattr` (e2fsprogs 1.47), refusals in Linux's words (`Operation not permitted`), and root too is
  refused until `chattr -i`. Only the file's owner or root may `chmod` it, and never through a locked folder. Logging
  in under a system account's name (`bin`, `daemon`, `nobody`) asks for its password and fails, as on the real systems;
  under a new name, the home and what the visitor made in it become that name's.
- Ctrl-C, Ctrl-D, Ctrl-S, Ctrl-Q and Ctrl-U do what they should; `stty 9600` sets a real line speed.
- `teletype: yes` gives the V7 machine a Teletype row in SET-UP (the visitor's choice, remembered in their browser;
  off at first) that puts a Teletype Model 33 on the machine: ten characters a second with the carriage's time at each
  line end, 72 columns, capitals only through V7's `lcase` mapping (`\!` for a pipe), `#` to erase a character and `@`
  to kill the line, the clack, carriage return and bell made in the browser, and `stty` that reports the line and
  changes `lcase`, `echo`, `cbreak`, `raw` and the erase and kill characters, and hangs up at `stty 0`. Tabs go out as
  spaces, as V7's `-tabs` had them, and with `-echo` the output follows the prompt on the same line.
- File names, commands and aliases follow the machine's `case:` setting; Unix is case-sensitive.
- Glow colours follow `--phos-rgb`, `--dim-rgb` and `--err-rgb`, so a theme recolours the
  whole tube, and the amber example is one line.
- `alias name='a ; b'` works at the prompt: `;` inside quotes no longer splits the line.
- A seventh machine, `linux`: a KVM server running Debian 13 "trixie", on its serial console, with the
  visitor's own date and year. bash's prompt, tab completion, `history`, `!!` and `$(command)`; GNU's `ls`,
  `cat`, `rm` and `mkdir` messages and `--help`; `uname`, `ip`, `hostname -I`, `free`, `df`, `uptime`, `w`,
  `ps aux`, `top`, `systemctl`, `journalctl`, `fastfetch`, and `sudo` and `apt`, which know a guest when they
  see one. In `/usr/games`, `frotz` with Zork I, II and III, `sl`, `cowsay` and `fortune`; and `cmatrix`.
  New machine setting `shell: bash`; a machine's `year` may be `new Date().getFullYear()`.
- NetHack 3.6.7 on the Linux machine, in `/usr/games`, translated from its C, with saves, bones and scores
  kept in the browser; `apt` and its history show `nethack-console` installed with the other games.
- `machine: random` starts on a machine picked at random, the same one for the rest of the browser tab.
  The Commodore 128 is left out of the draw (`random:false` in the catalog).
- SET-UP's HELP page lists the terminal's own commands apart on the Unix machines, and their manual pages say the
  terminal answers them. No machine has an about file (the C128's ABOUT program stays).
- On phones, the monitor stays in view when the soft keyboard opens; on a short screen the cable is put
  away to make room, and a phone held sideways gets the whole width.
- On a phone, a full-screen program wider than the glass (`rogue`, `backgammon`, `canfield`, NetHack, Empire,
  Moria, Conquest and others) pans with a sideways swipe, with a little momentum; faint ‹ › marks show where
  more is cut off, and the next key or a resize goes back to following the cursor.
- On a phone, typing into a full-screen program (the C128, the Apple IIe, `rogue`, NetHack and the rest) sends
  each letter once, while the keyboard is still suggesting the word.
- An eighth machine, `tops20`: a DECSYSTEM-2060 running TOPS-20 V6.1 in 1986, with the EXEC's `@`, Escape
  recognition and guide words, `?` for what comes next, generation numbers, `UNDELETE` and `EXPUNGE`,
  `SYSTAT`, `FINGER`, `MM`, and `ADVENTURE` and `DUNGEON` in `<GAMES>`. A machine can now answer Escape,
  Tab and `?` at the prompt itself (`Phosphor.recognize`).
- A ninth machine, an Apple IIe with DOS 3.3 (`apple2`): its own 40-column screen, Applesoft BASIC, the monitor and a
  disk kept in the browser, with Zork I, II and III and four new BASIC games on it. When the browser's storage is
  full, `SAVE`, `BSAVE` and text files written with `OPEN`, `WRITE` and `CLOSE` say `DISK FULL` and write nothing, and
  `DELETE`, `RENAME`, `LOCK`, `UNLOCK` and `INIT` say `I/O ERROR` and leave the disk as it was.
- A tenth, a Commodore 128 (`c128`, 1986): BASIC 7.0 on its screen editor, in 40 columns or, with Escape then X,
  80; a 1571 disk kept in the browser; and `GO 64` for a Commodore 64 with BASIC V2. Six of David Ahl's
  type-in games are on the disk. When the browser's storage is full, `DSAVE` writes nothing and `DS$` says
  `72,DISK FULL`.
- An eleventh, an IBM System/370 Model 158 running VM/370 Release 6 with CMS (`vm370`, 1980), on a typewriter
  terminal: LOGON, the CP and CMS commands, the ready message, minidisks with LINK and ACCESS, the CMS editor, EXECs,
  the letter in the reader, and the guest's A-disk kept in the browser; checked against Release 6 under Hercules.
  Ctrl-C at a running CMS command or EXEC is an attention: it goes on typing while the terminal reads a line, losing
  none of the lines it had worked out ahead but the one the attention cut short (`HX` ends it, `HT` stops the typing
  until the command is done, and any other line is stacked for CMS, or for the command's own read, such as FORMAT's or
  SORT's question even when the attention cut it short). The rest of a line split with `#` stays stacked ahead of the
  line typed, also when the attention comes while the ready message is being typed. A line typed after an attention is
  an Immediate command only when it is nothing else (`x#hx` is stacked), and a rest of just `HT` or `RT` is not
  stacked but acts as soon as CMS reads the line (DMSCAT): `type` of a long file with `#ht` after it types nothing.
  When the command is done its ready message comes, and CMS reads what is stacked first and waits for the attention's
  read only when nothing is left (DMSCRD), so those commands run beside it and `HX` ends only what is still running;
  `#CP` alone at that read stops the virtual machine where it is, and `BEGIN` lets it go on, with no ready message of
  its own (a line CMS had taken from the stack but not yet begun runs then). Another attention at that read only puts
  it up again; `LOGOFF`, `IPL` or `SYSTEM RESET` there, or in an EXEC running beside it, ends all that was going on
  beside it once CP has typed what it says, and `DISCONN` keeps the virtual machine running unseen, for a `LOGON`
  within 15 minutes (VM/370 logs a disconnected machine off 15 minutes after it reads from the terminal; here the time
  counts from DISCONN) to reconnect to (`RECONNECTED AT`, in CP mode until `BEGIN`); a read it makes meanwhile, an
  EXEC's or the editor's, waits for the reconnection. This uses `Phosphor.aside`, which
  runs output beside a pending read. CP types `!` at each attention (with `TERMINAL ATTN OFF` neither that nor a new
  line: the read goes on in the same line, after any output the attention cut short, and what the command or EXEC
  types meanwhile comes below that line, where the carriage stayed, through a new `Phosphor.onInterrupt` answer,
  `{says, same: true}`); a line half typed in is cancelled and the read is up again, so an EXEC's `&READ` and the
  editor carry on, and at an empty read, or while the editor types, the attention is CMS's (`HX` ends the EXEC or the
  edit). A machine can now answer an empty line itself (`Phosphor.blank`). A site's `prompt:` no longer gives it one:
  it has no prompt, as the typewriter terminal had none.
- A twelfth, a Radio Shack TRS-80 Model III (`trs80`, 1981): its own 64 by 16 screen with block graphics, TRSDOS 1.3
  (`DIR`, `FREE`, `LIST`, `KILL`) and Disk BASIC with the disk kept in the browser, the ROM's Level II BASIC
  with `BREAK` held at power-on, `CSAVE`/`CLOAD` to a cassette kept in the browser, `SYSTEM`, Zork I and II,
  two of David Ahl's public-domain games and a new block-graphics one; checked against xtrs and MAME. When the
  browser's storage is full, `SAVE` says `Disk full`, and `KILL` and `RENAME` fail as a directory write did (`Disk I/O
  error` in BASIC, `* * ERROR 18 * *` at TRSDOS).
- A thirteenth, a Honeywell Level 68 running Multics MR8.0 (`multics`, 1981): `login Guest`, ready messages, QUIT
  and command levels, `>udd>Guest>Guest` with segments, ACLs and added names, `qedx`, `exec_com`, info segments,
  and the letter in `read_mail`; the guest's files are kept in the browser. A machine can now take Ctrl-C itself
  (`Phosphor.onInterrupt`).
- And a dial-up bulletin board (`bbs`): connected from SET-UP's CONNECT, it dials on a 2400 bps modem, with the dial tone, digits, ring
  and handshake through the speaker, and `CONNECT 2400`. Its messages, bulletins and files are the site's own words;
  callers pick a handle, choose ANSI colour or ASCII, post, write on the wall and play two doors, Star Haul and
  Deep Mine, all kept in the browser. `+++` and `ATH` hang up, and the terminal goes back to the machine you came
  from. MS-DOS and CP/M have `TERM` to call it too, by name or by its path (`C:\COMM\TERM`, `A:TERM`). Like the
  C128, it sits out `machine: random`. New section `== board ==`; the engine colours runs of a line for machines
  that ask (`.k0` to `.kf`).
- Debian 13 and TOPS-20 have a super-user too, for those who look in the right place: on Debian, `su`,
  `su -c`, and as root `sudo`, `systemctl` and `shutdown`; on TOPS-20, OPERATOR, `ENABLE` and the `$` prompt.
  TOPS-20's `LOGIN` now says `?Incorrect password`, as the 6.1 EXEC does.
- A command started with `&` really runs in the background: the prompt comes back at once, `ps` lists it until it ends,
  its output arrives while you type, and bash and csh say `Done`, `Exit N` or `Terminated` before the next prompt, which
  V7 sh does not. `jobs`, `fg`, `bg` and `%n` (bash and csh), `wait` and `kill` (all three); under bash and csh a job
  that reads the terminal or wants the screen stops, as job control has it; under V7 sh it reads /dev/null, or ends if
  it wants the screen. ^C leaves background jobs alone.
- ^Z stops the foreground job under bash and csh: bash says `[1]+  Stopped` and goes on with the rest of the line,
  leaving any loop it was in; csh says `Stopped` and drops the rest of the line. `jobs`, `fg`, `bg` and `kill -CONT`
  take it from there; vi and the other full-screen programs leave the glass and come back as they were with `fg`. At
  the shell's own `read`, bash's tty echoes the ^Z and throws away what was typed before it, and the read goes on. A
  loop, `if` or `case` ending in `&` runs as a background job (sh and bash; bash's `jobs` shows it laid out over several
  lines, as bash's own command printer does), and `( ... )` is a subshell with its own directory, variables and status
  (starting with the shell's `$?`), in pipes, with redirection and with `&`; `jobs` prints a `( ... )` spaced out as
  each shell does (`( sleep 9 & sleep 8 )` shows as typed under bash, and as `( sleep 9; sleep 8 )` under csh), nested
  ones too, with any redirection after it (bash writes it as its printer does, `2> /dev/null`, as it does after any
  command); an escaped `\&` in it is an ordinary word, not a background `&`. A loop, `if` or `case` can be
  piped or redirected too (sh and bash: `done | cat`, `while read l; do ...; done < f > g`, `fi > f`,
  `echo x | while read ...`), and `read` takes its lines from a pipe or `<`, setting its names to nothing at the end
  of them. Each command of a pipe is its own
  process, so a loop, `read`, `cd` or `x=1` in one leaves the shell as it was (csh runs one of its own commands at
  the end of a pipe in the shell itself); the commands inside a read loop read from its input too; a loop writing to
  `head` or `read`, straight or through `cat`, `grep`, `tr` or `tee`, ends when it writes again after they have read
  what they want, as SIGPIPE ends it (here they start reading once 4096 bytes wait in the pipe, V7's and 4.3BSD's
  pipe size, or as soon as the writer waits in a `sleep` or a read from the terminal; so a short loop is usually done
  before they start, as on the real systems, and `while :; do echo y; sleep 1; done | head -1` ends after a second).
  What `echo -n` writes goes down the pipe as it is written: `head -c` counts its bytes, and `head -n` and `read` count
  a line only at its newline, so `while :; do echo -n x; done | head -c 10` ends and
  `(echo -n a; sleep 1; echo b) | head -1` prints `ab`. Any other loop is ended after 65536 writes into a pipe, to keep
  memory bounded.
- bash's `fg` and `bg` on a job that has just ended say `job has terminated`; bash's `kill` takes the real-time signals
  34 to 64 and `kill -l` names them; a signal sent to a stopped job takes effect when it is continued; KILL acts at
  once, and `kill %n` (bash) or csh's `kill` follow TERM and HUP with CONT; bash says again that a job is stopped
  when `kill %n` signals it, so a stopped job it ends shows as stopped first and as ended at the prompt after (csh:
  `kill -STOP` on one says `Already stopped`).
- `kill` on someone else's process says `Operation not permitted` (bash) or `Not owner` (csh, V7), `$$` is the login
  shell's id that `ps` shows (in a `( ... )` too), and a signal sent to `$$` that the shell does not ignore ends the
  session (all three ignore TERM and QUIT and catch INT; bash and csh also ignore TSTP, TTIN and TTOU, and V7's sh also
  catches SEGV and ALRM, though ALRM ends it when it comes while the shell waits at its prompt, which is when one sent
  by a background job arrives).
- IRIX has its own signal numbers (`USR1` 16, `STOP` 23, `TSTP` 24, `CONT` 25, new machine setting `signals: irix`).
- A full-screen job brought back with `fg` and then killed from another job closes its screen and gives the prompt back,
  saying why (`Terminated`, `Killed`, ...); after ^C, V7's `wait` leaves `$?` at 0, as its sh did.
- csh reports an error in a `while` expression at the `while` line and lists one-word aliases without ( ); bash's
  `alias r = x` fails word by word; GNU grep has `-o` and `-F`; GNU head takes `-n`, `-c`, `--lines` and `--bytes`,
  with GNU's size suffixes (`b`, `k` or `K` up to `Q`, `kB`, `KiB` and so on), and the old `-2c`, `-1k` or `-3v` as
  its first argument (4.3BSD's and IRIX's take only `-count`), and reads `-` from the keyboard in its turn among the
  files, and `-z` (lines that end at a NUL); GNU's head and tail say `cannot open 'f' for reading`, or `error reading
  'd'` for a directory, sort `cannot read: f`, and grep, wc and the rest name the file and the error after their own
  name. GNU wc prints a row for each file and a `total` for more than one, as wide as GNU's are (a single count of a
  single file unpadded, otherwise the width of the files' total size, at least 7 when one is a directory or a pipe),
  and for a directory a row of 0s before `Is a directory`, as a terminal shows them. wc on V7, 4.3BSD and IRIX prints
  a row for each file it can open and a `total` after more than one name, in each one's own columns (V7's `%7ld`,
  `%7ld ` and `%7ld`, 4.3BSD's ` %7ld`), its counts in the order of the option's letters (`wc -cl`). bash's `read`
  takes its options (`-r`, `-p` and the rest) and with no name sets `REPLY`, and splits at IFS as bash does
  (`IFS=: read a b` splits `x:y` into `x` and `y`; IFS white space around a break goes, and the last name takes the
  rest); without `-r` a backslash keeps the next character from splitting the words, and one at the
  end of a line goes on to the next (V7's `read` too, which splits at each IFS character while it has names left and
  gives the last one the rest as it is, as its readvar does). A last line with no newline is read, and `read` still
  returns 1 for it, so a `while read` loop leaves it out (bash and V7).
- `echo -n`, and `head -c` cutting a line short, leave the line open: what comes next, the prompt too, goes on in it.
  A file or pipe keeps a last line with no newline as it is: `echo -n q > f` makes a file of 1 byte, `>>` goes on in
  that line, and `cat`, `wc`, `head`, `tail`, `tr` and `tee` leave it open as well (after `echo -n ab | cat` the prompt
  follows `ab`); GNU `cat -n` numbers a line once, though the next file goes on in it. A background job's output still
  comes on its own line above the prompt, even after an `echo -n`. vi ends every line it writes with a newline, and says
  `[Incomplete last line]` when it reads a file without one, as ex and vi did (on Linux vim-tiny says it too, counting
  bytes: `1 line, 1 byte`, and `written` after a write).
- bash has `{ list; }` (and V7 sh too): run in the shell itself, or as its own process in a pipe or with `&`, with any
  redirection after it for all of it, and it reads on at a `>` prompt until its `}`; bash also has `<<<` here-strings
  and `${PIPESTATUS[@]}` (`${PIPESTATUS[0]}`, `$PIPESTATUS`). Inside double quotes a backslash quotes only `$`, `` ` ``,
  `"`, `\` and a newline (sh and bash: `echo "x\\:y"` prints `x\:y`). grep names the file on each line when it has more
  than one and ends with status 2 when it could not open one: V7's stops there, the others go on; GNU's `-q` prints
  nothing and makes it 0 after a match, its `-s` and System V's (IRIX) leave out the messages, and V7's and 4.3BSD's
  `-s` print nothing but the messages.
- bash has `time` (with `-p`) and `!` before a pipeline, and `x=(1 2)` and `declare`, `typeset` and `readonly` take a
  `( )` list (here `$x` is its first element; `local`, with no functions here, says it needs one, as bash does). An
  alias is not expanded again inside its own text (`alias g='{ g; }'` says `g: command not found`), and a command not
  found leaves 127 in bash; an `if` that ran no branch leaves 0 there. A `)` that closes nothing is a syntax error
  (`Too many )'s.` in csh). A quote over several lines of a typed `for` or `while` is read whole before it is checked, a
  script is checked for syntax errors a whole command at a time, including one whose quote runs over several lines,
  before that command runs, and a here-document's word (`<<'EOF'`, `<<"EOF"`) no longer hides the lines after it from
  the check. GNU grep reads `-` as its input; `wc` of a directory on V7, 4.3BSD and IRIX counts the bytes of its raw
  entries (16 to an entry on V7; on 4.3BSD its `direct` entries in 512-byte blocks, which IRIX, whose EFS layout no
  source here settles, shares). `x=1` on CP/M and MS-DOS is a command
  like any other (`X=1?`, `Bad command or file name`).
- Here-documents in all three shells: `<<EOF` in bash and V7 sh (bash also `<<-EOF`, which drops the tabs before each
  line; V7 reads `-EOF` as the word) and `<< word` in csh, typed after the shell's `>` prompt (csh's `heredoc` reads
  them with none) or in a script, with pipes, redirection, loops and `&`. A quote in the word keeps the lines as they
  are; otherwise `$names` and `` `commands` `` (and bash's `$( )` and `$(( ))`) are worked out each time the command
  runs. csh's last line has to be the word as typed, quotes and all. bash warns when the end of input ends one, and
  its `jobs` shows the lines. bash's `$(( ))` has all of its operators, assignments, `++` and `--`, 64-bit numbers,
  `0x`, octal and `base#n`, names with or without `$`, and its error messages, after which nothing more of the line
  runs (status 1); `$y` before a `$((y++))` is the value before, and a `$( )` may hold another `$( )`. `time` alone
  prints its zeros. bash has indexed and associative arrays: `x=(a b)`, `x[3]=d`, `x+=(e)`, `${x[1]}`, `${x[@]}` (a
  word each in `"${x[@]}"`), `${#x[@]}`, `${!x[@]}`, `${#x}`, `unset 'x[1]'`, `declare -a`, `declare -A` (its keys in
  bash's own order) and `declare -p`.
- bash has `(( ))`, `let`, `printf` (`%s %b %q %c %d %i %o %u %x %e %f %g`, flags, widths and precisions, the format
  again for words left over, `-v`), `[[ ]]` (patterns, `=~` and `BASH_REMATCH`, `-eq` and the rest as arithmetic, file tests,
  `&&`, `||`, `!`, `( )`), brace expansion (`{a,b}`, `{1..5}`, `{a..e}`, `{01..10..2}`), `unalias [-a]`, `set -- a b` and
  `set a b` for `$1` `$#` and `$@`, and an array assignment over several lines. A `$(( ))` that goes wrong in a pipeline
  ends only its own command; in a script the error, and `let`'s and `(( ))`'s, start with `name: line N:`, and a
  here-document cut short by the end of a script is warned about once. A `` `command` `` that does not read says so
  with `command substitution: line N:` and gives status 2 (`` x=`echo a\`b` ``), and ``x=`cmd` `` takes cmd's status.
- 4.3BSD and IRIX csh expand `{a,b}`, take `\!*`, `\!^`, `\!$` and `\!:n` in an alias, unalias a pattern
  (`unalias r*`), say `x=1: Command not found.`, and run the commands before a here-document on its line first.
- 4.3BSD's `sh` is the Bourne shell, as `/bin/sh` was there: `sh` at the `%` prompt starts one (`$`, V7's grammar and
  messages) until `exit` or ^D; `sh file`, `sh -c` and `#!/bin/sh` scripts run in it.
- `x = 1` and `x=1` on VM/370, Multics and TOPS-20 are lines like any other for the machine to answer; only VMS takes
  them as a symbol assignment. Words such as `help` and `mail` reach CMS as typed, blanks and all.
- `ls -R` lists folders inside folders as each system did: 4.3BSD (`notes:`), IRIX (`./notes:`) and Debian (`.:` first,
  `--recursive` too, `total` for each with `-l`, hidden folders only with `-a` or `-A`, never through a link); never
  `.` or `..`, not with `-d`, and not round a loop. V7's ls had no `-R` and skips any letter it does not know, `-F` too.
- The C128 keeps its ROM's secret, and the Apple IIe and the Commodores have opinions about other machines.
- The TRS-80, VM/370, Multics and the bulletin board have a few things of their own for the curious to find.
- Tab stays in the terminal on every machine and does what that system's did: bash completes, TOPS-20's EXEC recognizes,
  and elsewhere the line takes a tab, as the tty echoed it, to the next tab stop. Escape and then Tab (Shift-Tab to go back)
  moves the browser's focus out of the terminal. On 4.3BSD, `set filec` makes Escape complete a file name in csh and ^D
  list the choices.
- The site's own `== command: ==` sections are no longer typed at any machine's prompt: each is one of SET-UP's pages
  (f6, by its name, help text or not), and the HELP page (f1) lists them. At the prompt the word is the machine's, its own
  command or its answer to a word it does not know.
- SET-UP and a power button on the bezel (on a phone, in the row of keys on the glass). SET-UP draws the terminal's own
  set-up screen: the Fill, Sound, Effects and Teletype settings, and labelled keys for HELP, CONNECT, ABOUT, MAIL,
  SOURCE, the site's own pages (f6), the machine's keys (f7) and DEFAULTS. The terminal's controls and pages are no
  longer typed: `help`, `fill`, `connect` and the rest are each machine's words again, answered as it answered them,
  and the letter is delivered into the real mailboxes of V7, 4.3BSD, IRIX and Debian, and VMS MAIL, for their own
  mail programs to read. A quick press of the power button switches the machine off and on; a long one opens the reset
  menu, which erases this machine's or every machine's files, disks and damage, with or without the settings. A machine
  can give SET-UP keys of its own (`Phosphor.setupKey`): DISKS on CP/M, the TRS-80, the Apple and the C128, RESET on
  the C128, CONSOLE on VMS.
- SET-UP's FILES key (f7, in the new `engine/export.js`): the visitor's own files on the machine, as one POSIX ustar tar
  file or one file at a time, with their modes, owners and times, and programs byte for byte (a V7 `a.out` runs on a
  real V7). A machine file can offer more with `Phosphor.offerDownload`: VMS offers what its line printer has printed,
  `LPA0.LIS`. The machines that keep their files their own way, and any machine under `persist: no`, have no FILES key.
- The machines can be wrecked as the real ones could be, by whoever had the power to do it there (root, SYSTEM, an
  enabled OPERATOR, MAINT, Repair.SysAdmin, the sysop), and they stay wrecked across reloads until put right the
  way their owners would have: V7's distribution tape, 4.3BSD's miniroot, IRIX's CD, Debian's DVD, VMS's stand-alone
  BACKUP, TOPS-20's installation tape, and so on. The damage is kept in the browser. New machine setting `destroy:`;
  it is on by default, and `destroy: no` in `site/config.js` turns it off.
- Real compilers. V7 runs its own cc, cpp, c0, c1, c2, as and ld on an emulated PDP-11/70, with its headers,
  libraries, size, nm and strip, and the a.outs they make run as on the real machine. IRIX 4.0.5's cc writes the `.s`
  the real compiler writes (with -O2 and -O3 matched against the real 4.0.5F compiler), with acpp's and ccom's
  messages and error recovery, and the a.out runs with most of the C library: stdio, signals, setjmp, fork, exec,
  wait and pipes. 4.3BSD's cc, lint, as and f77 are ported from their sources (pcc's code generator, c2, f77's
  passes), with real size, nm and strip against its real libraries, and Franz Lisp, liszt and fp.
- Control characters and escape sequences written to the glass are taken as a VT100-class terminal takes them: BEL,
  backspace, tabs, carriage return, the DEC line-drawing set, cursor movement along the line and clearing. Bold,
  underline, reverse and blink, alone or together, show where the machine's terminal had them (V7, 4.3BSD, IRIX and
  Debian), stay for the lines after them and the prompt as on a real terminal, and what is typed takes them too. A
  machine's `files` in the catalog may now list `.css` files.
- VMS: ANALYZE/IMAGE, SDA and ANALYZE/RMS_FILE (with /FDL and /INTERACTIVE), DUMP of the real images and libraries,
  read off a V4.6 system disk; PRINT to a print queue with flag, burst and trailer pages, and LPA0: spooled; command
  procedures as DCL runs them (labels, GOTO, ON, P1 to P8, IF, OPEN, READ, WRITE and CLOSE), the lexical functions,
  logical names and `$STATUS`; MAIL as V4.6 had it, and HELP from V4.6's own libraries.
- IRIX: stdio's buffers and a pipe of IRIX's size, with writers that wait for room and SIGPIPE when the reader goes;
  the real texts of setjmp.h, fcntl.h, stdio.h and the other headers; an orphaned child that goes on writing after the
  prompt comes back.
- Debian: `systemctl`, `journalctl` and `systemd-analyze` from the real unit files and a captured boot, in their
  output formats; `ps` in its SysV and BSD forms and formats; the real `--help` of 247 programs and `--version` of
  70; `pstree`, ncurses' tools and the systemd tools answering as the real ones do.
- The shells: `getopts` in bash and dash, bash's namerefs and `test -v`, `set -u` in each shell as it had it, traps,
  each shell's own pipeline status and functions, and errors in scripts, `eval`, `-c` and traps counting their lines
  as each shell does.
