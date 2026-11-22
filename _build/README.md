# Building the generated files

Three files of the Debian machine (`machines/linux`) are made from source instead of being kept in `main`:

| File | What it is | Made from |
| :--- | :--- | :--- |
| `machines/linux/groff.js` | GNU groff 1.23.0 as Debian 13 has it (groff-base 1.23.0-9): `groff`, `troff`, `tbl`, `eqn`, `pic`, `soelim`, `preconv`, `grotty` and `grops` compiled to WebAssembly, `preconv` with uchardet 0.0.8, and groff-base's macro, font and configuration files | `groff/`, `uchardet/` |
| `machines/linux/kmods.js` | what kmod 34.2's `modinfo` says of every module of the machine's kernel, linux-image-6.12.117+deb13-amd64 (4230 modules and 191 built-in ones) | `kmods/` |
| `machines/linux/games/nethack.js` | NetHack 3.6.7, its C translated to JavaScript, with its data files (`nhdat`, `license`, `symbols`, `sysconf`) | `nethack/` |

`main` does not track them (they are in `.gitignore`). The `gh-pages` build runs the build and adds them with
`git add -f`. A checkout that never ran the build still works: the groff programs give their first answers,
`modinfo` answers that the module is not found, and `nethack` gets the message Debian's start-up script gives
when the program it runs is missing.

The folder's name starts with an underscore so that GitHub Pages (Jekyll) leaves it off the published site.

## How

You need podman, and the network the first time (for the base images and the package snapshots). From the
repository's root:

```sh
sh _build/build.sh          # or: sh _build/build.sh --rmi   to remove the build images afterwards
```

It builds three container images (`phosphor-build-emscripten`, `phosphor-build-groff-data`,
`phosphor-build-nethack`), works in a podman volume that it removes when it is done, and writes the three
files into `machines/linux`. Every step after the images runs without the network. Once the images are built it takes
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
   its pipeline to the terminal, which runs the programs one after another. `makefile-in-extratmacdirs.patch`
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
5. **NetHack** (`nethack/port/build.sh`, image `containers/nethack.Containerfile`: Debian 12):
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
| `containers/` | the three Containerfiles |
| `groff/groff-1.23.0/` | the groff 1.23.0 release, unpacked, unchanged (less the files listed below) |
| `groff/debian/` | Debian's packaging for groff 1.23.0-9 (`groff_1.23.0-9.debian.tar.xz`), with its patches in `debian/patches/` |
| `groff/patches/` | this project's patches to groff |
| `groff/em.sh`, `data.sh`, `patch.sh`, `mkarch.py`, `groff.tpl.js` | the groff steps and the template of groff.js |
| `uchardet/uchardet-0.0.8/` | the uchardet 0.0.8 release, unpacked, unchanged (less the files listed below) |
| `uchardet/debian/` | Debian's packaging for uchardet 0.0.8-1 (`uchardet_0.0.8-1.debian.tar.xz`). It has no patches. |
| `kmods/modinfo.txt` | `modinfo -0` of each of the 4230 modules, and its raw `parmtype` entries, as text: `@@ name` starts a module and `@pt` its parmtype entries. A line `- value` is an entry and `  more` continues it (a value with newlines in it). Some lines end in a space (kmod's `vermagic`), and that space belongs to the value. |
| `kmods/modules.builtin.modinfo.txt` | the kernel's `modules.builtin.modinfo`, one entry per line in the same form |
| `kmods/modules.alias`, `modules.builtin` | the kernel's own files, as they are |
| `kmods/totext.py`, `enc.py` | the text form, and the generator of kmods.js |
| `kmods/capture/` | how the captures were made: Debian 13 in a container, `linux-image-amd64` and kmod 34.2 installed, the package's own `modinfo` (not part of the build) |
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

The modinfo captures come from Debian 13's `linux-image-6.12.117+deb13-amd64` package, read with kmod 34.2.

The build images are:

| Image | Base (pinned by digest) | Packages |
| :--- | :--- | :--- |
| emscripten | `docker.io/emscripten/emsdk:7.0.0` (Ubuntu 24.04) | m4, bison, texinfo, pkg-config from snapshot.ubuntu.com, 6 Nov 2026 |
| groff-data | `docker.io/library/debian:trixie-slim` | gcc, g++, make, patch, bison, m4, autoconf, automake, pkgconf, libuchardet-dev, texinfo, perl, netpbm, psutils, ghostscript from snapshot.debian.org, 5 Nov 2026 |
| nethack | `docker.io/library/debian:bookworm-slim` | gcc 12, libc6-dev, make, patch, faketime, nodejs 18 (with the system's zlib 1.2.13), diffutils from snapshot.debian.org, 5 Nov 2026 |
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
- This project's own files here (the patches, the scripts, the translator, the C library headers and the
  JavaScript runtime and glue) are under the project's licence, the GNU AGPL version 3 or later (`LICENSE`).
