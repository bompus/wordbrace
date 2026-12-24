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
| **Wordbrace**         | no             | 10,900,000 | 32,700,000 |                 6,890,000 |              1,490,000 |                    18,100 |         2,100,000 |
| **Wordbrace, built**  | in the build   | 13,800,000 | 39,800,000 |                10,300,000 |              1,930,000 |                    23,000 |         2,490,000 |
| Hand-written function | no engine      | 15,300,000 | 25,300,000 |                12,100,000 |              2,110,000 |                    25,900 |         1,540,000 |
| Tempura               | yes            |  7,930,000 | 31,000,000 |                 6,260,000 |              1,100,000 |                    14,500 |         2,330,000 |
| Eta                   | yes            |  4,960,000 | 28,000,000 |                 4,340,000 |                797,000 |                     9,500 |         1,750,000 |
| Mustache              | no             |  3,330,000 |  6,210,000 |                 1,710,000 |                475,000 |                     5,950 |           117,000 |
| Handlebars            | yes            |  2,600,000 |  5,000,000 |                 1,800,000 |                463,000 |                     6,460 |         1,240,000 |
| LiquidJS              | no             |  1,480,000 |  2,590,000 |                   899,000 |                145,000 |                     1,760 |           627,000 |
| Goatee                | no             |    600,000 |  1,030,000 |                   167,000 |                176,000 |                     4,510 |            14,000 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.2 times as fast | not compared            | not compared         | not compared            | not compared        |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.2 times as fast   |
| Goatee                              | 18.2 times as fast | 31.8 times as fast | 41.3 times as fast      | 8.5 times as fast    | 4.0 times as fast       | 149.3 times as fast |
| Handlebars                          | 4.2 times as fast  | 6.5 times as fast  | 3.8 times as fast       | 3.2 times as fast    | 2.8 times as fast       | 1.7 times as fast   |
| LiquidJS                            | 7.4 times as fast  | 12.6 times as fast | 7.7 times as fast       | 10.3 times as fast   | 10.3 times as fast      | 3.3 times as fast   |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.3 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.3 times as fast  | 4.0 times as fast       | 3.1 times as fast    | 3.0 times as fast       | 17.9 times as fast  |
| Tempura                             | 1.4 times as fast  | 1.1 times as fast  | no clear difference     | 1.4 times as fast    | 1.3 times as fast       | no clear difference |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.2 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,700,000 | 23,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,190,000 |  6,220,000 |                 2,390,000 |                371,000 |                     4,630 |           162,000 |
| @huggingface/jinja | no             |  2,290,000 |  2,680,000 |                 1,960,000 |                308,000 |                     4,920 |         1,340,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,400,000 | 31,700,000 |                 6,570,000 |              1,450,000 |                    17,600 |         1,770,000 |
| **Wordbrace, built**  | in the build   | 13,300,000 | 37,900,000 |                 9,870,000 |              1,840,000 |                    21,400 |         2,180,000 |
| Hand-written function | no engine      | 14,500,000 | 24,200,000 |                11,200,000 |              1,960,000 |                    24,600 |         1,390,000 |
| Tempura               | yes            |  7,130,000 | 29,000,000 |                 5,720,000 |              1,060,000 |                    13,200 |         2,030,000 |
| Eta                   | yes            |  4,860,000 | 24,900,000 |                 4,140,000 |                768,000 |                     9,100 |         1,500,000 |
| Mustache              | no             |  3,210,000 |  5,820,000 |                 1,660,000 |                458,000 |                     5,710 |           115,000 |
| Handlebars            | yes            |  2,350,000 |  4,730,000 |                 1,610,000 |                444,000 |                     6,280 |         1,100,000 |
| LiquidJS              | no             |  1,320,000 |  2,470,000 |                   872,000 |                139,000 |                     1,700 |           598,000 |
| Goatee                | no             |    536,000 |    956,000 |                   159,000 |                170,000 |                     4,330 |            13,400 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,600,000 | 21,400,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,450,000 |  5,860,000 |                 2,270,000 |                358,000 |                     4,480 |           157,000 |
| @huggingface/jinja | no             |  2,070,000 |  2,390,000 |                 1,750,000 |                272,000 |                     4,240 |         1,150,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,450,000 | 8,220,000 |                   484,000 |                339,000 |                    15,300 |           123,000 |
| Tempura       | yes            |   711,000 |   941,000 |                   417,000 |                332,000 |                    12,700 |           338,000 |
| Eta           | yes            |   685,000 | 1,020,000 |                   433,000 |                273,000 |                     7,850 |           219,000 |
| Mustache      | no             |   598,000 |   591,000 |                   140,000 |                188,000 |                     5,780 |             9,090 |
| Goatee        | no             |   588,000 | 1,050,000 |                   163,000 |                175,000 |                     4,530 |            14,700 |
| LiquidJS      | no             |   412,000 |   647,000 |                   157,000 |                 87,700 |                     1,720 |            25,400 |
| Handlebars    | yes            |    41,600 |    95,200 |                    11,400 |                 17,100 |                     3,100 |            17,700 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 8.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Eta                | 3.6 times as fast  | 8.0 times as fast  | no clear difference     | 1.2 times as fast    | 2.0 times as fast       | slower: 0.56 times |
| Goatee             | 4.2 times as fast  | 7.8 times as fast  | 3.0 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.3 times as fast  |
| Handlebars         | 58.8 times as fast | 86.3 times as fast | 42.5 times as fast      | 19.8 times as fast   | 4.9 times as fast       | 7.0 times as fast  |
| LiquidJS           | 5.9 times as fast  | 12.7 times as fast | 3.1 times as fast       | 3.9 times as fast    | 8.9 times as fast       | 4.8 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.1 times as fast  | 13.9 times as fast | 3.4 times as fast       | 1.8 times as fast    | 2.7 times as fast       | 13.5 times as fast |
| Tempura            | 3.4 times as fast  | 8.7 times as fast  | no clear difference     | no clear difference  | 1.2 times as fast       | slower: 0.36 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,460,000 | 8,150,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   613,000 |   975,000 |                   298,000 |                162,000 |                     4,790 |           173,000 |
| model-language     | no             |   338,000 | 1,220,000 |                   176,000 |                133,000 |                     4,490 |            93,900 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,320,000 | 7,490,000 |                   446,000 |                323,000 |                    14,700 |           116,000 |
| Tempura       | yes            |   680,000 |   916,000 |                   398,000 |                314,000 |                    11,300 |           293,000 |
| Eta           | yes            |   600,000 |   958,000 |                   405,000 |                261,000 |                     7,610 |           204,000 |
| Mustache      | no             |   576,000 |   555,000 |                   131,000 |                183,000 |                     5,590 |             7,960 |
| Goatee        | no             |   550,000 |   994,000 |                   152,000 |                167,000 |                     4,320 |            13,600 |
| LiquidJS      | no             |   358,000 |   593,000 |                   149,000 |                 84,300 |                     1,670 |            24,400 |
| Handlebars    | yes            |    37,700 |    83,700 |                    10,600 |                 15,600 |                     2,930 |            16,700 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,230,000 | 7,030,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   510,000 |   870,000 |                   281,000 |                152,000 |                     4,060 |           169,000 |
| model-language     | no             |   316,000 | 1,150,000 |                   168,000 |                130,000 |                     4,360 |            89,600 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   11,300,000 |   32,800,000 |                 5,700,000 |              1,410,000 |                    16,000 |         1,950,000 |
| **Wordbrace, built**  | in the build   |   12,100,000 |   31,100,000 |                 9,380,000 |              2,970,000 |                    36,500 |         2,490,000 |
| Hand-written function | no engine      |   15,300,000 |   45,900,000 |                11,500,000 |              3,660,000 |                    43,000 |         1,610,000 |
| Mustache              | no             |    3,390,000 |    5,700,000 |                 1,520,000 |                490,000 |                     5,730 |           290,000 |
| LiquidJS              | no             |      865,000 |    1,820,000 |                   531,000 |                 99,400 |                     1,160 |           437,000 |
| Goatee                | no             |      767,000 |    1,490,000 |                   265,000 |                213,000 |                     3,640 |            40,200 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.1 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.7 times as fast | 22.0 times as fast | 21.5 times as fast      | 6.6 times as fast    | 4.4 times as fast       | 48.6 times as fast |
| LiquidJS                            | 13.0 times as fast | 18.0 times as fast | 10.7 times as fast      | 14.2 times as fast   | 13.8 times as fast      | 4.5 times as fast  |
| micromustache                       | not compared       | 1.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.8 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 5.8 times as fast  | 3.8 times as fast       | 2.9 times as fast    | 2.8 times as fast       | 6.7 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.95 times | 1.6 times as fast       | 2.1 times as fast    | 2.3 times as fast       | 1.3 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 21,000,000 | 24,500,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,790,000 |  8,630,000 |                 4,100,000 |                663,000 |                     7,790 |           439,000 |
| @huggingface/jinja | no             |  2,330,000 |  2,500,000 |                 1,830,000 |                278,000 |                     3,420 |         1,190,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,400,000 |   29,200,000 |                 5,290,000 |              1,260,000 |                    15,400 |         1,890,000 |
| **Wordbrace, built**  | in the build   |   11,600,000 |   29,600,000 |                 8,700,000 |              2,850,000 |                    34,700 |         2,290,000 |
| Hand-written function | no engine      |   14,200,000 |   44,200,000 |                 9,930,000 |              3,360,000 |                    40,200 |         1,480,000 |
| Mustache              | no             |    3,330,000 |    5,610,000 |                 1,470,000 |                473,000 |                     5,440 |           268,000 |
| LiquidJS              | no             |      843,000 |    1,700,000 |                   523,000 |                 96,200 |                     1,140 |           423,000 |
| Goatee                | no             |      708,000 |    1,380,000 |                   242,000 |                193,000 |                     3,290 |            38,400 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,700,000 | 23,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,690,000 |  8,510,000 |                 3,690,000 |                644,000 |                     7,510 |           419,000 |
| @huggingface/jinja | no             |  2,260,000 |  2,440,000 |                 1,780,000 |                260,000 |                     3,140 |         1,070,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,460,000 |    7,600,000 |                   411,000 |                294,000 |                    15,000 |           114,000 |
| Goatee        | no             |      754,000 |    1,490,000 |                   273,000 |                208,000 |                     3,640 |            40,100 |
| Mustache      | no             |      521,000 |      481,000 |                   128,000 |                176,000 |                     5,720 |             8,550 |
| LiquidJS      | no             |      268,000 |      421,000 |                   117,000 |                 63,100 |                     1,140 |            17,700 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast  | 5.1 times as fast  | 1.5 times as fast       | 1.4 times as fast    | 4.1 times as fast       | 2.8 times as fast  |
| LiquidJS           | 12.9 times as fast | 18.1 times as fast | 3.5 times as fast       | 4.7 times as fast    | 13.2 times as fast      | 6.4 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.1 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.6 times as fast  | 15.8 times as fast | 3.2 times as fast       | 1.7 times as fast    | 2.6 times as fast       | 13.3 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,600,000 | 8,250,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   819,000 | 1,200,000 |                   411,000 |                172,000 |                     3,540 |           320,000 |
| model-language     | no             |   425,000 | 1,490,000 |                   222,000 |                180,000 |                     7,480 |           164,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,410,000 |    7,470,000 |                   391,000 |                267,000 |                    14,500 |           109,000 |
| Goatee        | no             |      693,000 |    1,380,000 |                   257,000 |                196,000 |                     3,290 |            38,600 |
| Mustache      | no             |      477,000 |      470,000 |                   124,000 |                160,000 |                     5,290 |             7,350 |
| LiquidJS      | no             |      247,000 |      387,000 |                   110,000 |                 60,900 |                     1,110 |            17,300 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,470,000 | 8,090,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   748,000 | 1,180,000 |                   382,000 |                160,000 |                     3,110 |           299,000 |
| model-language     | no             |   402,000 | 1,360,000 |                   211,000 |                165,000 |                     7,100 |           156,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,710,000 |   24,000,000 |                 4,620,000 |              1,100,000 |                    11,700 |         1,660,000 |
| **Wordbrace, built** | in the build   |    7,150,000 |   19,800,000 |                 5,870,000 |              1,260,000 |                    14,200 |         1,480,000 |
| Mustache             | no             |    3,010,000 |    5,780,000 |                 1,520,000 |                504,000 |                     6,440 |           142,000 |
| LiquidJS             | no             |    1,280,000 |    2,240,000 |                   641,000 |                106,000 |                     1,180 |           448,000 |
| Goatee               | no             |      550,000 |    1,300,000 |                   184,000 |                160,000 |                     3,290 |            38,300 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared        | 8.6 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 12.2 times as fast  | 18.4 times as fast  | 25.1 times as fast      | 6.9 times as fast    | 3.5 times as fast       | 43.4 times as fast |
| LiquidJS                            | 5.2 times as fast   | 10.7 times as fast  | 7.2 times as fast       | 10.4 times as fast   | 9.9 times as fast       | 3.7 times as fast  |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared        | 3.3 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 2.2 times as fast   | 4.2 times as fast   | 3.0 times as fast       | 2.2 times as fast    | 1.8 times as fast       | 11.7 times as fast |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | 1.2 times as fast       | slower: 0.89 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,300,000 | 26,300,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,990,000 |  7,370,000 |                 2,240,000 |                289,000 |                     3,470 |           234,000 |
| @huggingface/jinja | no             |  2,630,000 |  2,800,000 |                 1,910,000 |                390,000 |                     5,540 |         1,280,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,540,000 |    6,440,000 |                   418,000 |                333,000 |                    11,000 |           123,000 |
| Mustache      | no             |      593,000 |      611,000 |                   157,000 |                203,000 |                     5,760 |            11,100 |
| Goatee        | no             |      554,000 |    1,270,000 |                   188,000 |                162,000 |                     3,290 |            39,300 |
| LiquidJS      | no             |      368,000 |      609,000 |                   157,000 |                 73,300 |                     1,160 |            44,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast | 5.1 times as fast  | 2.2 times as fast       | 2.0 times as fast    | 3.3 times as fast       | 3.1 times as fast  |
| LiquidJS           | 6.9 times as fast | 10.6 times as fast | 2.7 times as fast       | 4.5 times as fast    | 9.5 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 4.0 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.3 times as fast | 10.5 times as fast | 2.7 times as fast       | 1.6 times as fast    | 1.9 times as fast       | 11.1 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,880,000 | 8,250,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   702,000 | 1,020,000 |                   320,000 |                194,000 |                     5,410 |           221,000 |
| model-language     | no             |   550,000 | 1,610,000 |                   250,000 |                150,000 |                     3,340 |           133,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,210,000 |        3,960,000 |  4,220,000 |          3,840,000 |                      |                        |
| Goatee        |   159,000 |          152,000 |    264,000 |            239,000 | 26.4 times as fast   | 16.0 times as fast     |
| LiquidJS      |   151,000 |          141,000 |    117,000 |            107,000 | 28.0 times as fast   | 36.2 times as fast     |
| Mustache      | 1,480,000 |        1,430,000 |  1,410,000 |          1,370,000 | 2.9 times as fast    | 3.0 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  436,000 |          420,000 |    353,000 |            334,000 |                      |                        |
| LiquidJS       |   86,700 |           83,500 |     68,600 |             65,500 | 5.0 times as fast    | 5.1 times as fast      |
| model-language |  138,000 |          134,000 |    151,000 |            137,000 | 3.2 times as fast    | 2.3 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,600,000 |       11,700,000 | 14,300,000 |         14,000,000 |                      |                        |
| LiquidJS      |  1,090,000 |        1,050,000 |    842,000 |            767,000 | 11.6 times as fast   | 16.9 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,300,000 |        3,230,000 |  3,320,000 |          3,270,000 |                      |                        |
| LiquidJS      |   950,000 |          930,000 |    772,000 |            698,000 | 3.5 times as fast    | 4.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.4 |                             1.5 |
| Tempura            |              63.2 |                             2.2 |
| Eta                |              68.2 |                             7.2 |
| Mustache           |              71.6 |                             6.8 |
| model-language     |              72.4 |                             2.4 |
| Handlebars         |              76.6 |                            31.3 |
| Goatee             |              79.5 |                             0.6 |
| @huggingface/jinja |              81.9 |                             2.5 |
| LiquidJS           |              96.7 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.2 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         5.32 | 4.76 to 6.73           |
| **Wordbrace, built** |         3.25 | 2.98 to 3.71           |
| micromustache        |         3.02 | 2.86 to 3.45           |
| Tempura              |         3.38 | 3.17 to 3.88           |
| Mustache             |         3.38 | 3.02 to 3.91           |
| Goatee               |         3.74 | 3.46 to 5.03           |
| model-language       |         4.07 | 3.83 to 4.54           |
| Eta                  |         4.46 | 4.00 to 5.11           |
| @huggingface/jinja   |         6.90 | 5.19 to 9.10           |
| Handlebars           |         8.36 | 7.97 to 9.11           |
| LiquidJS             |        11.18 | 10.79 to 12.37         |
| _No engine_          |         1.55 |                        |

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
