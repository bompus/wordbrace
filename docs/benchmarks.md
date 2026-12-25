# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2026-12-25 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, ejs 7.0.2, eta 4.6.1, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.1, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, nunjucks 3.2.4, pug 3.0.4, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261217.1.

Speeds are renders per second, one at a time, and the middle of 3 runs, or of 5 where 3 did not settle every comparison. A higher number is better. Wordbrace comes
first; the others are in the order of the first column. An engine that generates code cannot run a stored template
where that is forbidden, such as in Cloudflare Workers, and shows "does not run" there. Wordbrace has its limits
on, and at first use it also checks every name; the others do not check names. "Wordbrace, built" are the same
templates, made into functions by `wordbrace/build` before the program started.

In the link, Wordbrace, Goatee, LiquidJS, and Nunjucks encode the value for an address, each in the way that its documentation
shows. The others document no way of their own, so they escape the value for HTML or put it in as it is. Only Wordbrace
also checks where the address leads.

micromustache remembers the names that it read, also for other templates, and has no way to turn that off. The rules
ask for a first use with nothing kept, so its speeds at first use are exploratory and are not compared.

## In Bun

### Repeated use

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,900,000 | 33,600,000 |                 6,930,000 |              1,570,000 |                    18,100 |         1,930,000 |
| **Wordbrace, built**  | in the build   | 14,000,000 | 40,200,000 |                10,500,000 |              2,050,000 |                    22,700 |         2,380,000 |
| Hand-written function | no engine      | 15,400,000 | 25,800,000 |                12,200,000 |              2,140,000 |                    25,300 |         1,440,000 |
| Tempura               | yes            |  8,470,000 | 30,700,000 |                 6,420,000 |              1,140,000 |                    14,500 |         2,110,000 |
| Pug                   | yes            |  7,420,000 | 25,900,000 |                 5,390,000 |                994,000 |                    12,100 |           740,000 |
| Eta                   | yes            |  5,110,000 | 27,800,000 |                 4,450,000 |                830,000 |                     9,450 |         1,710,000 |
| EJS                   | yes            |  4,800,000 | 16,000,000 |                 4,290,000 |                831,000 |                     9,540 |         1,690,000 |
| Nunjucks              | yes            |  3,550,000 |  6,550,000 |                 2,900,000 |                443,000 |                     5,400 |         1,320,000 |
| Mustache              | no             |  3,350,000 |  6,150,000 |                 1,730,000 |                493,000 |                     5,830 |           117,000 |
| Handlebars            | yes            |  2,790,000 |  5,330,000 |                 1,850,000 |                493,000 |                     6,440 |         1,220,000 |
| LiquidJS              | no             |  1,510,000 |  2,800,000 |                   928,000 |                150,000 |                     1,740 |           621,000 |
| Goatee                | no             |    611,000 |  1,050,000 |                   169,000 |                184,000 |                     4,430 |            14,500 |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.2 times as fast  | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.1 times as fast   | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Eta                                 | 2.1 times as fast  | 1.2 times as fast   | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Goatee                              | 17.9 times as fast | 32.1 times as fast  | 40.9 times as fast      | 8.5 times as fast    | 4.1 times as fast       | 132.5 times as fast |
| Handlebars                          | 3.9 times as fast  | 6.3 times as fast   | 3.7 times as fast       | 3.2 times as fast    | 2.8 times as fast       | 1.6 times as fast   |
| LiquidJS                            | 7.3 times as fast  | 12.0 times as fast  | 7.5 times as fast       | 10.5 times as fast   | 10.4 times as fast      | 3.1 times as fast   |
| micromustache                       | not compared       | 1.4 times as fast   | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.1 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.5 times as fast   | 4.0 times as fast       | 3.2 times as fast    | 3.1 times as fast       | 16.4 times as fast  |
| Nunjucks                            | 3.1 times as fast  | 5.1 times as fast   | 2.4 times as fast       | 3.5 times as fast    | 3.3 times as fast       | 1.5 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast   | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.6 times as fast   |
| Tempura                             | 1.3 times as fast  | no clear difference | 1.1 times as fast       | 1.4 times as fast    | 1.2 times as fast       | slower: 0.91 times  |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast   | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.2 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,700,000 | 23,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,850,000 |  6,520,000 |                 2,520,000 |                387,000 |                     4,520 |           167,000 |
| @huggingface/jinja | no             |  2,490,000 |  2,750,000 |                 2,020,000 |                333,000 |                     4,810 |         1,280,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,600,000 | 32,600,000 |                 6,730,000 |              1,530,000 |                    17,400 |         1,670,000 |
| **Wordbrace, built**  | in the build   | 13,500,000 | 38,900,000 |                10,100,000 |              1,990,000 |                    21,500 |         2,060,000 |
| Hand-written function | no engine      | 14,700,000 | 24,700,000 |                11,500,000 |              2,090,000 |                    24,200 |         1,370,000 |
| Tempura               | yes            |  7,850,000 | 29,500,000 |                 6,040,000 |              1,120,000 |                    13,400 |         1,850,000 |
| Pug                   | yes            |  6,870,000 | 24,600,000 |                 5,010,000 |                966,000 |                    11,200 |           697,000 |
| Eta                   | yes            |  4,980,000 | 26,000,000 |                 4,280,000 |                822,000 |                     9,150 |         1,640,000 |
| EJS                   | yes            |  4,690,000 | 15,100,000 |                 4,120,000 |                820,000 |                     9,240 |         1,630,000 |
| Nunjucks              | yes            |  3,430,000 |  6,360,000 |                 2,790,000 |                435,000 |                     5,230 |         1,230,000 |
| Mustache              | no             |  3,250,000 |  5,860,000 |                 1,670,000 |                480,000 |                     5,670 |           116,000 |
| Handlebars            | yes            |  2,610,000 |  4,990,000 |                 1,790,000 |                484,000 |                     6,280 |         1,170,000 |
| LiquidJS              | no             |  1,460,000 |  2,750,000 |                   913,000 |                148,000 |                     1,700 |           606,000 |
| Goatee                | no             |    592,000 |  1,010,000 |                   165,000 |                181,000 |                     4,280 |            13,500 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,900,000 | 21,700,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,690,000 |  6,240,000 |                 2,450,000 |                379,000 |                     4,330 |           164,000 |
| @huggingface/jinja | no             |  2,250,000 |  2,660,000 |                 1,980,000 |                326,000 |                     4,610 |         1,100,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,430,000 | 8,400,000 |                   485,000 |                343,000 |                    15,200 |           122,000 |
| Tempura       | yes            |   710,000 |   919,000 |                   424,000 |                344,000 |                    12,500 |           330,000 |
| Eta           | yes            |   657,000 | 1,000,000 |                   435,000 |                279,000 |                     7,830 |           211,000 |
| Mustache      | no             |   607,000 |   593,000 |                   143,000 |                188,000 |                     5,730 |             8,820 |
| Goatee        | no             |   585,000 | 1,040,000 |                   164,000 |                176,000 |                     4,430 |            14,600 |
| LiquidJS      | no             |   406,000 |   659,000 |                   169,000 |                 90,600 |                     1,700 |            29,300 |
| EJS           | yes            |   218,000 |   281,000 |                   150,000 |                 81,200 |                     5,340 |            58,200 |
| Nunjucks      | yes            |   135,000 |   145,000 |                    48,900 |                 38,600 |                     3,930 |            15,200 |
| Handlebars    | yes            |    40,200 |    95,200 |                    11,700 |                 17,700 |                     3,030 |            17,400 |
| Pug           | yes            |    16,000 |    36,900 |                     6,280 |                  5,310 |                     3,190 |             1,090 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.3 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.1 times as fast  | 29.9 times as fast  | 3.2 times as fast       | 4.2 times as fast    | 2.8 times as fast       | 2.1 times as fast   |
| Eta                | 3.7 times as fast   | 8.4 times as fast   | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       | slower: 0.58 times  |
| Goatee             | 4.2 times as fast   | 8.1 times as fast   | 2.9 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.4 times as fast   |
| Handlebars         | 60.5 times as fast  | 88.2 times as fast  | 41.4 times as fast      | 19.3 times as fast   | 5.0 times as fast       | 7.0 times as fast   |
| LiquidJS           | 6.0 times as fast   | 12.7 times as fast  | 2.9 times as fast       | 3.8 times as fast    | 8.9 times as fast       | 4.2 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.2 times as fast  | 3.4 times as fast       | 1.8 times as fast    | 2.6 times as fast       | 13.9 times as fast  |
| Nunjucks           | 18.1 times as fast  | 58.1 times as fast  | 9.9 times as fast       | 8.9 times as fast    | 3.9 times as fast       | 8.1 times as fast   |
| Pug                | 152.3 times as fast | 227.4 times as fast | 77.2 times as fast      | 64.5 times as fast   | 4.8 times as fast       | 112.2 times as fast |
| Tempura            | 3.4 times as fast   | 9.1 times as fast   | 1.1 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.37 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,470,000 | 8,220,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   601,000 | 1,010,000 |                   315,000 |                168,000 |                     4,670 |           173,000 |
| model-language     | no             |   335,000 | 1,290,000 |                   178,000 |                137,000 |                     4,450 |            96,900 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,330,000 | 8,080,000 |                   465,000 |                332,000 |                    14,500 |           115,000 |
| Tempura       | yes            |   690,000 |   894,000 |                   409,000 |                326,000 |                    11,300 |           304,000 |
| Eta           | yes            |   620,000 |   957,000 |                   415,000 |                273,000 |                     7,690 |           202,000 |
| Mustache      | no             |   591,000 |   565,000 |                   136,000 |                185,000 |                     5,560 |             7,830 |
| Goatee        | no             |   560,000 |   989,000 |                   158,000 |                172,000 |                     4,320 |            14,100 |
| LiquidJS      | no             |   387,000 |   633,000 |                   163,000 |                 87,600 |                     1,660 |            28,600 |
| EJS           | yes            |   212,000 |   272,000 |                   146,000 |                 77,300 |                     5,050 |            56,700 |
| Nunjucks      | yes            |   130,000 |   141,000 |                    47,700 |                 37,300 |                     3,820 |            14,500 |
| Handlebars    | yes            |    37,800 |    92,300 |                    11,100 |                 17,100 |                     2,940 |            16,500 |
| Pug           | yes            |    15,100 |    34,100 |                     5,930 |                  4,860 |                     2,910 |             1,010 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,310,000 | 7,690,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   522,000 |   980,000 |                   307,000 |                165,000 |                     4,540 |           170,000 |
| model-language     | no             |   321,000 | 1,250,000 |                   170,000 |                134,000 |                     4,320 |            93,900 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,700,000 |   32,500,000 |                 5,970,000 |              1,480,000 |                    14,800 |         2,080,000 |
| **Wordbrace, built**  | in the build   |   12,000,000 |   30,000,000 |                 9,900,000 |              3,020,000 |                    37,400 |         2,550,000 |
| Hand-written function | no engine      |   14,800,000 |   45,700,000 |                12,300,000 |              3,740,000 |                    45,400 |         1,590,000 |
| Mustache              | no             |    3,350,000 |    5,680,000 |                 1,510,000 |                505,000 |                     5,870 |           286,000 |
| LiquidJS              | no             |      869,000 |    1,840,000 |                   541,000 |                102,000 |                     1,180 |           447,000 |
| Goatee                | no             |      757,000 |    1,500,000 |                   279,000 |                219,000 |                     3,590 |            40,900 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.3 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.2 times as fast | 21.7 times as fast | 21.4 times as fast      | 6.7 times as fast    | 4.1 times as fast       | 50.7 times as fast |
| LiquidJS                            | 12.4 times as fast | 17.7 times as fast | 11.0 times as fast      | 14.5 times as fast   | 12.5 times as fast      | 4.6 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.8 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.2 times as fast  | 5.7 times as fast  | 3.9 times as fast       | 2.9 times as fast    | 2.5 times as fast       | 7.3 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.93 times | 1.7 times as fast       | 2.0 times as fast    | 2.5 times as fast       | 1.2 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,900,000 | 23,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,830,000 |  8,510,000 |                 4,310,000 |                724,000 |                     7,970 |           465,000 |
| @huggingface/jinja | no             |  2,290,000 |  2,450,000 |                 1,830,000 |                281,000 |                     3,620 |         1,200,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,100,000 |   29,100,000 |                 5,350,000 |              1,340,000 |                    14,600 |         1,920,000 |
| **Wordbrace, built**  | in the build   |   11,300,000 |   28,400,000 |                 8,880,000 |              2,940,000 |                    35,800 |         2,360,000 |
| Hand-written function | no engine      |   14,000,000 |   42,300,000 |                11,300,000 |              3,470,000 |                    42,000 |         1,520,000 |
| Mustache              | no             |    3,270,000 |    5,560,000 |                 1,490,000 |                493,000 |                     5,720 |           274,000 |
| LiquidJS              | no             |      851,000 |    1,690,000 |                   532,000 |                 98,300 |                     1,160 |           439,000 |
| Goatee                | no             |      705,000 |    1,390,000 |                   256,000 |                205,000 |                     3,260 |            38,800 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,300,000 | 23,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,650,000 |  8,420,000 |                 3,930,000 |                706,000 |                     7,680 |           430,000 |
| @huggingface/jinja | no             |  2,210,000 |  2,380,000 |                 1,810,000 |                264,000 |                     3,220 |         1,110,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,600,000 |    7,610,000 |                   378,000 |                297,000 |                    14,200 |           115,000 |
| Goatee        | no             |      758,000 |    1,490,000 |                   265,000 |                212,000 |                     3,570 |            41,100 |
| Mustache      | no             |      521,000 |      491,000 |                   127,000 |                184,000 |                     5,740 |             8,520 |
| LiquidJS      | no             |      271,000 |      430,000 |                   116,000 |                 64,500 |                     1,150 |            17,900 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.7 times as fast  | 5.1 times as fast  | 1.4 times as fast       | 1.4 times as fast    | 4.0 times as fast       | 2.8 times as fast  |
| LiquidJS           | 13.3 times as fast | 17.7 times as fast | 3.3 times as fast       | 4.6 times as fast    | 12.4 times as fast      | 6.4 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.6 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.9 times as fast  | 15.5 times as fast | 3.0 times as fast       | 1.6 times as fast    | 2.5 times as fast       | 13.5 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,700,000 | 8,330,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   838,000 | 1,230,000 |                   411,000 |                177,000 |                     3,560 |           314,000 |
| model-language     | no             |   415,000 | 1,360,000 |                   213,000 |                188,000 |                     7,510 |           164,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,380,000 |    7,470,000 |                   367,000 |                272,000 |                    13,700 |           113,000 |
| Goatee        | no             |      710,000 |    1,370,000 |                   242,000 |                194,000 |                     3,240 |            38,800 |
| Mustache      | no             |      488,000 |      479,000 |                   122,000 |                168,000 |                     5,510 |             7,530 |
| LiquidJS      | no             |      249,000 |      392,000 |                   108,000 |                 62,600 |                     1,130 |            17,600 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,450,000 | 8,120,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   767,000 | 1,210,000 |                   374,000 |                163,000 |                     3,120 |           310,000 |
| model-language     | no             |   383,000 | 1,250,000 |                   204,000 |                173,000 |                     7,200 |           160,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,860,000 |   24,600,000 |                 4,680,000 |              1,150,000 |                    11,500 |         1,770,000 |
| **Wordbrace, built** | in the build   |    7,170,000 |   21,200,000 |                 5,820,000 |              1,300,000 |                    14,200 |         1,530,000 |
| Mustache             | no             |    3,020,000 |    5,720,000 |                 1,540,000 |                503,000 |                     6,530 |           142,000 |
| LiquidJS             | no             |    1,290,000 |    2,260,000 |                   655,000 |                107,000 |                     1,210 |           469,000 |
| Goatee               | no             |      553,000 |    1,290,000 |                   194,000 |                166,000 |                     3,350 |            39,200 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared        | 8.8 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 12.4 times as fast  | 19.1 times as fast  | 24.2 times as fast      | 6.9 times as fast    | 3.4 times as fast       | 45.3 times as fast |
| LiquidJS                            | 5.3 times as fast   | 10.9 times as fast  | 7.1 times as fast       | 10.8 times as fast   | 9.5 times as fast       | 3.8 times as fast  |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared        | 3.3 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 2.3 times as fast   | 4.3 times as fast   | 3.0 times as fast       | 2.3 times as fast    | 1.8 times as fast       | 12.5 times as fast |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | 1.2 times as fast       | slower: 0.86 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,600,000 | 26,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,000,000 |  7,420,000 |                 2,210,000 |                279,000 |                     3,340 |           249,000 |
| @huggingface/jinja | no             |  2,590,000 |  2,780,000 |                 1,940,000 |                392,000 |                     5,490 |         1,320,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,580,000 |    6,550,000 |                   423,000 |                336,000 |                    10,800 |           124,000 |
| Mustache      | no             |      602,000 |      619,000 |                   157,000 |                201,000 |                     6,080 |            11,100 |
| Goatee        | no             |      563,000 |    1,290,000 |                   193,000 |                166,000 |                     3,260 |            39,300 |
| LiquidJS      | no             |      369,000 |      635,000 |                   157,000 |                 72,800 |                     1,170 |            44,900 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast | 5.1 times as fast  | 2.2 times as fast       | 2.0 times as fast    | 3.3 times as fast       | 3.2 times as fast  |
| LiquidJS           | 7.0 times as fast | 10.3 times as fast | 2.7 times as fast       | 4.6 times as fast    | 9.2 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 4.0 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.3 times as fast | 10.6 times as fast | 2.7 times as fast       | 1.7 times as fast    | 1.8 times as fast       | 11.2 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,980,000 | 8,200,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   715,000 | 1,040,000 |                   324,000 |                196,000 |                     5,420 |           225,000 |
| model-language     | no             |   556,000 | 1,640,000 |                   251,000 |                152,000 |                     3,430 |           134,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,240,000 |        4,100,000 |  4,300,000 |          4,030,000 |                      |                        |
| Goatee        |   162,000 |          157,000 |    259,000 |            237,000 | 26.1 times as fast   | 16.6 times as fast     |
| LiquidJS      |   157,000 |          154,000 |    117,000 |            110,000 | 27.0 times as fast   | 36.9 times as fast     |
| Mustache      | 1,500,000 |        1,460,000 |  1,400,000 |          1,370,000 | 2.8 times as fast    | 3.1 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  437,000 |          422,000 |    347,000 |            332,000 |                      |                        |
| LiquidJS       |   88,100 |           86,000 |     72,200 |             69,400 | 5.0 times as fast    | 4.8 times as fast      |
| model-language |  139,000 |          135,000 |    155,000 |            147,000 | 3.1 times as fast    | 2.2 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,600,000 |       12,200,000 | 14,900,000 |         14,800,000 |                      |                        |
| LiquidJS      |  1,080,000 |        1,060,000 |    896,000 |            816,000 | 11.7 times as fast   | 16.7 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,270,000 |        3,220,000 |  3,380,000 |          3,350,000 |                      |                        |
| LiquidJS      |   964,000 |          947,000 |    814,000 |            741,000 | 3.4 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.1 |                             1.5 |
| Tempura            |              65.8 |                             2.2 |
| EJS                |              66.7 |                             4.3 |
| Eta                |              68.3 |                             7.2 |
| Mustache           |              71.4 |                             6.8 |
| model-language     |              72.3 |                             2.4 |
| Handlebars         |              75.7 |                            31.3 |
| Goatee             |              78.9 |                             0.6 |
| @huggingface/jinja |              81.8 |                             2.5 |
| Nunjucks           |              83.1 |                             5.0 |
| Pug                |              96.9 |                            14.3 |
| LiquidJS           |              97.3 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         5.01 | 4.48 to 5.76           |
| **Wordbrace, built** |         3.22 | 2.85 to 3.61           |
| micromustache        |         3.08 | 2.66 to 3.60           |
| Tempura              |         3.39 | 3.19 to 4.04           |
| Mustache             |         3.43 | 2.96 to 3.93           |
| Goatee               |         3.70 | 3.13 to 4.39           |
| model-language       |         3.99 | 3.57 to 4.44           |
| Eta                  |         4.26 | 4.05 to 5.01           |
| EJS                  |         4.41 | 4.12 to 4.86           |
| @huggingface/jinja   |         4.76 | 4.49 to 5.27           |
| Handlebars           |         8.14 | 7.61 to 9.83           |
| Nunjucks             |         8.28 | 7.96 to 9.85           |
| LiquidJS             |        10.52 | 10.07 to 10.98         |
| Pug                  |        28.87 | 28.16 to 30.00         |
| _No engine_          |         1.50 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    19.5 |           57.5 |
| **Wordbrace, built**, without the templates |                     4.3 |           10.3 |
| micromustache                               |                     2.2 |            5.7 |
| Tempura                                     |                     2.6 |            5.6 |
| Mustache                                    |                     2.8 |            6.8 |
| Goatee                                      |                     3.5 |            9.4 |
| Eta                                         |                     5.1 |           14.1 |
| Handlebars, for templates built before      |                     6.4 |           18.2 |
| EJS                                         |                     7.2 |           19.8 |
| model-language                              |                     9.4 |           27.9 |
| @huggingface/jinja                          |                    15.3 |           55.3 |
| LiquidJS                                    |                    25.5 |           89.0 |
| Nunjucks                                    |                    30.7 |          105.7 |
| Handlebars                                  |                    32.6 |          112.2 |
| Pug                                         |                   228.8 |          936.2 |

## Repeat it

```sh
cd bench
bun install --frozen-lockfile
bun run.ts
bun report.ts
```

It needs `oha` and `hyperfine`, and takes about 9 minutes.
