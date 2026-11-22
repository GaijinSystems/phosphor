struct dirent { unsigned long d_ino; long d_off; unsigned short d_reclen; unsigned char d_type; char d_name[256]; };
typedef struct _DIR { int fd; } DIR;
DIR *opendir(const char *); struct dirent *readdir(DIR *); int closedir(DIR *);
