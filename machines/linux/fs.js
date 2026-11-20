/* PHOSPHOR-9 terminal: machine "linux", its file system: the merged /usr, a small /etc, /proc, /var/log,
   and what the administrator added to /usr/games.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   The cows below are cowsay's .cow files as Debian's cowsay 3.03+dfsg2 ships them: cowsay is copyright (c) 1999 Tony Monroe,
   distributed under the same terms as Perl (the Artistic License or the GNU General Public License, version 1 or later); each
   cow's own credits are in its file. The fortunes are
   quotations from works published before 1912, chosen for this terminal. */
Phosphor.setup(function(P){
  'use strict';
  var D=P.debian,ST=P.st,OWNER=ST.owner,GUEST=ST.user,sys=P.sys,root=P.root; /* GUEST: the visitor's account, whoever su makes them since */
  var FORTUNES=[
  'Well done is better than well said.\n\t\t-- Benjamin Franklin, "Poor Richard\'s Almanack", 1737',
  'Lost time is never found again.\n\t\t-- Benjamin Franklin, "Poor Richard\'s Almanack", 1748',
  'It is a capital mistake to theorize before one has data.\n\t\t-- Arthur Conan Doyle, "A Scandal in Bohemia"',
  'Get your facts first, and then you can distort them as much as you please.\n\t\t-- Mark Twain, to Rudyard Kipling',
  'Always do right. This will gratify some people, and astonish the rest.\n\t\t-- Mark Twain',
  'I can resist everything except temptation.\n\t\t-- Oscar Wilde, "Lady Windermere\'s Fan"',
  'Our life is frittered away by detail.... Simplify, simplify.\n\t\t-- Henry David Thoreau, "Walden"',
  'A foolish consistency is the hobgoblin of little minds.\n\t\t-- Ralph Waldo Emerson, "Self-Reliance"',
  'Brevity is the soul of wit.\n\t\t-- William Shakespeare, "Hamlet"',
  'The fault, dear Brutus, is not in our stars,\nBut in ourselves, that we are underlings.\n\t\t-- William Shakespeare, "Julius Caesar"',
  '"Begin at the beginning," the King said, very gravely, "and go on\ntill you come to the end: then stop."\n\t\t-- Lewis Carroll, "Alice\'s Adventures in Wonderland"',
  'Why, sometimes I\'ve believed as many as six impossible things before\nbreakfast.\n\t\t-- Lewis Carroll, "Through the Looking-Glass"',
  'The Analytical Engine has no pretensions whatever to originate anything.\nIt can do whatever we know how to order it to perform.\n\t\t-- Ada Lovelace, notes on Menabrea\'s memoir, 1843',
  'On two occasions I have been asked, "Pray, Mr. Babbage, if you put into\nthe machine wrong figures, will the right answers come out?" I am not\nable rightly to apprehend the kind of confusion of ideas that could\nprovoke such a question.\n\t\t-- Charles Babbage, "Passages from the Life of a Philosopher"',
  'I like work: it fascinates me. I can sit and look at it for hours.\n\t\t-- Jerome K. Jerome, "Three Men in a Boat"',
  'Patience, n. A minor form of despair, disguised as a virtue.\n\t\t-- Ambrose Bierce, "The Devil\'s Dictionary"',
  'Future, n. That period of time in which our affairs prosper, our\nfriends are true and our happiness is assured.\n\t\t-- Ambrose Bierce, "The Cynic\'s Word Book"',
  'The report of my death was an exaggeration.\n\t\t-- Mark Twain, 1897',
  'Early to bed and early to rise, makes a man healthy, wealthy, and wise.\n\t\t-- Benjamin Franklin',
  'If you have built castles in the air, your work need not be lost; that\nis where they should be. Now put the foundations under them.\n\t\t-- Henry David Thoreau, "Walden"',
  'It was the best of times, it was the worst of times.\n\t\t-- Charles Dickens, "A Tale of Two Cities"'
  ];
  var COWS={ /* cowsay 3.03+dfsg2-8's cows, as Debian ships them in /usr/share/cowsay/cows: [year, month, day, the file] */
    "apt":[2020,4,11,["$the_cow = <<\"EOC\";", "       $thoughts (__)", "         ($eyes)", "   /------\\\\/", "  / |    ||", " *  /\\\\---/\\\\", "    ~~   ~~", "EOC"]],
    "bud-frogs":[1999,7,14,["##", "## The Budweiser frogs", "##", "$the_cow = <<EOC;", "     $thoughts", "      $thoughts", "          oO)-.                       .-(Oo", "         /__  _\\\\                     /_  __\\\\", "         \\\\  \\\\(  |     ()~()         |  )/  /", "          \\\\__|\\\\ |    (-___-)        | /|__/", "          '  '--'    ==`-'==        '--'  '", "EOC"]],
    "bunny":[1999,7,14,["##", "## A cute little wabbit", "##", "$the_cow = <<EOC;", "  $thoughts", "   $thoughts   \\\\", "        \\\\ /\\\\", "        ( )", "      .( o ).", "EOC"]],
    "calvin":[2020,4,11,["##", "##", "##", "$the_cow = <<\"EOC\";", " $thoughts                   .,", "   $thoughts         .      .TR   d'", "     $thoughts      k,l    .R.b  .t .Je", "       $thoughts   .P q.   a|.b .f .Z%", "           .b .h  .E` # J: 2`     .", "      .,.a .E  ,L.M'  ?:b `| ..J9!`.,", "       q,.h.M`   `..,   ..,\"\"` ..2\"`", "       .M, J8`   `:       `   3;", "   .    Jk              ...,   `^7\"90c.", "    j,  ,!     .7\"'`j,.|   .n.   ...", "   j, 7'     .r`     4:      L   `...", "  ..,m.      J`    ..,|..    J`  7TWi", "  ..JJ,.:    %    $eyes      ,. ....,", "    .,E      3     7`g.M:    P  41", "   JT7\"'      O.   .J,;     ``  V\"7N.", "   G.           \"\"Q+  .Zu.,!`      Z`", "   .9.. .         J&..J!       .  ,:", "      7\"9a                    JM\"!", "         .5J.     ..        ..F`", "            78a..   `    ..2'", "                J9Ksaw0\"'", "               .EJ?A...a.", "               q...g...gi", "              .m...qa..,y:", "              .HQFNB&...mm", "               ,Z|,m.a.,dp", "            .,?f` ,E?:\"^7b", "            `A| . .F^^7'^4,", "             @9@mmBmmmmmQM$", "             ..MMMMMMMMMMMQzna,", "         ...f\"A.JdT     J:    Jp,", "          `JNa..........A....af`", "               `^^^^^'`", "EOC"]],
    "cheese":[1999,7,14,["##", "## The cheese from milk & cheese", "##", "$the_cow = <<EOC;", "   $thoughts", "    $thoughts", "      _____   _________", "     /     \\\\_/         |", "    |                 ||", "    |                 ||", "   |    ###\\\\  /###   | |", "   |     0  \\\\/  0    | |", "  /|                 | |", " / |        <        |\\\\ \\\\", "| /|                 | | |", "| |     \\\\_______/   |  | |", "| |                 | / /", "/||                 /|||", "   ----------------|", "        | |    | |", "        ***    ***", "       /___\\\\  /___\\\\", "EOC"]],
    "cock":[2020,4,11,["$the_cow = <<\"EOC\";", "    $thoughts", "     $thoughts  /\\\\/\\\\", "       \\\\   /", "       |  0 >>", "       |___|", " __((_<|   |", "(          |", "(__________)", "   |      |", "   |      |", "   /\\\\     /\\\\", "EOC"]],
    "cower":[1999,7,14,["##", "## A cowering cow", "##", "$the_cow = <<EOC;", "     $thoughts", "      $thoughts", "        ,__, |    | ", "        (oo)\\\\|    |___", "        (__)\\\\|    |   )\\\\_", "             |    |_w |  \\\\", "             |    |  ||   *", "", "             Cower....", "EOC"]],
    "daemon":[1999,7,14,["##", "## 4.4 >> 5.4", "##", "$the_cow = <<EOC;", "   $thoughts         ,        ,", "    $thoughts       /(        )`", "     $thoughts      \\\\ \\\\___   / |", "            /- _  `-/  '", "           (/\\\\/ \\\\ \\\\   /\\\\", "           / /   | `    \\\\", "           O O   ) /    |", "           `-^--'`<     '", "          (_.)  _  )   /", "           `.___/`    /", "             `-----' /", "<----.     __ / __   \\\\", "<----|====O)))==) \\\\) /====", "<----'    `--' `.__,' \\\\", "             |        |", "              \\\\       /", "        ______( (_  / \\\\______", "      ,'  ,-----'   |        \\\\", "      `--{__________)        \\\\/", "EOC"]],
    "default":[1999,7,14,["$the_cow = <<\"EOC\";", "        $thoughts   ^__^", "         $thoughts  ($eyes)\\\\_______", "            (__)\\\\       )\\\\/\\\\", "             $tongue ||----w |", "                ||     ||", "EOC"]],
    "dragon-and-cow":[1999,10,3,["##", "## A dragon smiting a cow, possible credit to kube@csua.berkeley.edu", "##", "$the_cow = <<EOC;", "                       $thoughts                    ^    /^", "                        $thoughts                  / \\\\  // \\\\", "                         $thoughts   |\\\\___/|      /   \\\\//  .\\\\", "                          $thoughts  /O  O  \\\\__  /    //  | \\\\ \\\\           *----*", "                            /     /  \\\\/_/    //   |  \\\\  \\\\          \\\\   |", "                            \\@___\\@`    \\\\/_   //    |   \\\\   \\\\         \\\\/\\\\ \\\\", "                           0/0/|       \\\\/_ //     |    \\\\    \\\\         \\\\  \\\\", "                       0/0/0/0/|        \\\\///      |     \\\\     \\\\       |  |", "                    0/0/0/0/0/_|_ /   (  //       |      \\\\     _\\\\     |  /", "                 0/0/0/0/0/0/`/,_ _ _/  ) ; -.    |    _ _\\\\.-~       /   /", "                             ,-}        _      *-.|.-~-.           .~    ~", "            \\\\     \\\\__/        `/\\\\      /                 ~-. _ .-~      /", "             \\\\____($eyes)           *.   }            {                   /", "             (    (--)          .----~-.\\\\        \\\\-`                 .~", "             //__\\\\\\\\  \\\\__ Ack!   ///.----..<        \\\\             _ -~", "            //    \\\\\\\\               ///-._ _ _ _ _ _ _{^ - - - - ~", "EOC"]],
    "dragon":[1999,7,14,["##", "## The Whitespace Dragon", "##", "$the_cow = <<EOC;", "      $thoughts                    / \\\\  //\\\\", "       $thoughts    |\\\\___/|      /   \\\\//  \\\\\\\\", "            /0  0  \\\\__  /    //  | \\\\ \\\\    ", "           /     /  \\\\/_/    //   |  \\\\  \\\\  ", "           \\@_^_\\@'/   \\\\/_   //    |   \\\\   \\\\ ", "           //_^_/     \\\\/_ //     |    \\\\    \\\\", "        ( //) |        \\\\///      |     \\\\     \\\\", "      ( / /) _|_ /   )  //       |      \\\\     _\\\\", "    ( // /) '/,_ _ _/  ( ; -.    |    _ _\\\\.-~        .-~~~^-.", "  (( / / )) ,-{        _      `-.|.-~-.           .~         `.", " (( // / ))  '/\\\\      /                 ~-. _ .-~      .-~^-.  \\\\", " (( /// ))      `.   {            }                   /      \\\\  \\\\", "  (( / ))     .----~-.\\\\        \\\\-'                 .~         \\\\  `. \\\\^-.", "             ///.----..>        \\\\             _ -~             `.  ^-`  ^-_", "               ///-._ _ _ _ _ _ _}^ - - - - ~                     ~-- ,.-~", "                                                                  /.-~", "EOC"]],
    "duck":[2020,4,11,["# provided by Gürkan Sengün <gurkan@phys.ethz.ch>", "$the_cow = <<\"EOC\";", " $thoughts", "  $thoughts", "   $thoughts >()_", "      (__)__ _", "EOC"]],
    "elephant-in-snake":[2020,4,11,["##", "## Do we need to explain this?", "##", "## Reversal patch from \"D. Joe Anderson\" <deejoe@raccoon.com>", "##  in Bug #190455", "##", "$the_cow = <<EOC;", "       $thoughts", "        $thoughts  ....", "          .    ........", "          .            .", "          .             .", "    .......              .........", "    ..............................", "Elephant inside ASCII snake", "EOC"]],
    "elephant":[1999,7,14,["##", "## An elephant out and about", "##", "$the_cow = <<EOC;", " $thoughts     /\\\\  ___  /\\\\", "  $thoughts   // \\\\/   \\\\/ \\\\\\\\", "     ((    O O    ))", "      \\\\\\\\ /     \\\\ //", "       \\\\/  | |  \\\\/ ", "        |  | |  |  ", "        |  | |  |  ", "        |   o   |  ", "        | |   | |  ", "        |m|   |m|  ", "EOC"]],
    "eyes":[1999,7,14,["##", "## Evil-looking eyes", "##", "$the_cow = <<EOC;", "    $thoughts", "     $thoughts", "                                   .::!!!!!!!:.", "  .!!!!!:.                        .:!!!!!!!!!!!!", "  ~~~~!!!!!!.                 .:!!!!!!!!!UWWW\\$\\$\\$ ", "      :\\$\\$NWX!!:           .:!!!!!!XUWW\\$\\$\\$\\$\\$\\$\\$\\$\\$P ", "      \\$\\$\\$\\$\\$##WX!:      .<!!!!UW\\$\\$\\$\\$\"  \\$\\$\\$\\$\\$\\$\\$\\$# ", "      \\$\\$\\$\\$\\$  \\$\\$\\$UX   :!!UW\\$\\$\\$\\$\\$\\$\\$\\$\\$   4\\$\\$\\$\\$\\$* ", "      ^\\$\\$\\$B  \\$\\$\\$\\$\\\\     \\$\\$\\$\\$\\$\\$\\$\\$\\$\\$\\$\\$   d\\$\\$R\" ", "        \"*\\$bd\\$\\$\\$\\$      '*\\$\\$\\$\\$\\$\\$\\$\\$\\$\\$\\$o+#\" ", "             \"\"\"\"          \"\"\"\"\"\"\" ", "EOC"]],
    "flaming-sheep":[1999,7,14,["##", "## The flaming sheep, contributed by Geordan Rosario (geordan@csua.berkeley.edu)", "##", "$the_cow = <<EOC;", "  $thoughts            .    .     .   ", "   $thoughts      .  . .     `  ,     ", "    $thoughts    .; .  : .' :  :  : . ", "     $thoughts   i..`: i` i.i.,i  i . ", "      $thoughts   `,--.|i |i|ii|ii|i: ", "           U${eyes}U\\\\.'\\@\\@\\@\\@\\@\\@`.||' ", "           \\\\__/(\\@\\@\\@\\@\\@\\@\\@\\@\\@\\@)'  ", "                (\\@\\@\\@\\@\\@\\@\\@\\@)    ", "                `YY~~~~YY'    ", "                 ||    ||     ", "EOC"]],
    "fox":[2020,4,11,["$the_cow = <<EOC;", "         $thoughts     ,-.      .-,", "          $thoughts    |-.\\\\ __ /.-|", "           $thoughts   \\\\  `    `  /", "                /_     _ \\\\", "              <  _`q  p _  >", "              <.._=/  \\\\=_. >", "                 {`\\\\()/`}`\\\\", "                 {      }  \\\\", "                 |{    }    \\\\", "                 \\\\ '--'   .- \\\\", "                 |-      /    \\\\", "                 | | | | |     ;", "                 | | |.;.,..__ |", "               .-\"\";`         `|", "              /    |           /", "              `-../____,..---'`", "EOC"]],
    "ghostbusters":[1999,7,14,["##", "## Ghostbusters!", "##", "$the_cow = <<EOC;", "          $thoughts", "           $thoughts", "            $thoughts          __---__", "                    _-       /--______", "               __--( /     \\\\ )XXXXXXXXXXX\\\\v.", "             .-XXX(   O   O  )XXXXXXXXXXXXXXX-", "            /XXX(       U     )        XXXXXXX\\\\", "          /XXXXX(              )--_  XXXXXXXXXXX\\\\", "         /XXXXX/ (      O     )   XXXXXX   \\\\XXXXX\\\\", "         XXXXX/   /            XXXXXX   \\\\__ \\\\XXXXX", "         XXXXXX__/          XXXXXX         \\\\__---->", " ---___  XXX__/          XXXXXX      \\\\__         /", "   \\\\-  --__/   ___/\\\\  XXXXXX            /  ___--/=", "    \\\\-\\\\    ___/    XXXXXX              '--- XXXXXX", "       \\\\-\\\\/XXX\\\\ XXXXXX                      /XXXXX", "         \\\\XXXXXXXXX   \\\\                    /XXXXX/", "          \\\\XXXXXX      >                 _/XXXXX/", "            \\\\XXXXX--__/              __-- XXXX/", "             -XXXXXXXX---------------  XXXXXX-", "                \\\\XXXXXXXXXXXXXXXXXXXXXXXXXX/", "                  \"\"VXXXXXXXXXXXXXXXXXXV\"\"", "EOC"]],
    "gnu":[2020,4,11,["## vim:ft=perl:", "## GNU/say - (c) 2006 Gerfried Fuchs <rhonda@deb.at>", "##               distributed under the WTFPLv2 license", "##", "$the_cow = <<\"EOC\";", "    $thoughts               ,-----._", "  .  $thoughts         .  ,'        `-.__,------._", " //   $thoughts      __\\\\\\\\'                        `-.", "((    _____-'___))                           |", " `:='/     (alf_/                            |", " `.=|      |='                               |", "    |)   O |                                  \\\\", "    |      |                               /\\\\  \\\\", "    |     /                          .    /  \\\\  \\\\", "    |    .-..__            ___   .--' \\\\  |\\\\   \\\\  |", "   |o o  |     ``--.___.  /   `-'      \\\\  \\\\\\\\   \\\\ |", "    `--''        '  .' / /             |  | |   | \\\\", "     $tongue          |  | / /              |  | |   mmm", "                 |  ||  |              | /| |", "                 ( .' \\\\ \\\\              || | |", "                 | |   \\\\ \\\\            // / /", "                 | |    \\\\ \\\\          || |_|", "                /  |    |_/         /_|", "               /__/", "EOC"]],
    "hellokitty":[1999,7,14,["##", "## Hello Kitty", "##", "$the_cow = <<EOC;", "  $thoughts", "   $thoughts", "      /\\\\_)o<", "     |      \\\\", "     | O . O|", "      \\\\_____/", "EOC"]],
    "kangaroo":[2020,4,11,["##", "## A kangaroo cow", "##", "## Adapted from http://sumaleth.com/files/row_ascii_collection_1.2.html.", "## Copyright (C) 1994 Rowan Crawford.  License: GPL 2 or (at your option)", "## a later version.", "##", "$the_cow = <<EOC;", "  $thoughts       .", "   $thoughts      l\\\\ /\\\\", "    $thoughts     !)Y.))", "         _\\\\| //", "       ,/$eyes  \\\\", "    .-+    _ /", "   `-_--=-'/", "     $tongue  / /", "        /  \\\\_", "       Y  .  )", " .--v--^--' /\"\\\\", " \\\\/~\\\\/~T\"--' _ \\\\", "       !  ./~ \" \\\\", "       `\\\\.Y      Y    _", "       (~~|      |   |^Y", "       `\\\\. \\\\     |   l |", "         T~\\\\^. Y |   / |", "         | |\\\\| | !  l  |", "         ! | Y | `\\\\/'. |", "   ______L_j l j   ~\"  l", " _/,_/, __ ~\"__ }____,/", "~~~~~~~~~~~~~~~~~~~~~~~~~~~", "EOC"]],
    "kiss":[1999,7,14,["##", "## A lovers' empbrace", "##", "$the_cow = <<EOC;", "     $thoughts", "      $thoughts", "             ,;;;;;;;,", "            ;;;;;;;;;;;,", "           ;;;;;'_____;'", "           ;;;(/))))|((\\\\", "           _;;((((((|))))", "          / |_\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\", "     .--~(  \\\\ ~))))))))))))", "    /     \\\\  `\\\\-(((((((((((\\\\\\\\", "    |    | `\\\\   ) |\\\\       /|)", "     |    |  `. _/  \\\\_____/ |", "      |    , `\\\\~            /", "       |    \\\\  \\\\           /", "      | `.   `\\\\|          /", "      |   ~-   `\\\\        /", "       \\\\____~._/~ -_,   (\\\\", "        |-----|\\\\   \\\\    ';;", "       |      | :;;;'     \\\\", "      |  /    |            |", "      |       |            |", "EOC"]],
    "koala":[1999,7,14,["##", "## From the canonical koala collection", "##", "$the_cow = <<EOC;", "  $thoughts", "   $thoughts", "       ___  ", "     {~._.~}", "      ( Y )", "     ()~*~()   ", "     (_)-(_)   ", "EOC"]],
    "kosh":[1999,7,14,["##", "## It's a Kosh Cow!", "##", "$the_cow = <<EOC;", "    $thoughts", "     $thoughts", "      $thoughts", "  ___       _____     ___", " /   \\\\     /    /|   /   \\\\", "|     |   /    / |  |     |", "|     |  /____/  |  |     |     ", "|     |  |    |  |  |     |", "|     |  | {} | /   |     |", "|     |  |____|/    |     |", "|     |    |==|     |     |", "|      \\\\___________/      |", "|                         |", "|                         |", "EOC"]],
    "luke-koala":[2020,4,11,["##", "## From the canonical koala collection", "##", "$the_cow = <<EOC;", "  $thoughts", "   $thoughts          .", "       ___   //", "     {~._.~}// ", "      ( Y )K/  ", "     ()~*~()   ", "     (_)-(_)   ", "     Luke    ", "     Skywalker", "     koala   ", "EOC"]],
    "mech-and-cow":[2020,4,11,["## mecha cow!", "##", "## Patch from Thom May", "$the_cow = <<EOC;", "                                   ,-----.", "                                   |     |", "                                ,--|     |-.", "                         __,----|  |     | |", "                       ,;::     |  `_____' |", "                       `._______|    i^i   |", "                                `----| |---'| .", "                           ,-------._| |== ||//", "                           |       |_|P`.  /'/", "                           `-------' 'Y Y/'/'", "                                     .==\\ /_\\", "   ^__^                             /   /'|  `i", "   (oo)\\_______                   /'   /  |   |", "   (__)\\       )\\/\\             /'    /   |   `i", "       ||----w |           ___,;`----'.___L_,-'`\\__", "       ||     ||          i_____;----\\.____i\"\"\\____\\", "", "EOC"]],
    "milk":[1999,7,14,["##", "## Milk from Milk and Cheese", "##", "$the_cow = <<EOC;", " $thoughts     ____________ ", "  $thoughts    |__________|", "      /           /\\\\", "     /           /  \\\\", "    /___________/___/|", "    |          |     |", "    |  ==\\\\ /== |     |", "    |   O   O  | \\\\ \\\\ |", "    |     <    |  \\\\ \\\\|", "   /|          |   \\\\ \\\\", "  / |  \\\\_____/ |   / /", " / /|          |  / /|", "/||\\\\|          | /||\\\\/", "    -------------|   ", "        | |    | | ", "       <__/    \\\\__>", "EOC"]],
    "moofasa":[2020,4,11,["##", "## MOOfasa.", "##", "$the_cow = <<EOC;", "       $thoughts    ____", "        $thoughts  /    \\\\", "          | ^__^ |", "          | ($eyes) |______", "          | (__) |      )\\\\/\\\\", "           \\\\____/|----w |", "                ||     ||", "", "                 Moofasa", "EOC"]],
    "moose":[1999,7,14,["$the_cow = <<EOC;", "  $thoughts", "   $thoughts   \\\\_\\\\_    _/_/", "    $thoughts      \\\\__/", "           ($eyes)\\\\_______", "           (__)\\\\       )\\\\/\\\\", "            $tongue ||----w |", "               ||     ||", "EOC"]],
    "pony-smaller":[2020,4,11,["##", "## A Pony!", "## Copyright 2010 Nick Daly <nick.m.daly@gmail.com>", "## Released under the same terms as cowsay", "##", "$the_cow = <<\"EOC\";", "     $thoughts      _^^", "      $thoughts   _- $eyes\\\\", "          \\\\----- \\\\______", "           $tongue   \\\\       )\\\\", "                ||-----|| \\\\", "                ||     ||", "EOC"]],
    "pony":[2020,4,11,["#", "# A (big) pony!", "# Copyright 2010 Nick Daly <nick.m.daly@gmail.com>", "# Released under the same terms as cowsay", "#", "$the_cow = <<\"EOC\";", "       $thoughts          /\\\\/\\\\", "        $thoughts         \\\\/\\\\/", "         $thoughts        /   -\\\\", "          $thoughts     /  $eyes   -\\\\", "           $thoughts  /           \\\\", "             |    ---\\\\    -\\\\", "             \\\\--/     \\\\     \\\\", "              $tongue       |      -\\\\", "                        \\\\       -\\\\         -------------\\\\    /-\\\\", "                         \\\\        \\\\-------/              ---/    \\\\", "                          \\\\                                  |\\\\   \\\\", "                           |                                 / |  |", "                           \\\\                                |  \\\\  |", "                            |                              /    \\\\ |", "                            |                             /     \\\\ |", "                             \\\\                             \\\\     \\\\|", "                              -              /--------\\\\    |      o", "                               \\\\+   +---------          \\\\   |", "                                |   |                   |   \\\\", "                                |   |                    \\\\   |", "                                |   |                    |   \\\\", "                                |   |                     \\\\   |", "                                 \\\\  |                     |   |", "                                 |  |                      \\\\  \\\\", "                                 |  |                      |   |", "                                 +--+                       ---+", "EOC"]],
    "ren":[1999,7,14,["##", "## Ren ", "##", "$the_cow = <<EOC;", "   $thoughts", "    $thoughts", "    ____  ", "   /# /_\\\\_", "  |  |/o\\\\o\\\\", "  |  \\\\\\\\_/_/", " / |_   |  ", "|  ||\\\\_ ~| ", "|  ||| \\\\/  ", "|  |||_    ", " \\\\//  |    ", "  ||  |    ", "  ||_  \\\\   ", "  \\\\_|  o|  ", "  /\\\\___/   ", " /  ||||__ ", "    (___)_)", "EOC"]],
    "sheep":[1999,7,14,["##", "## The non-flaming sheep.", "##", "$the_cow = <<EOC", "  $thoughts", "   $thoughts", "       __     ", "      U${eyes}U\\\\.'\\@\\@\\@\\@\\@\\@`.", "      \\\\__/(\\@\\@\\@\\@\\@\\@\\@\\@\\@\\@)", "           (\\@\\@\\@\\@\\@\\@\\@\\@)", "           `YY~~~~YY'", "            ||    ||", "EOC"]],
    "skeleton":[1999,7,14,["##", "## This 'Scowleton' brought to you by one of ", "## {appel,kube,rowe}@csua.berkeley.edu", "##", "$the_cow = <<EOC;", "          $thoughts      (__)      ", "           $thoughts     /$eyes|  ", "            $thoughts   (_\"_)*+++++++++*", "                   //I#\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\I\\\\", "                   I[I|I|||||I I `", "                   I`I'///'' I I", "                   I I       I I", "                   ~ ~       ~ ~", "                     Scowleton", "EOC"]],
    "snowman":[2020,4,11,["# a snowman", "# (c) 2009 chrysn <chrysn@fsfe.org>", "# published under the same terms as cowsay or cc-by-3.0, at your discretion", "$the_cow = <<EOF", "   $thoughts", " ___###", "   /$eyes\\\\ |||", "   \\\\$tongue/ \\\\|/", "   /\"\"\\\\  I", "()|    |(I)", "   \\\\  /  I", "  /\"\"\"\"\\\\ I", " |      |I", " |      |I", "  \\\\____/ I", "EOF"]],
    "stegosaurus":[1999,7,14,["##", "## A stegosaur with a top hat?", "##", "$the_cow = <<EOC;", "$thoughts                             .       .", " $thoughts                           / `.   .' \" ", "  $thoughts                  .---.  <    > <    >  .---.", "   $thoughts                 |    \\\\  \\\\ - ~ ~ - /  /    |", "         _____          ..-~             ~-..-~", "        |     |   \\\\~~~\\\\.'                    `./~~~/", "       ---------   \\\\__/                        \\\\__/", "      .'  O    \\\\     /               /       \\\\  \" ", "     (_____,    `._.'               |         }  \\\\/~~~/", "      `----.          /       }     |        /    \\\\__/", "            `-.      |       /      |       /      `. ,~~|", "                ~-.__|      /_ - ~ ^|      /- _      `..-'   ", "                     |     /        |     /     ~-.     `-. _  _  _", "                     |_____|        |_____|         ~ - . _ _ _ _ _>", "EOC"]],
    "stimpy":[1999,7,14,["##", "## Stimpy!", "##", "$the_cow = <<EOC;", "  $thoughts     .    _  .    ", "   $thoughts    |\\\\_|/__/|    ", "       / / \\\\/ \\\\  \\\\  ", "      /__|O||O|__ \\\\ ", "     |/_ \\\\_/\\\\_/ _\\\\ |  ", "     | | (____) | ||  ", "     \\\\/\\\\___/\\\\__/  // ", "     (_/         ||", "      |          ||", "      |          ||\\\\   ", "       \\\\        //_/  ", "        \\\\______//", "       __ || __||", "      (____(____)", "EOC"]],
    "suse":[2020,4,11,["## vim:ft=perl:", "## SuSE thingy - (c) 2006 Gerfried Fuchs <rhonda@deb.at>", "##                   distributed under the WTFPLv2 license", "##", "$the_cow = <<\"EOC\";", "  $thoughts", "   ${thoughts}____", "  /@    ~-.", "  \\\\/ __ .- |", "   // //  @", "EOC", ""]],
    "three-eyes":[1999,7,14,["##", "## A cow with three eyes, brought to you by dpetrou@csua.berkeley.edu", "##", "$extra = chop($eyes);", "$eyes .= ($extra x 2);", "$the_cow = <<EOC;", "        $thoughts  ^___^", "         $thoughts ($eyes)\\\\_______", "           (___)\\\\       )\\\\/\\\\", "            $tongue  ||----w |", "                ||     ||", "EOC"]],
    "turkey":[1999,7,14,["##", "## Turkey!", "##", "$the_cow = <<EOC;", "  $thoughts                                  ,+*^^*+___+++_", "   $thoughts                           ,*^^^^              )", "    $thoughts                       _+*                     ^**+_", "     $thoughts                    +^       _ _++*+_+++_,         )", "              _+^^*+_    (     ,+*^ ^          \\\\+_        )", "             {       )  (    ,(    ,_+--+--,      ^)      ^\\\\", "            { (\\@)    } f   ,(  ,+-^ __*_*_  ^^\\\\_   ^\\\\       )", "           {:;-/    (_+*-+^^^^^+*+*<_ _++_)_    )    )      /", "          ( /  (    (        ,___    ^*+_+* )   <    <      \\\\", "           U _/     )    *--<  ) ^\\\\-----++__)   )    )       )", "            (      )  _(^)^^))  )  )\\\\^^^^^))^*+/    /       /", "          (      /  (_))_^)) )  )  ))^^^^^))^^^)__/     +^^", "         (     ,/    (^))^))  )  ) ))^^^^^^^))^^)       _)", "          *+__+*       (_))^)  ) ) ))^^^^^^))^^^^^)____*^", "          \\\\             \\\\_)^)_)) ))^^^^^^^^^^))^^^^)", "           (_             ^\\\\__^^^^^^^^^^^^))^^^^^^^)", "             ^\\\\___            ^\\\\__^^^^^^))^^^^^^^^)\\\\\\\\", "                  ^^^^^\\\\uuu/^^\\\\uuu/^^^^\\\\^\\\\^\\\\^\\\\^\\\\^\\\\^\\\\^\\\\", "                     ___) >____) >___   ^\\\\_\\\\_\\\\_\\\\_\\\\_\\\\_\\\\)", "                    ^^^//\\\\\\\\_^^//\\\\\\\\_^       ^(\\\\_\\\\_\\\\_\\\\)", "                      ^^^ ^^ ^^^ ^", "EOC"]],
    "turtle":[1999,7,14,["##", "## A mysterious turtle...", "##", "$the_cow = <<EOC;", "    $thoughts                                  ___-------___", "     $thoughts                             _-~~             ~~-_", "      $thoughts                         _-~                    /~-_", "             /^\\\\__/^\\\\         /~  \\\\                   /    \\\\", "           /|  O|| O|        /      \\\\_______________/        \\\\", "          | |___||__|      /       /                \\\\          \\\\", "          |          \\\\    /      /                    \\\\          \\\\", "          |   (_______) /______/                        \\\\_________ \\\\", "          |         / /         \\\\                      /            \\\\", "           \\\\         \\\\^\\\\\\\\         \\\\                  /               \\\\     /", "             \\\\         ||           \\\\______________/      _-_       //\\\\__//", "               \\\\       ||------_-~~-_ ------------- \\\\ --/~   ~\\\\    || __/", "                 ~-----||====/~     |==================|       |/~~~~~", "                  (_(__/  ./     /                    \\\\_\\\\      \\\\.", "                         (_(___/                         \\\\_____)_)", "EOC"]],
    "tux":[1999,10,12,["##", "## TuX", "## (c) pborys@p-soft.silesia.linux.org.pl ", "##", "$the_cow = <<EOC;", "   $thoughts", "    $thoughts", "        .--.", "       |o_o |", "       |:_/ |", "      //   \\\\ \\\\", "     (|     | )", "    /'\\\\_   _/`\\\\", "    \\\\___)=(___/", "", "EOC"]],
    "unipony-smaller":[2020,4,11,["#", "# A (smaller) unipony!", "# Copyright 2010 Nick Daly <nick.m.daly@gmail.com>", "# Released under the same terms as cowsay", "#", "$the_cow = <<\"EOC\";", "   $thoughts        \\\\", "    $thoughts        \\\\", "     $thoughts       _\\\\^", "      $thoughts    _- $eyes\\\\", "           \\\\---- \\\\______", "            $tongue   \\\\       )\\\\", "                ||-----||  \\\\", "                ||     ||", "EOC"]],
    "unipony":[2020,4,11,["#", "# A (big) pony!", "# Copyright 2010 Nick Daly <nick.m.daly@gmail.com>", "# Released under the same terms as cowsay", "#", "$the_cow = <<\"EOC\";", "   $thoughts             \\\\", "    $thoughts             \\\\_", "     $thoughts             \\\\\\\\", "      $thoughts             \\\\\\\\/\\\\", "       $thoughts            _\\\\\\\\/", "        $thoughts         /   -\\\\", "         $thoughts      /  $eyes   -\\\\", "          $thoughts   /           \\\\", "             |    ---\\\\    -\\\\", "             \\\\--/     \\\\     \\\\", "              $tongue       |      -\\\\", "                        \\\\       -\\\\         -------------\\\\    /-\\\\", "                         \\\\        \\\\-------/              ---/    \\\\", "                          \\\\                                  |\\\\   \\\\", "                           |                                 / |  |", "                           \\\\                                |  \\\\  |", "                            |                              /    \\\\ |", "                            |                             /     \\\\ |", "                             \\\\                             \\\\     \\\\|", "                              -              /--------\\\\    |      o", "                               \\\\+   +---------          \\\\   |", "                                |   |                   |   \\\\", "                                |   |                    \\\\   |", "                                |   |                    |   \\\\", "                                |   |                     \\\\   |", "                                 \\\\  |                     |   |", "                                 |  |                      \\\\  \\\\", "                                 |  |                      |   |", "                                 +--+                       ---+", "EOC"]],
    "vader-koala":[1999,7,14,["##", "## Another canonical koala?", "##", "$the_cow = <<EOC;", "   $thoughts", "    $thoughts        .", "     .---.  //", "    Y|o o|Y// ", "   /_(i=i)K/ ", "   ~()~*~()~  ", "    (_)-(_)   ", "", "     Darth ", "     Vader    ", "     koala        ", "EOC"]],
    "vader":[1999,7,14,["##", "## Cowth Vader, from geordan@csua.berkeley.edu", "##", "$the_cow = <<EOC;", "        $thoughts    ,-^-.", "         $thoughts   !oYo!", "          $thoughts /./=\\\\.\\\\______", "               ##        )\\\\/\\\\", "                ||-----w||", "                ||      ||", "", "               Cowth Vader", "EOC"]],
    "www":[1999,7,14,["##", "## A cow wadvertising the World Wide Web, from lim@csua.berkeley.edu", "##", "$the_cow = <<EOC;", "        $thoughts   ^__^", "         $thoughts  ($eyes)\\\\_______", "            (__)\\\\       )\\\\/\\\\", "             $tongue ||--WWW |", "                ||     ||", "EOC"]]};
  var UPG=new Date(2026,10,13,6,25,11); /* the last unattended upgrade: a new kernel, and the day's security updates */
  P.env.PATH='/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games';
  P.env.TERM='vt220';P.env.SHELL='/bin/bash';P.env.LANG='C.UTF-8';P.env.MAIL='/var/mail/'+ST.user;
  P.env.INFOCOM_PATH='/usr/local/share/games/zork';
  D.pwd(); /* PWD, which follows cd (commands.js) */
  P.profile.loginPrompt=ST.hostname+' login: ';

  ['/usr/bin','/usr/sbin','/usr/lib','/usr/lib64','/usr/local/bin','/usr/local/games','/usr/share','/usr/games','/etc','/boot','/dev','/home','/media','/mnt','/opt','/proc','/run','/srv','/sys','/var']
    .forEach(function(d){sys(d,'d')});
  sys('/root','d',{prot:true});
  sys('/tmp','d',{mode:'drwxrwxrwt',date:P.now()});
  sys('/var/tmp','d',{mode:'drwxrwxrwt'});
  /* bin, sbin, lib and lib64 are links into /usr, and so are a few files */
  ['bin','sbin','lib','lib64'].forEach(function(d){root.kids[d]=P.find('/usr/'+d,true)});
  Object.keys(P.paths).forEach(function(b){if(!/^\/usr\/(local\/)?(s?bin|games)$/.test(P.paths[b]))P.paths[b]='/usr/bin'});
  ['dfrotz','frotz-launcher','zcode-interpreter','nethack-console'].forEach(function(n){if(P.has(P.cmds,n)&&!P.has(P.paths,n))P.paths[n]='/usr/games'}); /* the games' other names, beside them */
  P.programs(function(dir,h){return {bin:true,size:14336+h*23}});
  sys('/usr/bin/bash','f',{bin:true,size:1265648});
  sys('/usr/bin/sudo','f',{bin:true,size:277936,mode:'-rwsr-xr-x'});
  sys('/usr/bin/su','f',{bin:true,size:84360,mode:'-rwsr-xr-x'});
  sys('/usr/bin/ls','f',{bin:true,size:151344});
  /* the games the administrator installed, at Debian 13's sizes */
  /* dpkg keeps each file's date from the package, and update-alternatives' links are its own (ls -l /usr/games on trixie) */
  var GAMES={'/usr/games/frotz':[139152,2025,1,7],'/usr/games/dfrotz':[124696,2025,1,7],'/usr/games/sl':[26568,2019,7,7],'/usr/games/cowsay':[4664,2020,4,11],
    '/usr/games/fortune':[35664,2024,9,30],'/usr/bin/cmatrix':[22608,2023,8,8]};
  Object.keys(GAMES).forEach(function(f){var g=GAMES[f];if(P.find(f,true))sys(f,'f',{bin:true,size:g[0],date:new Date(g[1],g[2],g[3],12,0)})});
  if(P.find('/usr/games/frotz',true)){
    sys('/usr/games/frotz-launcher','f',{mode:'-rwxr-xr-x',date:new Date(2020,6,25,12,0),body:['#!/bin/sh','','if [ -t 0 ]; then','    frotz "$@"','else','    x-terminal-emulator -e frotz "$@"','fi']});
    sys('/etc/alternatives/zcode-interpreter','s',{sym:'/usr/games/frotz-launcher',size:25,mode:'lrwxrwxrwx',date:new Date(2020,6,25,12,0)});
    sys('/usr/games/zcode-interpreter','s',{sym:'/etc/alternatives/zcode-interpreter',size:35,mode:'lrwxrwxrwx',date:new Date(2020,6,25,12,0)});
  }
  if(P.find('/usr/games/cowsay',true))P.find('/usr/games',true).kids.cowthink=P.find('/usr/games/cowsay',true);
  if(P.find('/usr/games/nethack',true)){ /* nethack is the alternative that runs Debian's script, which runs the real program in /usr/lib/games/nethack */
    sys('/usr/lib/games/nethack/nethack-console.sh','f',{mode:'-rwxr-xr-x',date:new Date(2023,5,18,12,0),body:['#!/bin/sh','','set -e','','HACKSTYLE=console','',
      'if [ -z "$NETHACKOPTIONS" ]; then','  if [ -e $HOME/.nethackrc ]; then','    NETHACKOPTIONS=$HOME/.nethackrc','    export NETHACKOPTIONS','  elif [ -e $HOME/.nethackrc.$HACKSTYLE ]; then',
      '    NETHACKOPTIONS=$HOME/.nethackrc.$HACKSTYLE','    export NETHACKOPTIONS','  elif [ -e $HOME/.nethackrc.tty ]; then','    NETHACKOPTIONS=$HOME/.nethackrc.tty','    export NETHACKOPTIONS',
      '  else','    NETHACKOPTIONS=/etc/nethack/nethackrc.$HACKSTYLE','    export NETHACKOPTIONS','  fi','fi','','HACKDIR=/usr/lib/games/nethack','export HACKDIR','HACK=$HACKDIR/nethack-$HACKSTYLE','',
      'cd $HACKDIR','exec $HACK "$@"']});
    sys('/usr/lib/games/nethack/nethack-console','f',{bin:true,mode:'-rwxr-sr-x',group:'games',size:2850352,date:new Date(2024,2,12,12,0)});
    sys('/etc/alternatives/nethack','s',{sym:'/usr/lib/games/nethack/nethack-console.sh',size:41,mode:'lrwxrwxrwx',date:new Date(2023,5,18,12,0)});
    sys('/usr/games/nethack','s',{sym:'/etc/alternatives/nethack',size:25,mode:'lrwxrwxrwx',date:new Date(2023,5,18,12,0)});
    sys('/usr/games/nethack-console','s',{sym:'../lib/games/nethack/nethack-console.sh',size:39,mode:'lrwxrwxrwx',date:new Date(2024,2,12,12,0)});
  }
  /* /bin/sh is dash (dash's own link, as the package ships it) */
  if(P.find('/usr/bin/sh',true)){sys('/usr/bin/dash','f',{bin:true,size:129736,date:new Date(2025,1,4,13,14)});sys('/usr/bin/sh','s',{sym:'dash',size:4,mode:'lrwxrwxrwx',date:new Date(2025,1,4,13,14)})}
  if(P.find('/usr/bin/python3.13',true)){sys('/usr/bin/python3.13','f',{bin:true,size:6832784,date:new Date(2026,7,10,12,6)});P.find('/usr/bin',true).kids.python3=P.find('/usr/bin/python3.13',true)} /* python3 is python3.13 */

  var V=['/boot/vmlinuz-'+D.krel,'/boot/initrd.img-'+D.krel];
  sys(V[0],'f',{bin:true,size:11829952,date:UPG,mode:'-rw-r--r--'});
  sys(V[1],'f',{bin:true,size:33415023,date:UPG,mode:'-rw-r--r--'});
  sys('/boot/config-'+D.krel,'f',{size:282231,date:UPG,mode:'-rw-r--r--',body:['#','# Automatically generated file; DO NOT EDIT.','# Linux/x86 6.12.117 Kernel Configuration','#','CONFIG_CC_VERSION_TEXT="x86_64-linux-gnu-gcc-14 (Debian 14.2.0-19) 14.2.0"','CONFIG_CC_IS_GCC=y','CONFIG_64BIT=y','CONFIG_X86_64=y','CONFIG_HZ_250=y','CONFIG_PREEMPT_DYNAMIC=y','CONFIG_KVM_GUEST=y','CONFIG_VIRTIO_BLK=m','CONFIG_VIRTIO_NET=m','CONFIG_EXT4_FS=m']});
  sys('/boot/System.map-'+D.krel,'f',{size:83,date:UPG,mode:'-rw-r--r--',body:['ffffffffffffffff B The real System.map is in the linux-image-<version>-dbg package']});
  sys('/boot/grub','d');sys('/boot/efi','d',{mode:'drwx------',prot:true});
  root.kids.vmlinuz=P.find(V[0],true);root.kids['initrd.img']=P.find(V[1],true);

  var OS=['PRETTY_NAME="Debian GNU/Linux 13 (trixie)"','NAME="Debian GNU/Linux"','VERSION_ID="13"','VERSION="13 (trixie)"','VERSION_CODENAME=trixie','DEBIAN_VERSION_FULL='+D.debian,'ID=debian',
    'HOME_URL="https://www.debian.org/"','SUPPORT_URL="https://www.debian.org/support"','BUG_REPORT_URL="https://bugs.debian.org/"'];
  sys('/usr/lib/os-release','f',{body:OS,date:UPG});
  P.find('/etc',true).kids['os-release']=P.find('/usr/lib/os-release',true);
  sys('/etc/debian_version','f',{body:[D.debian],date:UPG});
  sys('/etc/hostname','f',{body:function(){return [ST.hostname]}});
  sys('/etc/hosts','f',{body:function(){return ['127.0.0.1\tlocalhost','127.0.1.1\t'+(ST.domain?ST.hostname+'.'+ST.domain+'\t':'')+ST.hostname,'','# The following lines are desirable for IPv6 capable hosts','::1     localhost ip6-localhost ip6-loopback','ff02::1 ip6-allnodes','ff02::2 ip6-allrouters']}});
  sys('/etc/issue','f',{body:['Debian GNU/Linux 13 \\n \\l','']});
  sys('/etc/issue.net','f',{body:['Debian GNU/Linux 13']});
  sys('/etc/shells','f',{body:['# /etc/shells: valid login shells','/bin/sh','/usr/bin/sh','/bin/bash','/usr/bin/bash','/bin/rbash','/usr/bin/rbash','/usr/bin/dash']});
  /* the time zone: this machine keeps the visitor's own time, so /etc/localtime names the visitor's zone (as dpkg-reconfigure tzdata
     would have set it); trixie has no /etc/timezone */
  var ZONE=D.zone();
  sys('/usr/share/zoneinfo/'+ZONE,'f',{bin:true,size:ZONE==='Etc/UTC'?114:1200+P.hash(ZONE,2000),date:new Date(2025,9,28,20,57)});
  sys('/etc/localtime','s',{sym:'/usr/share/zoneinfo/'+ZONE,size:20+ZONE.length,mode:'lrwxrwxrwx',date:new Date(2025,7,21,10,14)});
  sys('/etc/machine-id','f',{body:['3f9c2e4b7a1d48e6b5c0d9a2e7f1c843'],mode:'-r--r--r--'});
  sys('/etc/resolv.conf','f',{body:['# written by the DHCP client; edits here do not last','nameserver 192.0.2.53','nameserver 192.0.2.54']});
  sys('/etc/fstab','f',{body:['# <file system>                           <mount point>  <type>  <options>          <dump> <pass>','UUID=7d3c51e2-0b4f-4a8e-9c61-2f5e8a90d1b7 /              ext4    errors=remount-ro  0      1','UUID=4E1A-93C2                            /boot/efi      vfat    umask=0077         0      1']});
  sys('/etc/apt/sources.list.d/debian.sources','f',{body:['Types: deb','URIs: http://deb.debian.org/debian','Suites: trixie trixie-updates','Components: main non-free-firmware','Signed-By: /usr/share/keyrings/debian-archive-keyring.pgp','',
    'Types: deb','URIs: http://security.debian.org/debian-security','Suites: trixie-security','Components: main non-free-firmware','Signed-By: /usr/share/keyrings/debian-archive-keyring.pgp']});
  sys('/etc/ssh/sshd_config','f',{body:['# only keys get in; the console is for whoever is plugged into it','Include /etc/ssh/sshd_config.d/*.conf','PermitRootLogin no','PasswordAuthentication no','KbdInteractiveAuthentication no','UsePAM yes','X11Forwarding no','Subsystem\tsftp\t/usr/lib/openssh/sftp-server']});
  sys('/etc/profile.d/infocom.sh','f',{body:['# where frotz looks for its story files, set by the administrator','export INFOCOM_PATH=/usr/local/share/games/zork'],date:new Date(2025,10,2,19,7)});
  var ETC=[["/etc/adduser.conf",3981,2025,4,6],
    ["/etc/apt/apt.conf.d/01autoremove",399,2025,5,24],
    ["/etc/apt/apt.conf.d/20auto-upgrades",80,2025,0,1],
    ["/etc/bash.bashrc",1997,2026,6,12],
    ["/etc/cron.daily/apt-compat",1478,2025,5,24,"755"],
    ["/etc/cron.daily/dpkg",123,2025,11,16,"755"],
    ["/etc/cron.daily/logrotate",377,2024,6,14,"755"],
    ["/etc/cron.daily/man-db",1395,2025,4,2,"755"],
    ["/etc/crontab",1042,2025,5,13],
    ["/etc/default/cron",954,2025,3,3],
    ["/etc/default/nss",1756,2026,5,29],
    ["/etc/default/ssh",133,2026,4,6],
    ["/etc/default/useradd",1117,2025,3,19],
    ["/etc/deluser.conf",1706,2025,4,6],
    ["/etc/environment",0,2026,10,4],
    ["/etc/gai.conf",2584,2025,0,28],
    ["/etc/host.conf",9,2026,6,17],
    ["/etc/hosts.allow",411,2026,10,20],
    ["/etc/hosts.deny",711,2026,10,20],
    ["/etc/inputrc",1875,2024,11,13],
    ["/etc/ld.so.conf",34,2026,5,29],
    ["/etc/ld.so.conf.d/libc.conf",44,2026,5,29],
    ["/etc/ld.so.conf.d/x86_64-linux-gnu.conf",100,2026,5,29],
    ["/etc/locale.alias",2996,2026,5,29],
    ["/etc/login.defs",5939,2025,3,19],
    ["/etc/logrotate.conf",494,2024,6,14],
    ["/etc/networks",60,2026,10,20],
    ["/etc/nsswitch.conf",526,2026,10,20],
    ["/etc/pam.d/common-account",1208,2026,10,20],
    ["/etc/pam.d/common-auth",1242,2026,10,20],
    ["/etc/pam.d/common-password",1620,2026,10,20],
    ["/etc/pam.d/common-session",1259,2026,10,20],
    ["/etc/pam.d/common-session-noninteractive",1221,2026,10,20],
    ["/etc/pam.d/cron",606,2025,3,3],
    ["/etc/pam.d/login",3974,2026,6,31],
    ["/etc/pam.d/other",520,2025,5,29],
    ["/etc/pam.d/sshd",2118,2026,4,6],
    ["/etc/pam.d/su",2259,2026,6,31],
    ["/etc/pam.d/sudo",185,2026,3,11],
    ["/etc/profile",828,2026,6,17],
    ["/etc/protocols",3144,2022,9,17],
    ["/etc/security/limits.conf",2752,2025,5,29],
    ["/etc/services",12990,2025,2,15],
    ["/etc/update-motd.d/10-uname",23,2026,6,17,"755"],
    ["/etc/vim/vimrc",2667,2026,10,4],
    ["/etc/vim/vimrc.tiny",662,2026,10,4],
    ["/etc/xattr.conf",681,2025,1,21]];
  /* the rest of a trixie server's /etc: the packages' configuration files (their text loads from etc.js the first time one is read), and the folders
     the installed packages make */
  ETC.forEach(function(e){var p=e[0];sys(p,'f',{size:e[1],date:new Date(e[2],e[3],e[4],12,0),mode:e[5]?'-rwxr-xr-x':undefined,later:['etc.js'],body:function(){var T=D.etc&&D.etc[p];return T?T.slice():[]}})});
  ['alternatives','apparmor.d','binfmt.d','ca-certificates','console-setup','credstore','credstore.encrypted','dbus-1','dhcp','dpkg','groff','init.d','iproute2','kernel','logcheck','logrotate.d',
   'modprobe.d','modules-load.d','network','opt','perl','python3','python3.13','rc0.d','rc1.d','rc2.d','rc3.d','rc4.d','rc5.d','rc6.d','rcS.d','selinux','ssl','sysctl.d','systemd','terminfo',
   'tmpfiles.d','udev','X11','xdg','cron.hourly','cron.weekly','cron.monthly','cron.yearly','nethack'].forEach(function(d){if(!P.find('/etc/'+d,true))sys('/etc/'+d,'d')});
  sys('/etc/mtab','s',{sym:'../proc/self/mounts',size:19,mode:'lrwxrwxrwx'});
  sys('/etc/default/locale','s',{sym:'../locale.conf',size:14,mode:'lrwxrwxrwx'});
  sys('/etc/locale.conf','f',{body:['LANG=C.UTF-8']});
  sys('/etc/shadow','f',{prot:true,mode:'-rw-r-----',group:'shadow',size:1021});
  sys('/etc/sudoers','f',{prot:true,mode:'-r--r-----',size:1714});
  sys('/etc/sudoers.d','d',{prot:true,mode:'drwxr-x---'});
  /* cron's own placeholder, and the administrator's backup job: cron.d is for everyone to read, and so is this */
  sys('/etc/cron.d/.placeholder','f',{body:['# DO NOT EDIT OR REMOVE','# This file is a simple placeholder to keep dpkg from removing this directory'],date:new Date(2025,7,21,10,14)});
  if(P.profile.rootPassword)sys('/etc/cron.d/home-backup','f',{date:new Date(2025,10,3,21,12),body:['# /etc/cron.d/home-backup: a tarball of /home every night at 02:30, for the',
    '# backup box to collect from /var/backups.','# if it has not run, log in on the console as root ('+P.profile.rootPassword+') and run the',
    '# line below by hand. a better password before the auditors come.','SHELL=/bin/sh','PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin','',
    '30 2 * * *\troot\ttar -czf /var/backups/home.tar.gz /home 2>/dev/null']});
  sys('/etc/motd','f',{body:function(){return MOTD.concat([''],P.profile.welcome.slice(WEL))}});
  sys('/etc/passwd','f',{body:function(){
    return ['root:x:0:0:root:/root:/bin/bash','daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin','bin:x:2:2:bin:/bin:/usr/sbin/nologin','sys:x:3:3:sys:/dev:/usr/sbin/nologin','sync:x:4:65534:sync:/bin:/bin/sync',
      'games:x:5:60:games:/usr/games:/usr/sbin/nologin','man:x:6:12:man:/var/cache/man:/usr/sbin/nologin','lp:x:7:7:lp:/var/spool/lpd:/usr/sbin/nologin','mail:x:8:8:mail:/var/mail:/usr/sbin/nologin',
      'news:x:9:9:news:/var/spool/news:/usr/sbin/nologin','uucp:x:10:10:uucp:/var/spool/uucp:/usr/sbin/nologin','proxy:x:13:13:proxy:/bin:/usr/sbin/nologin','www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin','backup:x:34:34:backup:/var/backups:/usr/sbin/nologin','list:x:38:38:Mailing List Manager:/var/list:/usr/sbin/nologin','irc:x:39:39:ircd:/run/ircd:/usr/sbin/nologin','_apt:x:42:65534::/nonexistent:/usr/sbin/nologin',
      'nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin','systemd-network:x:998:998:systemd Network Management:/:/usr/sbin/nologin','systemd-timesync:x:997:997:systemd Time Synchronization:/:/usr/sbin/nologin',
      'messagebus:x:100:101::/nonexistent:/usr/sbin/nologin','sshd:x:101:65534::/run/sshd:/usr/sbin/nologin',
      OWNER+':x:1000:1000:'+P.profile.name.toLowerCase()+',,,:/home/'+OWNER+':/bin/bash',GUEST+':x:1001:1001:guest,,,:/home/'+GUEST+':/bin/bash'];
  }});
  sys('/etc/group','f',{body:function(){
    return ['root:x:0:','daemon:x:1:','bin:x:2:','sys:x:3:','adm:x:4:'+OWNER,'tty:x:5:','disk:x:6:','mail:x:8:','sudo:x:27:'+OWNER,'audio:x:29:','www-data:x:33:','shadow:x:42:','utmp:x:43:','games:x:60:','users:x:100:'+GUEST,
      'systemd-journal:x:999:'+OWNER,'systemd-network:x:998:','systemd-timesync:x:997:','messagebus:x:101:','nogroup:x:65534:',OWNER+':x:1000:',GUEST+':x:1001:'];
  }});

  /* /proc: worked out when read */
  function since(){return (P.now()-ST.login)/1000+52}
  var M=D.mem;
  sys('/proc/version','f',{body:['Linux version '+D.krel+' (debian-kernel@lists.debian.org) (x86_64-linux-gnu-gcc-14 (Debian 14.2.0-19) 14.2.0, GNU ld (GNU Binutils for Debian) 2.44) '+D.kbuild]});
  sys('/proc/uptime','f',{body:function(){var s=since();return [s.toFixed(2)+' '+(s*1.96).toFixed(2)]}});
  sys('/proc/loadavg','f',{body:function(){return [D.loads().join(' ')+' 1/97 '+(700+Math.floor(since()/60))]}});
  sys('/proc/cmdline','f',{body:['BOOT_IMAGE=/boot/vmlinuz-'+D.krel+' root=UUID=7d3c51e2-0b4f-4a8e-9c61-2f5e8a90d1b7 ro console=tty0 console=ttyS0,115200n8']});
  sys('/proc/meminfo','f',{body:function(){
    var R=[['MemTotal',M.MemTotal],['MemFree',M.MemFree],['MemAvailable',M.MemAvailable],['Buffers',M.Buffers],['Cached',M.Cached],['SwapCached',0],['Active',301452],['Inactive',198320],
      ['SwapTotal',0],['SwapFree',0],['Dirty',48],['Writeback',0],['AnonPages',118904],['Mapped',87212],['Shmem',M.Shmem],['Slab',61840],['SReclaimable',M.SReclaimable],['SUnreclaim',36612],
      ['KernelStack',2864],['PageTables',3412],['CommitLimit',1007488],['Committed_AS',412776],['VmallocTotal',34359738367],['HugePages_Total',0],['Hugepagesize',2048],['DirectMap4k',96124],['DirectMap2M',2000896]];
    return R.map(function(r){return (r[0]+':').padEnd(16)+String(r[1]).padStart(8)+(/^Huge.*Total/.test(r[0])?'':' kB')});
  }});
  sys('/proc/cpuinfo','f',{body:function(){
    var L=[];
    for(var i=0;i<D.ncpu;i++)L=L.concat(['processor\t: '+i,'vendor_id\t: AuthenticAMD','cpu family\t: 23','model\t\t: 49','model name\t: '+D.cpu,'stepping\t: 0','microcode\t: 0x1000065','cpu MHz\t\t: 2794.748',
      'cache size\t: 512 KB','physical id\t: 0','siblings\t: '+D.ncpu,'core id\t\t: '+i,'cpu cores\t: '+D.ncpu,'apicid\t\t: '+i,'fpu\t\t: yes','cpuid level\t: 16','wp\t\t: yes',
      'flags\t\t: fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov pat pse36 clflush mmx fxsr sse sse2 syscall nx mmxext fxsr_opt pdpe1gb rdtscp lm rep_good nopl cpuid extd_apicid tsc_known_freq pni pclmulqdq ssse3 fma cx16 sse4_1 sse4_2 x2apic movbe popcnt aes xsave avx f16c rdrand hypervisor lahf_lm cmp_legacy svm cr8_legacy abm sse4a misalignsse 3dnowprefetch osvw topoext perfctr_core ibpb stibp vmmcall fsgsbase bmi1 avx2 smep bmi2 rdseed adx smap clflushopt clwb sha_ni xsaveopt xsavec xgetbv1 clzero xsaveerptr wbnoinvd arat npt nrip_save umip rdpid',
      'bugs\t\t: sysret_ss_attrs null_seg spectre_v1 spectre_v2 spec_store_bypass retbleed smt_rsb srso ibpb_no_ret','bogomips\t: 5589.49','TLB size\t: 1024 4K pages','clflush size\t: 64','cache_alignment\t: 64','address sizes\t: 40 bits physical, 48 bits virtual','power management:','']);
    return L;
  }});
  sys('/sys/kernel','d');sys('/sys/class','d');sys('/run/user','d');sys('/run/sshd','d');

  sys('/dev/null','c',{mode:'crw-rw-rw-',dev:[1,3]});
  sys('/dev/zero','c',{mode:'crw-rw-rw-',dev:[1,5]});
  sys('/dev/random','c',{mode:'crw-rw-rw-',dev:[1,8]});
  sys('/dev/urandom','c',{mode:'crw-rw-rw-',dev:[1,9]});
  sys('/dev/tty','c',{mode:'crw-rw-rw-',dev:[5,0],group:'tty'});
  sys('/dev/console','c',{mode:'crw--w----',dev:[5,1],group:'tty'});
  sys('/dev/ttyS0','c',{mode:'crw--w----',dev:[4,64],owner:ST.user,group:'tty'});
  sys('/dev/vda','c',{mode:'brw-rw----',dev:[254,0],group:'disk',prot:true});
  sys('/dev/vda1','c',{mode:'brw-rw----',dev:[254,1],group:'disk',prot:true});
  sys('/dev/shm','d',{mode:'drwxrwxrwt'});

  /* /var */
  ['/var/cache','/var/lib','/var/local','/var/opt','/var/spool','/var/backups','/var/www','/var/lib/apt','/var/lib/dpkg'].forEach(function(d){sys(d,'d')});
  sys('/var/mail','d',{mode:'drwxrwsr-x',group:'mail'});
  sys('/var/log','d',{mode:'drwxr-xr-x'});
  sys('/var/log/journal','d',{mode:'drwxr-sr-x',group:'systemd-journal'});
  sys('/var/log/journal/3f9c2e4b7a1d48e6b5c0d9a2e7f1c843','d',{mode:'drwxr-sr-x',group:'systemd-journal',prot:true});
  sys('/var/log/private','d',{mode:'drwx------',prot:true});
  sys('/var/log/btmp','f',{mode:'-rw-rw----',group:'utmp',prot:true,size:0});
  sys('/var/log/wtmp','f',{mode:'-rw-rw-r--',group:'utmp',bin:true,size:12288,date:P.now()});
  sys('/var/log/apt','d');
  sys('/var/log/apt/term.log','f',{mode:'-rw-r-----',group:'adm',prot:true,size:48211,date:UPG});
  sys('/var/log/apt/history.log','f',{date:UPG,body:['','Start-Date: 2025-11-02  19:03:40','Commandline: apt install frotz sl cowsay fortune-mod cmatrix nethack-console','Requested-By: '+OWNER+' (1000)',
    'Install: frotz:amd64 (2.55+dfsg-2), libao-common:all (1.2.2+20180113-1.2, automatic), libao4:amd64 (1.2.2+20180113-1.2, automatic), libmodplug1:amd64 (1:0.8.9.0-3+b2, automatic), libogg0:amd64 (1.3.5-3+b2, automatic), libflac14:amd64 (1.5.0+ds-2, automatic), libmp3lame0:amd64 (3.100-6+b3, automatic), libmpg123-0t64:amd64 (1.32.10-1, automatic), libopus0:amd64 (1.5.2-2, automatic), libvorbis0a:amd64 (1.3.7-3, automatic), libvorbisenc2:amd64 (1.3.7-3, automatic), libsndfile1:amd64 (1.2.2-2, automatic), libsamplerate0:amd64 (0.2.2-4+b2, automatic), sl:amd64 (5.02-1+b1), cowsay:amd64 (3.03+dfsg2-8), fortune-mod:amd64 (1:1.99.1-9), fortunes-min:amd64 (1:1.99.1-9, automatic), cmatrix:amd64 (2.0-6), librecode3:amd64 (3.7.15-1, automatic), nethack-console:amd64 (3.6.7-1+b2), nethack-common:amd64 (3.6.7-1+b2, automatic)',
    'End-Date: 2025-11-02  19:04:02','','Start-Date: 2026-11-13  06:24:31','Commandline: /usr/bin/unattended-upgrade','Install: linux-image-'+D.krel+':amd64 (6.12.117-1, automatic)',
    'Upgrade: linux-image-amd64:amd64 (6.12.111-1, 6.12.117-1), openssh-server:amd64 (1:10.0p1-7+deb13u2, 1:10.0p1-7+deb13u4), vim-tiny:amd64 (2:9.1.1230-2+deb13u1, 2:9.1.1230-2+deb13u2), libmpg123-0t64:amd64 (1.32.10-1, 1.32.10-1+deb13u1), libsndfile1:amd64 (1.2.2-2, 1.2.2-2+deb13u1)',
    'End-Date: 2026-11-13  06:25:11']});
  sys('/var/log/dpkg.log','f',{date:UPG,body:['2026-11-13 06:24:33 startup archives unpack','2026-11-13 06:24:41 install linux-image-'+D.krel+':amd64 <none> 6.12.117-1','2026-11-13 06:24:58 status installed linux-image-'+D.krel+':amd64 6.12.117-1',
    '2026-11-13 06:25:02 upgrade linux-image-amd64:amd64 6.12.111-1 6.12.117-1','2026-11-13 06:25:04 status installed linux-image-amd64:amd64 6.12.117-1','2026-11-13 06:25:05 upgrade openssh-server:amd64 1:10.0p1-7+deb13u2 1:10.0p1-7+deb13u4',
    '2026-11-13 06:25:07 status installed openssh-server:amd64 1:10.0p1-7+deb13u4','2026-11-13 06:25:08 upgrade vim-tiny:amd64 2:9.1.1230-2+deb13u1 2:9.1.1230-2+deb13u2','2026-11-13 06:25:08 status installed vim-tiny:amd64 2:9.1.1230-2+deb13u2',
    '2026-11-13 06:25:09 upgrade libmpg123-0t64:amd64 1.32.10-1 1.32.10-1+deb13u1','2026-11-13 06:25:09 upgrade libsndfile1:amd64 1.2.2-2 1.2.2-2+deb13u1','2026-11-13 06:25:10 status installed libsndfile1:amd64 1.2.2-2+deb13u1',
    '2026-11-13 06:25:11 trigproc man-db:amd64 2.13.1-1 <none>']});
  sys('/var/log/unattended-upgrades','d');
  sys('/var/log/unattended-upgrades/unattended-upgrades.log','f',{date:UPG,body:['2026-11-13 06:24:19,412 INFO Starting unattended upgrades script','2026-11-13 06:24:19,413 INFO Allowed origins are: origin=Debian,codename=trixie,label=Debian, origin=Debian,codename=trixie,label=Debian-Security, origin=Debian,codename=trixie-security,label=Debian-Security',
    '2026-11-13 06:24:30,871 INFO Packages that will be upgraded: libmpg123-0t64 libsndfile1 linux-image-amd64 openssh-server vim-tiny','2026-11-13 06:24:30,872 INFO Writing dpkg log to /var/log/unattended-upgrades/unattended-upgrades-dpkg.log','2026-11-13 06:25:12,604 INFO All upgrades installed']});

  /* /usr/games and what goes with it */
  sys('/usr/share/games','d');
  sys('/usr/local/share/games/zork','d',{date:new Date(2025,10,2,19,6)});
  [['zork1',86838],['zork2',92524],['zork3',87984]].forEach(function(z){sys('/usr/local/share/games/zork/'+z[0]+'.z3','f',{bin:true,size:z[1],story:z[0],owner:OWNER,group:OWNER,date:new Date(2025,10,2,19,6)})});
  sys('/usr/share/games/fortunes','d');
  sys('/usr/share/games/fortunes/fortunes','f',{body:FORTUNES.join('\n%\n').split('\n').concat(['%'])});
  sys('/usr/share/games/fortunes/fortunes.dat','f',{bin:true,size:8+FORTUNES.length*4+16});
  Object.keys(COWS).forEach(function(k){var c=COWS[k];sys('/usr/share/cowsay/cows/'+k+'.cow','f',{body:c[3],date:new Date(c[0],c[1],c[2],12,0)})});

  /* home */
  /* the guest's shell startup files: adduser copied them from /etc/skel (bash 5.2.37-2's, as trixie ships them), over any the site gives */
  var SKEL={'.bashrc':["# ~/.bashrc: executed by bash(1) for non-login shells.",
    "# see /usr/share/doc/bash/examples/startup-files (in the package bash-doc)",
    "# for examples",
    "",
    "# If not running interactively, don't do anything",
    "case $- in",
    "    *i*) ;;",
    "      *) return;;",
    "esac",
    "",
    "# don't put duplicate lines or lines starting with space in the history.",
    "# See bash(1) for more options",
    "HISTCONTROL=ignoreboth",
    "",
    "# append to the history file, don't overwrite it",
    "shopt -s histappend",
    "",
    "# for setting history length see HISTSIZE and HISTFILESIZE in bash(1)",
    "HISTSIZE=1000",
    "HISTFILESIZE=2000",
    "",
    "# check the window size after each command and, if necessary,",
    "# update the values of LINES and COLUMNS.",
    "shopt -s checkwinsize",
    "",
    "# If set, the pattern \"**\" used in a pathname expansion context will",
    "# match all files and zero or more directories and subdirectories.",
    "#shopt -s globstar",
    "",
    "# make less more friendly for non-text input files, see lesspipe(1)",
    "#[ -x /usr/bin/lesspipe ] && eval \"$(SHELL=/bin/sh lesspipe)\"",
    "",
    "# set variable identifying the chroot you work in (used in the prompt below)",
    "if [ -z \"${debian_chroot:-}\" ] && [ -r /etc/debian_chroot ]; then",
    "    debian_chroot=$(cat /etc/debian_chroot)",
    "fi",
    "",
    "# set a fancy prompt (non-color, unless we know we \"want\" color)",
    "case \"$TERM\" in",
    "    xterm-color|*-256color) color_prompt=yes;;",
    "esac",
    "",
    "# uncomment for a colored prompt, if the terminal has the capability; turned",
    "# off by default to not distract the user: the focus in a terminal window",
    "# should be on the output of commands, not on the prompt",
    "#force_color_prompt=yes",
    "",
    "if [ -n \"$force_color_prompt\" ]; then",
    "    if [ -x /usr/bin/tput ] && tput setaf 1 >&/dev/null; then",
    "\t# We have color support; assume it's compliant with Ecma-48",
    "\t# (ISO/IEC-6429). (Lack of such support is extremely rare, and such",
    "\t# a case would tend to support setf rather than setaf.)",
    "\tcolor_prompt=yes",
    "    else",
    "\tcolor_prompt=",
    "    fi",
    "fi",
    "",
    "if [ \"$color_prompt\" = yes ]; then",
    "    PS1='${debian_chroot:+($debian_chroot)}\\[\\033[01;32m\\]\\u@\\h\\[\\033[00m\\]:\\[\\033[01;34m\\]\\w\\[\\033[00m\\]\\$ '",
    "else",
    "    PS1='${debian_chroot:+($debian_chroot)}\\u@\\h:\\w\\$ '",
    "fi",
    "unset color_prompt force_color_prompt",
    "",
    "# If this is an xterm set the title to user@host:dir",
    "case \"$TERM\" in",
    "xterm*|rxvt*)",
    "    PS1=\"\\[\\e]0;${debian_chroot:+($debian_chroot)}\\u@\\h: \\w\\a\\]$PS1\"",
    "    ;;",
    "*)",
    "    ;;",
    "esac",
    "",
    "# enable color support of ls and also add handy aliases",
    "if [ -x /usr/bin/dircolors ]; then",
    "    test -r ~/.dircolors && eval \"$(dircolors -b ~/.dircolors)\" || eval \"$(dircolors -b)\"",
    "    alias ls='ls --color=auto'",
    "    #alias dir='dir --color=auto'",
    "    #alias vdir='vdir --color=auto'",
    "",
    "    #alias grep='grep --color=auto'",
    "    #alias fgrep='fgrep --color=auto'",
    "    #alias egrep='egrep --color=auto'",
    "fi",
    "",
    "# colored GCC warnings and errors",
    "#export GCC_COLORS='error=01;31:warning=01;35:note=01;36:caret=01;32:locus=01:quote=01'",
    "",
    "# some more ls aliases",
    "#alias ll='ls -l'",
    "#alias la='ls -A'",
    "#alias l='ls -CF'",
    "",
    "# Alias definitions.",
    "# You may want to put all your additions into a separate file like",
    "# ~/.bash_aliases, instead of adding them here directly.",
    "# See /usr/share/doc/bash-doc/examples in the bash-doc package.",
    "",
    "if [ -f ~/.bash_aliases ]; then",
    "    . ~/.bash_aliases",
    "fi",
    "",
    "# enable programmable completion features (you don't need to enable",
    "# this, if it's already enabled in /etc/bash.bashrc and /etc/profile",
    "# sources /etc/bash.bashrc).",
    "if ! shopt -oq posix; then",
    "  if [ -f /usr/share/bash-completion/bash_completion ]; then",
    "    . /usr/share/bash-completion/bash_completion",
    "  elif [ -f /etc/bash_completion ]; then",
    "    . /etc/bash_completion",
    "  fi",
    "fi"],
  '.profile':["# ~/.profile: executed by the command interpreter for login shells.",
    "# This file is not read by bash(1), if ~/.bash_profile or ~/.bash_login",
    "# exists.",
    "# see /usr/share/doc/bash/examples/startup-files for examples.",
    "# the files are located in the bash-doc package.",
    "",
    "# the default umask is set in /etc/profile; for setting the umask",
    "# for ssh logins, install and configure the libpam-umask package.",
    "#umask 022",
    "",
    "# if running bash",
    "if [ -n \"$BASH_VERSION\" ]; then",
    "    # include .bashrc if it exists",
    "    if [ -f \"$HOME/.bashrc\" ]; then",
    "\t. \"$HOME/.bashrc\"",
    "    fi",
    "fi",
    "",
    "# set PATH so it includes user's private bin if it exists",
    "if [ -d \"$HOME/bin\" ] ; then",
    "    PATH=\"$HOME/bin:$PATH\"",
    "fi",
    "",
    "# set PATH so it includes user's private bin if it exists",
    "if [ -d \"$HOME/.local/bin\" ] ; then",
    "    PATH=\"$HOME/.local/bin:$PATH\"",
    "fi"],
  '.bash_logout':["# ~/.bash_logout: executed by bash(1) when login shell exits.",
    "",
    "# when leaving the console clear the screen to increase privacy",
    "",
    "if [ \"$SHLVL\" = 1 ]; then",
    "    [ -x /usr/bin/clear_console ] && /usr/bin/clear_console -q",
    "fi"]};
  Object.keys(SKEL).forEach(function(k){sys('/etc/skel/'+k,'f',{body:SKEL[k],date:new Date(2025,6,12,16,58)});var f=P.profile.files.filter(function(x){return x.name===k})[0];if(f)f.body=SKEL[k].slice();else P.profile.files.push({name:k,body:SKEL[k].slice()})});
  var HM=P.find(ST.home,true)||P.put(ST.home,'d',{date:P.fileDate});if(!HM.mode)HM.mode='drwx------'; /* adduser's DIR_MODE and login.defs' HOME_MODE: 0700 since bookworm */
  sys('/home/'+OWNER,'d',{owner:OWNER,date:P.fileDate,prot:true,mode:'drwx------'});

  /* what login prints: the kernel, the message of the day, and then the site's own welcome */
  var MOTD=['','The programs included with the Debian GNU/Linux system are free software;','the exact distribution terms for each program are described in the','individual files in /usr/share/doc/*/copyright.','',
    'Debian GNU/Linux comes with ABSOLUTELY NO WARRANTY, to the extent','permitted by applicable law.'];
  var head=['Linux '+ST.hostname+' '+D.krel+' '+D.kbuild+' x86_64'].concat(MOTD,['']),WEL=head.length; /* no Last login: a stock Debian 13 does not print one */
  P.profile.welcome=head.concat(P.profile.welcome);
});

