/* PHOSPHOR-9 terminal: machine "multics-1981", the info segments help prints, as the help command of Multics MR12.8
   prints them under DPS8M; only those dated 1981 or earlier are kept. Each one's lines come with help's paging, a
   "More help?" question between its pages. "@@ dir names" begins an info (the directory it is in and the names it is
   found by); "@?N text" is a question, N the blanks after it; "@p Section" begins a paragraph, in that section, of an info
   whose pages help works out from its paragraphs (commands.js); "@b" begins what help -brief prints for it; \x60 stands
   for a backquote. The text is the info segments' own, unchanged. Read in the first time help or list_help runs
   (info.js). No backtick, no dollar sign followed by {. */
Phosphor.setup(function(P){P.multics.INFOSRC=String.raw`
@@ >doc>info runoff rf

>doc>info>runoff.info   (10 lines follow; 152 lines in info)

@p
1979-08-30  runoff, rf
@p Syntax

Syntax:  rf paths {-control_args}
@p Function

Function: types out text segments in manuscript form.
@p Arguments

Arguments:
paths
   are pathnames of input segments or multisegment files; the runoff suffix
   need not be given.
@p Control arguments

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
@p Control requests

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
@p Control requests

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
@p Control requests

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
@p Control requests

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
@p Control requests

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
@p Built-in symbols

Built-in symbols:  runoff has over 50 internal variables,
which are available to the user.  In addition, the user can
set his own variables with the .sr control request.  See the
runoff command in the MPM Commands for the list of built-in
symbols.
@p Expressions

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
/* help's own texts, as MR12.8's help (help version 2.00) prints them at "More help?": "@lr" begins what list_responses
   prints; "@r DATE NAMES" begins the text help RESPONSE prints for the response of those names, dated as help dates it */
Phosphor.setup(function(P){P.multics.HELPRESP=String.raw`
@lr
Summary of help requests:

Use ".. COMMAND_LINE" to escape a command line to Multics.

yes, y                      Print the next paragraph(s) of information,
                               then ask if user wants more help.
rest, r                     Print the rest of the current info segment, or
                               section.
skip, s                     Skip the remaining paragraphs, seen paragraphs,
                               or current section.
next, no, n                 Skip to the next info segment.
quit, q                     Exit from the help subsystem.
brief, bf                   Display Syntax, and Arguments, Control
                               arguments, and List of ...  item names.
control_arg, ca             Describe Arguments, Control arguments and List
                               of ...  items whose name contains STRs.
titles, title               Display section titles in the current info
                               segment.
section, scn                Search for section with title containing STRs.
search, srh, sh             Search for section with title containing STRs.
top, t                      Reposition to top of current info block.
header, he                  Display a heading for the current info segment.
find_info, find             Search for next info block with paragraph
                               matching STRs.
info, Info                  Skip to info block named INFO_NAME.
all_paragraphs, all         Display all paragraphs of the current info
                               segment.
unseen_paragraphs_only,     Display only unseen paragraphs, starting from
   unseen, uns                 top of info.
every_paragraph_visible,    Make all paragraphs visible.  Current location
   every_pgh, every            does not change.
help, h                     Display detailed information for each help
                               response.
list_responses,             List brief information for each subsystem
   list_requests, lr           response.
?                           Produce a list of the most commonly used
                               requests.
.                           Print help with version number to identify the
                               subsystem.
@r 2020-10-27 yes, y
Syntax:  yes, y

Function:  prints paragraphs mentioned in the prompt, displays section
titles of subsequent paragraphs, and prompts:  More help?
@r 2020-11-17 rest, r
Syntax: rest {-control_arg}
           r {-control_arg}

Function:  prints the remaining paragraphs of the info block or
section without further prompts.

Control arguments (end of range):
   Zero or one of the following may be given.  If neither is given,
   print the remaining paragraphs of the current info block without
   prompts. (default in every_paragraph_visible mode)
-section, -scn
   print the remaining paragraphs of the current section without
   prompts.
-unseen, -uns
   prints the remaining unseen paragraphs in the information block.
   (default in unseen_paragraphs_only mode)

Control arguments (start of range):
   If -top is not given, printing begins with next paragraph of the
   current info block.
-top, -t
   print beginning at the top of the current section (if -section is
   also given; otherwise, at the top of the current info block.
@r 2020-10-27 skip, s
Syntax: skip {-control_arg}
           s {-control_arg}

Function:  skips paragraphs mentioned in the prompt, and asks the user
about display of subsequent paragraphs in the block.  (default in
every_paragraph_visible mode)

Control arguments:
   Zero or one of the following may be given.
-section, -scn
   skips only the paragraphs in the first section of the prompt.
   Prompts again about subsequent paragraphs.
-seen
   searches for and displays the next unseen paragraph.  (default in
   unseen_paragraphs_only mode)
-rest
   if the block has unseen paragraphs, asks if the first group of
   unseen paragraphs should be displayed.  Otherwise, moves on to the
   next info seg selected by help INFO_NAMEs.

Notes:
For information about unseen_paragraphs_only mode, type:
   help unseen
@r 2020-10-27 next, no, n
Syntax:  next, no, n

Function:  exits from the current information segment when more help
is not needed.  If the help command INFO_NAMEs selected other
segments, help begins printing the next info segment.  Otherwise, help
returns to the command processor.
@r 2020-10-27 quit, q
Syntax:  quit, q

Function:  causes help to return to the command processor without
printing the remaining info segs selected by the INFO_NAMEs.
@r 2020-10-27 brief, bf
Syntax:  brief, bf

Function:  prints a summary of a command, active function or
subroutine info seg including its Syntax section and item names in
"Arguments", "Control arguments", and "List of ..." sections.  Then
repeats the previous "More help?" question.
@r 2020-10-27 control_arg, ca
Syntax:
   control_arg {STRs} {-control_arg}
            ca {STRs} {-control_arg}

Function:  prints descriptions of "Arguments", "Control arguments" and
"List of ..." items whose names contain one of the STR strings.  Then
repeats the previous "More help?" question.

Arguments:
STRs
   strings matched with item names in "Arguments", "Control arguments"
   and "List of ..." sections of the current info block.  If STRs are
   omitted, the strings used in the previous control_arg response or
   help -control_arg control are used again.

Control arguments:
-non_case_sensitive, -ncs
   matching of STR with item names is performed with both STR and item
   names translated to lower case letters. (default)
-case_sensitive, -cs
   matching of STR with item names is performed in a case sensitive
   manner.
@r 2020-10-27 titles, title
Syntax:
   titles {-control_arg}
    title {-control_arg}

Function:  displays section titles in the current info block.

Control arguments:
-top, -t
   displays all section titles.  By default, only section titles below
   the current section are displayed.
-unseen, -uns
   displays all section titles containing unseen paragraphs.
@r 2020-11-11 top, t
Syntax:  t {-control_arg}

Function:  skips to the beginning of the info block, prints its
heading line, and asks whether the user wants to see the first
section.  This is useful if the user wishes to review earlier parts
of the info seg.

Control arguments:
-section, -scn
   skips to the beginning of the current section and begins printing
   the entire section.
@r 2020-10-27 header, he
Syntax:  header, he

Function:  prints a long heading line to identify the current info
seg.  The line consists of the pathname of the info block, its heading,
and count of lines in the block.
@r 2020-10-27 unseen_paragraphs_only, unseen, uns
Syntax:  unseen_paragraphs_only, unseen, uns

Function:  skips to the top of the info block, then searches for
unseen paragraphs.  Those in the first section with unseen paragraphs
are printed as a group; then help prompts asking if the user wants to
see the next group of unseen paragraphs.  Typical responses are
described below in "Notes on unseen paragraphs".

Notes on unseen paragraphs:
The help command remembers which paragraphs the user has seen and
which have been skipped or not yet reached.  It automatically stops
printing an info block if all paragraphs have been seen when reaching
the end of the info block.

If any paragraphs were skipped, help enters an unseen_paragraphs_only
mode of operation, asking if groups of adjacent unseen paragraphs
should be printed.  The unseen_paragraphs_only response enters this
mode before the end of block is reached.

Typical responses when in unseen_paragraphs_only mode include the
following:

yes, y
   print the next group of unseen paragraphs.
rest -unseen, rest
   print all remaining unseen paragraphs.
titles -unseen, titles
   print section titles for all sections containing an unseen
   paragraph.
section STR, scn STR
   select which section containing unseen paragraphs to display from
   sections listed by:  titles -unseen

For responses that include an -unseen control argument, that control
becomes the default when in unseen_paragraphs_only mode.
@r 2020-10-27 every_paragraph_visible, every_pgh, every
Syntax:  every_paragraph_visible, every_pgh, every

Function:  reverts from unseen_paragraphs_only mode to normal mode in
which both seen and unseen paragraphs are printed.
@r 2020-10-27 find_info, find
Syntax:
   find_info {STRs} {-control_args}
        find {STRs} {-control_args}

Function:  selects for display the next info block in the current info
segment whose description includes one of the STR strings.  This
search can locate an info block describing a particular operation when
the operation name is not known.

Arguments:
STRs
   strings matched against paragraphs in the info block.  The next
   block matching one of the STR strings is selected for display.  If
   no STRs are given, the strings given with the most recent find_info
   request are reused.

Control arguments:
-top, -t
   searching begins with the first info block in the info segment,
   rather than searching only descriptions following the current
   block.
-non_case_sensitive, -ncs
   matching of STR with paragraphs is performed with both STR and
   paragraph translated to lower case letters. (default)
-case_sensitive, -cs
   matching of STR with item names is performed in a case sensitive
   manner.
@r 2021-02-01 info
Syntax:  info {INFO_NAME} {-control_arg}

Function: selects another info block in the current info segment,
given one of the names in its block divider.  Or lists info blocks
in the current info segment.

Arguments:
INFO_NAME
   gives a name for the desired info block to be displayed.

Control arguments:
-list, -ls
   displays a list of info blocks in the info segment.

Notes: Either an info_name or -list may be given.  Both are not
supported.
@r 2020-10-27 all_paragraphs, all
Syntax:  all

Function:  prints a heading for the current info block, then prints
all of its sections without asking questions.
@r 2020-10-27 help, h
Syntax:
   help {RESPONSE_NAME} {-control_args},
      h {RESPONSE_NAME} {-control_args}

Function:  prints details about help responses.  If RESPONSE_NAME is
omitted, prints a list of help responses.

Arguments:
RESPONSE_NAME
   the name of any help response.  By default, prints a list of help
   responses.

Control arguments:
-brief, -bf
   prints the "Syntax" section, and item names in "Arguments" and
   "Control arguments" sections to summarize use of the response.
-control_arg STR, -ca STR
   matches STR string against names of items in the "Arguments" and
   "Control arguments" section.  Prints a description of matching
   items.
@r 2020-10-27 list_responses, list_requests, lr
Syntax:
   list_responses {STRs} {-control_args}
    list_requests {STRs} {-control_args}
               lr {STRs} {-control_args}

Function:  prints a brief description of selected subsystem requests.

Arguments:
STRs
   specifies the requests to be listed.  Any request with a name
   containing one of these strings is listed.  If no STRs are given,
   all requests are listed.

Control arguments:
-all, -a
   includes undocumented and unimplemented requests in the list of
   requests eligible for matching the STR arguments.
-exact
   lists only those requests one of whose names exactly match one of
   the STR arguments.

Notes:
When matching STRs with request names, a request name is considered
to match a STR only if that STR is at the beginning or end of a word
within the request name.  Words in request names are bounded by the
beginning and end of the request name and by the characters period (.),
hyphen (-), underscore (_), and dollar sign ($).

Examples:
The request line:
   list_requests list
will match requests named list, list_users, and forum_list but will not
match a request named prelisting.
@r 2020-10-27 ?
Syntax: ?

Function:  prints a summary of available response names and their
arguments and control arguments.
@r 2020-10-27 .
Syntax:  .

Function:  prints "help" with current version to identify the help
subsystem.
@r 2020-10-27 section, scn
Syntax:
   section {STRs} {-control_args},
       scn {STRs} {-control_args}

Function:  positions to a section of the current info block whose
title has words matching one of the STR strings.

Arguments:
STRs
   strings matched with words in the section titles.  If STRs are
   omitted, the strings used in the previous section response or
   help -section control are used again.

Control arguments:
-top, -t
   searches all section titles.  By default, only section titles below
   the current section are searched.
-non_case_sensitive, -ncs
   matching of STR with title words is performed with both STR and
   titles translated to lower case letters. (default)
-case_sensitive, -cs
   matching of STR with title words is performed in a case sensitive
   manner.
@r 2020-10-27 search, srh, sh
Syntax:
   search {STRs} {-control_args},
      srh {STRs} {-control_args},
       sh {STRs} {-control_args}

Function:  in the current info block, skips to the next paragraph
containing one of the STR strings.

Arguments:
STRs
   strings matched with words in the paragraphs.  If STRs are
   omitted, the strings used in the previous search response or
   help -search control are used again.

Control arguments:
-top, -t
   searches all paragraphs.  By default, only paragraphs following
   the most recently displayed paragraph are searched.
-non_case_sensitive, -ncs
   matching of STR with paragraphs is performed with both STR and
   paragraphs translated to lower case letters. (default)
-case_sensitive, -cs
   matching of STR with paragraphs is performed in a case sensitive
   manner.
@r 2020-10-27 ..
Syntax:  .. MULTICS_COMMAND_LINE

Function:  passes the remainder of the response line to the Multics
command processor as a command line.

Arguments:
MULTICS_COMMAND_LINE
   is a standard Multics command line containing one or more Multics
   commands.
`;});
