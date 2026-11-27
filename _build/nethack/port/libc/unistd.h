#ifndef _UNISTD_H
#define _UNISTD_H
#include <sys/types.h>
#define R_OK 4
#define W_OK 2
#define X_OK 1
#define F_OK 0
#define STDIN_FILENO 0
#define STDOUT_FILENO 1
#define STDERR_FILENO 2
ssize_t read(int, void *, size_t); ssize_t write(int, const void *, size_t);
int close(int); off_t lseek(int, off_t, int); int unlink(const char *); int link(const char *, const char *);
int access(const char *, int); pid_t getpid(void); pid_t getppid(void); uid_t getuid(void); uid_t geteuid(void);
gid_t getgid(void); gid_t getegid(void); int setuid(uid_t); int setgid(gid_t); int chdir(const char *);
char *getcwd(char *, size_t); unsigned int sleep(unsigned int); int usleep(useconds_t); int isatty(int);
pid_t fork(void); int execl(const char *, const char *, ...); int execv(const char *, char *const[]);
int execvp(const char *, char *const[]); void _exit(int); char *getlogin(void); int pipe(int *);
int dup(int); int dup2(int, int); int chown(const char *, uid_t, gid_t); int rmdir(const char *);
unsigned int alarm(unsigned int); int setpgid(pid_t, pid_t); pid_t setsid(void); int nice(int);
int gethostname(char *, size_t); int fsync(int); int ftruncate(int, off_t);
#define _PC_VDISABLE 8
long fpathconf(int, int);
#endif
