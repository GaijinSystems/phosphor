# groff's data files (macros, fonts, configuration) as Debian 13 builds and installs them for groff-base:
# Debian 13 (trixie), with its packages as they were on 5 November 2026 (snapshot.debian.org). netpbm,
# psutils and ghostscript are there for configure to find the HTML tools, and with them the pnmtops
# options www.tmac passes, as on Debian's build machines.
FROM docker.io/library/debian:trixie-slim@sha256:a72b4433de1cf7d6bae0c4cee74d0547f58601a643b3375f070c51600d63b6b2
RUN rm -f /etc/apt/sources.list.d/debian.sources \
 && printf '%s\n' \
    'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/20261105T000000Z trixie main' \
    'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/20261105T000000Z trixie-updates main' \
    'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian-security/20261105T000000Z trixie-security main' \
    > /etc/apt/sources.list \
 && apt-get -o Acquire::Retries=5 update -qq \
 && apt-get install -y -qq --no-install-recommends gcc g++ make patch bison m4 autoconf automake pkgconf \
    libuchardet-dev texinfo perl netpbm psutils ghostscript >/dev/null \
 && rm -rf /var/lib/apt/lists/*
