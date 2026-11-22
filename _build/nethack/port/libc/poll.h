struct pollfd { int fd; short events; short revents; };
int poll(struct pollfd *, unsigned long, int);
