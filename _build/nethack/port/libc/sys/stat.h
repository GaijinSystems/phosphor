#ifndef _SYS_STAT_H
#define _SYS_STAT_H
#include <sys/types.h>
#include <time.h>
struct stat { dev_t st_dev; ino_t st_ino; nlink_t st_nlink; mode_t st_mode; uid_t st_uid; gid_t st_gid;
  int __pad0; dev_t st_rdev; off_t st_size; long st_blksize; long st_blocks; time_t st_atime; long st_atimensec;
  time_t st_mtime; long st_mtimensec; time_t st_ctime; long st_ctimensec; long __unused[3]; };
#define S_IFMT 0170000
#define S_IFDIR 0040000
#define S_IFREG 0100000
#define S_ISDIR(m) (((m)&S_IFMT)==S_IFDIR)
#define S_ISREG(m) (((m)&S_IFMT)==S_IFREG)
#define S_IRUSR 0400
#define S_IWUSR 0200
#define S_IXUSR 0100
#define S_IRGRP 040
#define S_IWGRP 020
#define S_IROTH 04
#define S_IWOTH 02
int stat(const char *, struct stat *); int fstat(int, struct stat *); int lstat(const char *, struct stat *);
int chmod(const char *, mode_t); mode_t umask(mode_t); int mkdir(const char *, mode_t);
#endif
