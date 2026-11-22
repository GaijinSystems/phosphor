#ifndef _TIME_H
#define _TIME_H
#include <sys/types.h>
struct tm { int tm_sec, tm_min, tm_hour, tm_mday, tm_mon, tm_year, tm_wday, tm_yday, tm_isdst; long tm_gmtoff; const char *tm_zone; };
time_t time(time_t *); struct tm *localtime(const time_t *); struct tm *gmtime(const time_t *);
time_t mktime(struct tm *); char *ctime(const time_t *); char *asctime(const struct tm *);
size_t strftime(char *, size_t, const char *, const struct tm *);
double difftime(time_t, time_t);
#endif
