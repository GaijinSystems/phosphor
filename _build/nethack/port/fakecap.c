/* A fixed termcap for the PHOSPHOR-9 NetHack port: a vt100 without padding
   and without colour, 80x24. Linked into both the C reference build and the
   JavaScript translation, so both send the same bytes. */
#include <stdio.h>
#include <string.h>

short ospeed;
char PC;
char *BC, *UP;

static const char *const caps[][2] = {
    { "cm", "\033[%i%d;%dH" }, { "cl", "\033[H\033[J" }, { "ce", "\033[K" },
    { "cd", "\033[J" },        { "ho", "\033[H" },       { "nd", "\033[C" },
    { "up", "\033[A" },        { "le", "\b" },           { "so", "\033[7m" },
    { "se", "\033[m" },        { "us", "\033[4m" },      { "ue", "\033[m" },
    { "md", "\033[1m" },       { "mb", "\033[5m" },      { "mr", "\033[7m" },
    { "me", "\033[m" },        { "ks", "\033[?1h\033=" }, { "ke", "\033[?1l\033>" },
    { "as", "\016" },          { "ae", "\017" },
    { 0, 0 }
};

int
tgetent(bp, name)
char *bp;
const char *name;
{
    return 1;
}

int
tgetflag(id)
const char *id;
{
    return !strcmp(id, "am") || !strcmp(id, "xn");
}

int
tgetnum(id)
const char *id;
{
    if (!strcmp(id, "co"))
        return 80;
    if (!strcmp(id, "li"))
        return 24;
    return -1;
}

char *
tgetstr(id, area)
const char *id;
char **area;
{
    int i;

    for (i = 0; caps[i][0]; i++)
        if (!strcmp(id, caps[i][0]))
            return (char *) caps[i][1];
    return (char *) 0;
}

char *
tgoto(cap, col, row)
const char *cap;
int col, row;
{
    static char buf[32];

    sprintf(buf, "\033[%d;%dH", row + 1, col + 1);
    return buf;
}

int
tputs(str, affcnt, putc_fn)
const char *str;
int affcnt;
int (*putc_fn)();
{
    if (!str)
        return -1;
    while (*str)
        (*putc_fn)(*str++);
    return 0;
}

/* terminfo and curses entry points the tty port also names; with no colours
   (no "Co") they are not reached on this terminal */
char *
tparm(str)
const char *str;
{
    return (char *) "";
}

int
has_colors()
{
    return 0;
}
