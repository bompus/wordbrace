# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2026-12-24 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, eta 4.6.1, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.1, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261217.1.

Speeds are renders per second, one at a time, and the middle of 3 runs, or of 5 where 3 did not settle every comparison. A higher number is better. Wordbrace comes
first; the others are in the order of the first column. An engine that generates code cannot run a stored template
where that is forbidden, such as in Cloudflare Workers, and shows "does not run" there. Wordbrace has its limits
on, and at first use it also checks every name; the others do not check names. "Wordbrace, built" are the same
templates, made into functions by `wordbrace/build` before the program started.

In the link, Wordbrace, Goatee, and LiquidJS encode the value for an address, each in the way that its documentation
shows. The others document no way of their own, so they escape the value for HTML or put it in as it is. Only Wordbrace
also checks where the address leads.

micromustache remembers the names that it read, also for other templates, and has no way to turn that off. The rules
ask for a first use with nothing kept, so its speeds at first use are exploratory and are not compared.

## In Bun

### Repeated use

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 11,100,000 | 33,400,000 |                 6,950,000 |              1,570,000 |                    18,300 |         2,140,000 |
| **Wordbrace, built**  | in the build   | 14,200,000 | 38,200,000 |                10,600,000 |              2,040,000 |                    22,900 |         2,450,000 |
| Hand-written function | no engine      | 15,800,000 | 25,100,000 |                12,500,000 |              2,160,000 |                    26,200 |         1,550,000 |
| Tempura               | yes            |  8,440,000 | 30,500,000 |                 6,420,000 |              1,140,000 |                    14,500 |         2,350,000 |
| Eta                   | yes            |  5,150,000 | 27,600,000 |                 4,530,000 |                833,000 |                     9,600 |         1,730,000 |
| Mustache              | no             |  3,440,000 |  6,120,000 |                 1,720,000 |                479,000 |                     5,970 |           117,000 |
| Handlebars            | yes            |  2,720,000 |  5,110,000 |                 1,830,000 |                477,000 |                     6,490 |         1,270,000 |
| LiquidJS              | no             |  1,520,000 |  2,630,000 |                   910,000 |                147,000 |                     1,760 |           638,000 |
| Goatee                | no             |    620,000 |  1,040,000 |                   168,000 |                180,000 |                     4,500 |            14,300 |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.1 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Eta                                 | 2.1 times as fast  | no clear difference | 1.5 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.2 times as fast   |
| Goatee                              | 17.8 times as fast | 32.0 times as fast  | 41.5 times as fast      | 8.7 times as fast    | 4.1 times as fast       | 149.3 times as fast |
| Handlebars                          | 4.1 times as fast  | 6.5 times as fast   | 3.8 times as fast       | 3.3 times as fast    | 2.8 times as fast       | 1.7 times as fast   |
| LiquidJS                            | 7.3 times as fast  | 12.7 times as fast  | 7.6 times as fast       | 10.7 times as fast   | 10.4 times as fast      | 3.4 times as fast   |
| micromustache                       | not compared       | 1.4 times as fast   | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.4 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.2 times as fast  | 5.5 times as fast   | 4.0 times as fast       | 3.3 times as fast    | 3.1 times as fast       | 18.3 times as fast  |
| Tempura                             | 1.3 times as fast  | no clear difference | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       | slower: 0.91 times  |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | no clear difference | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.1 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 16,500,000 | 23,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,030,000 |  6,180,000 |                 2,440,000 |                383,000 |                     4,640 |           162,000 |
| @huggingface/jinja | no             |  2,450,000 |  2,750,000 |                 1,990,000 |                316,000 |                     4,980 |         1,330,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,600,000 | 31,400,000 |                 6,560,000 |              1,510,000 |                    17,700 |         1,850,000 |
| **Wordbrace, built**  | in the build   | 13,700,000 | 36,800,000 |                10,100,000 |              1,940,000 |                    21,400 |         2,220,000 |
| Hand-written function | no engine      | 14,900,000 | 23,700,000 |                11,600,000 |              2,060,000 |                    25,100 |         1,420,000 |
| Tempura               | yes            |  7,710,000 | 26,400,000 |                 5,960,000 |              1,100,000 |                    13,500 |         2,080,000 |
| Eta                   | yes            |  4,990,000 | 23,300,000 |                 4,350,000 |                812,000 |                     9,330 |         1,540,000 |
| Mustache              | no             |  3,330,000 |  5,730,000 |                 1,670,000 |                467,000 |                     5,730 |           115,000 |
| Handlebars            | yes            |  2,580,000 |  3,980,000 |                 1,590,000 |                461,000 |                     6,270 |         1,110,000 |
| LiquidJS              | no             |  1,470,000 |  2,420,000 |                   888,000 |                142,000 |                     1,720 |           600,000 |
| Goatee                | no             |    574,000 |    924,000 |                   160,000 |                173,000 |                     4,320 |            13,300 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,100,000 | 19,600,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,650,000 |  5,530,000 |                 2,350,000 |                369,000 |                     4,530 |           158,000 |
| @huggingface/jinja | no             |  2,310,000 |  2,500,000 |                 1,830,000 |                283,000 |                     4,500 |         1,160,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,440,000 | 8,390,000 |                   498,000 |                337,000 |                    15,200 |           124,000 |
| Tempura       | yes            |   712,000 |   943,000 |                   427,000 |                335,000 |                    12,700 |           341,000 |
| Eta           | yes            |   685,000 | 1,030,000 |                   451,000 |                278,000 |                     7,900 |           219,000 |
| Mustache      | no             |   606,000 |   594,000 |                   146,000 |                190,000 |                     5,760 |             9,320 |
| Goatee        | no             |   586,000 | 1,050,000 |                   166,000 |                174,000 |                     4,470 |            14,900 |
| LiquidJS      | no             |   404,000 |   634,000 |                   164,000 |                 86,700 |                     1,730 |            25,800 |
| Handlebars    | yes            |    40,600 |    93,700 |                    11,900 |                 16,900 |                     3,120 |            18,100 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 8.6 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Eta                | 3.6 times as fast  | 8.2 times as fast  | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       | slower: 0.57 times |
| Goatee             | 4.2 times as fast  | 8.0 times as fast  | 3.0 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.3 times as fast  |
| Handlebars         | 60.1 times as fast | 89.5 times as fast | 41.8 times as fast      | 19.9 times as fast   | 4.9 times as fast       | 6.9 times as fast  |
| LiquidJS           | 6.0 times as fast  | 13.2 times as fast | 3.0 times as fast       | 3.9 times as fast    | 8.8 times as fast       | 4.8 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 6.5 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.0 times as fast  | 14.1 times as fast | 3.4 times as fast       | 1.8 times as fast    | 2.6 times as fast       | 13.3 times as fast |
| Tempura            | 3.4 times as fast  | 8.9 times as fast  | 1.2 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.36 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,440,000 | 7,970,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   581,000 |   971,000 |                   317,000 |                158,000 |                     4,840 |           176,000 |
| model-language     | no             |   341,000 | 1,290,000 |                   183,000 |                135,000 |                     4,500 |            96,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,320,000 | 7,870,000 |                   472,000 |                316,000 |                    14,700 |           117,000 |
| Tempura       | yes            |   674,000 |   909,000 |                   411,000 |                313,000 |                    11,400 |           308,000 |
| Eta           | yes            |   623,000 |   957,000 |                   413,000 |                265,000 |                     7,570 |           207,000 |
| Mustache      | no             |   583,000 |   556,000 |                   136,000 |                177,000 |                     5,510 |             8,330 |
| Goatee        | no             |   541,000 |   989,000 |                   156,000 |                165,000 |                     4,310 |            13,900 |
| LiquidJS      | no             |   363,000 |   614,000 |                   157,000 |                 80,500 |                     1,670 |            24,900 |
| Handlebars    | yes            |    35,200 |    83,300 |                    11,000 |                 16,000 |                     2,990 |            17,300 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,140,000 | 7,300,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   524,000 |   897,000 |                   294,000 |                142,000 |                     4,110 |           171,000 |
| model-language     | no             |   317,000 | 1,210,000 |                   174,000 |                127,000 |                     4,350 |            90,800 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,900,000 |   32,800,000 |                 5,760,000 |              1,360,000 |                    16,200 |         1,980,000 |
| **Wordbrace, built**  | in the build   |   11,800,000 |   30,500,000 |                 9,580,000 |              2,990,000 |                    36,500 |         2,470,000 |
| Hand-written function | no engine      |   14,800,000 |   44,800,000 |                11,900,000 |              3,450,000 |                    43,300 |         1,600,000 |
| Mustache              | no             |    3,320,000 |    5,660,000 |                 1,520,000 |                491,000 |                     5,870 |           286,000 |
| LiquidJS              | no             |      897,000 |    1,820,000 |                   549,000 |                 98,300 |                     1,160 |           446,000 |
| Goatee                | no             |      746,000 |    1,460,000 |                   270,000 |                209,000 |                     3,640 |            40,400 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.1 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.6 times as fast | 22.5 times as fast  | 21.3 times as fast      | 6.5 times as fast    | 4.5 times as fast       | 48.9 times as fast |
| LiquidJS                            | 12.2 times as fast | 18.0 times as fast  | 10.5 times as fast      | 13.9 times as fast   | 14.0 times as fast      | 4.4 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast   | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.9 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 5.8 times as fast   | 3.8 times as fast       | 2.8 times as fast    | 2.8 times as fast       | 6.9 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | no clear difference | 1.7 times as fast       | 2.2 times as fast    | 2.2 times as fast       | 1.3 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,800,000 | 24,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,860,000 |  8,510,000 |                 4,240,000 |                680,000 |                     7,950 |           453,000 |
| @huggingface/jinja | no             |  2,300,000 |  2,490,000 |                 1,870,000 |                276,000 |                     3,500 |         1,190,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,400,000 |   29,800,000 |                 5,320,000 |              1,240,000 |                    15,700 |         1,880,000 |
| **Wordbrace, built**  | in the build   |   11,500,000 |   27,900,000 |                 8,700,000 |              2,660,000 |                    34,600 |         2,310,000 |
| Hand-written function | no engine      |   14,200,000 |   42,900,000 |                11,000,000 |              3,120,000 |                    40,700 |         1,470,000 |
| Mustache              | no             |    3,270,000 |    5,570,000 |                 1,490,000 |                475,000 |                     5,620 |           278,000 |
| LiquidJS              | no             |      875,000 |    1,710,000 |                   535,000 |                 95,800 |                     1,140 |           428,000 |
| Goatee                | no             |      729,000 |    1,390,000 |                   252,000 |                193,000 |                     3,280 |            37,900 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,600,000 | 23,500,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,670,000 |  8,370,000 |                 3,840,000 |                649,000 |                     7,620 |           418,000 |
| @huggingface/jinja | no             |  2,250,000 |  2,440,000 |                 1,790,000 |                261,000 |                     3,200 |         1,070,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,470,000 |    7,620,000 |                   405,000 |                306,000 |                    15,000 |           115,000 |
| Goatee        | no             |      733,000 |    1,450,000 |                   265,000 |                211,000 |                     3,660 |            39,300 |
| Mustache      | no             |      513,000 |      478,000 |                   124,000 |                183,000 |                     5,690 |             8,260 |
| LiquidJS      | no             |      267,000 |      421,000 |                   114,000 |                 63,700 |                     1,140 |            17,600 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.1 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.7 times as fast  | 5.3 times as fast  | 1.5 times as fast       | 1.4 times as fast    | 4.1 times as fast       | 2.9 times as fast  |
| LiquidJS           | 13.0 times as fast | 18.1 times as fast | 3.5 times as fast       | 4.8 times as fast    | 13.1 times as fast      | 6.6 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.8 times as fast  | 16.0 times as fast | 3.3 times as fast       | 1.7 times as fast    | 2.6 times as fast       | 14.0 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,610,000 | 8,260,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   816,000 | 1,250,000 |                   402,000 |                182,000 |                     3,510 |           322,000 |
| model-language     | no             |   411,000 | 1,480,000 |                   217,000 |                187,000 |                     7,640 |           162,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,370,000 |    7,440,000 |                   376,000 |                280,000 |                    14,400 |           109,000 |
| Goatee        | no             |      717,000 |    1,360,000 |                   241,000 |                194,000 |                     3,270 |            37,500 |
| Mustache      | no             |      476,000 |      467,000 |                   118,000 |                168,000 |                     5,420 |             7,160 |
| LiquidJS      | no             |      249,000 |      388,000 |                   108,000 |                 62,000 |                     1,100 |            17,200 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,470,000 | 8,080,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   748,000 | 1,170,000 |                   372,000 |                164,000 |                     3,160 |           299,000 |
| model-language     | no             |   393,000 | 1,350,000 |                   199,000 |                173,000 |                     7,110 |           154,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,520,000 |   24,200,000 |                 4,570,000 |              1,080,000 |                    11,400 |         1,690,000 |
| **Wordbrace, built** | in the build   |    7,070,000 |   21,500,000 |                 5,780,000 |              1,210,000 |                    14,800 |         1,550,000 |
| Mustache             | no             |    2,940,000 |    5,710,000 |                 1,440,000 |                497,000 |                     6,370 |           137,000 |
| LiquidJS             | no             |    1,250,000 |    2,240,000 |                   659,000 |                106,000 |                     1,170 |           477,000 |
| Goatee               | no             |      541,000 |    1,270,000 |                   187,000 |                159,000 |                     3,220 |            38,000 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared        | 9.0 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Goatee                              | 12.1 times as fast  | 19.1 times as fast  | 24.4 times as fast      | 6.8 times as fast    | 3.5 times as fast       | 44.4 times as fast  |
| LiquidJS                            | 5.2 times as fast   | 10.8 times as fast  | 6.9 times as fast       | 10.2 times as fast   | 9.8 times as fast       | 3.5 times as fast   |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared        | 3.2 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 2.2 times as fast   | 4.2 times as fast   | 3.2 times as fast       | 2.2 times as fast    | 1.8 times as fast       | 12.3 times as fast  |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | 1.3 times as fast       | no clear difference |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,900,000 | 24,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,790,000 |  7,460,000 |                 2,190,000 |                284,000 |                     3,380 |           226,000 |
| @huggingface/jinja | no             |  2,560,000 |  2,670,000 |                 1,940,000 |                347,000 |                     5,370 |         1,250,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,550,000 |    6,620,000 |                   428,000 |                333,000 |                    10,700 |           120,000 |
| Mustache      | no             |      576,000 |      584,000 |                   150,000 |                196,000 |                     5,780 |             9,500 |
| Goatee        | no             |      540,000 |    1,240,000 |                   188,000 |                160,000 |                     3,180 |            37,900 |
| LiquidJS      | no             |      343,000 |      620,000 |                   150,000 |                 72,400 |                     1,140 |            42,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.6 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.7 times as fast | 5.3 times as fast  | 2.3 times as fast       | 2.1 times as fast    | 3.3 times as fast       | 3.2 times as fast  |
| LiquidJS           | 7.4 times as fast | 10.7 times as fast | 2.8 times as fast       | 4.6 times as fast    | 9.3 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 4.0 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.4 times as fast | 11.3 times as fast | 2.8 times as fast       | 1.7 times as fast    | 1.8 times as fast       | 12.6 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,920,000 | 8,130,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   673,000 |   999,000 |                   314,000 |                187,000 |                     5,240 |           212,000 |
| model-language     | no             |   538,000 | 1,650,000 |                   245,000 |                147,000 |                     3,390 |           128,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,290,000 |        4,150,000 |  4,210,000 |          3,960,000 |                      |                        |
| Goatee        |   159,000 |          155,000 |    260,000 |            236,000 | 26.9 times as fast   | 16.2 times as fast     |
| LiquidJS      |   152,000 |          148,000 |    117,000 |            114,000 | 28.1 times as fast   | 36.1 times as fast     |
| Mustache      | 1,470,000 |        1,440,000 |  1,390,000 |          1,370,000 | 2.9 times as fast    | 3.0 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  439,000 |          421,000 |    355,000 |            344,000 |                      |                        |
| LiquidJS       |   86,200 |           82,900 |     71,100 |             66,300 | 5.1 times as fast    | 5.0 times as fast      |
| model-language |  139,000 |          135,000 |    148,000 |            143,000 | 3.1 times as fast    | 2.4 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,700,000 |       12,000,000 | 14,400,000 |         14,200,000 |                      |                        |
| LiquidJS      |  1,080,000 |        1,050,000 |    884,000 |            806,000 | 11.8 times as fast   | 16.3 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,320,000 |        3,240,000 |  3,320,000 |          3,260,000 |                      |                        |
| LiquidJS      |   965,000 |          943,000 |    812,000 |            742,000 | 3.4 times as fast    | 4.1 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.8 |                             1.5 |
| Eta                |              66.2 |                             7.2 |
| Tempura            |              68.5 |                             2.2 |
| Mustache           |              72.2 |                             6.8 |
| model-language     |              73.4 |                             2.4 |
| Handlebars         |              76.9 |                            31.3 |
| Goatee             |              79.4 |                             0.6 |
| @huggingface/jinja |              80.7 |                             2.5 |
| LiquidJS           |              98.2 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.1 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.86 | 4.27 to 5.34           |
| **Wordbrace, built** |         3.08 | 2.80 to 3.59           |
| micromustache        |         2.99 | 2.70 to 3.60           |
| Tempura              |         3.22 | 2.92 to 3.76           |
| Mustache             |         3.27 | 2.93 to 3.98           |
| Goatee               |         3.55 | 3.16 to 4.36           |
| model-language       |         3.94 | 3.55 to 4.42           |
| Eta                  |         4.29 | 3.91 to 5.04           |
| @huggingface/jinja   |         4.83 | 4.47 to 5.42           |
| Handlebars           |         8.08 | 7.51 to 8.85           |
| LiquidJS             |        10.51 | 10.06 to 11.48         |
| _No engine_          |         1.47 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    19.0 |           56.0 |
| **Wordbrace, built**, without the templates |                     4.1 |            9.9 |
| micromustache                               |                     2.2 |            5.7 |
| Tempura                                     |                     2.6 |            5.6 |
| Mustache                                    |                     2.8 |            6.8 |
| Goatee                                      |                     3.5 |            9.4 |
| Eta                                         |                     5.1 |           14.1 |
| Handlebars, for templates built before      |                     6.4 |           18.2 |
| model-language                              |                     9.4 |           27.9 |
| @huggingface/jinja                          |                    15.3 |           55.3 |
| LiquidJS                                    |                    25.5 |           89.0 |
| Handlebars                                  |                    32.6 |          112.2 |

## Repeat it

```sh
cd bench
bun install --frozen-lockfile
bun run.ts
bun report.ts
```

It needs `oha` and `hyperfine`, and takes about 9 minutes.
