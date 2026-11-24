# Games

The games are the real ones, ported from their original source to JavaScript and checked
against the original program running, compiled from its source or on the real system in a
simulator. Monster, Moria and Conquest are the exceptions: nothing could run their VAX code,
so they were tested on their own. Where no source survives, the program was rewritten to
behave like the real one; the tables say which.

## What is there

**Version 7 Unix**, in `/usr/games`:

| Game | |
|---|---|
| `arithmetic` | drill in sums |
| `backgammon` | the Bell Labs backgammon |
| `banner` | huge letters, sideways (rewritten from its output; no source survives) |
| `bcd` | text as a punched card |
| `bj` | blackjack |
| `checkers` | checkers against the machine (rewritten; no source survives) |
| `chess` | class D chess, the 1979 program, move for move |
| `ching` | the I Ching |
| `cubic` | 3-D tic-tac-toe, 4x4x4 (rewritten; no source survives) |
| `fortune` | a fortune |
| `hangman` | guess the word |
| `maze` | draws a maze (rewritten; no source survives) |
| `moo` | guess the four-digit number |
| `ppt` | text as paper tape |
| `quiz` | questions in pairs of categories, from a list of its own |
| `reversi` | othello (rewritten; no source survives) |
| `ttt` | tic-tac-toe that learns, and remembers in the browser |
| `words` | words that can be made from some letters |
| `wump` | hunt the wumpus |

**4.3BSD**, in `/usr/games`:

| Game | |
|---|---|
| `aardvark` | Aardvark's Museum, a DDL adventure |
| `adventure` | Colossal Cave, the 350-point version |
| `arithmetic`, `bcd`, `ching`, `quiz` | as on V7: the programs as 4.3BSD shipped them, which differ from V7's little or not at all |
| `chess` | V7's own PDP-11 program, which 4.3BSD ran in compatibility mode |
| `fortune` | 4.3BSD's own `fortune`, with its own fortunes |
| `backgammon`, `teachgammon` | backgammon, and a tutorial for it |
| `banner` | large letters, down the page |
| `battlestar` | a tropical adventure |
| `boggle` | find words in a 4x4 grid, against the clock |
| `btlgammon` | the old Bell Labs backgammon |
| `canfield`, `cfscores` | the solitaire, and its winnings |
| `cribbage` | cribbage against the machine |
| `doctor` | an ELIZA, from the Franz Lisp |
| `factor`, `primes`, `number` | numbers into factors, primes and words |
| `fish` | Go Fish |
| `hangman` | the Berkeley version |
| `wump` | hunt the wumpus: V7's, as 4.3BSD shipped it |
| `hunt` | the maze shoot-out, here against three robot players (the robots are new; the game had none) |
| `mille` | Mille Bornes |
| `monop` | Monopoly, for one to nine players at one keyboard |
| `rain`, `worms` | screen toys |
| `robots`, `snake`, `snscore`, `worm` | screen games, and snake's scores |
| `rogue` | Rogue 5.4.4 |
| `sail` | Wooden Ships and Iron Men, against computer-sailed ships |
| `trek` | Star Trek |
| `zork` | Dungeon, which is what `zork` was on the 4.3BSD tape: V2.0a, its own text from the tape and the game from New Mexico Tech's FORTRAN of V2.0a, the nearest that survives, without that site's additions (no Puzzle Room; 560 points) |

**VAX/VMS**, `RUN [GAMES]name`, or the name on its own (`DIR [GAMES]` lists them; all six answer to their names,
though `LOGIN.COM` defines only four of them as foreign commands):

| Game | |
|---|---|
| `ADVENTURE` | Colossal Cave, the same port as on 4.3BSD |
| `CONQUEST` | real-time space war, against the robots (one player; the scheduler that stands in for its driver is new) |
| `EMPIRE` | the war game, 1988 version |
| `MONSTER` | the multi-user adventure, here with one user, and the world kept in the browser |
| `MORIA` | Moria 4.8, from the VAX Pascal; its `h` command, and `?` while a character is made, run VMS HELP on its help library, whose text was recovered from the damaged MORIAHLP.HLB that survives, its blank lines placed as in Moria UB 5.00's MORIAHLP.HLP, where it has the topic |
| `STARTREK` | Super Star Trek, from SST2K, a later descendant standing in for the DECUS program, whose source was not found |

**TOPS-20**, in `<GAMES>` (`DIR <GAMES>` lists them; `LOGIN.CMD` puts `GAMES:` in `SYS:`, so the
name at the `@` starts one, as does `RUN GAMES:name`):

| Game | |
|---|---|
| `ADVENTURE` | Colossal Cave, the DEC-20's own: Crowther and Woods' 350-point FORTRAN version of 1977, in capitals as its data file has it. `SUSPEND` stops it, `SAVE` keeps the stopped program and `RUN` of that file goes on; it ends as a FORTRAN program does, with FOROTS's CPU and elapsed times |
| `DUNGEON` | Dungeon V2.6A (18-OCT-80, the revised DECUS version, with the Puzzle Room), opening as the DEC-20's did, with its own welcome and first room; ^C goes back to the EXEC |

**Commodore 128**, on the disk in drive 8 (`DIRECTORY`; `RUN"HELLO"`, or as a C64 `LOAD"HELLO",8`
and `RUN`). They are David Ahl's own programs from *BASIC Computer Games* (1978), as a 40-column
owner typed them in:

| Game | |
|---|---|
| `HELLO` | a conversation with a computer that solves problems |
| `NICOMACHUS` | it guesses your number from three remainders |
| `ONE CHECK` | solitaire checkers: jump to clear the board |
| `BUZZWORD` | phrases for reports and speeches |
| `DIAMOND` | a page of diamonds |
| `SINE WAVE` | the words, swinging down the screen |

**TRS-80 Model III**, on the disk (`DIR` lists it; `BASIC`, then `RUN"BULLSEYE/BAS"`, and `LIST` shows how it is
made): `BULLSEYE` (darts for up to 20 players) and `BUZZWORD` (phrases for reports), David Ahl's programs from
*BASIC Computer Games*, and `WORM` (steer a worm round the screen in block graphics with the arrow keys), written
for this terminal; and `ZORK1` and `ZORK2` at `TRSDOS Ready`, Infocom's releases sold at the end of 1981 (Zork I release 15, Zork II release 7).

**MS-DOS and CP/M**: Zork I and Zork II, Infocom's own story files (on DOS the final releases, 119 and 63,
with Zork III's 25; on CP/M the releases of 1982, 28 and 19) on an interpreter written for this terminal, and on DOS
Zork III as well. On DOS, `CD \ZORK` then `ZORK1`, `ZORK2` or `ZORK3`, or
`C:\ZORK\ZORK1` from anywhere. On CP/M, `ZORK1` from user area 0, and `USER 3` then `ZORK2`. Zork III came out in
September 1982, after the TRS-80's year and after the CP/M machine was set up, so neither has it.

**The bulletin board** has two doors, written for this terminal: Star Haul, trading ore, grain and tech between
five stations with ten jumps a day, and Deep Mine, how deep you dare dig before the roof comes down, three trips a
day. Both keep
their players and best scores in the browser.

**Apple IIe**, on the disk (`CATALOG` lists it; `RUN` and the name starts one, and `LIST` shows how it is made):
`GUESS` (a number from 1 to 100), `BAGELS` (three digits, from clues), `LANDER` (bring a craft down on the Moon) and
`KINGDOM` (ten years of land, grain and people), written for this terminal as type-in games of the time were; and
`ZORK I`, `ZORK II` and `ZORK III`, Infocom's releases of 1984 (88, 48 and 17).

**IRIX** has `flight`, `buttonfly`, `dog`, `ideas`, `arena`, `newave` and `insect`, which
want a graphics display and say so.

**Debian 13**, what the administrator installed (`ls /usr/games`):

| Game | |
|---|---|
| `frotz` | the Z-machine interpreter, with Zork I, II and III in `INFOCOM_PATH`: `frotz zork1.z3` |
| `sl` | a steam locomotive, for those who type `sl` for `ls` (new drawings, after Toyoda Masashi's program) |
| `cowsay`, `cowthink` | a cow says or thinks what you give it: `fortune \| cowsay` |
| `fortune` | a saying, from a small set of old quotations chosen for this terminal |
| `cmatrix` | characters falling down the glass, in `/usr/bin` as Debian puts it (written for this terminal) |
| `nethack` | NetHack 3.6.7, the tty game as Debian 13's `nethack-console` has it, with saves, bones and scores kept in the browser |

## Full screen, and phones

The games that draw on the whole screen (`rogue`, `hunt`, `sail`, `mille`, `backgammon`,
`teachgammon`, `canfield`, `cribbage`, `battlestar`'s flights, `robots`, `snake`, `worm`,
`hangman`, `rain`, `worms`, Empire, Moria, Conquest, `nethack`, `sl`, `cmatrix`, and Zork's status line) take over the
glass and give it back when they end. Most of the others are a line at a time and work at
any width. Several were written for an 80 by 24 terminal: `rogue`, `mille`, `backgammon`,
`teachgammon`, `hunt`, `sail`, `canfield`, `cribbage`, `battlestar`'s flights, Empire, Moria, Conquest and
`nethack` shrink their type to show all of it while it stays readable, and on a screen too small for
that `sail` says it can't sail on this terminal and the others follow the cursor; `rogue` and
`mille` also let the arrow keys look around. On a phone, a sideways swipe pans such a screen
(with a little momentum, none in lite effects or with reduced motion), a faint ‹ or › shows at
a side that has more, and the next key goes back to following the cursor. `robots`, `snake` and `worm` take the size of the
glass when they start and keep it, as the originals did; after a resize they shrink their type
or follow the cursor in the same way. `hangman`, `rain`, `worms` and Linux's `top`, `sl` and
`cmatrix` use whatever size the glass is. On a phone, the row of keys on
the glass gives esc, Ctrl-C, Ctrl-D, Ctrl-Z and tab. When the phone's keyboard opens, the monitor shrinks to sit
above it, and puts the cable away if that leaves too little height; a phone held sideways gets the whole
width, with no cable.

## Play hours

Moria and Conquest keep their sites' original rules and refuse to run in working hours, by
the visitor's own clock: Moria is closed 8 AM to 5 PM, Monday to Friday, and Conquest plays
from 6 PM to 8 AM on weekdays, all weekend and on the holidays its file lists. The other VMS
games run any time. On TOPS-20, ADVENTURE and DUNGEON run any time; one switched off in the
site's settings says `?Games may not be played during prime time` from 8 AM to 6 PM, Monday to
Friday, and the rest of the time that execute access is required.

To open them all the time:

- **Moria**: in `machines/vms-1988/games/moria.js`, the line starting `days=[0,"SUN:` has a
  row per day with an `X` for each open hour and a `.` for each closed one. Make every
  character between the `:` and the `|` an `X`. A browser that has run Moria before has kept
  its own `HOURS.DAT` (see [Saves](README.md#saves)) and keeps its old hours until that is cleared.
- **Conquest**: in `machines/vms-1988/games/conquest.js`, find `"*:18-23:*:*:*:"` (its
  `GAMCRON` file) and add `"*:*:*:*:*:", ` in front of it.

How saves work, how to switch a game off or put it back, and how to add or remove one are in the
[README](README.md#games).
