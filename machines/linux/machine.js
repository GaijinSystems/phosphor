/* PHOSPHOR-9 terminal: machine "linux", a small KVM server running Debian GNU/Linux 13 "trixie",
   reached on its serial console. Its clock is the visitor's own: the year is today's.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   Same text format as the site files; see README.md. Do not type a backtick or a dollar sign
   followed by { between the two backticks below. */
Phosphor.content(String.raw`

badge:       PHOSPHOR-9
installed:   2025-08-21 10:14
user:        guest
homes:       /home
case:        sensitive
shell:       bash
# the guest's own: what bash reads at login and at exit. A core dump is the dumper's alone (Linux makes it 0600),
# and the site owner's files in the guest's home are immutable (chattr +i), so that root's rm is refused too
guest files: .bash_profile, .bash_login, .profile, .bashrc, .bash_logout
core mode:   -rw-------
immutable:   yes
perror:      yes
not found:   bash: %s: command not found
mail notice: You have new mail.
login failed: Login incorrect
root password: hunter2
# root may wreck it (rm -rf --no-preserve-root /, a write onto the disk, mkfs -F -F), and it then does not come up until
# installed again from the DVD image (wreck.js)
destroy:     yes
commands:    -ed, -cal, -make, -ifconfig
offline:     ping: the only way out of this server is the way you came in.

== banner ==
PHOSPHOR-9 VIDEO TERMINAL  ROM V1.07
~ serial console ttyS0, 115200 baud

== boot ==
Loading Linux 6.12.117+deb13-amd64 ... @200
Loading initial ramdisk ... @500
[    0.000000] Linux version 6.12.117+deb13-amd64 (debian-kernel@lists.debian.org) (x86_64-linux-gnu-gcc-14 (Debian 14.2.0-19) 14.2.0, GNU ld (GNU Binutils for Debian) 2.44) #1 SMP PREEMPT_DYNAMIC Debian 6.12.117-1 (2026-11-12) @100
[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz-6.12.117+deb13-amd64 root=UUID=7d3c51e2-0b4f-4a8e-9c61-2f5e8a90d1b7 ro console=tty0 console=ttyS0,115200n8 @100
[    0.000000] DMI: QEMU Standard PC (i440FX + PIIX, 1996), BIOS 1.16.3-debian-1.16.3-2 04/01/2014 @100
[    0.003120] Hypervisor detected: KVM @100
[    0.081544] Memory: 1951204K/2096632K available @150
[    0.402871] smpboot: CPU0: AMD EPYC-Rome Processor (family: 0x17, model: 0x31, stepping: 0x0) @100
[    0.991204] virtio_blk virtio1: [vda] 41943040 512-byte logical blocks (21.5 GB/20.0 GiB) @100
[    1.084312] EXT4-fs (vda1): mounted filesystem 7d3c51e2-0b4f-4a8e-9c61-2f5e8a90d1b7 ro with ordered data mode. @200
[    1.311977] systemd[1]: systemd 257.13-1~deb13u1 running in system mode (+PAM +AUDIT +SELINUX +APPARMOR +SECCOMP +ACL +BLKID +KMOD +PCRE2 +LZ4 +XZ +ZSTD +BPF_FRAMEWORK +SYSVINIT) @100
[    1.312455] systemd[1]: Detected virtualization kvm. @100
[    1.312460] systemd[1]: Detected architecture x86-64. @300

Welcome to Debian GNU/Linux 13 (trixie)! @2

[    1.315550] systemd[1]: Hostname set to <{hostname}>. @264
[    1.741688] systemd[1]: Queued start job for default target graphical.target. @13
[  OK  ] Created slice system-getty.slice - Slice /system/getty. @3
[  OK  ] Created slice system-serial\x2dget…slice - Slice /system/serial-getty. @8
[  OK  ] Reached target cryptsetup.target - Local Encrypted Volumes. @157
[  OK  ] Mounted tmp.mount - Temporary Directory /tmp. @20
[  OK  ] Finished systemd-fsck-root.service - File System Check on Root Device. @69
[  OK  ] Started systemd-journald.service - Journal Service. @33
[  OK  ] Finished systemd-remount-fs.servic…mount Root and Kernel File Systems. @118
[  OK  ] Finished ifupdown-pre.service - He…o synchronize boot up for ifupdown. @9
[  OK  ] Started systemd-timesyncd.service - Network Time Synchronization. @43
[  OK  ] Started systemd-udevd.service - Ru…anager for Device Events and Files. @173
[  OK  ] Mounted boot-efi.mount - /boot/efi. @2
[  OK  ] Reached target local-fs.target - Local File Systems. @344
[  OK  ] Finished apparmor.service - Load AppArmor profiles. @12
[  OK  ] Started ifup@ens3.service - ifup for ens3. @19
[  OK  ] Started cron.service - Regular background program processing daemon. @97
[  OK  ] Started dbus.service - D-Bus System Message Bus. @50
[  OK  ] Finished networking.service - Raise network interfaces. @14
[  OK  ] Reached target network.target - Network. @1
[  OK  ] Reached target network-online.target - Network is Online. @6
         Starting exim4.service - exim Mail Transport Agent... @34
[  OK  ] Started getty@tty1.service - Getty on tty1. @6
[  OK  ] Started serial-getty@ttyS0.service - Serial Getty on ttyS0. @79
[  OK  ] Started systemd-logind.service - User Login Management. @0
[  OK  ] Started ssh.service - OpenBSD Secure Shell server. @362

Debian GNU/Linux 13 {hostname} ttyS0 @100

== aliases ==
ls = ls --color=auto

== file: readme ==
this is a phosphor-9 video terminal.
it is plugged into the serial console of a small server in a rack somewhere.
the server is the youngest machine on the line. it has never met a terminal this old.

`);
