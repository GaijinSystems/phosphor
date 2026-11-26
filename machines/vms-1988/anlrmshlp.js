/* PHOSPHOR-9 terminal: machine "vms-1988", VAX/VMS V4.6's help library for ANALYZE/RMS_FILE/INTERACTIVE, SYS$HELP:ANLRMSHLP.HLB (16
   blocks, 15 topics), as LIBRARY/EXTRACT=* /HELP gives it back on a V4.6 system installed from the VAXVMS046A kit under simh
   (r7-vms/vax/g3vc.txt): DIGITAL's text, unchanged. ANALYZE>'s HELP shows it (help.js); it loads the first time HELP runs there.
   No backtick in it, and no dollar sign followed by {. */
Phosphor.setup(function(P){var H=P.vmsHelp=P.vmsHelp||{};(H.src=H.src||{}).ANLRMSHLP=String.raw`1 AGAIN
   This command displays the current structure one more time. 
1 BACK
   Moves the structure pointer backwards at the current level 
   and displays the structure at the new position.  

     Format:

        BACK [n]

   n
        The number of positions by which you would like to move back.  
        If you are analyzing an indexed file and are positioned at the 
        10th record in a bucket, "BACK 1" positions you at and displays 
        the 9th record in the bucket, and a subsequent "BACK 3" positions 
        you at and displays the 6th record in the bucket.  The notation 
        for this argument is described in HELP RADIX.  If "n" is omitted, 
        the default value is 1.  
1 DOWN
   Moves the structure pointer down to the next level.

        DOWN [branch]

   branch

        Specifies the branch that you wish to follow if the current node
        has more than one branch.  ANALYZE/RMS_FILE prompts you with a
        list of possible branches if you do not specify a required branch
        value.

        The command "DOWN ?" displays the possible branches.
1 DUMP
   Displays a hexadecimal dump of the specified virtual block.

        DUMP vbn

   vbn

        Specifies the virtual block number for which you want a dump.  
        The notation for this argument is described in HELP RADIX.  
1 EXIT
   This command terminates the interactive session and returns you to the
   DCL command level.
1 File_Structure
  The ANALYZE/RMS_FILE utility imposes a hierarchical tree structure
  on top of the internal RMS file structure.  This tree structure allows
  you to easily wander around in the RMS file and inspect the various
  data structures.  Each data structure in the file represents a node
  in the tree, with a branch for each pointer in the structure.

  The interactive mode of ANALYZE/RMS_FILE maintains an item called the
  "structure pointer".  The commands allow you to move this pointer
  through the tree structure and examine the file.
1 FIRST
   Moves the structure pointer to the first node on the current level and
   displays the node.
1 HELP
   Displays help information about the interactive commands.

        HELP [keyword...]

   keyword

        Specifies the interactive command about which you want more
        information.

          Information available:

          AGAIN     BACK      DOWN        DUMP      EXIT      File_Structure
          FIRST     HELP      New_features          NEXT      POSITION   Radix
          REST      TOP       UP
1 New_features
   There are 3 new commands in ANALYZE/RMS_FILE in Version 4.4 of the
   operating system.  For more information, see the HELP for the respective 
   commands.

        BACK [n]
        NEXT [n]
        POSITION  [/BUCKET  bucket_vbn  [/INDEXNO=index_number] ]
                  [/RECORD  record_offset]
1 NEXT
   Moves the structure pointer forwards at the current level and displays 
   the structure at the new position.  Entering a null command (<CR>) is
   equivalent to the NEXT command.

     Format:

        NEXT [n]

   n
        The number of positions by which you would like to move forwards.
        If you are analyzing an indexed file and are positioned at the 
        1st record in a bucket, "NEXT 1" positions you at and displays 
        the 2nd record in the bucket, and a subsequent "NEXT 3" positions 
        you at and displays the 5th record in the bucket.  The notation 
        for this argument is described in HELP RADIX.  If "n" is omitted, 
        the default value is 1.  

1 POSITION
   This command provides a quick way to position to a structure in an
   in indexed file without performing the normal progression of "DOWN"
   and "NEXT" commands that would otherwise be required to get there. 
   This command is also useful for positioning to a structure which 
   would otherwise be inaccessible due to structural errors in the file.
   This command is much like a "GOTO" in a programming language in that 
   it short-circuits the normal structured steps required to get to the 
   structure.  One of the qualifiers /BUCKET or /RECORD must be included 
   with this command.
2 /BUCKET
   Positions you to a bucket of the file.  Once you have positioned to 
   a bucket in this manner, you can continue to peruse the file forwards 
   and downwards from this point just as if you had traversed the tree 
   structure through the index structure down to this bucket.  However, 
   if you go "UP" from this point, rather than traverse upward through 
   the index structure, you will go immediately to the key descriptor 
   for the bucket.  

   This command blindly assumes that the bucket to which you position is
   a valid bucket and uses information in the bucket header to determine
   the context of the bucket, including the proper key descriptor and 
   the legal down paths.  If you position to a reclaimed bucket or to a 
   vbn which is not the beginning of a bucket, ANALYZE/RMS_FILE takes the
   information stored in what should be the bucket header at the beginning
   of the block, and infers the context for the bucket.  In most cases, 
   the information at the beginning of an illegal bucket boundary does not 
   make sense interpreted as a bucket header and causes many errors to be 
   reported.

   If you use this command to position to a bucket and find that many 
   error messages appear on your screen, you have probably not positioned 
   to a vbn which is at the beginning of a bucket or have specified the 
   wrong index number for the bucket. (See information below on the 
   /INDEXNO qualifier.)

     Format:

        POSITION/BUCKET [/INDEXNO=n] Bucket_vbn
3 Bucket_vbn 
   This parameter is the vbn of the bucket to which you wish you position.  
   If a bucket is more than one block long, enter the vbn at which the
   bucket begins.  The notation for this argument is described in HELP 
   RADIX.  
3 /INDEXNO
   This qualifier allows the user to specify the number of the index in 
   which the bucket falls.  For instance, "/INDEXNO=0" specifies that
   the bucket is a primary index bucket or a primary data bucket, and
   "/INDEXNO=1" specifies that the bucket resides in the 1st alternate
   index structure.

   This command is only necessary in those circumstances in which 
   ANALYZE/RMS_FILE cannot infer the information on its own; 
   specifically, (1) when the file is Prolog 1 or 2, or (2) when the 
   user wants to override the index number found in the bucket header 
   in a Prolog 3 file, perhaps because the bucket header has been 
   corrupted.

   If you specify the wrong index number for a bucket, ANALYZE/RMS_FILE
   blindly assumes that the bucket belongs in the index which you 
   specified and reports errors accordingly.
2 /RECORD
   Positions you at a record within the current bucket whether or not a
   valid record is found at this location and whether or not the bucket
   header is valid.  This command is only legal when you are positioned 
   at a bucket header.

     Format:

        POSITION/RECORD Record_offset
3 Record_offset
   This parameter specifies the offset in bytes from the beginning of 
   the current bucket to the record to which you wish to position.  
   The notation for this parameter is described in HELP RADIX.  
2 Examples
    POSITION/BUCKET 23  

        This command positions you to the bucket which begins at 
        vbn 23 of the file.

    POSITION/BUCKET/INDEXNO=1 %X'2F' 

        This command positions you to the bucket which begins at vbn 47 
        of the file and presumes that the bucket resides in the first 
        alternate index structure.  

    POSITION/RECORD %X'0E'

        This command positions you to the record that begins 14 bytes 
        from the beginning of the current bucket.  Note that this command 
        is only legal while positioned to the bucket header.
1 Radix
   All numbers entered as arguments to interactive ANALYZE/RMS_FILE commands 
   are assumed to be in decimal notation.  You can enter a hexadecimal 
   number using the form %Xn (e.g. NEXT %X2F) or %X'n' (e.g. NEXT %X'2F').
1 REST
   Moves the structure pointer along the remainder of the nodes on the
   current level, and displays each in turn.
1 TOP
   Moves the structure pointer up to the file header.  The file header is
   displayed.
1 UP
   Moves the structure pointer up to the next higher level.  The node at
   that level is displayed.
`;});
