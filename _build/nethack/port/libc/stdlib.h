#ifndef _STDLIB_H
#define _STDLIB_H
#include <stddef.h>
void *malloc(size_t); void *calloc(size_t, size_t); void *realloc(void *, size_t); void free(void *);
int atoi(const char *); long atol(const char *); long strtol(const char *, char **, int);
unsigned long strtoul(const char *, char **, int);
int abs(int); long labs(long);
void exit(int); void abort(void); int atexit(void (*)(void));
char *getenv(const char *); int setenv(const char *, const char *, int); int putenv(char *);
void qsort(void *, size_t, size_t, int (*)(const void *, const void *));
int rand(void); void srand(unsigned); long random(void); void srandom(unsigned);
int system(const char *);
#define EXIT_SUCCESS 0
#define EXIT_FAILURE 1
#define RAND_MAX 2147483647
#endif
