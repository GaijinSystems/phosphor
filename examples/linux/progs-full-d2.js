/* PHOSPHOR-9 terminal: machine "linux", ncurses 6.5's terminal-description compiler as tic, captoinfo and infotocap run it on
   trixie: termcap and terminfo sources read, translated either way, use= resolved (from the source, the guest's own compiled
   entries, then the system's descriptions with their extended capabilities, as infocmp -x prints them) and compiled in ncurses'
   format, extended (-x) or not. A port of ncurses' comp_scan.c, parse_entry.c, captoinfo.c, comp_parse.c, alloc_entry.c,
   alloc_ttype.c, comp_expand.c, dump_entry.c, trim_sgr0.c, lib_tparm.c, write_entry.c, read_entry.c and tic.c (ncurses 6.5,
   Copyright 2018-2024 Thomas E. Dickey, 1998-2017 Free Software Foundation; under ncurses' MIT-style licence, as
   /usr/share/doc/ncurses-bin/copyright gives it); the capability tables are its include/Caps and Caps-ncurses.
   Loaded by tic, captoinfo and infotocap. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
var NC=(function(){
var CAPS={"b":[["bw","bw","auto_left_margin",1],["am","am","auto_right_margin",1],["xsb","xb","no_esc_ctlc",1],["xhp","xs","ceol_standout_glitch",1],["xenl","xn","eat_newline_glitch",1],["eo","eo","erase_overstrike",1],["gn","gn","generic_type",1],["hc","hc","hard_copy",1],["km","km","has_meta_key",1],["hs","hs","has_status_line",1],["in","in","insert_null_glitch",1],["da","da","memory_above",1],["db","db","memory_below",1],["mir","mi","move_insert_mode",1],["msgr","ms","move_standout_mode",1],["os","os","over_strike",1],["eslok","es","status_line_esc_ok",1],["xt","xt","dest_tabs_magic_smso",1],["hz","hz","tilde_glitch",1],["ul","ul","transparent_underline",1],["xon","xo","xon_xoff",1],["nxon","nx","needs_xon_xoff",0],["mc5i","5i","prtr_silent",0],["chts","HC","hard_cursor",0],["nrrmc","NR","non_rev_rmcup",0],["npc","NP","no_pad_char",0],["ndscr","ND","non_dest_scroll_region",0],["ccc","cc","can_change",0],["bce","ut","back_color_erase",0],["hls","hl","hue_lightness_saturation",0],["xhpa","YA","col_addr_glitch",0],["crxm","YB","cr_cancels_micro_mode",0],["daisy","YC","has_print_wheel",0],["xvpa","YD","row_addr_glitch",0],["sam","YE","semi_auto_right_margin",0],["cpix","YF","cpi_changes_res",0],["lpix","YG","lpi_changes_res",0],["OTbs","bs","backspaces_with_bs",1],["OTns","ns","crt_no_scrolling",1],["OTnc","nc","no_correctly_working_cr",1],["OTMT","MT","gnu_has_meta_key",0],["OTNL","NL","linefeed_is_newline",1],["OTpt","pt","has_hardware_tabs",1],["OTxr","xr","return_does_clr_eol",1]],"n":[["cols","co","columns",1],["it","it","init_tabs",1],["lines","li","lines",1],["lm","lm","lines_of_memory",1],["xmc","sg","magic_cookie_glitch",1],["pb","pb","padding_baud_rate",1],["vt","vt","virtual_terminal",1],["wsl","ws","width_status_line",1],["nlab","Nl","num_labels",0],["lh","lh","label_height",0],["lw","lw","label_width",0],["ma","ma","max_attributes",1],["wnum","MW","maximum_windows",0],["colors","Co","max_colors",0],["pairs","pa","max_pairs",0],["ncv","NC","no_color_video",0],["bufsz","Ya","buffer_capacity",0],["spinv","Yb","dot_vert_spacing",0],["spinh","Yc","dot_horz_spacing",0],["maddr","Yd","max_micro_address",0],["mjump","Ye","max_micro_jump",0],["mcs","Yf","micro_col_size",0],["mls","Yg","micro_line_size",0],["npins","Yh","number_of_pins",0],["orc","Yi","output_res_char",0],["orl","Yj","output_res_line",0],["orhi","Yk","output_res_horz_inch",0],["orvi","Yl","output_res_vert_inch",0],["cps","Ym","print_rate",0],["widcs","Yn","wide_char_size",0],["btns","BT","buttons",0],["bitwin","Yo","bit_image_entwining",0],["bitype","Yp","bit_image_type",0],["OTug","ug","magic_cookie_glitch_ul",1],["OTdC","dC","carriage_return_delay",1],["OTdN","dN","new_line_delay",1],["OTdB","dB","backspace_delay",1],["OTdT","dT","horizontal_tab_delay",1],["OTkn","kn","number_of_function_keys",0]],"s":[["cbt","bt","back_tab",1,0],["bel","bl","bell",1,0],["cr","cr","carriage_return",1,0],["csr","cs","change_scroll_region",1,1],["tbc","ct","clear_all_tabs",1,0],["clear","cl","clear_screen",1,0],["el","ce","clr_eol",1,0],["ed","cd","clr_eos",1,0],["hpa","ch","column_address",0,1],["cmdch","CC","command_character",1,0],["cup","cm","cursor_address",1,1],["cud1","do","cursor_down",1,0],["home","ho","cursor_home",1,0],["civis","vi","cursor_invisible",1,0],["cub1","le","cursor_left",1,0],["mrcup","CM","cursor_mem_address",1,1],["cnorm","ve","cursor_normal",1,0],["cuf1","nd","cursor_right",1,0],["ll","ll","cursor_to_ll",1,0],["cuu1","up","cursor_up",1,0],["cvvis","vs","cursor_visible",1,0],["dch1","dc","delete_character",1,0],["dl1","dl","delete_line",1,0],["dsl","ds","dis_status_line",1,0],["hd","hd","down_half_line",1,0],["smacs","as","enter_alt_charset_mode",1,0],["blink","mb","enter_blink_mode",1,0],["bold","md","enter_bold_mode",1,0],["smcup","ti","enter_ca_mode",1,0],["smdc","dm","enter_delete_mode",1,0],["dim","mh","enter_dim_mode",1,0],["smir","im","enter_insert_mode",1,0],["invis","mk","enter_secure_mode",0,0],["prot","mp","enter_protected_mode",0,0],["rev","mr","enter_reverse_mode",1,0],["smso","so","enter_standout_mode",1,0],["smul","us","enter_underline_mode",1,0],["ech","ec","erase_chars",1,1],["rmacs","ae","exit_alt_charset_mode",1,0],["sgr0","me","exit_attribute_mode",1,0],["rmcup","te","exit_ca_mode",1,0],["rmdc","ed","exit_delete_mode",1,0],["rmir","ei","exit_insert_mode",1,0],["rmso","se","exit_standout_mode",1,0],["rmul","ue","exit_underline_mode",1,0],["flash","vb","flash_screen",1,0],["ff","ff","form_feed",1,0],["fsl","fs","from_status_line",1,0],["is1","i1","init_1string",1,0],["is2","is","init_2string",1,0],["is3","i3","init_3string",1,0],["if","if","init_file",1,0],["ich1","ic","insert_character",1,0],["il1","al","insert_line",1,0],["ip","ip","insert_padding",1,0],["kbs","kb","key_backspace",1,0],["ktbc","ka","key_catab",0,0],["kclr","kC","key_clear",0,0],["kctab","kt","key_ctab",0,0],["kdch1","kD","key_dc",1,0],["kdl1","kL","key_dl",0,0],["kcud1","kd","key_down",1,0],["krmir","kM","key_eic",0,0],["kel","kE","key_eol",0,0],["ked","kS","key_eos",0,0],["kf0","k0","key_f0",1,0],["kf1","k1","key_f1",1,0],["kf10","k;","key_f10",0,0],["kf2","k2","key_f2",1,0],["kf3","k3","key_f3",1,0],["kf4","k4","key_f4",1,0],["kf5","k5","key_f5",1,0],["kf6","k6","key_f6",1,0],["kf7","k7","key_f7",1,0],["kf8","k8","key_f8",1,0],["kf9","k9","key_f9",1,0],["khome","kh","key_home",1,0],["kich1","kI","key_ic",1,0],["kil1","kA","key_il",0,0],["kcub1","kl","key_left",1,0],["kll","kH","key_ll",1,0],["knp","kN","key_npage",1,0],["kpp","kP","key_ppage",1,0],["kcuf1","kr","key_right",1,0],["kind","kF","key_sf",0,0],["kri","kR","key_sr",0,0],["khts","kT","key_stab",0,0],["kcuu1","ku","key_up",1,0],["rmkx","ke","keypad_local",1,0],["smkx","ks","keypad_xmit",1,0],["lf0","l0","lab_f0",0,0],["lf1","l1","lab_f1",0,0],["lf10","la","lab_f10",0,0],["lf2","l2","lab_f2",0,0],["lf3","l3","lab_f3",0,0],["lf4","l4","lab_f4",0,0],["lf5","l5","lab_f5",0,0],["lf6","l6","lab_f6",0,0],["lf7","l7","lab_f7",0,0],["lf8","l8","lab_f8",0,0],["lf9","l9","lab_f9",0,0],["rmm","mo","meta_off",1,0],["smm","mm","meta_on",1,0],["nel","nw","newline",1,0],["pad","pc","pad_char",1,0],["dch","DC","parm_dch",1,1],["dl","DL","parm_delete_line",1,1],["cud","DO","parm_down_cursor",1,1],["ich","IC","parm_ich",1,1],["indn","SF","parm_index",1,1],["il","AL","parm_insert_line",1,1],["cub","LE","parm_left_cursor",1,1],["cuf","RI","parm_right_cursor",1,1],["rin","SR","parm_rindex",1,1],["cuu","UP","parm_up_cursor",1,1],["pfkey","pk","pkey_key",0,1],["pfloc","pl","pkey_local",0,1],["pfx","px","pkey_xmit",0,1],["mc0","ps","print_screen",0,0],["mc4","pf","prtr_off",0,0],["mc5","po","prtr_on",0,0],["rep","rp","repeat_char",1,1],["rs1","r1","reset_1string",0,0],["rs2","r2","reset_2string",0,0],["rs3","r3","reset_3string",0,0],["rf","rf","reset_file",0,0],["rc","rc","restore_cursor",1,0],["vpa","cv","row_address",0,1],["sc","sc","save_cursor",1,0],["ind","sf","scroll_forward",1,0],["ri","sr","scroll_reverse",1,0],["sgr","sa","set_attributes",1,1],["hts","st","set_tab",1,0],["wind","wi","set_window",0,1],["ht","ta","tab",1,0],["tsl","ts","to_status_line",1,1],["uc","uc","underline_char",1,0],["hu","hu","up_half_line",1,0],["iprog","iP","init_prog",0,0],["ka1","K1","key_a1",1,0],["ka3","K3","key_a3",1,0],["kb2","K2","key_b2",1,0],["kc1","K4","key_c1",1,0],["kc3","K5","key_c3",1,0],["mc5p","pO","prtr_non",0,1],["rmp","rP","char_padding",0,0],["acsc","ac","acs_chars",0,-1],["pln","pn","plab_norm",0,1],["kcbt","kB","key_btab",0,0],["smxon","SX","enter_xon_mode",0,0],["rmxon","RX","exit_xon_mode",0,0],["smam","SA","enter_am_mode",0,0],["rmam","RA","exit_am_mode",0,0],["xonc","XN","xon_character",0,0],["xoffc","XF","xoff_character",0,0],["enacs","eA","ena_acs",0,0],["smln","LO","label_on",0,0],["rmln","LF","label_off",0,0],["kbeg","@1","key_beg",0,0],["kcan","@2","key_cancel",0,0],["kclo","@3","key_close",0,0],["kcmd","@4","key_command",0,0],["kcpy","@5","key_copy",0,0],["kcrt","@6","key_create",0,0],["kend","@7","key_end",0,0],["kent","@8","key_enter",0,0],["kext","@9","key_exit",0,0],["kfnd","@0","key_find",0,0],["khlp","%1","key_help",0,0],["kmrk","%2","key_mark",0,0],["kmsg","%3","key_message",0,0],["kmov","%4","key_move",0,0],["knxt","%5","key_next",0,0],["kopn","%6","key_open",0,0],["kopt","%7","key_options",0,0],["kprv","%8","key_previous",0,0],["kprt","%9","key_print",0,0],["krdo","%0","key_redo",0,0],["kref","&1","key_reference",0,0],["krfr","&2","key_refresh",0,0],["krpl","&3","key_replace",0,0],["krst","&4","key_restart",0,0],["kres","&5","key_resume",0,0],["ksav","&6","key_save",0,0],["kspd","&7","key_suspend",0,0],["kund","&8","key_undo",0,0],["kBEG","&9","key_sbeg",0,0],["kCAN","&0","key_scancel",0,0],["kCMD","*1","key_scommand",0,0],["kCPY","*2","key_scopy",0,0],["kCRT","*3","key_screate",0,0],["kDC","*4","key_sdc",0,0],["kDL","*5","key_sdl",0,0],["kslt","*6","key_select",0,0],["kEND","*7","key_send",0,0],["kEOL","*8","key_seol",0,0],["kEXT","*9","key_sexit",0,0],["kFND","*0","key_sfind",0,0],["kHLP","#1","key_shelp",0,1],["kHOM","#2","key_shome",0,1],["kIC","#3","key_sic",0,1],["kLFT","#4","key_sleft",0,1],["kMSG","%a","key_smessage",0,0],["kMOV","%b","key_smove",0,0],["kNXT","%c","key_snext",0,0],["kOPT","%d","key_soptions",0,0],["kPRV","%e","key_sprevious",0,0],["kPRT","%f","key_sprint",0,0],["kRDO","%g","key_sredo",0,0],["kRPL","%h","key_sreplace",0,0],["kRIT","%i","key_sright",0,0],["kRES","%j","key_srsume",0,0],["kSAV","!1","key_ssave",0,0],["kSPD","!2","key_ssuspend",0,0],["kUND","!3","key_sundo",0,0],["rfi","RF","req_for_input",0,0],["kf11","F1","key_f11",0,0],["kf12","F2","key_f12",0,0],["kf13","F3","key_f13",0,0],["kf14","F4","key_f14",0,0],["kf15","F5","key_f15",0,0],["kf16","F6","key_f16",0,0],["kf17","F7","key_f17",0,0],["kf18","F8","key_f18",0,0],["kf19","F9","key_f19",0,0],["kf20","FA","key_f20",0,0],["kf21","FB","key_f21",0,0],["kf22","FC","key_f22",0,0],["kf23","FD","key_f23",0,0],["kf24","FE","key_f24",0,0],["kf25","FF","key_f25",0,0],["kf26","FG","key_f26",0,0],["kf27","FH","key_f27",0,0],["kf28","FI","key_f28",0,0],["kf29","FJ","key_f29",0,0],["kf30","FK","key_f30",0,0],["kf31","FL","key_f31",0,0],["kf32","FM","key_f32",0,0],["kf33","FN","key_f33",0,0],["kf34","FO","key_f34",0,0],["kf35","FP","key_f35",0,0],["kf36","FQ","key_f36",0,0],["kf37","FR","key_f37",0,0],["kf38","FS","key_f38",0,0],["kf39","FT","key_f39",0,0],["kf40","FU","key_f40",0,0],["kf41","FV","key_f41",0,0],["kf42","FW","key_f42",0,0],["kf43","FX","key_f43",0,0],["kf44","FY","key_f44",0,0],["kf45","FZ","key_f45",0,0],["kf46","Fa","key_f46",0,0],["kf47","Fb","key_f47",0,0],["kf48","Fc","key_f48",0,0],["kf49","Fd","key_f49",0,0],["kf50","Fe","key_f50",0,0],["kf51","Ff","key_f51",0,0],["kf52","Fg","key_f52",0,0],["kf53","Fh","key_f53",0,0],["kf54","Fi","key_f54",0,0],["kf55","Fj","key_f55",0,0],["kf56","Fk","key_f56",0,0],["kf57","Fl","key_f57",0,0],["kf58","Fm","key_f58",0,0],["kf59","Fn","key_f59",0,0],["kf60","Fo","key_f60",0,0],["kf61","Fp","key_f61",0,0],["kf62","Fq","key_f62",0,0],["kf63","Fr","key_f63",0,0],["el1","cb","clr_bol",0,0],["mgc","MC","clear_margins",0,0],["smgl","ML","set_left_margin",0,0],["smgr","MR","set_right_margin",0,0],["fln","Lf","label_format",0,-1],["sclk","SC","set_clock",0,1],["dclk","DK","display_clock",0,0],["rmclk","RC","remove_clock",0,0],["cwin","CW","create_window",0,1],["wingo","WG","goto_window",0,1],["hup","HU","hangup",0,0],["dial","DI","dial_phone",0,1],["qdial","QD","quick_dial",0,1],["tone","TO","tone",0,0],["pulse","PU","pulse",0,0],["hook","fh","flash_hook",0,0],["pause","PA","fixed_pause",0,0],["wait","WA","wait_tone",0,0],["u0","u0","user0",0,1],["u1","u1","user1",0,1],["u2","u2","user2",0,1],["u3","u3","user3",0,1],["u4","u4","user4",0,1],["u5","u5","user5",0,1],["u6","u6","user6",0,1],["u7","u7","user7",0,1],["u8","u8","user8",0,1],["u9","u9","user9",0,1],["op","op","orig_pair",0,0],["oc","oc","orig_colors",0,0],["initc","Ic","initialize_color",0,1],["initp","Ip","initialize_pair",0,1],["scp","sp","set_color_pair",0,1],["setf","Sf","set_foreground",0,1],["setb","Sb","set_background",0,1],["cpi","ZA","change_char_pitch",0,1],["lpi","ZB","change_line_pitch",0,1],["chr","ZC","change_res_horz",0,1],["cvr","ZD","change_res_vert",0,1],["defc","ZE","define_char",0,1],["swidm","ZF","enter_doublewide_mode",0,0],["sdrfq","ZG","enter_draft_quality",0,0],["sitm","ZH","enter_italics_mode",0,0],["slm","ZI","enter_leftward_mode",0,0],["smicm","ZJ","enter_micro_mode",0,0],["snlq","ZK","enter_near_letter_quality",0,0],["snrmq","ZL","enter_normal_quality",0,0],["sshm","ZM","enter_shadow_mode",0,0],["ssubm","ZN","enter_subscript_mode",0,0],["ssupm","ZO","enter_superscript_mode",0,0],["sum","ZP","enter_upward_mode",0,0],["rwidm","ZQ","exit_doublewide_mode",0,0],["ritm","ZR","exit_italics_mode",0,0],["rlm","ZS","exit_leftward_mode",0,0],["rmicm","ZT","exit_micro_mode",0,0],["rshm","ZU","exit_shadow_mode",0,0],["rsubm","ZV","exit_subscript_mode",0,0],["rsupm","ZW","exit_superscript_mode",0,0],["rum","ZX","exit_upward_mode",0,0],["mhpa","ZY","micro_column_address",0,0],["mcud1","ZZ","micro_down",0,0],["mcub1","Za","micro_left",0,0],["mcuf1","Zb","micro_right",0,0],["mvpa","Zc","micro_row_address",0,1],["mcuu1","Zd","micro_up",0,0],["porder","Ze","order_of_pins",0,0],["mcud","Zf","parm_down_micro",0,0],["mcub","Zg","parm_left_micro",0,0],["mcuf","Zh","parm_right_micro",0,0],["mcuu","Zi","parm_up_micro",0,0],["scs","Zj","select_char_set",0,1],["smgb","Zk","set_bottom_margin",0,0],["smgbp","Zl","set_bottom_margin_parm",0,1],["smglp","Zm","set_left_margin_parm",0,1],["smgrp","Zn","set_right_margin_parm",0,1],["smgt","Zo","set_top_margin",0,0],["smgtp","Zp","set_top_margin_parm",0,1],["sbim","Zq","start_bit_image",0,0],["scsd","Zr","start_char_set_def",0,1],["rbim","Zs","stop_bit_image",0,0],["rcsd","Zt","stop_char_set_def",0,1],["subcs","Zu","subscript_characters",0,0],["supcs","Zv","superscript_characters",0,0],["docr","Zw","these_cause_cr",0,0],["zerom","Zx","zero_motion",0,0],["csnm","Zy","char_set_names",0,1],["kmous","Km","key_mouse",0,0],["minfo","Mi","mouse_info",0,0],["reqmp","RQ","req_mouse_pos",0,0],["getm","Gm","get_mouse",0,1],["setaf","AF","set_a_foreground",0,1],["setab","AB","set_a_background",0,1],["pfxl","xl","pkey_plab",0,1],["devt","dv","device_type",0,0],["csin","ci","code_set_init",0,0],["s0ds","s0","set0_des_seq",0,0],["s1ds","s1","set1_des_seq",0,0],["s2ds","s2","set2_des_seq",0,0],["s3ds","s3","set3_des_seq",0,0],["smglr","ML","set_lr_margin",0,1],["smgtb","MT","set_tb_margin",0,1],["birep","Xy","bit_image_repeat",0,1],["binel","Zz","bit_image_newline",0,0],["bicr","Yv","bit_image_carriage_return",0,0],["colornm","Yw","color_names",0,1],["defbi","Yx","define_bit_image_region",0,0],["endbi","Yy","end_bit_image_region",0,0],["setcolor","Yz","set_color_band",0,1],["slines","YZ","set_page_length",0,1],["dispc","S1","display_pc_char",0,1],["smpch","S2","enter_pc_charset_mode",0,0],["rmpch","S3","exit_pc_charset_mode",0,0],["smsc","S4","enter_scancode_mode",0,0],["rmsc","S5","exit_scancode_mode",0,0],["pctrm","S6","pc_term_options",0,0],["scesc","S7","scancode_escape",0,0],["scesa","S8","alt_scancode_esc",0,0],["ehhlm","Xh","enter_horizontal_hl_mode",0,0],["elhlm","Xl","enter_left_hl_mode",0,0],["elohlm","Xo","enter_low_hl_mode",0,0],["erhlm","Xr","enter_right_hl_mode",0,0],["ethlm","Xt","enter_top_hl_mode",0,0],["evhlm","Xv","enter_vertical_hl_mode",0,0],["sgr1","sA","set_a_attributes",0,1],["slength","YI","set_pglen_inch",0,1],["OTi2","i2","termcap_init2",1,0],["OTrs","rs","termcap_reset",1,0],["OTnl","nl","linefeed_if_not_lf",1,0],["OTbc","bc","backspace_if_not_bs",1,0],["OTko","ko","other_non_function_keys",0,0],["OTma","ma","arrow_key_map",1,0],["OTG2","G2","acs_ulcorner",0,-1],["OTG3","G3","acs_llcorner",0,-1],["OTG1","G1","acs_urcorner",0,-1],["OTG4","G4","acs_lrcorner",0,-1],["OTGR","GR","acs_ltee",0,-1],["OTGL","GL","acs_rtee",0,-1],["OTGU","GU","acs_btee",0,-1],["OTGD","GD","acs_ttee",0,-1],["OTGH","GH","acs_hline",0,-1],["OTGV","GV","acs_vline",0,-1],["OTGC","GC","acs_plus",0,-1],["meml","ml","memory_lock",0,0],["memu","mu","memory_unlock",0,0],["box1","bx","box_chars_1",0,0]],"order":["b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","b10","b11","b12","b13","b14","b15","b16","b17","b18","b19","b20","b21","b22","b23","b24","b25","b26","b27","b28","b29","b30","b31","b32","b33","b34","b35","b36","n0","n1","n2","n3","n4","n5","n6","n7","n8","n9","n10","n11","n12","n13","n14","n15","n16","n17","n18","n19","n20","n21","n22","n23","n24","n25","n26","n27","n28","n29","n30","n31","n32","s0","s1","s2","s3","s4","s5","s6","s7","s8","s9","s10","s11","s12","s13","s14","s15","s16","s17","s18","s19","s20","s21","s22","s23","s24","s25","s26","s27","s28","s29","s30","s31","s32","s33","s34","s35","s36","s37","s38","s39","s40","s41","s42","s43","s44","s45","s46","s47","s48","s49","s50","s51","s52","s53","s54","s55","s56","s57","s58","s59","s60","s61","s62","s63","s64","s65","s66","s67","s68","s69","s70","s71","s72","s73","s74","s75","s76","s77","s78","s79","s80","s81","s82","s83","s84","s85","s86","s87","s88","s89","s90","s91","s92","s93","s94","s95","s96","s97","s98","s99","s100","s101","s102","s103","s104","s105","s106","s107","s108","s109","s110","s111","s112","s113","s114","s115","s116","s117","s118","s119","s120","s121","s122","s123","s124","s125","s126","s127","s128","s129","s130","s131","s132","s133","s134","s135","s136","s137","s138","s139","s140","s141","s142","s143","s144","s145","s146","s147","s148","s149","s150","s151","s152","s153","s154","s155","s156","s157","s158","s159","s160","s161","s162","s163","s164","s165","s166","s167","s168","s169","s170","s171","s172","s173","s174","s175","s176","s177","s178","s179","s180","s181","s182","s183","s184","s185","s186","s187","s188","s189","s190","s191","s192","s193","s194","s195","s196","s197","s198","s199","s200","s201","s202","s203","s204","s205","s206","s207","s208","s209","s210","s211","s212","s213","s214","s215","s216","s217","s218","s219","s220","s221","s222","s223","s224","s225","s226","s227","s228","s229","s230","s231","s232","s233","s234","s235","s236","s237","s238","s239","s240","s241","s242","s243","s244","s245","s246","s247","s248","s249","s250","s251","s252","s253","s254","s255","s256","s257","s258","s259","s260","s261","s262","s263","s264","s265","s266","s267","s268","s269","s270","s271","s272","s273","s274","s275","s276","s277","s278","s279","s280","s281","s282","s283","s284","s285","s286","s287","s288","s289","s290","s291","s292","s293","s294","s295","s296","s297","s298","s299","s300","s301","s302","s303","s304","s305","s306","s307","s308","s309","s310","s311","s312","s313","s314","s315","s316","s317","s318","s319","s320","s321","s322","s323","s324","s325","s326","s327","s328","s329","s330","s331","s332","s333","s334","s335","s336","s337","s338","s339","s340","s341","s342","s343","s344","s345","s346","s347","s348","s349","s350","s351","s352","s353","s354","s355","s356","s357","s358","s359","s360","s361","s362","s363","s364","s365","s366","s367","s368","s369","s370","s371","s372","s373","s374","s375","s376","s377","s378","s379","s380","s381","s382","s383","s384","s385","s386","s387","s388","s389","s390","s391","s392","s393","s394","s395","n33","b37","b38","b39","n34","n35","s396","s397","b40","b41","n36","n37","n38","s398","s399","b42","b43","s400","s401","s402","s403","s404","s405","s406","s407","s408","s409","s410","s411","s412","s413"],"alias":{"cap":[["sb","sr","BSD"],["BO","mr","AT&T"],["CI","vi","AT&T"],["CV","ve","AT&T"],["DS","mh","AT&T"],["FE","LF","AT&T"],["FL","LO","AT&T"],["XS","mk","AT&T"],["EE","mh","XENIX"],["GE","ae","XENIX"],["GS","as","XENIX"],["CF","vi","XENIX"],["CO","ve","XENIX"],["EN","@7","XENIX"],["HM","kh","XENIX"],["LD","kL","XENIX"],["PD","kN","XENIX"],["PN","po","XENIX"],["PS","pf","XENIX"],["PU","kP","XENIX"],["RT","@8","XENIX"],["UP","ku","XENIX"],["G6",null,"XENIX"],["G7",null,"XENIX"],["G5",null,"XENIX"],["G8",null,"XENIX"],["Gr",null,"XENIX"],["Gr",null,"XENIX"],["Gu",null,"XENIX"],["Gd",null,"XENIX"],["Gh",null,"XENIX"],["Gv",null,"XENIX"],["Gc",null,"XENIX"],["GG",null,"XENIX"],["kq","%1","IBM"],["HS","mh","IRIS"],["KA","k;","Tek"],["KB","F1","Tek"],["KC","F2","Tek"],["KD","F3","Tek"],["KE","F4","Tek"],["KF","F5","Tek"],["BC","Sb","Tek"],["FC","Sf","Tek"]],"info":[["font0","s0ds","IBM"],["font1","s1ds","IBM"],["font2","s2ds","IBM"],["font3","s3ds","IBM"],["kbtab","kcbt","IBM"],["ksel","kslt","IBM"]]},"user":[["CO","num","n"],["E3","str","-"],["NQ","bool","-"],["RGB","bool","-"],["RGB","num","n"],["RGB","str","-"],["TS","str","-"],["U8","num","n"],["XM","str","n"],["grbom","str","-"],["gsbom","str","-"],["xm","str","-"],["xm","str","n"],["xm","str","nn"],["xm","str","nnn"],["xm","str","nnns"],["xm","str","nnnsn"],["xm","str","nnnsnn"],["xm","str","nnnsnnn"],["xm","str","nnnsnnnn"],["Rmol","str","-"],["Smol","str","-"],["blink2","str","-"],["norm","str","-"],["opaq","str","-"],["setal","str","n"],["smul2","str","-"],["AN","bool","-"],["AX","bool","-"],["C0","str","-"],["C8","bool","-"],["CE","str","-"],["CS","str","-"],["E0","str","-"],["G0","bool","-"],["KJ","str","s"],["OL","num","n"],["S0","str","s"],["TF","bool","-"],["WS","str","nn"],["XC","str","s"],["XT","bool","-"],["Z0","str","-"],["Z1","str","-"],["Cr","str","-"],["Cs","str","s"],["Csr","str","n"],["Ms","str","ss"],["Se","str","-"],["Smulx","str","n"],["Ss","str","n"],["rmxx","str","-"],["smxx","str","-"],["BD","str","-"],["BE","str","-"],["PE","str","-"],["PS","str","-"],["RV","str","-"],["XR","str","-"],["XF","bool","-"],["fd","str","-"],["fe","str","-"],["rv","str","-"],["xr","str","-"],["csl","str","-"],["kDC3","str","-"],["kDC4","str","-"],["kDC5","str","-"],["kDC6","str","-"],["kDC7","str","-"],["kDN","str","-"],["kDN3","str","-"],["kDN4","str","-"],["kDN5","str","-"],["kDN6","str","-"],["kDN7","str","-"],["kEND3","str","-"],["kEND4","str","-"],["kEND5","str","-"],["kEND6","str","-"],["kEND7","str","-"],["kHOM3","str","-"],["kHOM4","str","-"],["kHOM5","str","-"],["kHOM6","str","-"],["kHOM7","str","-"],["kIC3","str","-"],["kIC4","str","-"],["kIC5","str","-"],["kIC6","str","-"],["kIC7","str","-"],["kLFT3","str","-"],["kLFT4","str","-"],["kLFT5","str","-"],["kLFT6","str","-"],["kLFT7","str","-"],["kNXT3","str","-"],["kNXT4","str","-"],["kNXT5","str","-"],["kNXT6","str","-"],["kNXT7","str","-"],["kPRV3","str","-"],["kPRV4","str","-"],["kPRV5","str","-"],["kPRV6","str","-"],["kPRV7","str","-"],["kRIT3","str","-"],["kRIT4","str","-"],["kRIT5","str","-"],["kRIT6","str","-"],["kRIT7","str","-"],["kUP","str","-"],["kUP3","str","-"],["kUP4","str","-"],["kUP5","str","-"],["kUP6","str","-"],["kUP7","str","-"],["ka2","str","-"],["kb1","str","-"],["kb3","str","-"],["kc2","str","-"],["kxIN","str","-"],["kxOUT","str","-"]],"write":[37,33,394]},EXTDATA={"Eterm":"AX, XT, kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa,","Eterm-color":"AX, XT, kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa,","ansi":"OTbs, AX,","hurd":"grbom=\\E[>1l, gsbom=\\E[>1h,","linux":"AX, U8#1, E3=\\E[3J, kcbt2=\\E[Z,","mach":"NQ,","mach-bold":"NQ,","mach-color":"NQ,","mach-gnu":"NQ,","mach-gnu-color":"NQ,","pcansi":"OTbs,","rxvt":"OTbs, AX, XT, kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr,","rxvt-basic":"OTbs, XT, kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr,","rxvt-m":"OTbs, XT, kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr,","rxvt-unicode":"kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kFND5=\\E[1\\^, kFND6=\\E[1@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa,","rxvt-unicode-256color":"kDC5=\\E[3\\^, kDC6=\\E[3@, kDN=\\E[b, kDN5=\\EOb, kEND5=\\E[8\\^, kEND6=\\E[8@, kFND5=\\E[1\\^, kFND6=\\E[1@, kHOM5=\\E[7\\^, kHOM6=\\E[7@, kIC5=\\E[2\\^, kIC6=\\E[2@, kLFT5=\\EOd, kNXT5=\\E[6\\^, kNXT6=\\E[6@, kPRV5=\\E[5\\^, kPRV6=\\E[5@, kRIT5=\\EOc, kUP=\\E[a, kUP5=\\EOa,","screen":"OTbs, OTpt, AX, G0, U8#1, E0=\\E(B, S0=\\E(%p1%c,","screen-256color":"OTbs, OTpt, AX, G0, U8#1, E0=\\E(B, S0=\\E(%p1%c,","screen-256color-bce":"OTbs, OTpt, AX, G0, U8#1, E0=\\E(B, S0=\\E(%p1%c,","screen-bce":"OTbs, OTpt, AX, G0, U8#1, E0=\\E(B, S0=\\E(%p1%c,","screen-s":"OTbs, OTpt, AX, G0, U8#1, E0=\\E(B, S0=\\E(%p1%c,","screen-w":"OTbs, OTpt, AX, G0, U8#1, E0=\\E(B, S0=\\E(%p1%c,","screen.xterm-256color":"OTbs, AX, XF, XT, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, Ms=\\E]52;%p1%s;%p2%s\\007, Se=\\E[2 q, Ss=\\E[%p1%d q, XM=\\E[?1000%?%p1%{1}%=%th%el%;, fd=\\E[?1004l, fe=\\E[?1004h, kDC3=\\E[3;3~, kDC4=\\E[3;4~, kDC5=\\E[3;5~, kDC6=\\E[3;6~, kDC7=\\E[3;7~, kDN=\\E[1;2B, kDN3=\\E[1;3B, kDN4=\\E[1;4B, kDN5=\\E[1;5B, kDN6=\\E[1;6B, kDN7=\\E[1;7B, kEND3=\\E[1;3F, kEND4=\\E[1;4F, kEND5=\\E[1;5F, kEND6=\\E[1;6F, kEND7=\\E[1;7F, kHOM3=\\E[1;3H, kHOM4=\\E[1;4H, kHOM5=\\E[1;5H, kHOM6=\\E[1;6H, kHOM7=\\E[1;7H, kIC3=\\E[2;3~, kIC4=\\E[2;4~, kIC5=\\E[2;5~, kIC6=\\E[2;6~, kIC7=\\E[2;7~, kLFT3=\\E[1;3D, kLFT4=\\E[1;4D, kLFT5=\\E[1;5D, kLFT6=\\E[1;6D, kLFT7=\\E[1;7D, kNXT3=\\E[6;3~, kNXT4=\\E[6;4~, kNXT5=\\E[6;5~, kNXT6=\\E[6;6~, kNXT7=\\E[6;7~, kPRV3=\\E[5;3~, kPRV4=\\E[5;4~, kPRV5=\\E[5;5~, kPRV6=\\E[5;6~, kPRV7=\\E[5;7~, kRIT3=\\E[1;3C, kRIT4=\\E[1;4C, kRIT5=\\E[1;5C, kRIT6=\\E[1;6C, kRIT7=\\E[1;7C, kUP=\\E[1;2A, kUP3=\\E[1;3A, kUP4=\\E[1;4A, kUP5=\\E[1;5A, kUP6=\\E[1;6A, kUP7=\\E[1;7A, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr, kp5=\\EOE, kpADD=\\EOk, kpCMA=\\EOl, kpDIV=\\EOo, kpDOT=\\EOn, kpMUL=\\EOj, kpSUB=\\EOm, kpZRO=\\EOp, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, smxx=\\E[9m, xm=\\E[M%?%p4%t%p3%e%{3}%;%' '%+%c%p2%'!'%+%c%p1%'!'%+%c,","tmux":"OTbs, OTpt, AX, G0, XF, U8#1, BD=\\E[?2004l, BE=\\E[?2004h, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, E0=\\E(B, E3=\\E[3J, Ms=\\E]52;%p1%s;%p2%s\\007, PE=\\E[201~, PS=\\E[200~, RV=\\E[>c, S0=\\E(%p1%c, Se=\\E[2 q, Smulx=\\E[4:%p1%dm, Ss=\\E[%p1%d q, TS=\\E]0;, XR=\\E[>0q, fd=\\E[?1004l, fe=\\E[?1004h, kDC3=\\E[3;3~, kDC4=\\E[3;4~, kDC5=\\E[3;5~, kDC6=\\E[3;6~, kDC7=\\E[3;7~, kDN=\\E[1;2B, kDN3=\\E[1;3B, kDN4=\\E[1;4B, kDN5=\\E[1;5B, kDN6=\\E[1;6B, kDN7=\\E[1;7B, kEND3=\\E[1;3F, kEND4=\\E[1;4F, kEND5=\\E[1;5F, kEND6=\\E[1;6F, kEND7=\\E[1;7F, kHOM3=\\E[1;3H, kHOM4=\\E[1;4H, kHOM5=\\E[1;5H, kHOM6=\\E[1;6H, kHOM7=\\E[1;7H, kIC3=\\E[2;3~, kIC4=\\E[2;4~, kIC5=\\E[2;5~, kIC6=\\E[2;6~, kIC7=\\E[2;7~, kLFT3=\\E[1;3D, kLFT4=\\E[1;4D, kLFT5=\\E[1;5D, kLFT6=\\E[1;6D, kLFT7=\\E[1;7D, kNXT3=\\E[6;3~, kNXT4=\\E[6;4~, kNXT5=\\E[6;5~, kNXT6=\\E[6;6~, kNXT7=\\E[6;7~, kPRV3=\\E[5;3~, kPRV4=\\E[5;4~, kPRV5=\\E[5;5~, kPRV6=\\E[5;6~, kPRV7=\\E[5;7~, kRIT3=\\E[1;3C, kRIT4=\\E[1;4C, kRIT5=\\E[1;5C, kRIT6=\\E[1;6C, kRIT7=\\E[1;7C, kUP=\\E[1;2A, kUP3=\\E[1;3A, kUP4=\\E[1;4A, kUP5=\\E[1;5A, kUP6=\\E[1;6A, kUP7=\\E[1;7A, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, rv=\\E\\\\[[0-9]+;[0-9]+;[0-9]+c, smxx=\\E[9m, xr=\\EP>\\\\|[ -~]+\\E\\\\\\\\,","tmux-256color":"OTbs, OTpt, AX, G0, XF, U8#1, BD=\\E[?2004l, BE=\\E[?2004h, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, E0=\\E(B, E3=\\E[3J, Ms=\\E]52;%p1%s;%p2%s\\007, PE=\\E[201~, PS=\\E[200~, RV=\\E[>c, S0=\\E(%p1%c, Se=\\E[2 q, Smulx=\\E[4:%p1%dm, Ss=\\E[%p1%d q, TS=\\E]0;, XR=\\E[>0q, fd=\\E[?1004l, fe=\\E[?1004h, kDC3=\\E[3;3~, kDC4=\\E[3;4~, kDC5=\\E[3;5~, kDC6=\\E[3;6~, kDC7=\\E[3;7~, kDN=\\E[1;2B, kDN3=\\E[1;3B, kDN4=\\E[1;4B, kDN5=\\E[1;5B, kDN6=\\E[1;6B, kDN7=\\E[1;7B, kEND3=\\E[1;3F, kEND4=\\E[1;4F, kEND5=\\E[1;5F, kEND6=\\E[1;6F, kEND7=\\E[1;7F, kHOM3=\\E[1;3H, kHOM4=\\E[1;4H, kHOM5=\\E[1;5H, kHOM6=\\E[1;6H, kHOM7=\\E[1;7H, kIC3=\\E[2;3~, kIC4=\\E[2;4~, kIC5=\\E[2;5~, kIC6=\\E[2;6~, kIC7=\\E[2;7~, kLFT3=\\E[1;3D, kLFT4=\\E[1;4D, kLFT5=\\E[1;5D, kLFT6=\\E[1;6D, kLFT7=\\E[1;7D, kNXT3=\\E[6;3~, kNXT4=\\E[6;4~, kNXT5=\\E[6;5~, kNXT6=\\E[6;6~, kNXT7=\\E[6;7~, kPRV3=\\E[5;3~, kPRV4=\\E[5;4~, kPRV5=\\E[5;5~, kPRV6=\\E[5;6~, kPRV7=\\E[5;7~, kRIT3=\\E[1;3C, kRIT4=\\E[1;4C, kRIT5=\\E[1;5C, kRIT6=\\E[1;6C, kRIT7=\\E[1;7C, kUP=\\E[1;2A, kUP3=\\E[1;3A, kUP4=\\E[1;4A, kUP5=\\E[1;5A, kUP6=\\E[1;6A, kUP7=\\E[1;7A, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, rv=\\E\\\\[[0-9]+;[0-9]+;[0-9]+c, smxx=\\E[9m, xr=\\EP>\\\\|[ -~]+\\E\\\\\\\\,","vt100":"OTbs,","vt102":"OTbs,","vt220":"OTbs,","vt52":"OTbs,","wsvt25":"OTbs,","wsvt25m":"OTbs,","xterm":"OTbs, AX, XF, XT, BD=\\E[?2004l, BE=\\E[?2004h, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, E3=\\E[3J, Ms=\\E]52;%p1%s;%p2%s\\007, PE=\\E[201~, PS=\\E[200~, RV=\\E[>c, Se=\\E[2 q, Ss=\\E[%p1%d q, XM=\\E[?1006;1000%?%p1%{1}%=%th%el%;, XR=\\E[>0q, fd=\\E[?1004l, fe=\\E[?1004h, kDC3=\\E[3;3~, kDC4=\\E[3;4~, kDC5=\\E[3;5~, kDC6=\\E[3;6~, kDC7=\\E[3;7~, kDN=\\E[1;2B, kDN3=\\E[1;3B, kDN4=\\E[1;4B, kDN5=\\E[1;5B, kDN6=\\E[1;6B, kDN7=\\E[1;7B, kEND3=\\E[1;3F, kEND4=\\E[1;4F, kEND5=\\E[1;5F, kEND6=\\E[1;6F, kEND7=\\E[1;7F, kHOM3=\\E[1;3H, kHOM4=\\E[1;4H, kHOM5=\\E[1;5H, kHOM6=\\E[1;6H, kHOM7=\\E[1;7H, kIC3=\\E[2;3~, kIC4=\\E[2;4~, kIC5=\\E[2;5~, kIC6=\\E[2;6~, kIC7=\\E[2;7~, kLFT3=\\E[1;3D, kLFT4=\\E[1;4D, kLFT5=\\E[1;5D, kLFT6=\\E[1;6D, kLFT7=\\E[1;7D, kNXT3=\\E[6;3~, kNXT4=\\E[6;4~, kNXT5=\\E[6;5~, kNXT6=\\E[6;6~, kNXT7=\\E[6;7~, kPRV3=\\E[5;3~, kPRV4=\\E[5;4~, kPRV5=\\E[5;5~, kPRV6=\\E[5;6~, kPRV7=\\E[5;7~, kRIT3=\\E[1;3C, kRIT4=\\E[1;4C, kRIT5=\\E[1;5C, kRIT6=\\E[1;6C, kRIT7=\\E[1;7C, kUP=\\E[1;2A, kUP3=\\E[1;3A, kUP4=\\E[1;4A, kUP5=\\E[1;5A, kUP6=\\E[1;6A, kUP7=\\E[1;7A, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr, kp5=\\EOE, kpADD=\\EOk, kpCMA=\\EOl, kpDIV=\\EOo, kpDOT=\\EOn, kpMUL=\\EOj, kpSUB=\\EOm, kpZRO=\\EOp, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, rv=\\E\\\\[41;[1-6][0-9][0-9];0c, smxx=\\E[9m, xm=\\E[<%i%p3%d;%p1%d;%p2%d;%?%p4%tM%em%;, xr=\\EP>\\\\|XTerm\\\\([1-9][0-9]+\\\\)\\E\\\\\\\\,","xterm-256color":"OTbs, AX, XF, XT, BD=\\E[?2004l, BE=\\E[?2004h, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, E3=\\E[3J, Ms=\\E]52;%p1%s;%p2%s\\007, PE=\\E[201~, PS=\\E[200~, RV=\\E[>c, Se=\\E[2 q, Ss=\\E[%p1%d q, XM=\\E[?1006;1000%?%p1%{1}%=%th%el%;, XR=\\E[>0q, fd=\\E[?1004l, fe=\\E[?1004h, kDC3=\\E[3;3~, kDC4=\\E[3;4~, kDC5=\\E[3;5~, kDC6=\\E[3;6~, kDC7=\\E[3;7~, kDN=\\E[1;2B, kDN3=\\E[1;3B, kDN4=\\E[1;4B, kDN5=\\E[1;5B, kDN6=\\E[1;6B, kDN7=\\E[1;7B, kEND3=\\E[1;3F, kEND4=\\E[1;4F, kEND5=\\E[1;5F, kEND6=\\E[1;6F, kEND7=\\E[1;7F, kHOM3=\\E[1;3H, kHOM4=\\E[1;4H, kHOM5=\\E[1;5H, kHOM6=\\E[1;6H, kHOM7=\\E[1;7H, kIC3=\\E[2;3~, kIC4=\\E[2;4~, kIC5=\\E[2;5~, kIC6=\\E[2;6~, kIC7=\\E[2;7~, kLFT3=\\E[1;3D, kLFT4=\\E[1;4D, kLFT5=\\E[1;5D, kLFT6=\\E[1;6D, kLFT7=\\E[1;7D, kNXT3=\\E[6;3~, kNXT4=\\E[6;4~, kNXT5=\\E[6;5~, kNXT6=\\E[6;6~, kNXT7=\\E[6;7~, kPRV3=\\E[5;3~, kPRV4=\\E[5;4~, kPRV5=\\E[5;5~, kPRV6=\\E[5;6~, kPRV7=\\E[5;7~, kRIT3=\\E[1;3C, kRIT4=\\E[1;4C, kRIT5=\\E[1;5C, kRIT6=\\E[1;6C, kRIT7=\\E[1;7C, kUP=\\E[1;2A, kUP3=\\E[1;3A, kUP4=\\E[1;4A, kUP5=\\E[1;5A, kUP6=\\E[1;6A, kUP7=\\E[1;7A, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr, kp5=\\EOE, kpADD=\\EOk, kpCMA=\\EOl, kpDIV=\\EOo, kpDOT=\\EOn, kpMUL=\\EOj, kpSUB=\\EOm, kpZRO=\\EOp, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, rv=\\E\\\\[41;[1-6][0-9][0-9];0c, smxx=\\E[9m, xm=\\E[<%i%p3%d;%p1%d;%p2%d;%?%p4%tM%em%;, xr=\\EP>\\\\|XTerm\\\\([1-9][0-9]+\\\\)\\E\\\\\\\\,","xterm-color":"OTbs,","xterm-debian":"OTbs, AX, XF, XT, BD=\\E[?2004l, BE=\\E[?2004h, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, E3=\\E[3J, Ms=\\E]52;%p1%s;%p2%s\\007, PE=\\E[201~, PS=\\E[200~, RV=\\E[>c, Se=\\E[2 q, Ss=\\E[%p1%d q, XM=\\E[?1006;1000%?%p1%{1}%=%th%el%;, XR=\\E[>0q, fd=\\E[?1004l, fe=\\E[?1004h, kDC3=\\E[3;3~, kDC4=\\E[3;4~, kDC5=\\E[3;5~, kDC6=\\E[3;6~, kDC7=\\E[3;7~, kDN=\\E[1;2B, kDN3=\\E[1;3B, kDN4=\\E[1;4B, kDN5=\\E[1;5B, kDN6=\\E[1;6B, kDN7=\\E[1;7B, kEND3=\\E[1;3F, kEND4=\\E[1;4F, kEND5=\\E[1;5F, kEND6=\\E[1;6F, kEND7=\\E[1;7F, kHOM3=\\E[1;3H, kHOM4=\\E[1;4H, kHOM5=\\E[1;5H, kHOM6=\\E[1;6H, kHOM7=\\E[1;7H, kIC3=\\E[2;3~, kIC4=\\E[2;4~, kIC5=\\E[2;5~, kIC6=\\E[2;6~, kIC7=\\E[2;7~, kLFT3=\\E[1;3D, kLFT4=\\E[1;4D, kLFT5=\\E[1;5D, kLFT6=\\E[1;6D, kLFT7=\\E[1;7D, kNXT3=\\E[6;3~, kNXT4=\\E[6;4~, kNXT5=\\E[6;5~, kNXT6=\\E[6;6~, kNXT7=\\E[6;7~, kPRV3=\\E[5;3~, kPRV4=\\E[5;4~, kPRV5=\\E[5;5~, kPRV6=\\E[5;6~, kPRV7=\\E[5;7~, kRIT3=\\E[1;3C, kRIT4=\\E[1;4C, kRIT5=\\E[1;5C, kRIT6=\\E[1;6C, kRIT7=\\E[1;7C, kUP=\\E[1;2A, kUP3=\\E[1;3A, kUP4=\\E[1;4A, kUP5=\\E[1;5A, kUP6=\\E[1;6A, kUP7=\\E[1;7A, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr, kp5=\\EOE, kpADD=\\EOk, kpCMA=\\EOl, kpDIV=\\EOo, kpDOT=\\EOn, kpMUL=\\EOj, kpSUB=\\EOm, kpZRO=\\EOp, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, rv=\\E\\\\[41;[1-6][0-9][0-9];0c, smxx=\\E[9m, xm=\\E[<%i%p3%d;%p1%d;%p2%d;%?%p4%tM%em%;, xr=\\EP>\\\\|XTerm\\\\([1-9][0-9]+\\\\)\\E\\\\\\\\,","xterm-mono":"OTbs,","xterm-r5":"OTbs,","xterm-r6":"OTbs,","xterm-vt220":"OTbs, AX, XF, XT, Cr=\\E]112\\007, Cs=\\E]12;%p1%s\\007, E3=\\E[3J, Ms=\\E]52;%p1%s;%p2%s\\007, Se=\\E[2 q, Ss=\\E[%p1%d q, XM=\\E[?1006;1000%?%p1%{1}%=%th%el%;, fd=\\E[?1004l, fe=\\E[?1004h, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr, kp5=\\EOE, kpADD=\\EOk, kpCMA=\\EOl, kpDIV=\\EOo, kpDOT=\\EOn, kpMUL=\\EOj, kpSUB=\\EOm, kpZRO=\\EOp, kxIN=\\E[I, kxOUT=\\E[O, rmxx=\\E[29m, smxx=\\E[9m, xm=\\E[<%i%p3%d;%p1%d;%p2%d;%?%p4%tM%em%;,","xterm-xfree86":"OTbs, AX, XT, ka2=\\EOx, kb1=\\EOt, kb3=\\EOv, kc2=\\EOr,"};
var BOOLCOUNT=CAPS.b.length,NUMCOUNT=CAPS.n.length,STRCOUNT=CAPS.s.length,BOOLWRITE=CAPS.write[0],NUMWRITE=CAPS.write[1],STRWRITE=CAPS.write[2];
var BOOLEAN=0,NUMBER=1,STRING=2,CANCEL=3,NAMES=4,UNDEF=5,EOF=-1,ERR=-1;
var CAN={cancelled:true}; /* CANCELLED_STRING */
var ABSENT_NUMERIC=-1,CANCELLED_NUMERIC=-2,CANCELLED_BOOLEAN=-2;
var MAX_TERMCAP_LENGTH=1023,MAX_TERMINFO_LENGTH=4096,MAX_ALIAS=32,MAX_NAME_SIZE=512,MAX_TC_FIXUPS=10,MIN_TC_FIXUPS=4,MAXCAPLEN=600;
var VT_ACSC="``aaffggiijjkkllmmnnooppqqrrssttuuvvwwxxyyzz{{||}}~~";
function VALID(s){return typeof s==='string'}
var names={b:[],n:[],s:[]},codes={b:[],n:[],s:[]},fnames={b:[],n:[],s:[]},fromtc={b:[],n:[],s:[]},parametrized=[];
['b','n','s'].forEach(function(k){CAPS[k].forEach(function(c,i){names[k].push(c[0]);codes[k].push(c[1]);fnames[k].push(c[2]);fromtc[k].push(c[3]);if(k==='s')parametrized.push(c[4])})});
var TYPEOF={b:BOOLEAN,n:NUMBER,s:STRING},ORDER=CAPS.order.map(function(o){return {type:TYPEOF[o.charAt(0)],index:+o.slice(1),k:o.charAt(0)}});
function okFrom(k){var v=0;fromtc[k].forEach(function(x,i){if(x)v=i});return v}
var OK_from={b:okFrom('b'),n:okFrom('n'),s:okFrom('s')};
/* _nc_find_entry: the last of that name in the table (its hash chains put the newest first); _nc_find_type_entry: the first of that type */
function find_entry(name,termcap){var r=null;ORDER.forEach(function(o){if((termcap?codes:names)[o.k][o.index]===name)r=o});return r}
function find_type_entry(name,type,termcap){for(var i=0;i<ORDER.length;i++){var o=ORDER[i];if(o.type===type&&(termcap?codes:names)[o.k][o.index]===name)return o}return null}
function cmpC(a,b){return a<b?-1:a>b?1:0}
function sortIdx(list){return list.map(function(n,i){return [n+'\t'+i,i]}).sort(function(a,b){return cmpC(a[0],b[0])}).map(function(x){return x[1]})}
var SORT={ti:{b:sortIdx(names.b),n:sortIdx(names.n),s:sortIdx(names.s)},tc:{b:sortIdx(codes.b),n:sortIdx(codes.n),s:sortIdx(codes.s)},
  va:{b:sortIdx(fnames.b),n:sortIdx(fnames.n),s:sortIdx(fnames.s)}};
function S(name){return names.s.indexOf(name)} function Bi(name){return names.b.indexOf(name)} function Ni(name){return names.n.indexOf(name)}
var I={};['cr','cub1','cud1','ind','nel','ht','bel','is3','rs2','kbs','kcub1','kcud1','acsc','smacs','rmacs','ich1','ich','smir','rmir','sgr0','sgr','rs1','rs3','kich1','kIC','smul','smso','rmso','rmul','sitm','ritm',
  'OTi2','OTrs','OTnl','OTbc','OTko','OTma','OTG2','OTG3','OTG1','OTG4','OTGR','OTGL','OTGU','OTGD','OTGH','OTGV','OTGC','box1'].forEach(function(n){I[n]=S(n)});
var IB={};['OTbs','OTns','OTnc','OTNL','OTpt','OTxr','hc','xon'].forEach(function(n){IB[n]=Bi(n)});
var IN={};['OTdC','OTdN','OTdB','OTdT','it','OTug','xmc','wsl','lw'].forEach(function(n){IN[n]=Ni(n)});
function isdigit(c){return c>='0'&&c<='9'} function isalnum(c){return /^[A-Za-z0-9]$/.test(c)} function isoctal(c){return c>='0'&&c<='7'}
function isspace(c){return c===' '||c==='\t'||c==='\n'||c==='\r'||c==='\f'||c==='\v'} function iswhite(c){return c===' '||c==='\t'}
function isgraphC(n){return n>32&&n<127} function isprintC(n){return n>=32&&n<127}
function unctrl(n){n&=255;if(n<32)return '^'+String.fromCharCode(n+64);if(n===127)return '^?';if(n>=128&&n<160)return '~'+String.fromCharCode(n-128+64);return String.fromCharCode(n)}
function oct3(n){var s=n.toString(8);while(s.length<3)s='0'+s;return s}
function strtol0(s){ /* strtol(s,&end,0): value and the characters it used */
  var m=/^[ \t\n\r\f\v]*([+-]?)(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9][0-9]*)/.exec(s);if(!m)return {v:0,len:0};
  var t=m[2],v=/^0[xX]/.test(t)?parseInt(t.slice(2),16):/^0/.test(t)?parseInt(t,8)||0:parseInt(t,10);if(m[1]==='-')v=-v;return {v:v,len:m[0].length}}
function sscanf(str,fmt){ /* the conversions that succeed, as sscanf counts them: %d, %c and %% */
  var i=0,j=0,out=[];
  while(j<fmt.length){var f=fmt.charAt(j);
    if(f==='%'){var g=fmt.charAt(j+1);j+=2;
      if(g==='%'){if(str.charAt(i)!=='%')return out;i++;continue}
      if(g==='d'){var m=/^[ \t\n]*[+-]?\d+/.exec(str.slice(i));if(!m)return out;out.push(parseInt(m[0],10));i+=m[0].length;continue}
      if(g==='c'){if(i>=str.length)return out;out.push(str.charAt(i));i++;continue}
      return out}
    if(str.charAt(i)!==f)return out;i++;j++}
  return out}

/* ---------- a terminal type (TERMTYPE2) ---------- */
function newTerm(){var t={term_names:'',Booleans:[],Numbers:[],Strings:[],num_Booleans:BOOLCOUNT,num_Numbers:NUMCOUNT,num_Strings:STRCOUNT,ext_Booleans:0,ext_Numbers:0,ext_Strings:0,ext_Names:[]};
  for(var i=0;i<BOOLCOUNT;i++)t.Booleans.push(0);for(i=0;i<NUMCOUNT;i++)t.Numbers.push(ABSENT_NUMERIC);for(i=0;i<STRCOUNT;i++)t.Strings.push(null);return t}
function copyTerm(s){return {term_names:s.term_names,Booleans:s.Booleans.slice(),Numbers:s.Numbers.slice(),Strings:s.Strings.slice(),num_Booleans:s.num_Booleans,num_Numbers:s.num_Numbers,num_Strings:s.num_Strings,
  ext_Booleans:s.ext_Booleans,ext_Numbers:s.ext_Numbers,ext_Strings:s.ext_Strings,ext_Names:s.ext_Names.slice()}}
function extName(t,type,i){ /* ExtBoolname etc.: an extended capability's name */
  if(type===BOOLEAN)return t.ext_Names[i-(t.num_Booleans-t.ext_Booleans)];
  if(type===NUMBER)return t.ext_Names[i-(t.num_Numbers-t.ext_Numbers)+t.ext_Booleans];
  return t.ext_Names[i-(t.num_Strings-t.ext_Strings)+t.ext_Booleans+t.ext_Numbers]}

function Compiler(io){
  /* io: out(s) err(s) text to the standard output and error (bytes as characters); readFile(path); writeFile; sysEntry(name) */
  var self=this;
  var G={source:null,termType:'',line:0,col:0,suppress:false,user_definable:true,strict_bsd:1,disable_period:false,syntax:0,tracing:0};
  this.G=G;
  function where(){var s='"'+(G.source!=null?G.source:'?')+'"';if(G.line>0)s+=', line '+G.line;if(G.col>0)s+=', col '+G.col;if(G.termType)s+=", terminal '"+G.termType+"'";return s+': '}
  function warning(m){if(G.suppress)return;io.err(where()+m+'\n')}
  function Abort(code){this.code=code}
  function err_abort(m){io.err(where()+m+'\n');throw new Abort(1)}
  function set_type(n){G.termType=n?String(n).slice(0,MAX_NAME_SIZE):''}
  this.warning=warning;this.Abort=Abort;this.set_type=set_type;this.err_abort=err_abort;
  function first_name(sp){var i=sp.indexOf('|');return (i<0?sp:sp.slice(0,i)).slice(0,MAX_NAME_SIZE)}
  this.first_name=first_name;
  function name_match(namelst,name,delim){
    var s=0;if(namelst==null)return false;
    while(s<namelst.length){var d=0;
      for(d=0;d<name.length;d++){if(namelst.charAt(s)!==name.charAt(d))break;s++}
      var found=false,code=true;
      for(;s<namelst.length;code=false,s++){if(delim.indexOf(namelst.charAt(s))>=0){found=true;break}}
      if(code&&d===name.length)return true;
      if(s++>=namelst.length)break}
    return false}
  this.name_match=name_match;

  /* ---------- the scanner (comp_scan.c) ---------- */
  var Sc={text:'',pos:0,buf:null,bp:0,feof:false,first_column:false,had_newline:false,separator:',',pushtype:-1,pushname:'',curr_file_pos:0,comment_start:0,comment_end:0,start_line:0,tok:{name:null,valnumber:0,valstring:null}};
  function reset_input(text){Sc.text=text;Sc.pos=0;Sc.buf=null;Sc.bp=0;Sc.feof=false;Sc.pushtype=-1;Sc.pushname='';Sc.curr_file_pos=0;G.line=0;G.col=0}
  function get_text(){ /* a line, as fgets reads it */
    if(Sc.pos>=Sc.text.length){Sc.feof=true;return ''}
    var k=Sc.text.indexOf('\n',Sc.pos),e=k<0?Sc.text.length:k+1,s=Sc.text.slice(Sc.pos,e);
    var z=s.indexOf('\0');if(z>=0)err_abort('This is not a text-file');
    Sc.pos=e;if(k<0)Sc.feof=true;return s}
  function bufAt(i){return Sc.buf===null?'':Sc.buf.charAt(i)}
  function next_char(){
    if(Sc.buf===null||Sc.bp>=Sc.buf.length){
      var result;
      do{
        var used=0,start=false;result='';Sc.buf=null;
        do{
          if(used===0)Sc.curr_file_pos=Sc.pos;
          var t=get_text();
          if(t.length){result+=t;start=true;
            if(used===0){var m=result.length>=2?(result.charCodeAt(0)|result.charCodeAt(1)<<8):0;if(G.line===0&&(m===0x11a||m===0x21e))err_abort('This is a compiled terminal description, not a source');
              G.line++;G.col=0}}
          else if(used!==0)result+='\n';
          if(!start)return EOF;
          Sc.buf=result;used=result.length;if(used===0)return EOF;Sc.bp=0;
          while(iswhite(Sc.buf.charAt(Sc.bp))){if(Sc.buf.charAt(Sc.bp)==='\t')G.col=(G.col|7)+1;else G.col++;Sc.bp++}
          if(Sc.buf.length-Sc.bp>1&&Sc.buf.slice(-2)==='\r\n'){result=result.slice(0,-2)+'\n';Sc.buf=result}
        }while(Sc.buf.charAt(Sc.buf.length-1)!=='\n');
      }while(result.charAt(0)==='#');
    }else if(Sc.buf.charAt(Sc.bp)==='\t')G.col=G.col|7;
    Sc.first_column=(Sc.bp===0);if(Sc.first_column)Sc.had_newline=false;
    G.col++;return Sc.buf.charAt(Sc.bp++)}
  function push_back(c){Sc.bp--;G.col--}
  function stream_pos(){return Sc.pos}
  function end_of_stream(){return Sc.feof&&(Sc.buf===null||Sc.bp>=Sc.buf.length)}
  function eat_escaped_newline(ch){if(ch==='\\'){while((ch=next_char())==='\n'||iswhite(ch));}return ch}
  function last_char(from_end){var b=Sc.buf.slice(Sc.bp),len=b.length;while(len--){if(!isspace(b.charAt(len))){if(from_end<=len)return b.charAt(len-from_end);break}}return ''}
  var AGAIN={};
  function get_token(silent){var t;while((t=token1(silent))===AGAIN);return t} /* a commented-out (dotted) one: the next, as often as they come */
  function token1(silent){
    var ch,tok='',dot_flag=false,type;
    if(Sc.pushtype!==-1){var rv=Sc.pushtype;set_type(Sc.pushname);Sc.pushtype=-1;Sc.pushname='';return rv}
    if(end_of_stream()){return EOF}
    for(;;){ /* start_token */
      var token_start=stream_pos();
      while((ch=next_char())==='\n'||iswhite(ch)){if(ch==='\n')Sc.had_newline=true}
      ch=eat_escaped_newline(ch);Sc.tok.valstring=null;
      if(ch===EOF){type=EOF;break}
      if(Sc.separator===':'&&ch===':')ch=next_char();
      if(ch==='.'&&!G.disable_period){dot_flag=true;while((ch=next_char())==='.'||iswhite(ch));}
      if(ch===EOF){type=EOF;break}
      if(!isalnum(ch)&&!(ch==='.'&&G.disable_period)&&'@%&*!#'.indexOf(ch)<0){
        if(!silent)warning("Illegal character (expected alphanumeric or @%&*!#) - '"+unctrl(ch.charCodeAt(0))+"'");
        panic_mode(Sc.separator);continue}
      tok=ch;
      if(Sc.first_column){
        Sc.comment_start=token_start;Sc.comment_end=Sc.curr_file_pos;Sc.start_line=G.line;
        G.syntax=ERR;var after_name=-1,after_list=-1;
        while((ch=next_char())!=='\n'){
          if(ch===EOF)err_abort('Premature EOF');
          else if(ch==='|'){after_list=tok.length;if(after_name<0)after_name=tok.length}
          else if(ch===':'&&last_char(0)!==','){G.syntax=1;Sc.separator=':';break}
          else if(ch===','){G.syntax=0;Sc.separator=',';
            if(after_name<0)break;
            var c0=last_char(0),c1=last_char(1);
            if(c1!==':'&&c0!=='\\'&&c0!==':'){
              var capability=false,s=Sc.bp;while(isspace(Sc.buf.charAt(s)))++s;
              if(/[a-z]/.test(Sc.buf.charAt(s))){var nm0=s;while(isalnum(Sc.buf.charAt(s)))++s;
                var cs=Sc.buf.charAt(s);if(cs==='#'||cs==='='||cs==='@')capability=true;
                else if(cs===','){if(find_entry(Sc.buf.slice(nm0,s),false))capability=true}}
              if(capability)break}
          }else ch=eat_escaped_newline(ch);
          if(tok.length<32768-2)tok+=ch;else break}
        if(G.syntax===ERR){G.syntax=1;Sc.separator=':'}
        else if(G.syntax===0){tok=tok.replace(/[ \t,]+$/,'');if(!tok.length)tok=''} /* throw away trailing /, *$/ */
        if(after_name>=0)set_type(tok.slice(0,after_name));
        if(after_list>=0){
          if(!silent){if(after_list>=tok.length||after_list+1>=tok.length||tok.charAt(after_list+1)==='|')warning('empty longname field');
            else if(tok.slice(after_list).indexOf(' ')<0)warning('older tic versions may treat the description field as an alias')}
        }else after_list=tok.length;
        for(var q=0;q<after_list;q++){var cq=tok.charAt(q);
          if(isspace(cq)){if(!silent)warning('whitespace in name or alias field');break}
          else if(cq==='/'){if(!silent)warning("slashes aren't allowed in names or aliases");break}
          else if('$[]!*?'.indexOf(cq)>=0){if(!silent)warning("dubious character `"+cq+"' in name or alias field");break}}
        Sc.tok.name=tok;type=NAMES;
      }else{
        if(Sc.had_newline&&G.syntax===1){warning('Missing backslash before newline');Sc.had_newline=false}
        while((ch=next_char())!==EOF){
          if(!isalnum(ch)){if(G.syntax===0){if(ch!=='_')break}else{if(ch!==';')break}}
          if(tok.length<32768-2)tok+=ch;else{ch=EOF;break}}
        switch(ch){
        case ',':case ':':
          if(ch!==Sc.separator)err_abort('Separator inconsistent with syntax');
          Sc.tok.name=tok;type=BOOLEAN;break;
        case '@':
          if((ch=next_char())!==Sc.separator&&!silent)warning("Missing separator after `"+tok+"', have "+(ch===EOF?'^@':unctrl(ch.charCodeAt(0))));
          Sc.tok.name=tok;type=CANCEL;break;
        case '#':
          var numbuf='';while(isalnum(ch=next_char())){numbuf+=ch;if(numbuf.length>=79)break}
          var r=strtol0(numbuf),number=r.v;
          if(!silent){
            if(r.len===0)warning("no value given for `"+tok+"'");
            if(r.len!==numbuf.length||ch!==Sc.separator)warning("Missing separator for `"+tok+"'");
            if(number<0)warning("value of `"+tok+"' cannot be negative");
            if(number>2147483647){warning("limiting value of `"+tok+"' from 0x"+number.toString(16)+" to 0x7fffffff");number=2147483647}}
          Sc.tok.name=tok;Sc.tok.valnumber=number;type=NUMBER;break;
        case '=':
          var ts=trans_string();
          if(!silent&&ts.c!==Sc.separator)warning('Missing separator');
          Sc.tok.name=tok;Sc.tok.valstring=ts.s;type=STRING;break;
        case EOF:type=EOF;break;
        default:type=UNDEF;if(!silent)warning("Illegal character - '"+unctrl(ch.charCodeAt(0))+"'");
        }
      }
      break;
    }
    if(dot_flag===true)return AGAIN;
    return type}
  function trans_string(){
    var o='',count=0,c,last_ch='',ignored=false,long_warning=false;
    while((c=next_char())!==Sc.separator&&c!==EOF){
      if(o.length>=32768-1){if(c!==EOF){while((c=next_char())!==Sc.separator&&c!==EOF);}break}
      if(G.syntax===1&&c==='\n')break;
      if(c==='^'&&last_ch!=='%'){
        c=next_char();if(c===EOF)err_abort('Premature EOF');
        var cc=c.charCodeAt(0);if(!(cc<128&&isprintC(cc)))warning("Illegal ^ character - '"+unctrl(cc)+"'");
        if(c==='?'&&G.syntax!==1)o+='\x7f';else{cc&=31;if(cc===0)cc=128;o+=String.fromCharCode(cc)}
      }else if(c==='\\'){
        var strict_bsd=(G.syntax===1&&G.strict_bsd);
        c=next_char();if(c===EOF)err_abort('Premature EOF');
        if(isoctal(c)||(strict_bsd&&isdigit(c))){
          var number=c.charCodeAt(0)-48;
          for(var i=0;i<2;i++){c=next_char();if(c===EOF)err_abort('Premature EOF');
            if(!isoctal(c)){if(isdigit(c)){if(!strict_bsd)warning("Non-octal digit `"+c+"' in \\ sequence")}else{push_back(c);break}}
            number=number*8+c.charCodeAt(0)-48}
          number&=255;if(number===0&&!strict_bsd)number=128;o+=String.fromCharCode(number);
        }else{
          switch(c){
          case 'E':o+='\x1b';break;case 'n':o+='\n';break;case 'r':o+='\r';break;case 'b':o+='\b';break;case 'f':o+='\f';break;case 't':o+='\t';break;
          case '\\':o+='\\';break;case '^':o+='^';break;case ',':o+=',';break;
          case '\n':continue;
          default:
            if(G.syntax===0||!G.strict_bsd){switch(c){case 'a':c='\x07';break;case 'e':c='\x1b';break;case 'l':c='\n';break;case 's':c=' ';break;case ':':c=':';break;
              default:warning("Illegal character '"+unctrl(c.charCodeAt(0))+"' in \\ sequence")}}
            o+=c;break;
          case '|':o+=c}
        }
      }else if(c==='\n'&&G.syntax===0)ignored=true;
      else o+=c;
      if(!ignored){if(G.col<=1){push_back(c);c='\n';break}last_ch=c;count++}
      ignored=false;
      if(count>MAXCAPLEN&&!long_warning){warning('Very long string found.  Missing separator?');long_warning=true}
    }
    return {s:o,c:c}}
  function push_token(cls){Sc.pushtype=cls;Sc.pushname=G.termType}
  function panic_mode(ch){for(;;){var c=next_char();if(c===ch||c===EOF)return}}

  /* ---------- the parser (parse_entry.c) ---------- */
  function extend_names(t,name,token_type){
    var offset=0,tindex,first,last,n,found=false;
    switch(token_type){
    case BOOLEAN:first=0;last=t.ext_Booleans;offset=t.ext_Booleans;tindex=t.num_Booleans;break;
    case NUMBER:first=t.ext_Booleans;last=t.ext_Numbers+first;offset=t.ext_Booleans+t.ext_Numbers;tindex=t.num_Numbers;break;
    case STRING:first=t.ext_Booleans+t.ext_Numbers;last=t.ext_Strings+first;offset=t.ext_Booleans+t.ext_Numbers+t.ext_Strings;tindex=t.num_Strings;break;
    case CANCEL:
      for(n=0;n<t.ext_Names.length;n++)if(t.ext_Names[n]===name){
        if(n>t.ext_Booleans+t.ext_Numbers)token_type=STRING;else if(n>t.ext_Booleans)token_type=NUMBER;else token_type=BOOLEAN;
        return extend_names(t,name,token_type)}
      return extend_names(t,name,STRING);
    default:return null}
    for(n=first;n<last;n++){var cmp=cmpC(t.ext_Names[n],name);if(cmp===0)found=true;
      if(cmp>=0){offset=n;tindex=n-first;tindex+=token_type===BOOLEAN?BOOLCOUNT:token_type===NUMBER?NUMCOUNT:STRCOUNT;break}}
    if(!found){
      if(token_type===BOOLEAN){t.ext_Booleans++;t.num_Booleans++;t.Booleans.splice(tindex,0,0)}
      else if(token_type===NUMBER){t.ext_Numbers++;t.num_Numbers++;t.Numbers.splice(tindex,0,ABSENT_NUMERIC)}
      else{t.ext_Strings++;t.num_Strings++;t.Strings.splice(tindex,0,null)}
      t.ext_Names.splice(offset,0,name)}
    return {type:token_type,index:tindex,ext:true}}
  var USER={};CAPS.user.forEach(function(u){(USER[u[0]]=USER[u[0]]||[]).push(u[1])});
  function expected_type(name,token_type,silent){
    var e=USER[name];if(!e||token_type===CANCEL)return true;
    var have=['bool','num','str'][token_type];if(e.indexOf(have)>=0)return true;
    var ts=e.indexOf('bool')>=0?'boolean':e.indexOf('num')>=0?'number':e.indexOf('str')>=0?'string':'unknown';
    if(!silent)warning('expected '+ts+'-type for '+name+', have '+['boolean','number','string'][token_type]);return false}
  function valid_entryname(name){var first=true;for(var i=0;i<name.length;i++){var ch=name.charCodeAt(i);
    if(ch<=32||ch>126||'/\\|=,:'.indexOf(name.charAt(i))>=0)return false;if(!first&&'#@'.indexOf(name.charAt(i))>=0)return false;first=false}return true}
  function lookup_fullname(find){var st=[[BOOLEAN,'b'],[STRING,'s'],[NUMBER,'n']];for(var k=0;k<3;k++){var i=fnames[st[k][1]].indexOf(find);if(i>=0)return {type:st[k][0],index:i}}return null}
  function aliasFor(termcap,name){var L=CAPS.alias[termcap?'cap':'info'];for(var i=0;i<L.length;i++)if(L[i][0]===name)return L[i];return null}
  function parse_entry(literal,silent){
    var token_type=get_token(silent),bad_tc_usage=false;
    if(token_type===EOF)return null;
    if(token_type!==NAMES)err_abort('Entry does not start with terminal names in column one');
    var ep={tterm:newTerm(),cstart:Sc.comment_start,cend:Sc.comment_end,startline:Sc.start_line,uses:[],nuses:0};
    var ptr=Sc.tok.name;
    if(G.syntax===1&&!G.user_definable){var ok=function(c){return c&&isgraphC(c.charCodeAt(0))&&c!=='|'};if(ok(ptr.charAt(0))&&ok(ptr.charAt(1))&&ptr.charAt(2)==='|')ptr=ptr.slice(3)}
    ep.tterm.term_names=ptr;
    var name=first_name(ptr);if(!valid_entryname(name)){warning('invalid entry name "'+name+'"');name='invalid'}
    set_type(name);
    var base=0,bar;while((bar=ptr.indexOf('|',base))>=0){if(bar-base>MAX_ALIAS)warning((base===0?'primary name':'alias')+' `'+ptr.slice(base,bar)+"' may be too long");base=bar+1}
    function BAD_TC(){if(!bad_tc_usage){bad_tc_usage=true;warning('Legacy termcap allows only a trailing tc= clause')}}
    for(token_type=get_token(silent);token_type!==EOF&&token_type!==NAMES;token_type=get_token(silent)){
      var tn=Sc.tok.name,is_use=tn==='use',is_tc=!is_use&&tn==='tc';
      if(is_use||is_tc){
        var vs=Sc.tok.valstring;
        if(!VALID(vs)||vs===''){warning('missing name for use-clause');continue}
        else if(!valid_entryname(vs)){warning('invalid name for use-clause "'+vs+'"');continue}
        else if(ep.nuses>=32){warning('too many use-clauses, ignored "'+vs+'"');continue}
        else if(ep.nuses>=16)warning('possibly too many use-clauses ('+ep.nuses+' vs 16), "'+vs+'"');
        ep.uses.push({name:vs,line:G.line,link:null});ep.nuses++;if(ep.nuses>1&&is_tc)BAD_TC();
        continue}
      var e=find_entry(tn,G.syntax===1);
      if(!e){
        if(G.syntax===1){if(ep.nuses!==0)BAD_TC();
          var ap=aliasFor(true,tn);
          if(ap){if(ap[1]===null){warning(ap[0]+' ('+ap[2]+' termcap extension) ignored');continue}
            e=find_entry(ap[1],true);if(e&&!silent)warning(ap[0]+' ('+ap[2]+' termcap extension) aliased to '+ap[1])}
        }else{
          var ap2=aliasFor(false,tn);
          if(ap2){if(ap2[1]===null){warning(ap2[0]+' ('+ap2[2]+' terminfo extension) ignored');continue}
            e=find_entry(ap2[1],false);if(e&&!silent)warning(ap2[0]+' ('+ap2[2]+' terminfo extension) aliased to '+ap2[1])}
          if(!e)e=lookup_fullname(tn)}
      }
      if(!e&&G.user_definable){
        if(expected_type(tn,token_type,silent)){e=extend_names(ep.tterm,tn,token_type);if(e&&G.tracing>=1)warning("extended capability '"+tn+"'")}
        else continue}
      if(!e){if(!silent)warning("unknown capability '"+tn+"'");continue}
      if(token_type===CANCEL){if(tn==='ma')e=find_type_entry('ma',NUMBER,G.syntax!==0)}
      else if(e.type!==token_type){
        if(token_type===NUMBER&&tn==='ma')e=find_type_entry('ma',NUMBER,G.syntax!==0);
        else if(token_type===STRING&&tn==='MT')e=find_type_entry('MT',STRING,G.syntax!==0);
        else if(token_type===BOOLEAN&&e.type===STRING)token_type=STRING;
        else{if(!silent)warning('wrong type used for '+(e.type===BOOLEAN?'boolean':e.type===STRING?'string':e.type===NUMBER?'numeric':'unknown')+" capability '"+tn+"'");continue}}
      switch(token_type){
      case CANCEL:
        if(e.type===BOOLEAN)ep.tterm.Booleans[e.index]=CANCELLED_BOOLEAN;else if(e.type===NUMBER)ep.tterm.Numbers[e.index]=CANCELLED_NUMERIC;else ep.tterm.Strings[e.index]=CAN;break;
      case BOOLEAN:ep.tterm.Booleans[e.index]=1;break;
      case NUMBER:ep.tterm.Numbers[e.index]=Sc.tok.valnumber>2147483647?2147483647:Sc.tok.valnumber;break;
      case STRING:
        var p=Sc.tok.valstring;
        if(G.syntax===1){var n=e.index;p=self.captoinfo(tn,p,n<parametrized.length?parametrized[n]:0)}
        ep.tterm.Strings[e.index]=p;break;
      default:if(!silent)warning('unknown token type');panic_mode(G.syntax===1?':':',');continue}
    }
    push_token(token_type);set_type(first_name(ep.tterm.term_names));
    if(!literal){
      if(G.syntax===1){var has_base=false;
        if(ep.tterm.term_names.indexOf('+')>=0)has_base=true;
        else for(var u=0;u<ep.nuses;u++)if(ep.uses[u].name!=null&&ep.uses[u].name.indexOf('+')<0)has_base=true;
        postprocess_termcap(ep.tterm,has_base)}
      else postprocess_terminfo(ep.tterm)}
    return ep}
  function capcmp(s,t){
    var ok_s=VALID(s),ok_t=VALID(t);
    if(ok_s&&ok_t){var i=0,j=0;
      for(;;){
        if(s.charAt(i)==='$'&&s.charAt(i+1)==='<'){for(i+=2;;i++){if(!(isdigit(s.charAt(i))||'.*/>'.indexOf(s.charAt(i))>=0&&s.charAt(i)!==''))break}}
        if(t.charAt(j)==='$'&&t.charAt(j+1)==='<'){for(j+=2;;j++){if(!(isdigit(t.charAt(j))||'.*/>'.indexOf(t.charAt(j))>=0&&t.charAt(j)!==''))break}}
        if(i>=s.length&&j>=t.length)return 0;
        if(s.charAt(i)!==t.charAt(j))return (t.charCodeAt(j)||0)-(s.charCodeAt(i)||0);
        i++;j++}}
    else if(ok_s||ok_t)return 1;
    return 0}
  function PRESENT(s){return VALID(s)} function WANTED(s){return s===null}
  function append_acs0(dst,code,src,off){if(src!=null&&VALID(src)&&off<src.length)return dst+String.fromCharCode(code)+src.charAt(off);return dst}
  function append_acs(dst,code,src){if(VALID(src)&&src.length===1)return append_acs0(dst,code,src,0);return dst}
  var KO=[['al','kil1'],['bt','kcbt'],['cd','ked'],['ce','kel'],['cl','kclr'],['ct','tbc'],['dc','kdch1'],['dl','kdl1'],['do','kcud1'],['ei','krmir'],['ho','khome'],['ic','kich1'],['im','kIC'],['le','kcub1'],['nd','kcuf1'],['nl','kent'],['st','khts'],['ta',''],['up','kcuu1']];
  function postprocess_termcap(tp,has_base){
    var St=tp.Strings,Bo=tp.Booleans,Nu=tp.Numbers;
    if(!has_base){
      if(WANTED(St[I.is3])&&PRESENT(St[I.OTi2]))St[I.is3]=St[I.OTi2];
      if(WANTED(St[I.rs2])&&PRESENT(St[I.OTrs]))St[I.rs2]=St[I.OTrs];
      if(WANTED(St[I.cr])){St[I.cr]=Nu[IN.OTdC]>0?'\r$<'+Nu[IN.OTdC]+'>':'\r'}
      if(WANTED(St[I.cub1])){if(Nu[IN.OTdB]>0)St[I.cub1]='\b$<'+Nu[IN.OTdB]+'>';else if(Bo[IB.OTbs]===1)St[I.cub1]='\b';else if(PRESENT(St[I.OTbc]))St[I.cub1]=St[I.OTbc]}
      if(WANTED(St[I.cud1])){if(PRESENT(St[I.OTnl]))St[I.cud1]=St[I.OTnl];else if(Bo[IB.OTNL]!==1){St[I.cud1]=Nu[IN.OTdN]>0?'\n$<'+Nu[IN.OTdN]+'>':'\n'}}
      if(WANTED(St[I.ind])&&Bo[IB.OTns]!==1){if(PRESENT(St[I.OTnl]))St[I.cud1]=St[I.OTnl];else if(Bo[IB.OTNL]!==1){St[I.ind]=Nu[IN.OTdN]>0?'\n$<'+Nu[IN.OTdN]+'>':'\n'}}
      if(WANTED(St[I.nel])){
        if(Bo[IB.OTNL]===1){St[I.nel]=Nu[IN.OTdN]>0?'\n$<'+Nu[IN.OTdN]+'>':'\n'}
        else if(PRESENT(St[I.cr])&&PRESENT(St[I.ind]))St[I.nel]=St[I.cr]+St[I.ind];
        else if(PRESENT(St[I.cr])&&PRESENT(St[I.cud1]))St[I.nel]=St[I.cr]+St[I.cud1]}
    }
    if(!has_base){
      if(Bo[IB.OTxr]===1||Bo[IB.OTnc]===1)St[I.cr]=null;
      if(WANTED(St[I.ht])){St[I.ht]=Nu[IN.OTdT]>0?'\t$<'+Nu[IN.OTdT]+'>':'\t'}
      if(Nu[IN.it]===ABSENT_NUMERIC&&Bo[IB.OTpt]===1)Nu[IN.it]=8;
      if(WANTED(St[I.bel]))St[I.bel]='\x07'}
    if(Bo[IB.OTpt]===1){
      if(Nu[IN.it]!==8&&Nu[IN.it]!==ABSENT_NUMERIC)warning('hardware tabs with a width other than 8: '+Nu[IN.it]);
      else{if(PRESENT(St[I.ht])&&capcmp(St[I.ht],'\t'))warning('hardware tabs with a non-^I tab string '+visbuf(St[I.ht]));
        else{if(WANTED(St[I.ht]))St[I.ht]='\t';Nu[IN.it]=8}}}
    if(PRESENT(St[I.OTko])){
      var ko=St[I.OTko],dp=ko.indexOf('i'),foundim=dp>=0&&ko.charAt(dp+1)==='m',base=0,cp;
      while((cp=ko.indexOf(',',base))>=0){
        var item=ko.slice(base,cp),ap=null;base=cp+1;
        for(var n=0;n<KO.length;n++)if(KO[n][0]===item){ap=KO[n];break}
        if(!ap){warning("unknown capability `"+item+"' in ko string");continue}
        else if(ap[1]==='')continue;
        var from=find_entry(ap[0],true),to=find_entry(ap[1],false);
        if(WANTED(St[from.index])){warning('no value for ko capability '+ap[0]);continue}
        if(St[to.index]!==null){var s1=St[from.index],t1=St[to.index];if(VALID(s1)&&VALID(t1)&&s1!==t1)warning(ap[1]+' ('+ap[0]+') already has an explicit value '+t1+', ignoring ko');continue}
        var bp=St[from.index];
        if(VALID(bp)){var o='';for(var q=0;q<bp.length;q++){if(bp.charAt(q)==='$'&&bp.charAt(q+1)==='<'){while(q<bp.length&&bp.charAt(q)!=='>')++q}else o+=bp.charAt(q)}St[to.index]=o}
        else St[to.index]=bp}
      if(foundim&&WANTED(St[I.kich1])&&PRESENT(St[I.kIC])){St[I.kich1]=St[I.kIC];St[I.kIC]=null}
    }
    if(!has_base){if(!Bo[IB.hc]||Bo[IB.hc]<0&&false){if(WANTED(St[I.kbs]))St[I.kbs]='\b';if(WANTED(St[I.kcub1]))St[I.kcub1]='\b';if(WANTED(St[I.kcud1]))St[I.kcud1]='\n'}}
    if(['OTG2','OTG3','OTG1','OTG4','OTGR','OTGL','OTGU','OTGD','OTGH','OTGV','OTGC'].some(function(k){return PRESENT(St[I[k]])})){
      var b2=VALID(St[I.acsc])?St[I.acsc]:'';
      b2=append_acs(b2,106,St[I.OTG4]);b2=append_acs(b2,107,St[I.OTG1]);b2=append_acs(b2,108,St[I.OTG2]);b2=append_acs(b2,109,St[I.OTG3]);b2=append_acs(b2,110,St[I.OTGC]);
      b2=append_acs(b2,113,St[I.OTGH]);b2=append_acs(b2,116,St[I.OTGR]);b2=append_acs(b2,117,St[I.OTGL]);b2=append_acs(b2,118,St[I.OTGU]);b2=append_acs(b2,119,St[I.OTGD]);b2=append_acs(b2,120,St[I.OTGV]);
      if(b2.length){St[I.acsc]=b2;warning('acsc string synthesized from XENIX capabilities')}
    }else if(St[I.acsc]===null&&PRESENT(St[I.smacs])&&PRESENT(St[I.rmacs]))St[I.acsc]=VT_ACSC;
  }
  function postprocess_terminfo(tp){
    var St=tp.Strings;
    if(PRESENT(St[I.box1])){var b=VALID(St[I.acsc])?St[I.acsc]:'',x=St[I.box1];
      [[108,0],[113,1],[107,2],[120,3],[106,4],[109,5],[119,6],[117,7],[118,8],[116,9],[110,10]].forEach(function(p){b=append_acs0(b,p[0],x,p[1])});
      if(b.length){St[I.acsc]=b;warning('acsc string synthesized from AIX capabilities');St[I.box1]=null}}
  }
  function visbuf(s){var o='"';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);
      if(c==34||c==92)o+='\\'+s.charAt(i);else if(c===27)o+='\\E';else if(c===10)o+='\\n';else if(c===13)o+='\\r';else if(c===8)o+='\\b';else if(c===9)o+='\\t';else if(c===12)o+='\\f';
      else if(c<32)o+='\\^'+String.fromCharCode(c+64);else if(c===127)o+='\\^?';else if(c>127)o+='\\'+oct3(c);else o+=s.charAt(i)}return o+'"'}

  /* ---------- captoinfo.c ---------- */
  this.captoinfo=function(cap,s,parameterized){
    var stack=[],onstack=0,seenm=0,seenn=0,seenr=0,param=1,dp='',i=0,capstart=-1;
    function push(){if(stack.length>=16)warning('string too complex to convert');else stack.push(onstack)}
    function pop(){if(stack.length===0){if(onstack===0)warning("I'm confused");else onstack=0}else onstack=stack.pop();param++}
    function cvtchar(k){
      var c=0,len,ch=s.charAt(k);
      switch(ch){
      case '\\':
        var d=s.charAt(++k);
        switch(d){
        case "'":case '$':case '\\':case '%':c=d.charCodeAt(0);len=2;break;
        case '':c=92;len=1;break;
        case '0':case '1':case '2':case '3':len=1;while(isdigit(s.charAt(k))){c=(8*c+(s.charCodeAt(k++)-48))&255;len++}break;
        default:c=d.charCodeAt(0);len=c!==0?2:1;break}
        break;
      case '^':len=2;var x=s.charAt(++k);c=x?x.charCodeAt(0):0;if(c===63)c=127;else if(c===0)len=1;else c&=31;break;
      default:c=ch?ch.charCodeAt(0):0;len=c!==0?1:0}
      if(isgraphC(c)&&c!==44&&c!==39&&c!==92&&c!==58)dp+="%'"+String.fromCharCode(c)+"'";
      else if(c!==0){dp+='%{';if(c>99)dp+=String.fromCharCode(Math.floor(c/100)+48);if(c>9)dp+=String.fromCharCode(Math.floor(c/10)%10+48);dp+=String.fromCharCode(c%10+48)+'}'}
      return len}
    function getparam(parameter,n){
      if(seenr){if(parameter===1)parameter=2;else if(parameter===2)parameter=1}
      for(var nn=0;nn<n;++nn)dp+='%p'+String.fromCharCode(48+parameter);
      if(onstack===parameter){if(n>1){warning('string may not be optimal');dp+='%Pa';while(n-->0)dp+='%ga'}return}
      if(onstack!==0)push();
      onstack=parameter;
      if(seenn&&parameter<3)dp+='%{96}%^';
      if(seenm&&parameter<3)dp+='%{127}%^'}
    if(s==null)s='';
    if(parameterized>=0&&isdigit(s.charAt(0)))for(capstart=0;i<s.length;i++)if(!(isdigit(s.charAt(i))||s.charAt(i)==='*'||s.charAt(i)==='.'))break;
    while(i<s.length){
      if(s.charAt(i)==='%'){i++;
        if(parameterized<1){dp+='%';continue}
        var c=s.charAt(i++);
        switch(c){
        case '%':dp+='%%';break;
        case 'r':if(seenr++===1)warning('saw %r twice in '+cap);break;
        case 'm':if(seenm++===1)warning('saw %m twice in '+cap);break;
        case 'n':if(seenn++===1)warning('saw %n twice in '+cap);break;
        case 'i':dp+='%i';break;
        case '6':case 'B':getparam(param,1);dp+='%{10}%/%{16}%*';getparam(param,1);dp+='%{10}%m%+';break;
        case '8':case 'D':getparam(param,2);dp+='%{2}%*%-';break;
        case '>':
          if(s.charAt(i)&&s.charAt(i+1)){getparam(param,2);dp+='%?';i+=cvtchar(i);dp+='%>%t';i+=cvtchar(i);dp+='%+%;'}
          else{warning('expected two characters after %>');dp+='%>'}break;
        case 'a':
          var a0=s.charAt(i);
          if('=+-*/'.indexOf(a0)>=0&&a0!==''&&(s.charAt(i+1)==='p'||s.charAt(i+1)==='c')&&s.charAt(i+2)!==''){
            var l=2;if(a0!=='=')getparam(param,1);
            if(s.charAt(i+1)==='p'){getparam(param+s.charCodeAt(i+2)-64,1);if(param!==onstack){pop();param--}l++}
            else l+=cvtchar(i+2);
            switch(a0){case '+':dp+='%+';break;case '-':dp+='%-';break;case '*':dp+='%*';break;case '/':dp+='%/';break;
              case '=':if(seenr){if(param===1)onstack=2;else if(param===2)onstack=1;else onstack=param}else onstack=param;break}
            i+=l;break}
          getparam(param,1);i+=cvtchar(i);dp+='%+';break;
        case '+':getparam(param,1);i+=cvtchar(i);dp+='%+%c';pop();break;
        case 's':getparam(param,1);dp+='%s';pop();break;
        case '-':i+=cvtchar(i);getparam(param,1);dp+='%-%c';pop();break;
        case '.':getparam(param,1);dp+='%c';pop();break;
        case '0':if(s.charAt(i)==='3'){++i;getparam(param,1);dp+='%3d';pop();break}if(s.charAt(i)==='2'){++i;getparam(param,1);dp+='%2d';pop();break}
          dp+='%';i--;warning('unknown % code '+unctrl(s.charCodeAt(i)||0)+' ('+(s.charCodeAt(i)?'0x'+s.charCodeAt(i).toString(16):'0')+') in '+cap);break;
        case '2':getparam(param,1);dp+='%2d';pop();break;
        case '3':getparam(param,1);dp+='%3d';pop();break;
        case 'd':getparam(param,1);dp+='%d';pop();break;
        case 'f':param++;break;
        case 'b':param--;break;
        case '\\':dp+='%\\';break;
        default:dp+='%';i--;warning('unknown % code '+unctrl(s.charCodeAt(i)||0)+' ('+(s.charCodeAt(i)?'0x'+s.charCodeAt(i).toString(16):'0')+') in '+cap);break}
      }else dp+=s.charAt(i++);
    }
    if(capstart>=0){dp+='$<';for(var k=capstart;k<s.length;k++)if(isdigit(s.charAt(k))||s.charAt(k)==='*'||s.charAt(k)==='.')dp+=s.charAt(k);else break;dp+='/>'}
    return dp};
  function save_tc_char(c1){
    if(c1<128&&isprintC(c1)){return (c1===58||c1===92?'\\':'')+String.fromCharCode(c1)}
    if(c1===(c1&31))return unctrl(c1);return '\\'+oct3(c1)}
  function save_tc_inequality(c1,c2){return '%>'+save_tc_char(c1)+save_tc_char(c2)}
  this.infotocap=function(cap,str,parameterized){
    var seenone=0,seentwo=0,saw_m=0,saw_n=0,trimmed=-1,buf='',syntax_error=false,myfix=0,fixups=[],k,len;
    var p=str.length-1;
    if(p>0&&str.charAt(p)==='>'){
      if(p>1&&str.charAt(--p)==='/')--p;
      while(isdigit(str.charAt(p))||str.charAt(p)==='.'||str.charAt(p)==='*')p--;
      if(p>0&&str.charAt(p)==='<'&&str.charAt(--p)==='$')trimmed=p;
      p+=2;
      while(isdigit(str.charAt(p))||str.charAt(p)==='.'||str.charAt(p)==='*')buf+=str.charAt(p++)}
    var i=0;
    for(;!syntax_error&&i<str.length&&(trimmed<0||i<trimmed);i++){
      var c=str.charAt(i),c1,c2,ch1='',ch2='';
      if(c==='^'){
        if(i+1>=str.length||i+1===trimmed){buf+='\\136';++i}
        else if(str.charAt(i+1)==='?'){buf+='\\177';++i}
        else{buf+=str.charAt(i++);buf+=str.charAt(i)}
      }else if(c===':'){buf+='\\072'}
      else if(c==='\\'){
        if(i+1>=str.length||i+1===trimmed){buf+='\\134';++i}
        else if(str.charAt(i+1)==='^'){buf+='\\136';++i}
        else if(str.charAt(i+1)===','){buf+=str.charAt(++i)}
        else{
          buf+=str.charAt(i++);var xx1=str.charAt(i);
          if(G.strict_bsd){
            if(isoctal(xx1)){
              var pad=0,xx2,fix=0;
              if(!isoctal(str.charAt(i+1)))pad=2;else if(str.charAt(i+1)&&!isoctal(str.charAt(i+2)))pad=1;
              if(xx1==='0'&&(pad===2||str.charAt(i+1)==='0')&&(pad>=1||str.charAt(i+2)==='0'))xx2='2';else{xx2='0';pad=0}
              if(myfix<MAX_TC_FIXUPS){fix=3-pad;fixups[myfix]={ch:0,offset:buf.length-1}}
              while(pad-->0){buf+=xx2;if(myfix<MAX_TC_FIXUPS){fixups[myfix].ch<<=3;fixups[myfix].ch|=(xx2.charCodeAt(0)-48)}xx2='0'}
              if(myfix<MAX_TC_FIXUPS){for(var n=0;n<fix;++n){fixups[myfix].ch<<=3;fixups[myfix].ch|=(str.charCodeAt(i+n)-48)}if(fixups[myfix].ch<32)++myfix}
            }else if('E\\nrtbf'.indexOf(xx1)<0||xx1===''){
              switch(xx1){case 'e':xx1='E';break;case 'l':xx1='n';break;case 's':buf+='04';xx1='0';break;case ':':buf+='07';xx1='2';break;
                default:var o=oct3(xx1.charCodeAt(0)||0);buf+=o.charAt(0)+o.charAt(1);xx1=o.charAt(2);break}
            }
          }else{
            if(myfix<MAX_TC_FIXUPS&&isoctal(xx1)){var will_fix=true;fixups[myfix]={ch:0,offset:buf.length-1};
              for(var n2=0;n2<3;++n2){if(isoctal(str.charAt(i+n2)))fixups[myfix].ch=(fixups[myfix].ch<<3)|(str.charCodeAt(i+n2)-48);else{will_fix=false;break}}
              if(will_fix&&fixups[myfix].ch<32)++myfix}
          }
          buf+=xx1;
        }
      }else if(c==='$'&&str.charAt(i+1)==='<'){
        i+=2;while(isdigit(str.charAt(i))||'.*/>'.indexOf(str.charAt(i))>=0&&str.charAt(i)!=='')i++;--i;
      }else if((k=sscanf(str.slice(i),"[%%?%%p1%%{8}%%<%%t%d%%p1%%d%%e%%p1%%{16}%%<%%t%d%%p1%%{8}%%-%%d%%e%d;5;%%p1%%d%%;m")).length===3&&(k[0]===4&&k[1]===10&&k[2]===48||k[0]===3&&k[1]===9&&k[2]===38)){
        var e=str.indexOf(';m',i);if(e<0)break;i=e+1;buf+=k[2]===48?'[48;5;%dm':'[38;5;%dm';
      }else if(c==='%'&&str.charAt(i+1)==='%'){buf+='%%';++i}
      else if(c!=='%'||parameterized<1){buf+=c}
      else if((k=sscanf(str.slice(i),'%%?%%{%d}%%>%%t%%{%d}%%+%%;')).length===2){i=str.indexOf(';',i);buf+=save_tc_inequality(k[0],k[1])}
      else if((k=sscanf(str.slice(i),"%%?%%{%d}%%>%%t%%'%c'%%+%%;")).length===2){i=str.indexOf(';',i);buf+=save_tc_inequality(k[0],k[1].charCodeAt(0))}
      else if((k=sscanf(str.slice(i),"%%?%%'%c'%%>%%t%%{%d}%%+%%;")).length===2){i=str.indexOf(';',i);buf+=save_tc_inequality(k[0].charCodeAt(0),k[1])}
      else if((k=sscanf(str.slice(i),"%%?%%'%c'%%>%%t%%'%c'%%+%%;")).length===2){i=str.indexOf(';',i);buf+=save_tc_inequality(k[0].charCodeAt(0),k[1].charCodeAt(0))}
      else if((len=bcd_expression(str.slice(i)))!==0){i+=len;buf+='%B'}
      else if(((k=sscanf(str.slice(i),'%%{%d}%%+%%%c')).length===2||(k=sscanf(str.slice(i),"%%'%c'%%+%%%c")).length===2)&&k[1]==='c'&&str.indexOf('+',i)>=0){
        var cp=str.indexOf('+',i);i=cp+2;buf+='%+';c1=typeof k[0]==='string'?k[0].charCodeAt(0):k[0];buf+=save_tc_char(c1)}
      else if(str.substr(i,8)==='%{2}%*%-'){i+=7;buf+='%D'}
      else if(str.substr(i,7)==='%{96}%^'){i+=6;if(saw_m++===0)buf+='%n'}
      else if(str.substr(i,8)==='%{127}%^'){i+=7;if(saw_n++===0)buf+='%m'}
      else{
        i++;var d=str.charAt(i);
        switch(d){
        case '%':buf+='%';break;
        case '0':case '1':case '2':case '3':case '4':case '5':case '6':case '7':case '8':case '9':
          buf+='%';ch1='';ch2='';var digits=0;
          while(isdigit(str.charAt(i))){
            if(++digits>2){syntax_error=true;break}
            ch2=ch1;ch1=str.charAt(i++);
            if(digits===2&&ch2!=='0'){syntax_error=true;break}
            else if(G.strict_bsd){if(ch1>'3'){syntax_error=true;break}}
            else buf+=ch1}
          if(syntax_error)break;
          if(ch2==='0'&&!G.strict_bsd){ch2='';buf=buf.slice(0,-2)+buf.slice(-1)}
          if(G.strict_bsd){if(ch2!==''&&ch2!=='0')syntax_error=true;else if(ch1<'2')ch1='d';buf+=ch1}
          if('oxX.'.indexOf(str.charAt(i))>=0&&str.charAt(i)!=='')syntax_error=true;
          break;
        case 'd':buf+='%d';break;
        case 'c':buf+='%.';break;
        case 's':if(G.strict_bsd)syntax_error=true;else buf+='%s';break;
        case 'p':i++;if(str.charAt(i)==='1')seenone=1;else if(str.charAt(i)==='2'){if(!seenone&&!seentwo){buf+='%r';seentwo++}}else if(str.charAt(i)>='3')syntax_error=true;break;
        case 'i':buf+='%i';break;
        default:buf+=d;syntax_error=true;break}
      }
      if(i<0||i>=str.length)break;
    }
    if(!syntax_error&&myfix>0&&(buf.length-4*myfix)<MIN_TC_FIXUPS){
      while(--myfix>=0){var off=fixups[myfix].offset;buf=buf.slice(0,off)+'^'+String.fromCharCode(fixups[myfix].ch|64)+buf.slice(off+4)}}
    return syntax_error?null:buf};
  function bcd_expression(s){var m=/^%p(.)%\{10\}%\/%\{16\}%\*%p(.)%\{10\}%m%\+/.exec(s);
    if(m&&isdigit(m[1])&&isdigit(m[2])&&m[1]===m[2])return 28;
    var k=sscanf(s,'%%p%c%%{10}%%/%%{16}%%*%%p%c%%{10}%%m%%+');if(k.length===2&&isdigit(k[0])&&isdigit(k[1])&&k[0]===k[1])return 28;return 0}

  /* ---------- comp_expand.c ---------- */
  function REALPRINT(c){return c<127&&isprintC(c)}
  this.tic_expand=function(src,tic_format,numbers){
    var buf='',octals=0,fixups=[];
    var str=VALID(src)?src:'',i=0;
    while(i<str.length){var ch=str.charCodeAt(i);
      if(ch===37&&i+1<str.length&&REALPRINT(str.charCodeAt(i+1))){
        buf+=str.charAt(i++);
        switch(numbers){
        case -1:
          if(str.charAt(i)==="'"&&str.charAt(i+1)!=='\\'&&REALPRINT(str.charCodeAt(i+1))&&str.charAt(i+2)==="'"){buf+='{'+str.charCodeAt(i+1)+'}';i+=2}
          else buf+=str.charAt(i);break;
        case 1:
          if(str.charAt(i)==='{'&&isdigit(str.charAt(i+1))){var r=strtol0(str.slice(i+1)),dst=i+1+r.len;
            if(str.charAt(dst)==='}'&&r.v<127&&isprintC(r.v)){var cc=r.v;buf+="'";if(cc===92||cc===39)buf+='\\';buf+=String.fromCharCode(cc)+"'";i=dst}
            else buf+=str.charAt(i)}
          else buf+=str.charAt(i);break;
        default:if(str.charAt(i)===',')buf+='\\';buf+=str.charAt(i);break}
      }else if(ch===128)buf+='\\0';
      else if(ch===27)buf+='\\E';
      else if(ch===92&&tic_format&&(i===0||str.charAt(i-1)!=='^'))buf+='\\\\';
      else if(ch===32&&tic_format&&(i===0||/^ *$/.test(str.slice(i))))buf+='\\s';
      else if((ch===44||ch===94)&&tic_format)buf+='\\'+str.charAt(i);
      else if(REALPRINT(ch)&&(ch!==44&&!(ch===58&&!tic_format)&&!(ch===33&&!tic_format)&&ch!==94))buf+=str.charAt(i);
      else if(ch===13)buf+='\\r';
      else if(ch===10)buf+='\\n';
      else if(ch<32&&isdigit(str.charAt(i+1)))buf+='^'+String.fromCharCode(ch+64);
      else{if(octals<MAX_TC_FIXUPS&&((tic_format&&ch===127)||ch<32)){fixups[octals]={ch:ch,offset:buf.length};++octals}buf+='\\'+oct3(ch)}
      i++}
    if(octals!==0&&(!tic_format||(buf.length-4*octals)<MIN_TC_FIXUPS)){
      while(--octals>=0){var off=fixups[octals].offset;buf=buf.slice(0,off)+'^'+(fixups[octals].ch===127?'?':String.fromCharCode(fixups[octals].ch+64))+buf.slice(off+4)}}
    return buf};

  /* ---------- lib_tparm.c, for trim_sgr0 ---------- */
  function tparm(string,params){
    var out='',stack=[],svars=[],dvars=[],cp=0,len2=string.length,inc2=false;
    params=params.slice();
    function npush(x){if(stack.length<20)stack.push({num:true,v:x|0})}
    function npop(){if(!stack.length)return 0;var e=stack.pop();return e.num?e.v:0}
    function spop(){if(!stack.length)return '';var e=stack.pop();return e.num?'':e.v}
    function save_char(c){out+=String.fromCharCode(c===0?128:c&255)}
    if(string.indexOf('%p')<0)for(var q=8;q>=0;q--)npush(params[q]);
    while(cp<len2){
      if(string.charAt(cp)!=='%')save_char(string.charCodeAt(cp));
      else{cp++;var m=/^:?[-+# ]*\d*(?:\.\d+)?/.exec(string.slice(cp)),fmt=m[0];if(fmt.length&&/[doxXs]/.test(string.charAt(cp+fmt.length)))cp+=fmt.length;else fmt='';
        var c=string.charAt(cp),x,y,level;
        switch(c){
        case '%':save_char(37);break;
        case 'd':case 'o':case 'x':case 'X':x=npop();var s=c==='d'?String(x):c==='o'?(x>>>0).toString(8):c==='x'?(x>>>0).toString(16):(x>>>0).toString(16).toUpperCase();
          var w=/(\d+)$/.exec(fmt.replace(/\.\d+$/,''));var zero=/^:?[-+# ]*0/.test(fmt);if(w&&s.length<+w[1])s=(zero?'0':' ').repeat(+w[1]-s.length)+s;out+=s;break;
        case 'c':save_char(npop());break;
        case 'l':npush(spop().length);break;
        case 's':out+=spop();break;
        case 'p':cp++;var pi=string.charCodeAt(cp)-49;if(pi>=0&&pi<9)npush(params[pi]||0);break;
        case 'P':cp++;var v=string.charAt(cp);if(/[A-Z]/.test(v))svars[v]=npop();else if(/[a-z]/.test(v))dvars[v]=npop();break;
        case 'g':cp++;var v2=string.charAt(cp);if(/[A-Z]/.test(v2))npush(svars[v2]||0);else if(/[a-z]/.test(v2))npush(dvars[v2]||0);break;
        case "'":cp++;npush(string.charCodeAt(cp));cp++;break;
        case '{':var number=0;cp++;while(isdigit(string.charAt(cp))){number=number*10+string.charCodeAt(cp)-48;cp++}npush(number);break;
        case '+':y=npop();x=npop();npush(x+y);break;case '-':y=npop();x=npop();npush(x-y);break;case '*':y=npop();x=npop();npush(x*y);break;
        case '/':y=npop();x=npop();npush(y?(x/y|0):0);break;case 'm':y=npop();x=npop();npush(y?x%y:0);break;
        case 'A':y=npop();x=npop();npush(y&&x?1:0);break;case 'O':y=npop();x=npop();npush(y||x?1:0);break;
        case '&':y=npop();x=npop();npush(x&y);break;case '|':y=npop();x=npop();npush(x|y);break;case '^':y=npop();x=npop();npush(x^y);break;
        case '=':y=npop();x=npop();npush(x===y?1:0);break;case '<':y=npop();x=npop();npush(x<y?1:0);break;case '>':y=npop();x=npop();npush(x>y?1:0);break;
        case '!':x=npop();npush(x?0:1);break;case '~':x=npop();npush(~x);break;
        case 'i':if(!inc2){inc2=true;params[0]++;params[1]++}break;
        case '?':break;
        case 't':x=npop();if(!x){cp++;level=0;while(cp<len2){if(string.charAt(cp)==='%'){cp++;var t=string.charAt(cp);if(t==='?')level++;else if(t===';'){if(level>0)level--;else break}else if(t==='e'&&level===0)break}if(cp<len2)cp++}}break;
        case 'e':cp++;level=0;while(cp<len2){if(string.charAt(cp)==='%'){cp++;var t2=string.charAt(cp);if(t2==='?')level++;else if(t2===';'){if(level>0)level--;else break}}if(cp<len2)cp++}break;
        case ';':break}
      }
      if(cp>=len2)break;cp++}
    return out}

  /* ---------- trim_sgr0.c ---------- */
  function skip_padding(v,i){if(v.charAt(i++)==='$'&&v.charAt(i++)==='<'){var st=0,ch;while(i<v.length){ch=v.charAt(i++);
        if(ch==='*'||ch==='/'){if(!st)break}else if(ch==='>'){if(st)return i;break}else if(ch==='.'){if(st<2)st=2;else break}else if(isdigit(ch)){if(st<2)st=1;else if(st===2)st=3;else break}else break}}return -1}
  function strip_padding(v){var s=0;while(s<v.length){var ch=v.charAt(s);if(ch==='\\'){if(++s>=v.length)break;++s}else{var d=-1;if(ch==='$')d=skip_padding(v,s);if(d>=0)v=v.slice(0,s)+v.slice(d);else ++s}}return v}
  function is_csi(s){if(s==null)return 0;if(s.charCodeAt(0)===0x9b)return 1;if(s.charAt(0)==='\x1b'&&s.charAt(1)==='[')return 2;return 0}
  function skip_zero(s,i){if(s.charAt(i)==='0'){if(s.charAt(i+1)===';')i+=2;else if(/[A-Za-z]/.test(s.charAt(i+1)))i+=1}return i}
  function skip_delay(s,i){if(s.charAt(i)==='$'&&s.charAt(i+1)==='<'){i+=2;while(isdigit(s.charAt(i))||s.charAt(i)==='/')++i;if(s.charAt(i)==='>')++i}return i}
  function rewrite_sgr(s,attr){if(s==null)return null;if(VALID(attr)){if(s.length>attr.length&&s.slice(0,attr.length)===attr)s=s.slice(attr.length)+attr}return s}
  function similar_sgr(a,b){if(a==null||b==null)return false;var ia=0,ib=0,ca=is_csi(a),cb=is_csi(b);
    if(ca&&cb&&ca===cb){ia+=ca;ib+=cb;if(a.charAt(ia)!==b.charAt(ib)){ia=skip_zero(a,ia);ib=skip_zero(b,ib)}}
    var A=a.slice(ia),B=b.slice(ib);if(A.length&&B.length){if(A.length>B.length)return A.slice(0,B.length)===B;return B.slice(0,A.length)===A}return false}
  function compare_part(part,full,fi){var pi=0,used_full=0,used_delay=0;
    while(pi<part.length){if(part.charAt(pi)!==full.charAt(fi)){used_full=0;break}
      if(used_delay!==0){used_full+=used_delay;used_delay=0}
      if(part.charAt(pi)==='$'&&full.charAt(fi)==='$'){var np=skip_delay(part,pi),nf=skip_delay(full,fi);if(np!==pi&&nf!==fi){used_delay+=nf-fi;fi=nf;pi=np;continue}}
      ++used_full;++pi;++fi}
    return used_full}
  function trim_sgr0(tp){
    var St=tp.Strings,result=St[I.sgr0];
    if(PRESENT(St[I.sgr0])&&PRESENT(St[I.sgr])){
      var on=strip_padding(tparm(St[I.sgr],[0,0,0,0,0,0,0,0,1])),off=strip_padding(tparm(St[I.sgr],[0,0,0,0,0,0,0,0,0])),end=St[I.sgr0];
      on=rewrite_sgr(on,St[I.smacs]);off=rewrite_sgr(off,St[I.rmacs]);end=rewrite_sgr(end,St[I.rmacs]);
      if(similar_sgr(off,end)&&!similar_sgr(off,on)){
        var found=false,i,j;result=off;
        if(PRESENT(St[I.rmacs])){j=off.length;var k=St[I.rmacs].length;
          if(j>k){for(i=0;i<=j-k;++i){var k2=compare_part(St[I.rmacs],off,i);if(k2!==0){found=true;off=off.slice(0,i)+off.slice(i+k2);break}}}
          result=off}
        if(!found){if((i=is_csi(off))!==0&&off.charAt(off.length-1)==='m'){var tmp=skip_zero(off,i);
            if(off.charAt(tmp)==='1'&&skip_zero(off,tmp+1)!==tmp+1){i=tmp;if(off.charAt(i-1)===';')i--;j=skip_zero(off,tmp+1);off=off.slice(0,i)+off.slice(j);found=true}}
          result=off}
        var t;
        if(!found&&(t=end.indexOf(off))>=0&&end!==off){result=end.slice(0,t)+end.slice(t+off.length)}
        if(result===St[I.sgr0])result=St[I.sgr0];
      }
    }
    return result}
  this.trim_sgr0=trim_sgr0;

  /* ---------- dump_entry.c ---------- */
  var DS={tversion:0,outform:0,sortmode:0,width:60,height:65535,column:0,oldcol:0,pretty:false,wrapped:false,did_wrap:false,checking:false,quickdump:0,
    outbuf:'',tmpbuf:'',save_sgr:null,separator:'',trailer:'',indent:8,bool_names:null,num_names:null,str_names:null,sort:null};
  var F_TERMINFO=0,F_VARIABLE=1,F_TERMCAP=2,F_TCONVERR=3,F_LITERAL=4,S_NOSORT=1,S_TERMINFO=2,S_VARIABLE=3,S_TERMCAP=4,V_ALLCAPS=0,V_SVR1=1,V_HPUX=2,V_AIX=3,V_BSD=4;
  this.F={TERMINFO:F_TERMINFO,VARIABLE:F_VARIABLE,TERMCAP:F_TERMCAP,LITERAL:F_LITERAL};this.SM={TERMINFO:S_TERMINFO,VARIABLE:S_VARIABLE,TERMCAP:S_TERMCAP};
  function TcOutput(){return DS.outform===F_TERMCAP||DS.outform===F_TCONVERR}
  this.dump_init=function(version,mode,sort,wrap_strings,twidth,theight,traceval,formatted,check,quick){
    DS.width=twidth;DS.height=theight;DS.pretty=formatted;DS.wrapped=wrap_strings;DS.checking=check;DS.quickdump=quick&3;DS.did_wrap=DS.width<=0;
    DS.tversion=version==null?V_ALLCAPS:/^(SVr1|SVR1|Ultrix)$/.test(version)?V_SVR1:version==='HP'?V_HPUX:version==='AIX'?V_AIX:version==='BSD'?V_BSD:V_ALLCAPS;
    switch(DS.outform=mode){
    case F_LITERAL:case F_TERMINFO:DS.bool_names=names.b;DS.num_names=names.n;DS.str_names=names.s;DS.separator=(twidth>0&&theight>1)?', ':',';DS.trailer='\n\t';break;
    case F_VARIABLE:DS.bool_names=fnames.b;DS.num_names=fnames.n;DS.str_names=fnames.s;DS.separator=(twidth>0&&theight>1)?', ':',';DS.trailer='\n\t';break;
    case F_TERMCAP:case F_TCONVERR:DS.bool_names=codes.b;DS.num_names=codes.n;DS.str_names=codes.s;DS.separator=':';DS.trailer='\\\n\t:';break}
    DS.indent=8;
    switch(DS.sortmode=sort){case S_TERMINFO:DS.sort=SORT.ti;break;case S_VARIABLE:DS.sort=SORT.va;break;case S_TERMCAP:DS.sort=SORT.tc;break;default:DS.sort=null}
    if(traceval){io.err(io.prog+': sorting by '+(sort===S_NOSORT?'term structure order':sort===S_TERMINFO?'terminfo name order':sort===S_VARIABLE?'C variable order':'termcap name order')+'\n');
      io.err(io.prog+': width = '+DS.width+', tversion = '+DS.tversion+', outform = '+DS.outform+'\n')}
  };
  function Indirect(k,j,count){return j>=count?j:(DS.sortmode===S_NOSORT||!DS.sort)?j:DS.sort[k][j]}
  function OBSOLETE(n){return !G.user_definable&&n.charAt(0)==='O'&&n.charAt(1)==='T'}
  function isObsolete(f,n){return (f===F_TERMINFO||f===F_VARIABLE)&&DS.sortmode!==S_VARIABLE&&OBSOLETE(n)}
  function version_filter(type,idx){
    var k=type===BOOLEAN?'b':type===NUMBER?'n':'s';
    switch(DS.tversion){
    case V_ALLCAPS:return true;
    case V_SVR1:return type===BOOLEAN?idx<=Bi('xon'):type===NUMBER?idx<=Ni('wsl'):idx<=S('mc5p');
    case V_HPUX:if(type===BOOLEAN)return idx<=Bi('xon');if(type===NUMBER)return idx<=Ni('lw');if(idx<=S('mc5p'))return true;if(FNKEY(idx))return true;return idx===S('pln')||idx===S('smln')||idx===S('rmln');
    case V_AIX:if(type===BOOLEAN)return idx<=Bi('xon');if(type===NUMBER)return idx<=Ni('wsl');if(idx<=S('mc5p'))return true;return FNKEY(idx);
    case V_BSD:return idx>=0&&idx<fromtc[k].length&&!!fromtc[k][idx]}
    return false}
  function FNKEY(i){return (i>=S('kf0')&&i<=S('kf9'))||(i>=S('kf11')&&i<=S('kf63'))}
  function trim_trailing(){DS.outbuf=DS.outbuf.replace(/ +$/,'')}
  function force_wrap(){DS.oldcol=DS.column;trim_trailing();DS.outbuf+=DS.trailer;DS.column=DS.indent}
  function op_length(src,offset){
    var result=0;if(offset>0&&src.charAt(offset-1)==='\\')return 0;
    result++;var ch=src.charAt(offset+result);
    if(TcOutput()){if(ch==='>')result+=3;else if(ch==='+')result+=2;else result++}
    else if(ch==="'")result+=3;
    else if(ch==='{'){var n=result;while((ch=src.charAt(offset+n))!==''){if(ch==='}'){result=++n;break}n++}}
    else if('pPg'.indexOf(ch)>=0&&ch!=='')result+=2;
    else result++;
    return result}
  function find_split(src,step,size){
    var result=size;
    if(size>0){var mark=size,n;
      for(n=size-1;n>0;--n){var ch=src.charAt(step+n);if(ch==='\\'){if(n>0&&src.charAt(step+n-1)===ch)--n;mark=n;break}else if(!isalnum(ch))break}
      if(mark<size)result=mark;
      else{for(n=size-1;n>0;--n){if(src.charAt(step+n)==='%'){var need=op_length(src,step+n);if(n+need>size)mark=n;break}}if(mark<size)result=mark}}
    return result}
  var wOFF=0,w1ST=1,w2ND=2,wEND=4,wERR=8;
  function wrap_concat(src,need,mode){
    var gaps=DS.separator.length,want=gaps+need;
    DS.did_wrap=DS.width<=0;
    if((mode&w1ST)&&DS.column>DS.indent&&DS.column+want>DS.width)force_wrap();
    if((mode&wEND)&&!(mode&wERR)&&DS.wrapped&&DS.width>=0&&DS.column+want>DS.width){
      var step=0,used=DS.width>32?DS.width:32,base=0,align='',my_t=DS.trailer,fill=src.replace(/ /g,'\\s'),last=fill.length,p;
      need=last;
      if(TcOutput())DS.trailer='\\\n\t ';
      if(!TcOutput()&&(p=fill.indexOf('='))>=0){base=p+1;if(base>8)base=8;align=' '.repeat(base)}
      else if(DS.column>8){base=DS.column-8;if(base>8)base=8;align=' '.repeat(base)}
      else align='';
      if(!DS.pretty||fill.indexOf('\n')<0){
        var tag=0;if(TcOutput()&&DS.outbuf.length&&!(mode&w1ST))tag=3;
        while(DS.column+(need+gaps)>used){
          var size=used-tag;if(step){DS.outbuf+=align;size-=base}
          if(size>last-step)size=last-step;
          size=find_split(fill,step,size);
          DS.outbuf+=fill.substr(step,size);step+=size;need-=size;
          if(need>0){force_wrap();DS.did_wrap=true;tag=0}}}
      if(need>0){if(step)DS.outbuf+=align;DS.outbuf+=fill.slice(step)}
      if(mode&wEND)DS.outbuf+=DS.separator;
      DS.trailer=my_t;force_wrap();
    }else{DS.outbuf+=src;if(mode&wEND)DS.outbuf+=DS.separator;DS.column+=src.length}}
  function wrap_concat1(src){wrap_concat(src,src.length,w1ST|wEND)}
  function wrap_concat3(name,eqls,value){wrap_concat(name,name.length+eqls.length+value.length,w1ST);wrap_concat(eqls,eqls.length+value.length,w2ND);wrap_concat(value,value.length,wEND)}
  function leading_DYN(buf,leading){var need=leading.length,result=false;
    if(buf.length>need){need=buf.length-need;if(buf.slice(need)===leading){result=true;while(--need!==0){if(buf.charAt(need)==='\n')break;if(buf.charAt(need)!=='\t'){result=false;break}}}}return result}
  function has_params(src,formatting){
    var result=false,len=src.length,ifthen=false,params=false;
    for(var n=0;n<len-1;++n){if(src.substr(n,2)==='%p')params=true;else if(src.substr(n,2)==='%;'){ifthen=true;result=params;break}}
    if(!ifthen)result=formatting?(len>50&&params):params;
    return result}
  this.has_params=has_params;
  function fmt_complex(tterm,capability,src,si,level){
    var percent=false,params=has_params(src.slice(si),true);
    function ind(n){for(var q=0;q<n;q++)DS.tmpbuf+='\t'}
    while(si<src.length){var c=src.charAt(si);
      switch(c){
      case '^':percent=false;DS.tmpbuf+=src.charAt(si++);break;
      case '\\':percent=false;DS.tmpbuf+=src.charAt(si++);break;
      case '%':percent=true;break;
      case '?':case 't':case 'e':
        if(percent){percent=false;DS.tmpbuf=DS.tmpbuf.slice(0,-1)+'\n';
          if(c==='e'){ind(level);DS.tmpbuf+='%'+c;si++;params=has_params(src.slice(si),true);
            if(!params&&si<src.length&&src.charAt(si)!=='%'){DS.tmpbuf+='\n';ind(level+1)}}
          else{ind(level+1);DS.tmpbuf+='%'+c;
            if(src.charAt(si++)==='?'){si=fmt_complex(tterm,capability,src,si,level+1);if(si<src.length&&src.charAt(si)!=='%'){DS.tmpbuf+='\n';ind(level+1)}}
            else if(level===1){if(DS.checking)warning(first_name(tterm.term_names)+': %'+src.charAt(si)+' without %? in '+capability)}}
          continue}
        break;
      case ';':
        if(percent){percent=false;
          if(level>1){DS.tmpbuf=DS.tmpbuf.slice(0,-1)+'\n';ind(level);DS.tmpbuf+='%'+src.charAt(si++);
            if(src.charAt(si)==='%'&&si+1<src.length&&'?e;'.indexOf(src.charAt(si+1))<0){DS.tmpbuf+='\n';ind(level)}
            return si}
          if(DS.checking)warning(first_name(tterm.term_names)+': %; without %? in '+capability)}
        break;
      case 'p':
        if(percent&&params&&!leading_DYN(DS.tmpbuf,'%')){DS.tmpbuf=DS.tmpbuf.slice(0,-1)+'\n';ind(level+1);DS.tmpbuf+='%'}
        percent=false;break;
      case ' ':DS.tmpbuf+='\\s';++si;continue;
      default:percent=false;break}
      DS.tmpbuf+=src.charAt(si++)}
    return si}
  function number_format(value){
    if(DS.outform!==F_TERMCAP&&value>255){for(var nn=8;nn<64;++nn){var mm=Math.pow(2,nn);if(mm-16<=value&&mm+16>value)return '0x'+value.toString(16)}}
    return String(value)}
  function bName(t,i){return i<BOOLCOUNT?DS.bool_names[i]:extName(t,BOOLEAN,i)}
  function nName(t,i){return i<NUMCOUNT?DS.num_names[i]:extName(t,NUMBER,i)}
  function sName(t,i){return i<STRCOUNT?DS.str_names[i]:extName(t,STRING,i)}
  var cur_type=null;
  function dump_predicate(type,idx){
    switch(type){case BOOLEAN:return cur_type.Booleans[idx]===0?null:cur_type.Booleans[idx];
    case NUMBER:return cur_type.Numbers[idx]===ABSENT_NUMERIC?null:cur_type.Numbers[idx];
    case STRING:return cur_type.Strings[idx]!==null?1:null}return 0}
  function fmt_entry(tterm,pred,content_only,suppress_untranslatable,infodump,numbers){
    var i,j,name,predval,len=12,num_bools=0,num_values=0,num_strings=0,outcount=false,buffer;
    if(pred==null){cur_type=tterm;pred=dump_predicate}
    DS.outbuf='';
    if(content_only)DS.column=DS.indent;
    else{DS.outbuf+=infodump?tterm.term_names:tterm.term_names.replace(/:/g,'=');DS.outbuf+=DS.separator;DS.column=DS.outbuf.length;if(DS.height>1)force_wrap()}
    for(j=0;j<tterm.num_Booleans;j++){
      i=Indirect('b',j,BOOLCOUNT);name=bName(tterm,i);
      if(!version_filter(BOOLEAN,i))continue;else if(isObsolete(DS.outform,name))continue;
      predval=pred(BOOLEAN,i);
      if(predval!=null){buffer=name;if(predval<=0)buffer+='@';else if(i+1>num_bools)num_bools=i+1;wrap_concat1(buffer);outcount=true}}
    if(DS.column!==DS.indent&&DS.height>1)force_wrap();
    for(j=0;j<tterm.num_Numbers;j++){
      i=Indirect('n',j,NUMCOUNT);name=nName(tterm,i);
      if(!version_filter(NUMBER,i))continue;else if(isObsolete(DS.outform,name))continue;
      predval=pred(NUMBER,i);
      if(predval!=null){if(tterm.Numbers[i]<0)buffer=name+'@';else{buffer=name+'#'+number_format(tterm.Numbers[i]);if(i+1>num_values)num_values=i+1}wrap_concat1(buffer);outcount=true}}
    if(DS.column!==DS.indent&&DS.height>1)force_wrap();
    len+=num_bools+num_values*2+tterm.term_names.length+1;if(len&1)len++;
    var St=tterm.Strings;
    if(DS.outform===F_TERMCAP){if(VALID(St[I.OTrs])){if(VALID(St[I.is3])&&St[I.is3]===St[I.OTrs])St[I.is3]=null;if(VALID(St[I.rs2])&&St[I.rs2]===St[I.OTrs])St[I.rs2]=null}}
    for(j=0;j<tterm.num_Strings;j++){
      i=Indirect('s',j,STRCOUNT);name=sName(tterm,i);
      var capability=St[i];
      if(!version_filter(STRING,i))continue;else if(isObsolete(DS.outform,name))continue;
      if(DS.outform===F_TERMCAP&&name.length>2)continue;
      if(DS.outform===F_TERMCAP){
        if(PRESENT(St[I.ich1])||PRESENT(St[I.ich])){
          if(i===I.smir&&St[I.smir]===null){wrap_concat1('im=');outcount=true;continue}
          if(i===I.rmir&&St[I.rmir]===null){wrap_concat1('ei=');outcount=true;continue}}
        if(PRESENT(St[I.sgr0])&&i===I.sgr0){var my_sgr=St[I.sgr];St[I.sgr]=DS.save_sgr;var tr=trim_sgr0(tterm);if(capability!==tr)capability=tr;St[I.sgr]=my_sgr}
      }
      predval=pred(STRING,i);
      if(predval!=null){
        if(VALID(capability)&&i+1>num_strings)num_strings=i+1;
        if(!VALID(capability)){wrap_concat1(name+'@');outcount=true}
        else if(TcOutput()){
          var srccap=self.tic_expand(capability,true,numbers);
          var params=i<parametrized.length?parametrized[i]:(srccap.charAt(0)==='k'?0:(has_params(srccap,false)?1:0));
          var cv=self.infotocap(name,srccap,params);
          if(cv===null){
            if(DS.outform===F_TCONVERR){wrap_concat1(name+'=!!! '+srccap+' WILL NOT CONVERT !!!');outcount=true}
            else if(suppress_untranslatable)continue;
            else{var d='',need=3+name.length;
              for(var q=0;q<srccap.length;q++){var ch=srccap.charAt(q);if(ch===':'){d+='\\:'}else if(ch==='\\'){d+=ch;q++;if(q>=srccap.length)break;d+=srccap.charAt(q)}else d+=ch}
              need+=d.length;
              wrap_concat('..',need,w1ST|wERR);need-=2;wrap_concat(name,need,wOFF|wERR);need-=name.length;wrap_concat('=',need,w2ND|wERR);need-=1;wrap_concat(d,need,wEND|wERR);outcount=true}
          }else wrap_concat3(name,'=',cv);
          len+=capability.length+1;
        }else{
          var src=self.tic_expand(capability,DS.outform===F_TERMINFO,numbers);
          DS.tmpbuf=name+'=';
          if(DS.pretty&&(DS.outform===F_TERMINFO||DS.outform===F_VARIABLE))fmt_complex(tterm,name,src,0,1);else DS.tmpbuf+=src;
          len+=capability.length+1;wrap_concat1(DS.tmpbuf);outcount=true}
      }
    }
    len+=num_strings*2;
    if(DS.tversion===V_HPUX){if(VALID(St[S('meml')])){wrap_concat1('meml='+St[S('meml')]);outcount=true}if(VALID(St[S('memu')])){wrap_concat1('memu='+St[S('memu')]);outcount=true}}
    else if(DS.tversion===V_AIX){if(VALID(St[I.acsc])){var box_ok=true,bx='';'lqkxjmwuvtn'.split('').forEach(function(cc){var p=St[I.acsc].indexOf(cc);if(p>=0)bx+=St[I.acsc].charAt(p+1);else box_ok=false});
        if(box_ok){wrap_concat1('box1='+self.tic_expand(bx,DS.outform===F_TERMINFO,numbers));outcount=true}}}
    if(outcount){var trimmed=false,ob=DS.outbuf,L=ob.length;
      if(DS.wrapped&&DS.did_wrap){}
      else if(L>=2&&ob.charAt(L-1)==='\t'&&ob.charAt(L-2)==='\n'){DS.outbuf=ob.slice(0,-2);trimmed=true}
      else if(L>=4&&ob.slice(-4)==='\\\n\t:'){DS.outbuf=ob.slice(0,-4);trimmed=true}
      if(trimmed){DS.column=DS.oldcol;DS.outbuf+=' '}}
    return infodump?len:DS.outbuf.length}
  this.fmt_entry=fmt_entry;
  function set_obsolete_termcaps(tp){
    var St=tp.Strings,Nu=tp.Numbers,Bo=tp.Booleans,v;
    function delay(s){var k=s.indexOf('*');return k>=0?parseInt(s.slice(k+1),10)||0:0}
    if(VALID(St[I.cr])&&(v=delay(St[I.cr])))Nu[IN.OTdC]=v;
    if(VALID(St[I.nel])&&(v=delay(St[I.nel])))Nu[IN.OTdN]=v;
    if(!VALID(St[I.OTi2])&&VALID(St[I.is3])){St[I.OTi2]=St[I.is3];St[I.is3]=null}
    if(!VALID(St[I.OTrs])&&VALID(St[I.rs2])&&!VALID(St[I.rs1])&&!VALID(St[I.rs3])){St[I.OTrs]=St[I.rs2];St[I.rs2]=null}
    if(Nu[IN.OTug]===ABSENT_NUMERIC&&Nu[IN.xmc]!==ABSENT_NUMERIC&&VALID(St[I.smul]))Nu[IN.OTug]=Nu[IN.xmc];
    Bo[IB.OTNL]=(VALID(St[I.nel])&&St[I.nel]==='\n')?1:0;
    if(VALID(St[I.cub1])&&(v=delay(St[I.cub1])))Nu[IN.OTdB]=v;
    if(VALID(St[I.ht])&&(v=delay(St[I.ht])))Nu[IN.OTdT]=v}
  function one_one_mapping(m){if(VALID(m)){var n=0;while(n<m.length&&n+1<m.length){if('lmkjtuvwqxn'.indexOf(m.charAt(n))>=0&&m.charAt(n)!==m.charAt(n+1))return false;n+=2}}return true}
  function purged_acs(t){if(VALID(t.Strings[I.acsc])){if(!one_one_mapping(t.Strings[I.acsc])){t.Strings[I.smacs]=null;t.Strings[I.rmacs]=null;io.out('# (rmacs/smacs removed for consistency)\n')}return true}return false}
  this.dump_entry=function(tterm,suppress_untranslatable,limited,numbers,pred){
    var critlen,legend,infodump,save;
    if(DS.quickdump){quick(tterm);return}
    if(TcOutput()){critlen=MAX_TERMCAP_LENGTH;legend='older termcap';infodump=false;set_obsolete_termcaps(tterm)}
    else{critlen=MAX_TERMINFO_LENGTH;legend='terminfo';infodump=true}
    DS.save_sgr=tterm.Strings[I.sgr];
    function FMT(){return fmt_entry(tterm,pred,0,suppress_untranslatable,infodump,numbers)}
    if(FMT()>critlen&&TcOutput()&&limited){
      save=copyTerm(tterm);
      if(!suppress_untranslatable){io.out('# (untranslatable capabilities removed to fit entry within '+critlen+' bytes)\n');suppress_untranslatable=true}
      if(FMT()>critlen){
        var changed=false;
        for(var n=STRCOUNT;n<tterm.num_Strings;n++){var nm=extName(tterm,STRING,n);
          if(VALID(tterm.Strings[n])){tterm.Strings[I.sgr]=null;if(nm.length<=2)io.out('# ('+nm+' removed to fit entry within '+critlen+' bytes)\n');changed=true;if(FMT()<=critlen)break}}
        if(VALID(tterm.Strings[I.sgr])){tterm.Strings[I.sgr]=null;io.out('# (sgr removed to fit entry within '+critlen+' bytes)\n');changed=true}
        if(!changed||FMT()>critlen){if(purged_acs(tterm)){tterm.Strings[I.acsc]=null;io.out('# (acsc removed to fit entry within '+critlen+' bytes)\n');changed=true}}
        if(!changed||FMT()>critlen){
          var oldversion=DS.tversion,len;DS.tversion=V_BSD;
          io.out('# (terminfo-only capabilities suppressed to fit entry within '+critlen+' bytes)\n');
          len=FMT();
          if(len>critlen&&kill_labels(tterm,len-critlen)){io.out('# (some labels capabilities suppressed to fit entry within '+critlen+' bytes)\n');len=FMT()}
          if(len>critlen&&kill_fkeys(tterm,len-critlen)){io.out('# (some function-key capabilities suppressed to fit entry within '+critlen+' bytes)\n');len=FMT()}
          if(len>critlen){io.err(io.prog+': '+first_name(tterm.term_names)+' entry is '+len+' bytes long\n');io.out('# WARNING: this entry, '+len+' bytes long, may core-dump '+legend+' libraries!\n')}
          DS.tversion=oldversion}
        tterm.Strings[I.sgr]=DS.save_sgr;restore(tterm,save)}
    }else if(!version_filter(STRING,I.acsc)){save=copyTerm(tterm);if(purged_acs(tterm))FMT();restore(tterm,save)}
  };
  function restore(t,s){for(var k in s)t[k]=s[k]}
  function find_string(t,name){for(var n=0;n<t.num_Strings;n++){if(version_filter(STRING,n)&&names.s[n]===name){var c=t.Strings[n];if(VALID(c))return n;break}}return -1}
  function kill_labels(t,target){var result=0;for(var n=0;n<=10;++n){var k=find_string(t,'lf'+n);if(k>=0){var cap=t.Strings[k];t.Strings[k]=null;target-=cap.length+5;++result;if(target<0)break}}return result}
  function kill_fkeys(t,target){var result=0;for(var n=60;n>=0;--n){var k=find_string(t,'kf'+n);if(k>=0){var cap=t.Strings[k];t.Strings[k]=null;target-=cap.length+5;++result;if(target<0)break}}return result}
  this.dump_uses=function(value,infodump){
    var limit=VALID(value)?value.length:0,cap=infodump?'use':'tc';
    if(TcOutput())trim_trailing();
    if(limit===0){warning('empty "'+cap+'" field');value=''}
    else if(limit>MAX_ALIAS){warning('"'+cap+'" field too long ('+limit+'), limit to '+MAX_ALIAS);limit=MAX_ALIAS}
    wrap_concat1(cap+'='+value.slice(0,limit))};
  this.show_entry=function(){
    var ob=DS.outbuf;
    if(ob.length!==0){var infodump=!TcOutput(),delim=infodump?',':':',used=ob.length;
      for(var j=ob.length-1;j>0;--j){var ch=ob.charAt(j);
        if(ch==='\n');else if(isspace(ch))used=j;else if(!infodump&&ch==='\\')used=j;else if(ch===delim&&ob.charAt(j-1)!=='\\'){used=j+1}else break;
        if(used<ob.length&&used===j){} }
      ob=ob.slice(0,used);DS.outbuf=ob}
    io.out(DS.outbuf+'\n');return DS.outbuf.length};
  this.repair_acsc=function(tp){
    var a=tp.Strings[I.acsc];if(!VALID(a))return;
    var n,source=0,fix_needed=false;
    for(n=0;n<a.length;n++){var target=a.charCodeAt(n);if(source>=target){fix_needed=true;break}source=target;if(n+1<a.length)n++}
    if(fix_needed){var mapped=[],extra='';
      for(n=0;n<a.length;n++){var s=a.charCodeAt(n);if(n+1<a.length){mapped[s]=a.charAt(n+1);n++}else extra=a.charAt(n)}
      var o='';for(n=0;n<256;n++)if(mapped[n])o+=String.fromCharCode(n)+mapped[n];
      tp.Strings[I.acsc]=o+extra}
  };
  function quick(tterm){
    DS.separator='';DS.trailer='\n';DS.indent=0;
    var b=write_object(tterm);if(!b)return;
    if(DS.quickdump&1){if(DS.outbuf.length)wrap_concat1('\n');wrap_concat1('hex:');for(var n=0;n<b.length;n++)wrap_concat1(('0'+b[n].toString(16).toUpperCase()).slice(-2))}
    if(DS.quickdump&2){var A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',saved=0;
      if(DS.outbuf.length)wrap_concat1('\n');wrap_concat1('b64:');
      function enc(src,state){var ch=src[state]||0,o='';switch(state%3){case 0:o=A.charAt((ch>>2)&63);saved=ch<<4;break;case 1:o=A.charAt(((ch>>4)|saved)&63);saved=ch<<2;break;case 2:o=A.charAt(((ch>>6)|saved)&63)+A.charAt(ch&63);saved=0;break}return o}
      for(n=0;n<b.length;n++)wrap_concat1(enc(b,n));
      switch(n%3){case 1:wrap_concat1(enc([0,0],1));wrap_concat1('==');break;case 2:wrap_concat1(enc([0,0],1));wrap_concat1('=');break}}
  }

  /* ---------- the compiled format (write_entry.c) ---------- */
  function write_object(tp){
    var o=[],lb=BOOLWRITE,ln=NUMWRITE,ls=STRWRITE,i;
    if(G.user_definable){lb=BOOLCOUNT;ln=NUMCOUNT;ls=STRCOUNT}
    var namelist=tp.term_names,namelen=namelist.length+1,boolmax=0,nummax=0,strmax=0,need_ints=false;
    for(i=0;i<lb;i++)if(tp.Booleans[i]===1)boolmax=i+1;
    for(i=0;i<ln;i++)if(tp.Numbers[i]!==ABSENT_NUMERIC){nummax=i+1;if(tp.Numbers[i]>32767)need_ints=true}
    for(i=0;i<ls;i++)if(tp.Strings[i]!==null)strmax=i+1;
    function offsets(arr,n){var r=[],nf=0;for(var k=0;k<n;k++){var s=arr[k];if(s===null)r.push(-1);else if(s===CAN)r.push(-2);else{r.push(nf);nf+=s.length+1}}return {offs:r,next:nf}}
    function w16(v){o.push(v&255,(v>>8)&255)}
    function wnum(v){if(need_ints){o.push(v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255)}else w16(v)}
    function wstr(s){for(var k=0;k<s.length;k++)o.push(s.charCodeAt(k)&255);o.push(0)}
    var so=offsets(tp.Strings,strmax);
    w16(need_ints?0x21e:0x11a);namelen=Math.min(namelen,MAX_NAME_SIZE+1);w16(namelen);w16(boolmax);w16(nummax);w16(strmax);w16(so.next);
    wstr(namelist.slice(0,namelen-1));
    for(i=0;i<boolmax;i++)o.push(tp.Booleans[i]===1?1:0);
    if((namelen+boolmax)%2)o.push(0);
    for(i=0;i<nummax;i++){var v=tp.Numbers[i];wnum(v===ABSENT_NUMERIC?-1:v===CANCELLED_NUMERIC?-2:v)}
    so.offs.forEach(function(v){w16(v)});
    for(i=0;i<strmax;i++)if(VALID(tp.Strings[i]))wstr(tp.Strings[i]);
    var eb=0,en=0,es=0;
    for(i=0;i<tp.ext_Booleans;i++)if(tp.Booleans[BOOLCOUNT+i]===1)eb=i+1;
    for(i=0;i<tp.ext_Numbers;i++)if(tp.Numbers[NUMCOUNT+i]!==ABSENT_NUMERIC)en=i+1;
    for(i=0;i<tp.ext_Strings;i++)if(tp.Strings[STRCOUNT+i]!==null)es=i+1;
    if(G.user_definable&&eb+en+es!==0){
      var ext_total=tp.ext_Names.length,ext_usage=ext_total;
      if(so.next%2)o.push(0);
      var a=offsets(tp.Strings.slice(STRCOUNT),tp.ext_Strings),b=offsets(tp.ext_Names,ext_total),nextfree=a.next+b.next;
      for(i=0;i<tp.ext_Strings;i++)if(VALID(tp.Strings[i+STRCOUNT]))ext_usage++;
      w16(tp.ext_Booleans);w16(tp.ext_Numbers);w16(tp.ext_Strings);w16(ext_usage);w16(nextfree);
      for(i=0;i<tp.ext_Booleans;i++)o.push(tp.Booleans[BOOLCOUNT+i]&255);
      if(tp.ext_Booleans%2)o.push(0);
      for(i=0;i<tp.ext_Numbers;i++){var x=tp.Numbers[NUMCOUNT+i];wnum(x)}
      a.offs.concat(b.offs).forEach(function(v){w16(v)});
      for(i=0;i<tp.ext_Strings;i++)if(VALID(tp.Strings[i+STRCOUNT]))wstr(tp.Strings[i+STRCOUNT]);
      for(i=0;i<ext_total;i++)wstr(tp.ext_Names[i]);
    }
    return o}
  this.write_object=write_object;
  /* read_entry.c: a compiled description back into a terminal type */
  this.read_object=function(u){
    function s16(p){var v=u[p]|u[p+1]<<8;return v>=32768?v-65536:v}
    function str(p){var e=p;while(e<u.length&&u[e])e++;var s='';for(var k=p;k<e;k++)s+=String.fromCharCode(u[k]);return s}
    if(u.length<12)return null;var magic=u[0]|u[1]<<8;if(magic!==0x11a&&magic!==0x21e)return null;
    var big=magic===0x21e,nsz=big?4:2,name_size=s16(2),bool_count=s16(4),num_count=s16(6),str_count=s16(8),str_size=s16(10);
    var t=newTerm(),p=12;t.term_names=str(p);p+=name_size;
    for(var i=0;i<bool_count;i++){var v=u[p+i];if(i<BOOLCOUNT)t.Booleans[i]=v===1?1:v===0xfe?CANCELLED_BOOLEAN:0}
    p+=bool_count;if((name_size+bool_count)%2)p++;
    function rnum(q){if(big){var x=u[q]|u[q+1]<<8|u[q+2]<<16|u[q+3]<<24;return x}return s16(q)}
    for(i=0;i<num_count;i++){var n=rnum(p+i*nsz);if(i<NUMCOUNT)t.Numbers[i]=n<0?(n===-2?CANCELLED_NUMERIC:ABSENT_NUMERIC):n}
    p+=num_count*nsz;var so=p;p+=str_count*2;var st=p;
    for(i=0;i<str_count;i++){var off=s16(so+i*2);if(i<STRCOUNT)t.Strings[i]=off===-1?null:off===-2?CAN:str(st+off)}
    p=st+str_size;
    if(G.user_definable&&p%2)p++;
    if(G.user_definable&&p+10<=u.length){
      var eb=s16(p),en=s16(p+2),es=s16(p+4),eu=s16(p+6);p+=10;
      if(eb>=0&&en>=0&&es>=0){
        var bv=[];for(i=0;i<eb;i++)bv.push(u[p+i]);p+=eb;if(eb%2)p++;
        var nv=[];for(i=0;i<en;i++)nv.push(rnum(p+i*nsz));p+=en*nsz;
        var total=eb+en+es,offs=[];for(i=0;i<es+total;i++)offs.push(s16(p+i*2));p+=(es+total)*2;
        var base=p,sv=[],last=0;for(i=0;i<es;i++){var o2=offs[i];sv.push(o2===-1?null:o2===-2?CAN:str(base+o2));if(o2>=0)last=Math.max(last,o2+str(base+o2).length+1)}
        var nb=base+last,nm=[];for(i=0;i<total;i++){nm.push(str(nb+offs[es+i]))}
        t.ext_Booleans=eb;t.ext_Numbers=en;t.ext_Strings=es;t.ext_Names=nm;t.num_Booleans+=eb;t.num_Numbers+=en;t.num_Strings+=es;
        bv.forEach(function(x){t.Booleans.push(x===1?1:x===0xfe?CANCELLED_BOOLEAN:0)});nv.forEach(function(x){t.Numbers.push(x)});sv.forEach(function(x){t.Strings.push(x)})}}
    return t};

  /* ---------- use= resolution (comp_parse.c) ---------- */
  function align(to,from){ /* _nc_align_termtype: both lists of extended names merged, each type sorted */
    var na=to.ext_Names.length,nb=from.ext_Names.length;
    if(!na&&!nb)return;
    if(na===nb&&to.ext_Booleans===from.ext_Booleans&&to.ext_Numbers===from.ext_Numbers&&to.ext_Strings===from.ext_Strings&&to.ext_Names.join('\0')===from.ext_Names.join('\0'))return;
    if(to.ext_Strings&&(from.ext_Booleans+from.ext_Numbers))adjust_cancels(to,from);
    if(from.ext_Strings&&(to.ext_Booleans+to.ext_Numbers))adjust_cancels(from,to);
    function part(t,k){return k===0?t.ext_Names.slice(0,t.ext_Booleans):k===1?t.ext_Names.slice(t.ext_Booleans,t.ext_Booleans+t.ext_Numbers):t.ext_Names.slice(t.ext_Booleans+t.ext_Numbers)}
    function merge(a,b){var o=[],i=0,j=0;while(i<a.length&&j<b.length){var c=cmpC(a[i],b[j]);if(c<0)o.push(a[i++]);else if(c>0)o.push(b[j++]);else{o.push(a[i]);i++;j++}}return o.concat(a.slice(i),b.slice(j))}
    var mb=merge(part(to,0),part(from,0)),mn=merge(part(to,1),part(from,1)),ms=merge(part(to,2),part(from,2));
    realign(to,mb,mn,ms);realign(from,mb,mn,ms)}
  function realign(t,mb,mn,ms){
    function get(type,nm){var b=type===0?0:type===1?t.ext_Booleans:t.ext_Booleans+t.ext_Numbers,c=type===0?t.ext_Booleans:type===1?t.ext_Numbers:t.ext_Strings;
      for(var i=0;i<c;i++)if(t.ext_Names[b+i]===nm)return {v:type===0?t.Booleans[BOOLCOUNT+i]:type===1?t.Numbers[NUMCOUNT+i]:t.Strings[STRCOUNT+i]};return null}
    var B=mb.map(function(n){var g=get(0,n);return g?g.v:0}),N=mn.map(function(n){var g=get(1,n);return g?g.v:ABSENT_NUMERIC}),Sv=ms.map(function(n){var g=get(2,n);return g?g.v:null});
    t.Booleans=t.Booleans.slice(0,BOOLCOUNT).concat(B);t.Numbers=t.Numbers.slice(0,NUMCOUNT).concat(N);t.Strings=t.Strings.slice(0,STRCOUNT).concat(Sv);
    t.ext_Booleans=mb.length;t.ext_Numbers=mn.length;t.ext_Strings=ms.length;t.ext_Names=mb.concat(mn,ms);
    t.num_Booleans=BOOLCOUNT+mb.length;t.num_Numbers=NUMCOUNT+mn.length;t.num_Strings=STRCOUNT+ms.length}
  function adjust_cancels(to,from){ /* a cancelled extended string that names a boolean or number of the other becomes that cancel */
    var first=to.ext_Booleans+to.ext_Numbers,last=first+to.ext_Strings;
    for(var j=first;j<last;){var nm=to.ext_Names[j],k=j-first+STRCOUNT;
      if(to.Strings[k]===CAN){var fb=from.ext_Names.slice(0,from.ext_Booleans).indexOf(nm),fn=from.ext_Names.slice(from.ext_Booleans,from.ext_Booleans+from.ext_Numbers).indexOf(nm);
        if(fb>=0||fn>=0){to.Strings.splice(k,1);to.ext_Strings--;to.num_Strings--;to.ext_Names.splice(j,1);last--;
          var e=extend_names(to,nm,fb>=0?BOOLEAN:NUMBER);if(fb>=0)to.Booleans[e.index]=CANCELLED_BOOLEAN;else to.Numbers[e.index]=CANCELLED_NUMERIC;first++;last++;j++;continue}}
      j++}}
  function merge_entry(to,src){
    var from=copyTerm(src);align(to,from);
    for(var i=0;i<from.num_Booleans&&i<to.num_Booleans;i++){if(to.Booleans[i]!==CANCELLED_BOOLEAN){var mb=from.Booleans[i];if(mb===CANCELLED_BOOLEAN)to.Booleans[i]=0;else if(mb===1)to.Booleans[i]=mb}}
    for(i=0;i<from.num_Numbers&&i<to.num_Numbers;i++){if(to.Numbers[i]!==CANCELLED_NUMERIC){var mn=from.Numbers[i];if(mn===CANCELLED_NUMERIC)to.Numbers[i]=ABSENT_NUMERIC;else if(mn!==ABSENT_NUMERIC)to.Numbers[i]=mn}}
    for(i=0;i<from.num_Strings&&i<to.num_Strings;i++){if(to.Strings[i]!==CAN){var ms=from.Strings[i];if(ms===CAN)to.Strings[i]=null;else if(ms!==null)to.Strings[i]=ms}}}
  function extended_captype(p,which){
    var limit=p.ext_Booleans;if(limit!==0&&which<limit)return BOOLEAN;limit+=p.ext_Numbers;if(limit!==0&&which<limit)return NUMBER;
    limit+=p.ext_Strings;if(limit!==0&&which<limit)return p.Strings[STRCOUNT+which-p.ext_Booleans-p.ext_Numbers]!==CAN?STRING:CANCEL;return CANCEL}
  function invalid_merge(to,from){
    var rc=false,to_name=first_name(to.term_names),from_name=first_name(from.term_names);
    for(var n=0;n<from.ext_Names.length;n++){var cap=from.ext_Names[n],w=to.ext_Names.indexOf(cap);if(w<0)w=to.ext_Names.length+1;
      var tt=extended_captype(to,w),tf=extended_captype(from,n);
      if(tt<=STRING&&tf<=STRING&&(tt===STRING)!==(tf===STRING)){
        var tn=['boolean','number','string'];
        if(to_name!==from_name)warning('merge of '+from_name+' to '+to_name+' changes type of '+cap+' from '+tn[tf]+' to '+tn[tt]);
        else warning('merge of '+to_name+' changes type of '+cap+' from '+tn[tf]+' to '+tn[tt]);rc=true}}
    return rc}
  function check_collisions(n1,n2,counter){
    function fb(s){return s.indexOf('|')<0?s.slice(0,MAX_NAME_SIZE)+'|':s}
    n1=fb(n1);n2=fb(n2);var A=n1.split('|').slice(0,-1),B=n2.split('|').slice(0,-1);
    for(var i=0;i<A.length;i++)for(var j=0;j<B.length;j++)if(A[i]===B[j]){if(counter>0)io.err("Name collision '"+A[i]+"' between\n");return true}
    return false}
  function remove_collision(e1,e2){ /* the matching alias leaves the second entry's names, unless it is its last */
    var n1=e1.tterm.term_names,n2=e2.tterm.term_names,removed=false;
    var A=n1.split('|'),B=n2.split('|');
    outer:for(var i=0;i<A.length;i++){for(var j=0;j<B.length;j++){if(A[i]===B[j]){
      if(j!==0||B.length>1){B.splice(j,1);e2.tterm.term_names=B.join('|');io.err('...now\t'+e2.tterm.term_names+'\n');removed=true}
      else io.err("Cannot remove alias '"+B[j]+"'\n");
      break}}if(removed)break outer}
    return removed}
  this.resolve_uses=function(list,fullresolve,literal){
    var multiples=0,qp,rp,i,j;
    for(var a=0;a<list.length;a++){var matchcount=0;qp=list[a];
      for(var b=a+1;b<list.length;b++){rp=list[b];
        if(false&&check_collisions(qp.tterm.term_names,rp.tterm.term_names,matchcount+1)){}}}
    /* (ncurses compares pointers here, qp > rp: entries later in memory against earlier ones) */
    /* (the check for names that collide compares the entries' addresses, qp > rp, over entries that follow: it never fires on Linux) */
    if(multiples>0)return false;
    var total_unresolved=0;G.col=-1;
    list.forEach(function(qp){
      for(i=0;i<qp.nuses;i++){var foundit=false,child=first_name(qp.tterm.term_names),lookfor=qp.uses[i].name;
        if(lookfor==null)continue;set_type(child);
        list.forEach(function(rp){if(rp!==qp&&name_match(rp.tterm.term_names,lookfor,'|')){qp.uses[i].link=rp;foundit=true;
          for(j=0;j<i;++j)if(qp.uses[j].link&&qp.uses[j].link.tterm.term_names===rp.tterm.term_names){warning('duplicate use='+lookfor);break}}});
        if(!foundit){var t=io.sysEntry(lookfor,self);if(t){rp={tterm:t,nuses:0,uses:[]};qp.uses[i].link=rp;foundit=true;
            for(j=0;j<i;++j)if(qp.uses[j].link&&qp.uses[j].link.tterm.term_names===rp.tterm.term_names){warning('duplicate use='+lookfor);break}}}
        if(!foundit){total_unresolved++;G.line=qp.uses[i].line;warning('resolution of use='+lookfor+' failed');qp.uses[i].link=null}}});
    if(total_unresolved)return false;
    if(fullresolve){var keepgoing;
      do{var attempts=false,progress=false;keepgoing=false;
        for(var q=0;q<list.length;q++){qp=list[q];
          if(qp.nuses>0){attempts=true;var incomplete=false;
            for(i=0;i<qp.nuses;i++)if(qp.uses[i].link&&qp.uses[i].link.nuses){incomplete=true;break}
            if(!incomplete){var merged=copyTerm(qp.tterm);
              for(;qp.nuses;qp.nuses--){var n=qp.nuses-1;if(invalid_merge(merged,qp.uses[n].link.tterm))return false;merge_entry(merged,qp.uses[n].link.tterm)}
              if(invalid_merge(merged,qp.tterm))return false;merge_entry(merged,qp.tterm);
              qp.tterm=merged;progress=true}
            keepgoing=true}}
        if(!progress&&attempts){list.forEach(function(qp){for(i=0;i<qp.nuses;++i)warning('problem with use='+qp.uses[i].name)});warning('merge failed, infinite loop');return false}
      }while(keepgoing)}
    if(fullresolve){G.col=-1;list.forEach(function(qp){G.line=qp.startline;set_type(first_name(qp.tterm.term_names));
      if(!literal){var St=qp.tterm.Strings;if(St[I.acsc]===null&&PRESENT(St[I.smacs])&&PRESENT(St[I.rmacs]))St[I.acsc]=VT_ACSC}})}
    return true};
  this.read_entry_source=function(text,literal,silent){
    var list=[],old=G.suppress;if(silent)G.suppress=true;
    reset_input(text);Sc.separator=',';
    for(;;){var e=parse_entry(literal,silent);if(!e)break;if(!isalnum(e.tterm.term_names.charAt(0)))err_abort('terminal names must start with letter or digit');list.push(e)}
    G.suppress=old;return list};
  this.nametrans=function(name){var e=find_entry(name,false);if(!e)return null;var k=e.type===BOOLEAN?'b':e.type===NUMBER?'n':'s';if(e.index<=OK_from[k]&&fromtc[k][e.index])return codes[k][e.index];return null};
  this.STRCOUNT=STRCOUNT;this.CAN=CAN;this.I=I;this.write_strings_brace=function(t){ /* tic's write_it: %{n} as %'c' where that is shorter */
    for(var n=0;n<STRCOUNT;n++){var s=t.Strings[n];if(VALID(s)&&s.indexOf('{')>=0){var d='',k=0;
      while(k<s.length){var ch=s.charAt(k++);d+=ch;if(ch==='\\'){if(k>=s.length)break;d+=s.charAt(k++)}else if(ch==='%'&&s.charAt(k)==='{'){var r=strtol0(s.slice(k+1)),v=k+1+r.len;
          if(r.len&&s.charAt(v)==='}'&&r.v>0&&r.v!==92&&r.v<127&&isprintC(r.v)){d+="'"+String.fromCharCode(r.v)+"'";k=v+1}}}
      if(d.length<s.length)t.Strings[n]=d}}};
}

/* ---------- tic.c's main: tic, and captoinfo and infotocap, which are tic under other names ---------- */
var USAGE='[-e names] [-o dir] [-R name] [-v[n]] [-V] [-w[n]] [-1aCDcfGgIKLNrsTtUx] source-file\n';
var OPTS=['Options:','  -0         format translation output all capabilities on one line','  -1         format translation output one capability per line',
  '  -a         retain commented-out capabilities (sets -x also)','  -C         translate entries to termcap source form','  -D         print list of tic\'s database locations (first must be writable)',
  '  -c         check only, validate input without compiling or translating','  -e<names>  translate/compile only entries named by comma-separated list','  -f         format complex strings for readability',
  '  -G         format %{number} to %\'char\'','  -g         format %\'char\' to %{number}','  -I         translate entries to terminfo source form','  -K         translate entries to termcap source form with BSD syntax',
  '  -L         translate entries to full terminfo source form','  -N         disable smart defaults for source translation','  -o<dir>    set output directory for compiled entry writes',
  '  -Q[n]      dump compiled description','  -q    brief listing, removes headers','  -R<name>   restrict translation to given terminfo/termcap version',
  '  -r         force resolution of all use entries in source translation','  -s         print summary statistics','  -T         remove size-restrictions on compiled description',
  '  -t         suppress commented-out capabilities','  -U         suppress post-processing of entries','  -V         print version','  -W         wrap long strings according to -w[n] option',
  '  -v[n]      set verbosity level','  -w[n]      set format width for translation output','  -x         treat unknown capabilities as user-defined','','Parameters:','  <file>     file to translate or compile',''].join('\n');
function getopt(argv,optstring,prog,io){ /* glibc's getopt (no long options): options anywhere before --, operands kept in order; a word
    starting with -- is one more run of letters (--bogus: '-' first). It is named by argv[0] as typed (prog), and tic's usage() ends it
    at the first error, so nothing after that is looked at */
  var opts=[],ops=[],i=0;
  while(i<argv.length){var a=argv[i];
    if(a==='--'){ops=ops.concat(argv.slice(i+1));break}
    if(a.charAt(0)!=='-'||a==='-'){ops.push(a);i++;continue}
    for(var j=1;j<a.length;j++){var c=a.charAt(j),k=optstring.indexOf(c);
      if(k<0||c===':'){io.err(prog+": invalid option -- '"+c+"'\n");opts.push({c:'?'});return {opts:opts,ops:ops}}
      if(optstring.charAt(k+1)===':'){var v=a.slice(j+1);if(v===''){i++;if(i>=argv.length){io.err(prog+": option requires an argument -- '"+c+"'\n");opts.push({c:'?'});return {opts:opts,ops:ops}}v=argv[i]}opts.push({c:c,v:v});break}
      opts.push({c:c})}
    i++}
  return {opts:opts,ops:ops}}
function runTic(prog,argv,io,argv0){
  var nc=new Compiler(io),G=nc.G,status=0;
  function out(s){io.out(s)} function err(s){io.err(s)}
  try{
    var infodump=prog==='captoinfo',capdump=prog==='infotocap',v_opt=-1,smart_defaults=true,outform=infodump?nc.F.TERMINFO:capdump?nc.F.TERMCAP:nc.F.TERMINFO,
      sortmode=capdump?nc.SM.TERMCAP:nc.SM.TERMINFO,width=60,height=65535,formatted=false,literal=false,numbers=0,forceresolve=false,limited=true,tversion=null,
      outdir=null,check_only=false,suppress_untranslatable=false,quickdump=0,quiet=false,wrap_strings=false,showsummary=false,namelst=null,using_extensions=false,last_opt='?';
    G.user_definable=false;G.strict_bsd=0;
    var go=getopt(argv,'0123456789CDIKLNQR:TUVWace:fGgo:qrstvwx',argv0||prog,io);
    function usage(){err('Usage: '+prog+' '+USAGE+'\n'+OPTS);throw new nc.Abort(1)}
    function make_namelist(src){
      var dst=[];
      if(src.indexOf('/')>=0){var r=io.readSource(src,prog);if(r.error){err(r.error);throw new nc.Abort(1)}
        r.text.split('\n').forEach(function(l,ix,arr){if(ix===arr.length-1&&l==='')return;var t=l.replace(/^[ \t\n\r\f\v]+/,'');if(t!==''){t=t.replace(/[ \t\n\r\f\v]+$/,'');if(t==='')t=l.trim().charAt(0);dst.push(t)}})}
      else src.split(',').forEach(function(x){var t=x.trim();if(t!=='')dst.push(t)});
      if(showsummary){err('Entries that will be compiled:\n');dst.forEach(function(n,i){err((i+1)+':'+n+'\n')})}
      return dst}
    for(var oi=0;oi<go.opts.length;oi++){var o=go.opts[oi],c=o.c;
      if(isdigit(c)){
        if(last_opt==='Q'){quickdump=quickdump*10+(+c);continue}
        if(last_opt==='v'){v_opt=v_opt*10+(+c);continue}
        if(last_opt==='w'){width=width*10+(+c);continue}
        if(c==='0'){last_opt=c;width=65535;height=1;continue}
        if(c==='1'){last_opt=c;width=0;continue}
        usage()}
      switch(c){
      case 'K':G.strict_bsd=1;break;
      case 'C':capdump=true;outform=nc.F.TERMCAP;sortmode=nc.SM.TERMCAP;break;
      case 'D':return showDatabases(outdir);
      case 'I':infodump=true;outform=nc.F.TERMINFO;sortmode=nc.SM.TERMINFO;break;
      case 'L':infodump=true;outform=nc.F.VARIABLE;sortmode=nc.SM.VARIABLE;break;
      case 'N':smart_defaults=false;literal=true;break;
      case 'Q':quickdump=0;break;
      case 'R':tversion=o.v;break;
      case 'T':limited=false;break;
      case 'U':literal=true;break;
      case 'V':out('ncurses 6.5.20250216\n');return 0;
      case 'W':wrap_strings=true;break;
      case 'c':check_only=true;break;
      case 'e':namelst=make_namelist(o.v);break;
      case 'f':formatted=true;break;
      case 'G':numbers=1;break;
      case 'g':numbers=-1;break;
      case 'o':outdir=o.v;break;
      case 'q':quiet=true;break;
      case 'r':forceresolve=true;break;
      case 's':showsummary=true;break;
      case 'v':v_opt=0;break;
      case 'w':width=0;break;
      case 't':G.disable_period=false;suppress_untranslatable=true;break;
      case 'a':G.disable_period=true;using_extensions=true;break;
      case 'x':using_extensions=true;break;
      default:usage()}
      last_opt=c}
    var debug_level=v_opt<0?0:v_opt===0?1:v_opt; /* VtoTrace */
    G.tracing=debug_level;
    if(using_extensions)G.user_definable=true;
    function showDatabases(od){
      var specific=od!=null||io.env('TERMINFO')!=null,tried=null,r;
      if(od==null)od=io.env('TERMINFO')||'/etc/terminfo';
      if((r=io.validDb(od))!=null)out(r+'\n');else tried=od;
      var home=io.env('HOME')!=null?io.env('HOME')+'/.terminfo':null;
      if(home!=null){if((r=io.validDb(home))!=null)out(r+'\n');else if(!specific)tried=home}
      if(tried){err(prog+': '+tried+' (no permission)\n');return 1}
      return 0}
    var source_file,ops=go.ops,text=null;
    if(ops.length){source_file=ops[0];
      if(ops.length>1){err(prog+': Too many file names.  Usage:\n\t'+prog+' '+USAGE);return 1}}
    else if(infodump===true){
      source_file='/etc/termcap';var termcap=io.env('TERMCAP');
      if(termcap!=null&&io.env('TERM')!=null&&(namelst=make_namelist(io.env('TERM')))!=null){
        if(io.exists(termcap))source_file=termcap;else{text=termcap+'\n';source_file=io.tmpName()}}}
    else{err(prog+': File name needed.  Usage:\n\t'+prog+' '+USAGE);return 1}
    if(text===null){var r=io.readSource(source_file,prog);if(r.error){err(r.error);return 1}text=r.text;if(source_file==='-')source_file='<stdin>'}
    if(infodump||check_only)nc.dump_init(tversion,smart_defaults?outform:nc.F.LITERAL,sortmode,wrap_strings,width,height,debug_level,formatted||check_only,check_only,quickdump);
    else if(capdump)nc.dump_init(tversion,outform,sortmode,wrap_strings,width,height,debug_level,false,false,0);
    G.source=source_file;
    var list=nc.read_entry_source(text,!smart_defaults||literal,false);
    if(check_only||(!infodump&&!capdump)||forceresolve){if(!nc.resolve_uses(list,true,literal)&&!check_only)return 1}
    function matches(nl,hay){if(nl==null)return true;for(var n=0;n<nl.length;n++)if(nc.name_match(hay,nl[n],'|'))return true;return false}
    if(check_only&&limited&&(capdump||infodump)){list.forEach(function(qp){if(matches(namelst,qp.tterm.term_names)){var len=nc.fmt_entry(qp.tterm,null,false,true,infodump,numbers);
      if(len>(infodump?4096:1023))err(prog+': resolved '+nc.first_name(qp.tterm.term_names)+' entry is '+len+' bytes long\n')}})}
    if(check_only){G.col=G.line=-1;
      list.forEach(function(qp){if(matches(namelst,qp.tterm.term_names)){nc.set_type(nc.first_name(qp.tterm.term_names));G.line=qp.startline;nc.repair_acsc(qp.tterm);
        var save=io.out;io.out=function(){};nc.dump_entry(qp.tterm,suppress_untranslatable,limited,numbers,null);io.out=save}})}
    else if(!infodump&&!capdump){
      var dir=io.setWritedir(outdir,nc);
      var written=0;
      list.forEach(function(qp){if(matches(namelst,qp.tterm.term_names)){nc.write_strings_brace(qp.tterm);nc.set_type(nc.first_name(qp.tterm.term_names));G.line=qp.startline;
        if(io.writeEntry(dir,qp.tterm,nc.write_object(qp.tterm),nc))written++}});
      if(showsummary){if(written)err(written+' entries written to '+dir+'\n');else err('No entries written\n')}
    }else{
      G.col=G.line=-1;
      list.forEach(function(qp){if(matches(namelst,qp.tterm.term_names)){
        nc.set_type(nc.first_name(qp.tterm.term_names));
        if(!quiet){var cm=text.slice(qp.cstart,qp.cend);if(infodump)out(cm);else out(translateComment(cm,nc))}
        nc.repair_acsc(qp.tterm);nc.dump_entry(qp.tterm,suppress_untranslatable,limited,numbers,null);
        for(var j=0;j<qp.nuses;j++)nc.dump_uses(qp.uses[j].name,!capdump);
        var len=nc.show_entry();if(debug_level!==0&&!limited)out('# length='+len+'\n')}});
      if(!namelst&&list.length&&!quiet){var tail=text.slice(list[list.length-1].cend),oldc='',in_comment=false,trailing=false,o2='';
        for(var q=0;q<tail.length;q++){var ch=tail.charAt(q);if(oldc==='\n'){if(ch==='#'){trailing=true;in_comment=true}else in_comment=false}
          if(trailing&&(in_comment||(oldc==='\n'&&ch==='\n')))o2+=ch;oldc=ch}
        out(o2)}
    }
    return 0;
  }catch(e){if(e instanceof nc.Abort)return e.code;throw e}
}
function translateComment(s,nc){ /* put_translate: <name> in a comment becomes :code: */
  var o='',in_name=false,nb='';
  for(var i=0;i<s.length;i++){var c=s.charAt(i);
    if(in_name){
      if(c==='\n'||c==='@'){o+='<'+nb+c;in_name=false}
      else if(c!=='>')nb+=c;
      else{in_name=false;var suffix='',up=nb.indexOf('#');if(up<0)up=nb.indexOf('=');if(up<0){var at=nb.indexOf('@');if(at>=0&&nb.charAt(at+1)==='>')up=at}
        if(up>=0){suffix=nb.slice(up);nb=nb.slice(0,up)}
        var tp=nc.nametrans(nb);if(tp!=null)o+=':'+tp+suffix+':';else o+='<'+nb+suffix+'>'}}
    else{nb='';if(c==='<')in_name=true;else o+=c}}
  return o}
return {Compiler:Compiler,EXT:EXTDATA,CAN:CAN,newTerm:newTerm,runTic:runTic};
})();

/* ---------- the programs on the machine: their files, the guest's terminal ---------- */
var ERRNO={ENOENT:[2,'No such file or directory'],EACCES:[13,'Permission denied'],ENOTDIR:[20,'Not a directory'],EEXIST:[17,'File exists']};
function latin(u){var s='';for(var i=0;i<u.length;i+=4096)s+=String.fromCharCode.apply(null,Array.prototype.slice.call(u.subarray(i,i+4096)));return s}
function bytes(s){var u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u}
function sysText(name){ /* the system's description of that name (or alias), as infocmp -x prints it */
  var T=D.terminfo||{},key=null;
  for(var k in T){var nm=T[k][1].split('\n')[0].replace(/,$/,'').split('|');if(nm.slice(0,nm.length>1?-1:1).indexOf(name)>=0){key=k;break}}
  return key===null?null:T[key][1]+(NC.EXT[key]?'\t'+NC.EXT[key]+'\n':'')}
function stripExt(t){t.Booleans.length=t.num_Booleans=t.num_Booleans-t.ext_Booleans;t.Numbers.length=t.num_Numbers=t.num_Numbers-t.ext_Numbers;t.Strings.length=t.num_Strings=t.num_Strings-t.ext_Strings;
  t.ext_Booleans=t.ext_Numbers=t.ext_Strings=0;t.ext_Names=[]}
D.ncRun=function(prog,W,stdinText,argv0){
  var E=D.envAll(),home=E.HOME;
  function isDir(n){return n&&n.type==='d'}
  function find(p){return P.find(p,true,true)}
  var pend={o:'',e:''};
  function emit(fd,s){pend[fd]+=s;var k;while((k=pend[fd].indexOf('\n'))>=0){var l=D.TD.decode(bytes(pend[fd].slice(0,k)));pend[fd]=pend[fd].slice(k+1);if(fd==='o')P.say([l]);else P.typeLine(l,'err')}}
  function makeRoot(p){ /* make_db_root: '' or the errno's name */
    var a=P.norm(p),n=find(a);
    if(!n){var up=P.dirOf(a),d=find(up);if(!d)return 'ENOENT';if(!isDir(d))return 'ENOTDIR';if(!P.canWrite(a))return 'EACCES';
      P.put(a,'d',{owner:P.st.user,date:P.now(),mode:P.newMode('d')});return ''}
    if(!isDir(n))return 'ENOTDIR';if(!P.mayPut(n))return 'EACCES';return ''}
  var io={prog:prog,out:function(s){emit('o',s)},err:function(s){emit('e',s)},
    env:function(n){return n in E?E[n]:undefined},exists:function(p){return !!find(P.norm(p))},tmpName:function(){return '/tmp/'+Math.random().toString(36).slice(2,8)},
    readSource:function(f,pg){
      if(f==='-'||f==='/dev/stdin')return {text:stdinText||''};
      var n=find(P.norm(f));
      if(!n)return {error:pg+": cannot open '"+f+"': "+(P.shut&&P.shut(f)?'Permission denied':'No such file or directory')+'\n'};
      if(isDir(n))return {error:pg+": cannot open '"+f+"'; it is not a file\n"};
      if(n.dev||/^\/dev\//.test(P.norm(f)))return {error:pg+": cannot open '"+f+"': Success\n"}; /* safe_fopen takes regular files only */
      var r=P.unread(n);if(!r||r.prot)return {error:pg+": cannot open '"+f+"': Permission denied\n"};
      return {text:latin(D.bytesOf(P.text(r)))}},
    validDb:function(p){var a=P.norm(p),n=find(a);if(n)return isDir(n)&&P.mayPut(n)?p:null;var d=find(P.dirOf(a));return isDir(d)&&P.mayPut(d)?p:null},
    sysEntry:function(name,nc){
      var dirs=[];if(E.TERMINFO)dirs.push(E.TERMINFO);if(home)dirs.push(home+'/.terminfo');
      for(var i=0;i<dirs.length;i++){var n=find(P.norm(dirs[i]+'/'+name.charAt(0)+'/'+name));
        if(n&&n.type!=='d'){var r=P.unread(n);if(r&&!r.prot){var t=nc.read_object(D.bytesOf(P.text(r)));if(t)return t}}}
      var txt=sysText(name);if(txt===null)return null;
      var c=new NC.Compiler({out:function(){},err:function(){},prog:'tic'});c.G.user_definable=true;c.G.source=name;
      var L=c.read_entry_source(txt,true,true),t2=L[0].tterm;if(!nc.G.user_definable)stripExt(t2);return t2},
    setWritedir:function(od,nc){
      var d=od!=null?od:(E.TERMINFO||'/etc/terminfo'),e=makeRoot(d);
      if(e){if(od==null&&home!=null&&!E.TERMINFO_unset){var h=home+'/.terminfo';if(!makeRoot(h))return P.norm(h)}
        nc.err_abort((od==null&&home!=null?home+'/.terminfo':d)+': (errno '+ERRNO[e][0]+') '+ERRNO[e][1])}
      return P.norm(d)},
    writeEntry:function(dir,t,u,nc){
      var nm=t.term_names.split('|'),first=nm[0],others=nm.length>1?nm.slice(1,-1):[];
      function sub(ch){if(!/[A-Za-z0-9]/.test(ch))nc.err_abort('Illegal terminfo subdirectory "'+ch+'"');var e=makeRoot(dir+'/'+ch);if(e)nc.err_abort(dir+'/'+ch+': (errno '+ERRNO[e][0]+') '+ERRNO[e][1])}
      sub(first.charAt(0));var fn=first.charAt(0)+'/'+first,path=dir+'/'+fn;
      var bin=new Uint8Array(u),L=P.lines(D.toBin(bin));L.raw=true;
      if(!P.writeFile(path,L,false)){nc.err_abort('cannot open '+dir+'/'+fn+': (errno 13) Permission denied')}
      var wn=P.find(path,true);if(wn)wn.bin=true;
      others.forEach(function(a){
        if(a.indexOf('/')>=0){nc.warning('cannot link alias '+a+'.');return}
        sub(a.charAt(0));var ln=dir+'/'+a.charAt(0)+'/'+a;
        if(ln===path){nc.warning('self-synonym ignored');return}
        if(!P.canWrite(ln))return;
        if(P.find(ln,true,false,true))P.unlink(ln);
        P.symlink(ln,first.charAt(0)===a.charAt(0)?first:'../'+fn,'lrwxrwxrwx')});
      return true}};
  return NC.runTic(prog,W,io,argv0);
};
/* run as a program: the system's descriptions loaded, the standard input read first where the source is - or /dev/stdin */
D.ncProg=function(prog,W,argv0){ /* argv0: the word it was run by (/usr/bin/tic), which getopt's messages name */
  var st=0,txt=null,needIn=W.some(function(x){return x==='-'||x==='/dev/stdin'});
  P.queue(function(){if(!D.terminfo)return P.load(['terminfo.js'])});
  if(needIn)P.queue(function(){var L=P.stdin();if(L){txt=latin(D.bytesOf(L));return}return new Promise(function(r){P.input([],function(L2){txt=latin(D.bytesOf(L2||[]));r()})})});
  P.queue(function(){st=D.ncRun(prog,W,txt,argv0)});
  P.queue(function(){P.status(st)});
};
})(window.Phosphor);
