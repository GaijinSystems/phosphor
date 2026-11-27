# NetHack 3.6.7: the native build of its data files and the C-to-JavaScript translation.
# Debian 12 (bookworm), with its packages as they were on 5 November 2026 (snapshot.debian.org):
# gcc 12 for the native build and the preprocessor, Debian's nodejs 18 (linked with the system's
# zlib 1.2.13, whose deflate the file's compressed data depends on).
FROM docker.io/library/debian:bookworm-slim@sha256:7c7b2c966bc9ee8cedfeef67e0e279108992c77681fa595db4a9d65c06ccc587
RUN rm -f /etc/apt/sources.list.d/debian.sources \
 && printf '%s\n' \
    'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/20261105T000000Z bookworm main' \
    'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian/20261105T000000Z bookworm-updates main' \
    'deb [check-valid-until=no] http://snapshot.debian.org/archive/debian-security/20261105T000000Z bookworm-security main' \
    > /etc/apt/sources.list \
 && apt-get -o Acquire::Retries=5 update -qq \
 && apt-get install -y -qq --no-install-recommends gcc libc6-dev make patch faketime nodejs diffutils >/dev/null \
 && rm -rf /var/lib/apt/lists/*
