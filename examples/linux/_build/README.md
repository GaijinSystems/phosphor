# Building the generated files

Five files of the Debian machine (`examples/linux`) are made from source instead of being kept in `main`:

| File | What it is | Made from |
| :--- | :--- | :--- |
| `examples/linux/groff.js` | GNU groff 1.23.0 as Debian 13 has it (groff-base 1.23.0-9): `groff`, `troff`, `tbl`, `eqn`, `pic`, `soelim`, `preconv`, `grotty` and `grops` compiled to WebAssembly, `preconv` with uchardet 0.0.8, and groff-base's macro, font and configuration files | `groff/`, `uchardet/` |
| `examples/linux/kmods.js` | what kmod 34.2's `modinfo` says of every module of the machine's kernel, linux-image-6.12.117+deb13-amd64 (4230 modules and 191 built-in ones), and the symbols the modules export (`modules.symbols`, for `modinfo symbol:NAME`) | `kmods/` |
| `examples/linux/tzdata.js` | the time zone files of Debian 13's tzdata 2026f-0+deb13u1 (`/usr/share/zoneinfo`), built with zic as Debian builds them, for `zdump` | `tzdata/` |
| `examples/linux/manpages.js` | the manual pages of the 358 packages the machine has (1699 pages and 477 links in `/usr/share/man/man*`), with man-db 2.13.1's index of them, for `man`, `whatis` and `apropos` | `manpages/` |
| `examples/linux/games/nethack.js` | NetHack 3.6.7, its C translated to JavaScript, with its data files (`nhdat`, `license`, `symbols`, `sysconf`) | `nethack/` |

`main` does not track them: don't commit them there. The `gh-pages` workflow runs the build when their sources change
(or `gh-pages` lacks them) and adds them there with `git add -f`, and puts them in the zip attached to each release. A checkout that never ran the build still works: the groff programs give their first answers,
`modinfo` answers that the module is not found, `zdump` uses the browser's own time zone data, `man`, `whatis` and `apropos`
give short summaries of the commands, and `nethack` gets the message Debian's start-up script gives
when the program it runs is missing.

The folder's name starts with an underscore so that GitHub Pages (Jekyll) leaves it off the published site.

## How

You need podman, and the network the first time (for the base images and the package snapshots). From the
repository's root:

```sh
sh examples/linux/_build/build.sh   # or: sh examples/linux/_build/build.sh --rmi   to remove the build images afterwards
```

It builds four container images (`phosphor-build-emscripten`, `phosphor-build-groff-data`,
`phosphor-build-nethack`, `phosphor-build-tzdata`), works in a podman volume that it removes when it is done, and writes the five
files into `examples/linux`. Every step after the images runs without the network. Once the images are built it takes
about five minutes on a laptop. Building the images the first time takes longer: they take about 3.5 GB of disk,
most of it the Emscripten image.

The build is reproducible: it writes the same bytes every time. The base images are pinned by digest, and
their packages come from dated snapshots of the Debian and Ubuntu archives. File dates are set to a fixed
time before anything is compiled. NetHack writes its build time into the game ("last build ..."): the build
fixes the clock at the time of the original build, 6 November 2026 00:34:09 UTC (`SOURCE_DATE_EPOCH` in
`build.sh`).

### The steps

1. **groff and uchardet as WebAssembly** (`groff/em.sh`, image `containers/emscripten.Containerfile`:
   Emscripten 7.0.0). The upstream tree gets Debian's patches (`groff/debian/patches/series`, in order) and
   then this project's own (`groff/patches/`). `emscripten-pipeline.patch` makes the `groff` program hand
   its pipeline to the terminal, which runs the programs one after another. `emscripten-shell.patch` has
   troff hand the commands of `.sy` and `.pso` (with `-U`) to the terminal, which runs them in its shell with
   `sh -c` and runs the programs again with their output. `makefile-in-extratmacdirs.patch`
   carries Debian's `extratmacdirs.patch` into the shipped `Makefile.in`, which Debian regenerates with
   autoreconf. uchardet is built as a static library, groff is configured as `debian/rules` configures it,
   and the programs are linked as modules the page loads. All the programs except `preconv` are compiled
   against the C library's own headers. Then gnulib's replacement headers are generated and `preconv` is
   compiled with them. The programs in the shipped file were built in that order.
2. **groff's data files** (`groff/data.sh`, image `containers/groff-data.Containerfile`: Debian 13). The
   same source with Debian's patches is built and installed as `debian/rules` does it (autoreconf,
   configure, make, make install). `debian/groff-base.install`, `.dirs` and `.links` then pick groff-base's
   share, and `mandoc.local` is appended to `man.local` and `mdoc.local`. The result is byte for byte the
   `/etc/groff`, `/usr/lib/groff` and `/usr/share/groff` of Debian's groff-base_1.23.0-9_amd64.deb.
3. **groff.js** (`groff/mkarch.py`): the programs and the data files in one archive (raw deflate, base64),
   put into `groff/groff.tpl.js`.
4. **kmods.js** (`kmods/enc.py`): from the captures, kept as text (see below).
5. **tzdata.js** (`tzdata/zic.sh`, image `containers/tzdata.Containerfile`: Debian 13; then `tzdata/enc.py`):
   as `debian/rules` does it: Debian's patches (`debian/patches/series`), `make tzdata.zi` with
   `PACKRATDATA=backzone PACKRATLIST=zone.tab` (the zones' history before 1970 from `backzone`), the C library's
   `zic -b fat`, links as symbolic links; the files `debian/tzdata.install` names are kept. They are byte for byte
   the `/usr/share/zoneinfo` of `tzdata_2026f-0+deb13u1_all.deb`. `enc.py` keeps each file's 64-bit transitions,
   local time types and TZ string, compactly.
6. **manpages.js** (`manpages/enc.py`): the pages, their links and the index, kept as text (see below), in one
   archive (raw deflate, base64) put into `manpages/manpages.tpl.js`. Each page goes in as its uncompressed roff
   source; the machine has it as the same path with `.gz`.
7. **NetHack** (`nethack/port/build.sh`, image `containers/nethack.Containerfile`: Debian 12):
   - `native.sh` builds NetHack natively with its own Linux settings (`sys/unix/hints/linux`), tty only,
     with `patches/no-compress.patch`. Its own `makedefs`, `lev_comp`, `dgn_comp` and `dlb` make the data
     files, and `makedefs` also generates `onames.h`, `pm.h`, `date.h` and `vis_tab.c`.
   - `pp.sh` applies `patches/seed-64bit.patch` and preprocesses the game's C against the small C library
     headers in `port/libc/`.
   - `port/c2js/` translates the preprocessed C to JavaScript.
   - `assemble.js` puts the translation together with the C library and runtime (`rt.js`), the glue
     (`glue-core.js`, `glue-p.js`), the vt100 (`term.js`) and the data files. It also adds the notices, the
     licence and, at the end, the source of the changes.

## What is here

| Path | What |
| :--- | :--- |
| `build.sh` | the one entry point |
| `containers/` | the four Containerfiles |
| `groff/groff-1.23.0/` | the groff 1.23.0 release, unpacked, unchanged (less the files listed below) |
| `groff/debian/` | Debian's packaging for groff 1.23.0-9 (`groff_1.23.0-9.debian.tar.xz`), with its patches in `debian/patches/` |
| `groff/patches/` | this project's patches to groff |
| `groff/em.sh`, `data.sh`, `patch.sh`, `mkarch.py`, `groff.tpl.js` | the groff steps and the template of groff.js |
| `uchardet/uchardet-0.0.8/` | the uchardet 0.0.8 release, unpacked, unchanged (less the files listed below) |
| `uchardet/debian/` | Debian's packaging for uchardet 0.0.8-1 (`uchardet_0.0.8-1.debian.tar.xz`). It has no patches. |
| `kmods/modinfo.txt` | `modinfo -0` of each of the 4230 modules, and its raw `parmtype` entries, as text: `@@ name` starts a module and `@pt` its parmtype entries. A line `- value` is an entry and `  more` continues it (a value with newlines in it). Some lines end in a space (kmod's `vermagic`), and that space belongs to the value. |
| `kmods/modules.builtin.modinfo.txt` | the kernel's `modules.builtin.modinfo`, one entry per line in the same form |
| `kmods/modules.alias`, `modules.builtin` | the kernel's own files, as they are |
| `kmods/modules.symbols` | the kernel's own file, as it is |
| `kmods/totext.py`, `enc.py` | the text form, and the generator of kmods.js |
| `kmods/capture/` | how the captures were made: Debian 13 in a container, `linux-image-amd64` and kmod 34.2 installed, the package's own `modinfo` (not part of the build) |
| `tzdata/tzdata-2026f/` | the tz database 2026f (`tzdata_2026f.orig.tar.gz`), unpacked, unchanged |
| `tzdata/debian/` | Debian's packaging for tzdata 2026f-0+deb13u1 (`tzdata_2026f-0+deb13u1.debian.tar.xz`), less its translations (`debian/po/`) |
| `tzdata/zic.sh`, `enc.py` | the build of the zone files, and the generator of tzdata.js |
| `manpages/man/` | the manual pages of the machine's packages as `/usr/share/man/man*` has them (the C locale's), each unpacked: `man1/ls.1` is the machine's `/usr/share/man/man1/ls.1.gz` |
| `manpages/links.txt` | the links among them, `path -> target`; a link update-alternatives made, through `/etc/alternatives`, ends `=> ` the page the machine's choice points to |
| `manpages/index.txt` | man-db's index of them (`/var/cache/man/index.db`, which `mandb` makes), as `accessdb` prints it |
| `manpages/packages.txt`, `files.txt` | the packages and versions the pages come from, and which package ships each page |
| `manpages/enc.py`, `manpages.tpl.js` | the generator of manpages.js, and its template |
| `manpages/capture/` | how the pages were captured: `capture.sh` (Debian 13 in a container; the machine's packages at their versions, `packages.list`; update-alternatives' links to pages, `alternatives.txt`; man-db's `mandb` and `accessdb`), not part of the build |
| `nethack/NetHack-3.6.7/` | the NetHack 3.6.7 release, unpacked, unchanged (less the files listed below) |
| `nethack/patches/` | this project's patches to NetHack |
| `nethack/port/` | the translator (`c2js/`), the C library headers (`libc/`) and JavaScript runtime (`rt.js`), the glue, the vt100, `fakecap.c` (a fixed vt100 termcap) and the build scripts |

### Left out of the upstream trees

These files are binary and the build does not need them:

- groff: `doc/groff.pdf`, `doc/groff.dvi`, `doc/groff.info`, `doc/groff.info-1`, `-2` and `-3`. This is
  generated documentation, which Debian's build also moves away and rebuilds.
  `contrib/mom/examples/penguin.pdf` is binary too, but it stays: groff's `make` needs it.
- uchardet: the sample texts under `test/<language>/` (texts in legacy encodings, for uchardet's tests).
- NetHack: the 54 PNG images under `win/win32/vs2017/` (Windows packaging).
- tzdata: Debian's `debian/po/` (the translations of its configuration questions), which the build does not use.

## Versions and checksums

| Source | File | SHA-256 |
| :--- | :--- | :--- |
| GNU groff 1.23.0 | `groff-1.23.0.tar.gz` (https://ftp.gnu.org/gnu/groff/; Debian's `groff_1.23.0.orig.tar.gz` is the same file) | `6b9757f592b7518b4902eb6af7e54570bdccba37a871fddb2d30ae3863511c13` |
| Debian groff 1.23.0-9 | `groff_1.23.0-9.debian.tar.xz` | `e6fa9d34801514330673d3667d359753208a196858b3c7c26987d624e702925e` |
| | `groff_1.23.0-9.dsc` | `39be343d80e71993c75b4f3d0b899c61e510b8acb198c0fb0698d10ae1c5e2a7` |
| uchardet 0.0.8 | `uchardet_0.0.8.orig.tar.xz` (Debian's copy of the release) | `e97a60cfc00a1c147a674b097bb1422abd9fa78a2d9ce3f3fdcc2e78a34ac5f0` |
| Debian uchardet 0.0.8-1 | `uchardet_0.0.8-1.debian.tar.xz` | `d6529e3352d85a68bc08c968c46be8d293d7fb68414d440d5f33047051445369` |
| | `uchardet_0.0.8-1.dsc` | `ef8409892723317dd23e7e0a41f1bf17505041614514dfa1a070aa1262c8ab3b` |
| NetHack 3.6.7 | `nethack-367-src.tgz` (https://www.nethack.org/download/3.6.7/) | `98cf67df6debf9668a61745aa84c09bcab362e5d33f5b944ec5155d44d2aacb2` |
| tz database 2026f | `tzdata_2026f.orig.tar.gz` (Debian's copy of IANA's `tzdata2026f.tar.gz`) | `01b4a91cec5167ed48c11e8ab78f2048cead78ce94b0cafcad0ae8c5a3044d3d` |
| Debian tzdata 2026f-0+deb13u1 | `tzdata_2026f-0+deb13u1.debian.tar.xz` | `1e591c778ef71dc461cdc3d16841edb48872c536cd04a27bf2ad86187126388c` |
| | `tzdata_2026f-0+deb13u1.dsc` | `5b054ca653d94f5c26e8485f002915cff2e542bd5be473b224708ae301c2f9df` |

The modinfo captures come from Debian 13's `linux-image-6.12.117+deb13-amd64` package, read with kmod 34.2.

The manual pages come from the Debian 13 packages listed in `manpages/packages.txt`, at those versions (from
deb.debian.org, and from snapshot.debian.org of 15 November 2026 for the 16 the archive has since updated), unpacked
with `dpkg-deb`; the index was made by man-db 2.13.1-1's `mandb` from them.

The build images are:

| Image | Base (pinned by digest) | Packages |
| :--- | :--- | :--- |
| emscripten | `docker.io/emscripten/emsdk:7.0.0` (Ubuntu 24.04) | m4, bison, texinfo, pkg-config from snapshot.ubuntu.com, 6 Nov 2026 |
| groff-data | `docker.io/library/debian:trixie-slim` | gcc, g++, make, patch, bison, m4, autoconf, automake, pkgconf, libuchardet-dev, texinfo, perl, netpbm, psutils, ghostscript from snapshot.debian.org, 5 Nov 2026 |
| nethack | `docker.io/library/debian:bookworm-slim` | gcc 12, libc6-dev, make, patch, faketime, nodejs 18 (with the system's zlib 1.2.13), diffutils from snapshot.debian.org, 5 Nov 2026 |
| tzdata | `docker.io/library/debian:trixie-slim` | gawk, make, patch from snapshot.debian.org, 5 Nov 2026 (zic is the image's own, from libc-bin) |
| (python) | `docker.io/library/python:3.12-alpine`, used as it is | |

## Licences

- GNU groff: GPL version 3 or later. Its macro files and fonts keep their own notices, and its manual is under
  the GNU FDL. Debian's packaging is under the terms in `groff/debian/copyright`.
- uchardet: the Mozilla Public License 1.1, or the GNU GPL version 2 or later, or the GNU LGPL version 2.1 or
  later, at your choice. Debian's packaging: GPL version 2 or later.
- Emscripten's runtime, which is part of groff.js: the MIT licence.
- NetHack: the NetHack General Public License (`nethack/NetHack-3.6.7/dat/license`). nethack.js carries the
  licence, every source file's notice and the source of the changes. This folder has the complete source:
  the release, the patches, the translator and the build.
- The modinfo captures are the Linux kernel modules' own fields (descriptions, authors, licences, aliases,
  parameters, signatures), under the kernel's licence, GPL version 2.
- The manual pages: each is its package's, under the licence in that package's `copyright` file (on the machine,
  `/usr/share/doc/<package>/copyright`). They keep their own notices.
- The tz database: in the public domain (`tzdata/tzdata-2026f/LICENSE`). Debian's packaging is under the
  terms in `tzdata/debian/copyright`.
- This project's own files here (the patches, the scripts, the translator, the C library headers and the
  JavaScript runtime and glue) are under the project's licence, the GNU AGPL version 3 or later (`LICENSE`).
