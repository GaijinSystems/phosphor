/* PHOSPHOR-9 terminal: machine "multics-1981", the info segments help prints, as the help command of Multics MR12.8
   prints them under DPS8M; only those dated 1981 or earlier are kept. Each one's lines come with help's paging, a
   "More help?" question between its pages. "@@ dir names" begins an info (the directory it is in and the names it is
   found by); "@?N text" is a question, N the blanks after it; "@b" begins what help -brief prints for it; \x60 stands
   for a backquote. The text is the info segments' own, unchanged. Read in the first time help or list_help runs
   (info.js). No backtick, no dollar sign followed by {. */
Phosphor.setup(function(P){P.multics.INFOSRC=String.raw`
@@ >doc>info runoff rf

>doc>info>runoff.info   (10 lines follow; 152 lines in info)

1979-08-30  runoff, rf

Syntax:  rf paths {-control_args}

Function: types out text segments in manuscript form.

Arguments:
paths
   are pathnames of input segments or multisegment files; the runoff suffix
   need not be given.

Control arguments (34).
@?2   More help?

Control arguments:
-ball N, -bl N
   convert output to a form suitable for an N typeball.
-character, -ch
   create entryname.chars, listing page and line numbers of special characters,
   normally not printable, that must be drawn in by hand.
-device N, -dv N
   prepare output compatible with device N.
-from N, -fm N
   start printing at the page numbered N.
-hyphenate, -hph
   call user-supplied procedure to perform hyphenation.
-indent N, -in N
   set initial indentation to N.
-no_pagination, -npgn
   suppress page breaks.
-number, -nb
   print source segment line numbers in output.
-page N, -pg N
   change the initial page number to N.
-parameter arg, -pm arg
   assign arg as a string to the internal variable "Parameter".
-pass N
   make N passes over the input.
-segment, -sm
   direct output to the segment or multisegment file named entryname.runout,
   where entryname is the name of the input segment.
-stop, -sp
   wait for a carriage return before each page.
-to N
   finish printing after the page numbered N.
-wait, -wt
   wait for a carriage return before the first page.

Control requests (27).
@?2   More help?

Control requests:  are defined below.  If the request has a
default, it is in parentheses following the definition.
The following conventions are used to specify arguments of
control requests.
#     integer constant
c     character
cd    character pair
exp   expression (either numeric or string)
n     integer expression
+/-n  +/- indicates update by n; if sign not present, set to n
f     segment name
t     title of the form 'part1'part2'part3'

.ad          right justify text (on)
.ar          arabic page numbers (arabic)
.bp          begin new page
.br          break, begin new line
.cc c        change special character from % to c (%)
.ce n        center next n lines (1)
.ch cd....   note "c" in chars segment as "d"
.ds          double space (off)
.ef # t      defines even footer line #
.eh # t      defines even header line #
.eq N        next N lines are equations (1)
.ex text     call command processor with "text"
.fh t        format of footnote demarcation line (underscore)

Control requests (14 more).
@?2   More help?

.fi          fill output lines (on)
.fo # t      equivalent to--  .ef # t, .of # t
.fr c        controls footnote numbering--  "t" reset each page,
             "f" continuous, "u" suppress numbering
.ft          delimits footnotes
.gb xxx      "go back" to label xxx
.gf xxx      "go forward" to label xxx
.he # t      equivalent to: .eh # t, .oh # t
.if f exp    segment f.runoff inserted at point of request;
             value of "exp" assigned to "Parameter"
.in +/-n     indent left margin n spaces (0)
.la xxx      define label xxx
.li n        next n lines treated as text (1)

Control requests (13 more).
@?2   More help?

.ll +/-n     line length is n (65)
.ma +/-n     equivalent to-- .m1 +/-n, .m4 +/-n (4)
.mp +/-n     print only every nth page (1)
.ms +/-n     multiple space of n lines (1)
.m1 +/-n     margin above headers set to n (4)
.m2 +/-n     margin between headers and footers set to n (2)
.m3 +/-n     margin between last text line and last footer set to n (2)
.m4 +/-n     margin between first footer and page bottom set to n (4)
.na          does not right justify (off)
.ne n        need n lines; begin new page if not enough remain (1)
.nf          does not fill output lines;
             print them exactly as entered (off)

Control requests (15 more).
@?2   More help?

.of # t      defines odd footer line #
.oh # t      defines odd header line #
.op          next page number is odd
.pa +/-n     begin page n
.pi n        skip n lines if n remain; otherwise
             skip n on next page before any text (1)
.pl +/-n     set page length to n lines
.rd          read one line of text from the user_input I/O switch
             and process it in place of .rd line
.ro          roman numeral page numbers (arabic)
.rt          "return" from this input segment
.sk n        skip n page numbers (1)
.sp n        space n lines (1)
.sr sym exp  assign value of "exp" to variable named "sym"

Control requests (13 more)  &  Built-in symbols (6).
@?2   More help?

.ss          single space (on)
.tr cd....   translate nonblank character c into d on output
.ts n        process next input line only if n is not zero (1)
.ty xxx      write "xxx" onto error_output I/O switch
.un n        indent next text line n spaces less (left margin)
.ur text     substitute values of variables in "text",
             and scan line again
.wt          read one line of text from user_input I/O switch and
             discard it
.*           comment line; ignored
.~           comment line; ignored, but included in chars
             output segment

Built-in symbols:  runoff has over 50 internal variables,
which are available to the user.  In addition, the user can
set his own variables with the .sr control request.  See the
runoff command in the MPM Commands for the list of built-in
symbols.

Expressions (20).
@?2   More help?

Expressions:  can be either arithmetic or string and consist
of numbers and operators in appropriate combinations.  The
operators and order of precedence are--
^  (bit-wise negation), -(unary)
*,/,\  (remainder)
+,-  (binary)
=, <, >, /, <, >  (all are comparison operators
                   that yield -1 for true or 0 for false)
&  (bit-wise AND)
|  (bit-wise OR), = (bit-wise equivalence)
Parentheses for grouping.

The values can have the following forms --
String
   <string>=<basicstring> | <concatenation> | <substr>; <basicstring>="xxx"
   <concatenation>=<string><basicstring>; <substr>=<string>(x,y)
   escape sequences - *b,*t,*n,*s,*",**,*cnnn (BS,HT,NL,space,",*,\nnn)
Arithmetic adecimal number; # followed by octal digits - an octal number; @
   followed by hexadecimal digits - a hexadecimal number
@b

1979-08-30  runoff, rf

Syntax:  rf paths {-control_args}

Arguments:
 paths

Control arguments:
 -ball N, -bl N     -indent N, -in N          -pass N
 -character, -ch    -no_pagination, -npgn     -segment, -sm
 -device N, -dv N   -number, -nb              -stop, -sp
 -from N, -fm N     -page N, -pg N            -to N
 -hyphenate, -hph   -parameter arg, -pm arg   -wait, -wt
@@ >doc>info ready_off rdf

>doc>info>ready_off.info   (5 lines in info)

1976-02-13  ready_off, rdf

Syntax:  rdf

Function: turns off the ready messages printed at command level.
@b

1976-02-13  ready_off, rdf

Syntax:  rdf
@@ >doc>info ready_on rdn

>doc>info>ready_on.info   (5 lines in info)

1976-02-13  ready_on, rdn

Syntax:  rdn

Function: prints a ready message after each command line has been processed.
@b

1976-02-13  ready_on, rdn

Syntax:  rdn
@@ >doc>info ready rdy

>doc>info>ready.info   (15 lines in info)

1980-06-20  ready, rdy

Syntax:  rdy

Function:  types out an up-to-date ready message whose format is
optionally set by the general_ready command.  The default ready message
if general_ready is not used gives the time of day and the amount of
CPU time and page faults used since the last ready message was typed.
If the user is not at the first command level, i.e., if some
computation has been suspended and the stack frames involved not
released, the default ready message also contains the number of the
current command level.

Notes:  See the descriptions of ready_on, ready_off, and general_ready
in MPM Commands and Active Functions, AG92.
@b

1980-06-20  ready, rdy

Syntax:  rdy
`;});
