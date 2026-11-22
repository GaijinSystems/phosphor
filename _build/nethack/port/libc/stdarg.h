#ifndef _STDARG_H
#define _STDARG_H
typedef char *va_list;
#define va_start(ap,last) ((ap)=__builtin_va_start())
#define va_arg(ap,t) __builtin_va_arg(ap,t)
#define va_end(ap) ((void)0)
#define va_copy(d,s) ((d)=(s))
#endif
