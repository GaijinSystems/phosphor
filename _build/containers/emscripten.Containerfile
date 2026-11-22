# groff's and uchardet's programs as WebAssembly: Emscripten 7.0.0 (the emsdk image, Ubuntu 24.04), with
# m4, bison, texinfo and pkg-config, which groff's configure asks for, from Ubuntu's archive as it was on
# 6 November 2026 (snapshot.ubuntu.com).
FROM docker.io/emscripten/emsdk:7.0.0@sha256:6bd7aef93408b10bf7b36642cb7c91119b302f720b9ec2d20439f73cf07fe894
RUN rm -f /etc/apt/sources.list.d/ubuntu.sources /etc/apt/sources.list \
 && printf '%s\n' \
    'deb http://snapshot.ubuntu.com/ubuntu/20261106T000000Z noble main universe' \
    'deb http://snapshot.ubuntu.com/ubuntu/20261106T000000Z noble-updates main universe' \
    'deb http://snapshot.ubuntu.com/ubuntu/20261106T000000Z noble-security main universe' \
    > /etc/apt/sources.list \
 && apt-get -o Acquire::Retries=5 update -qq \
 && apt-get install -y -qq --no-install-recommends m4 bison texinfo pkg-config >/dev/null \
 && rm -rf /var/lib/apt/lists/*
