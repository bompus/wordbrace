# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2026-12-27 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, ejs 7.0.2, eta 4.6.1, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.1, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, nunjucks 3.2.4, pug 3.0.4, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261217.1.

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
| **Wordbrace**         | no             | 10,800,000 | 32,900,000 |                 6,700,000 |              1,510,000 |                    17,800 |         1,950,000 |
| **Wordbrace, built**  | in the build   | 13,800,000 | 39,000,000 |                10,300,000 |              1,990,000 |                    22,700 |         2,470,000 |
| Hand-written function | no engine      | 15,200,000 | 24,700,000 |                11,900,000 |              2,080,000 |                    25,400 |         1,420,000 |
| Tempura               | yes            |  8,250,000 | 29,700,000 |                 6,290,000 |              1,120,000 |                    14,500 |         2,090,000 |
| Pug                   | yes            |  7,280,000 | 25,000,000 |                 5,210,000 |                963,000 |                    12,200 |           725,000 |
| Eta                   | yes            |  5,090,000 | 27,800,000 |                 4,410,000 |                816,000 |                     9,580 |         1,620,000 |
| EJS                   | yes            |  4,730,000 | 16,000,000 |                 4,220,000 |                811,000 |                     9,600 |         1,640,000 |
| Nunjucks              | yes            |  3,560,000 |  6,350,000 |                 2,850,000 |                412,000 |                     5,420 |         1,290,000 |
| Mustache              | no             |  3,320,000 |  6,080,000 |                 1,670,000 |                471,000 |                     5,850 |           116,000 |
| Handlebars            | yes            |  2,690,000 |  4,960,000 |                 1,800,000 |                486,000 |                     6,530 |         1,200,000 |
| LiquidJS              | no             |  1,500,000 |  2,600,000 |                   899,000 |                145,000 |                     1,760 |           608,000 |
| Goatee                | no             |    603,000 |  1,020,000 |                   165,000 |                180,000 |                     4,510 |            13,800 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.3 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.1 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.2 times as fast   |
| Eta                                 | 2.1 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.2 times as fast   |
| Goatee                              | 17.9 times as fast | 32.2 times as fast | 40.5 times as fast      | 8.4 times as fast    | 3.9 times as fast       | 141.3 times as fast |
| Handlebars                          | 4.0 times as fast  | 6.6 times as fast  | 3.7 times as fast       | 3.1 times as fast    | 2.7 times as fast       | 1.6 times as fast   |
| LiquidJS                            | 7.2 times as fast  | 12.7 times as fast | 7.4 times as fast       | 10.5 times as fast   | 10.1 times as fast      | 3.2 times as fast   |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.4 times as fast  | 4.0 times as fast       | 3.2 times as fast    | 3.0 times as fast       | 16.9 times as fast  |
| Nunjucks                            | 3.0 times as fast  | 5.2 times as fast  | 2.3 times as fast       | 3.7 times as fast    | 3.3 times as fast       | 1.5 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.7 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.3 times as fast    | 1.2 times as fast       | no clear difference |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.3 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,500,000 | 22,700,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,860,000 |  6,310,000 |                 2,470,000 |                368,000 |                     4,660 |           165,000 |
| @huggingface/jinja | no             |  2,490,000 |  2,680,000 |                 1,970,000 |                318,000 |                     4,920 |         1,250,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,500,000 | 31,800,000 |                 6,460,000 |              1,450,000 |                    17,300 |         1,810,000 |
| **Wordbrace, built**  | in the build   | 13,400,000 | 37,500,000 |                 9,920,000 |              1,900,000 |                    21,900 |         2,090,000 |
| Hand-written function | no engine      | 14,600,000 | 23,800,000 |                11,300,000 |              1,990,000 |                    24,100 |         1,320,000 |
| Tempura               | yes            |  7,670,000 | 28,000,000 |                 5,880,000 |              1,070,000 |                    13,700 |         1,880,000 |
| Pug                   | yes            |  6,700,000 | 23,600,000 |                 4,820,000 |                932,000 |                    11,600 |           665,000 |
| Eta                   | yes            |  4,920,000 | 25,000,000 |                 4,210,000 |                795,000 |                     9,400 |         1,570,000 |
| EJS                   | yes            |  4,610,000 | 15,100,000 |                 4,000,000 |                796,000 |                     9,390 |         1,560,000 |
| Nunjucks              | yes            |  3,330,000 |  6,000,000 |                 2,750,000 |                399,000 |                     5,300 |         1,220,000 |
| Mustache              | no             |  3,230,000 |  5,790,000 |                 1,630,000 |                461,000 |                     5,640 |           114,000 |
| Handlebars            | yes            |  2,550,000 |  4,560,000 |                 1,710,000 |                470,000 |                     6,290 |         1,150,000 |
| LiquidJS              | no             |  1,440,000 |  2,500,000 |                   882,000 |                141,000 |                     1,720 |           586,000 |
| Goatee                | no             |    588,000 |    974,000 |                   161,000 |                175,000 |                     4,320 |            13,000 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,400,000 | 21,000,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,660,000 |  6,090,000 |                 2,400,000 |                362,000 |                     4,570 |           161,000 |
| @huggingface/jinja | no             |  2,180,000 |  2,570,000 |                 1,920,000 |                307,000 |                     4,740 |         1,160,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,400,000 | 8,290,000 |                   455,000 |                325,000 |                    14,800 |           116,000 |
| Tempura       | yes            |   701,000 |   912,000 |                   421,000 |                329,000 |                    12,400 |           301,000 |
| Eta           | yes            |   649,000 |   985,000 |                   433,000 |                273,000 |                     7,920 |           203,000 |
| Mustache      | no             |   599,000 |   577,000 |                   142,000 |                185,000 |                     5,580 |             8,540 |
| Goatee        | no             |   570,000 | 1,020,000 |                   165,000 |                172,000 |                     4,430 |            14,300 |
| LiquidJS      | no             |   397,000 |   631,000 |                   167,000 |                 86,600 |                     1,700 |            28,300 |
| EJS           | yes            |   217,000 |   278,000 |                   145,000 |                 79,200 |                     6,480 |            58,400 |
| Nunjucks      | yes            |   132,000 |   139,000 |                    48,900 |                 37,400 |                     3,860 |            14,400 |
| Handlebars    | yes            |    40,400 |    92,300 |                    11,500 |                 16,900 |                     3,100 |            16,300 |
| Pug           | yes            |    15,400 |    35,100 |                     6,190 |                  5,060 |                     3,150 |             1,020 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.1 times as fast  | 29.8 times as fast  | 3.1 times as fast       | 4.1 times as fast    | 2.3 times as fast       | 2.0 times as fast   |
| Eta                | 3.7 times as fast   | 8.4 times as fast   | no clear difference     | 1.2 times as fast    | 1.9 times as fast       | slower: 0.57 times  |
| Goatee             | 4.2 times as fast   | 8.1 times as fast   | 2.8 times as fast       | 1.9 times as fast    | 3.3 times as fast       | 8.1 times as fast   |
| Handlebars         | 59.5 times as fast  | 89.8 times as fast  | 39.5 times as fast      | 19.2 times as fast   | 4.8 times as fast       | 7.1 times as fast   |
| LiquidJS           | 6.1 times as fast   | 13.1 times as fast  | 2.7 times as fast       | 3.7 times as fast    | 8.7 times as fast       | 4.1 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.7 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.4 times as fast  | 3.2 times as fast       | 1.8 times as fast    | 2.7 times as fast       | 13.6 times as fast  |
| Nunjucks           | 18.2 times as fast  | 59.7 times as fast  | 9.3 times as fast       | 8.7 times as fast    | 3.8 times as fast       | 8.0 times as fast   |
| Pug                | 155.9 times as fast | 236.3 times as fast | 73.6 times as fast      | 64.2 times as fast   | 4.7 times as fast       | 113.5 times as fast |
| Tempura            | 3.4 times as fast   | 9.1 times as fast   | 1.1 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.38 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,370,000 | 7,830,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   590,000 |   972,000 |                   314,000 |                159,000 |                     4,650 |           167,000 |
| model-language     | no             |   327,000 | 1,240,000 |                   169,000 |                130,000 |                     4,480 |            92,700 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,310,000 | 7,990,000 |                   436,000 |                314,000 |                    13,900 |           108,000 |
| Tempura       | yes            |   676,000 |   831,000 |                   394,000 |                313,000 |                    11,400 |           287,000 |
| Eta           | yes            |   611,000 |   911,000 |                   411,000 |                266,000 |                     7,710 |           192,000 |
| Mustache      | no             |   578,000 |   539,000 |                   136,000 |                179,000 |                     5,410 |             7,180 |
| Goatee        | no             |   548,000 |   953,000 |                   158,000 |                168,000 |                     4,230 |            13,400 |
| LiquidJS      | no             |   378,000 |   605,000 |                   162,000 |                 83,800 |                     1,660 |            27,600 |
| EJS           | yes            |   208,000 |   269,000 |                   137,000 |                 75,300 |                     5,970 |            56,100 |
| Nunjucks      | yes            |   127,000 |   134,000 |                    47,400 |                 36,300 |                     3,730 |            13,400 |
| Handlebars    | yes            |    38,300 |    85,800 |                    10,900 |                 16,200 |                     2,930 |            15,500 |
| Pug           | yes            |    14,700 |    32,800 |                     5,840 |                  4,580 |                     2,900 |               964 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,230,000 | 7,290,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   553,000 |   910,000 |                   305,000 |                155,000 |                     4,470 |           163,000 |
| model-language     | no             |   310,000 | 1,190,000 |                   163,000 |                126,000 |                     4,320 |            89,100 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   11,100,000 |   32,400,000 |                 5,720,000 |              1,470,000 |                    17,000 |         2,160,000 |
| **Wordbrace, built**  | in the build   |   12,200,000 |   30,200,000 |                 9,720,000 |              2,960,000 |                    36,500 |         2,850,000 |
| Hand-written function | no engine      |   15,300,000 |   44,600,000 |                12,300,000 |              3,670,000 |                    42,600 |         1,590,000 |
| Mustache              | no             |    3,400,000 |    5,490,000 |                 1,520,000 |                490,000 |                     5,870 |           288,000 |
| LiquidJS              | no             |      907,000 |    1,770,000 |                   548,000 |                 99,200 |                     1,150 |           455,000 |
| Goatee                | no             |      768,000 |    1,450,000 |                   274,000 |                214,000 |                     3,580 |            40,300 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.3 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.5 times as fast | 22.4 times as fast | 20.9 times as fast      | 6.9 times as fast    | 4.7 times as fast       | 53.5 times as fast |
| LiquidJS                            | 12.2 times as fast | 18.3 times as fast | 10.4 times as fast      | 14.8 times as fast   | 14.8 times as fast      | 4.7 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.9 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 5.9 times as fast  | 3.8 times as fast       | 3.0 times as fast    | 2.9 times as fast       | 7.5 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.93 times | 1.7 times as fast       | 2.0 times as fast    | 2.2 times as fast       | 1.3 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 21,000,000 | 23,400,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,840,000 |  8,220,000 |                 4,210,000 |                702,000 |                     7,760 |           461,000 |
| @huggingface/jinja | no             |  2,340,000 |  2,440,000 |                 1,820,000 |                275,000 |                     3,530 |         1,210,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,100,000 |   28,800,000 |                 5,220,000 |              1,330,000 |                    16,300 |         2,090,000 |
| **Wordbrace, built**  | in the build   |   11,500,000 |   28,100,000 |                 8,790,000 |              2,870,000 |                    34,600 |         2,580,000 |
| Hand-written function | no engine      |   14,200,000 |   41,700,000 |                11,100,000 |              3,390,000 |                    40,800 |         1,530,000 |
| Mustache              | no             |    3,320,000 |    5,330,000 |                 1,480,000 |                474,000 |                     5,690 |           272,000 |
| LiquidJS              | no             |      856,000 |    1,650,000 |                   525,000 |                 96,100 |                     1,130 |           437,000 |
| Goatee                | no             |      714,000 |    1,360,000 |                   252,000 |                198,000 |                     3,260 |            37,500 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,600,000 | 22,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,760,000 |  8,090,000 |                 3,800,000 |                673,000 |                     7,250 |           426,000 |
| @huggingface/jinja | no             |  2,280,000 |  2,370,000 |                 1,790,000 |                257,000 |                     3,110 |         1,090,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,350,000 |    7,550,000 |                   390,000 |                278,000 |                    15,800 |           113,000 |
| Goatee        | no             |      745,000 |    1,490,000 |                   270,000 |                212,000 |                     3,630 |            41,000 |
| Mustache      | no             |      508,000 |      490,000 |                   128,000 |                181,000 |                     5,730 |             8,550 |
| LiquidJS      | no             |      267,000 |      424,000 |                   116,000 |                 63,200 |                     1,140 |            17,900 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.5 times as fast  | 5.1 times as fast  | 1.4 times as fast       | 1.3 times as fast    | 4.4 times as fast       | 2.8 times as fast  |
| LiquidJS           | 12.5 times as fast | 17.8 times as fast | 3.4 times as fast       | 4.4 times as fast    | 13.8 times as fast      | 6.3 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.6 times as fast  | 15.4 times as fast | 3.0 times as fast       | 1.5 times as fast    | 2.8 times as fast       | 13.3 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,520,000 | 8,350,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   789,000 | 1,210,000 |                   410,000 |                173,000 |                     3,500 |           319,000 |
| model-language     | no             |   405,000 | 1,440,000 |                   221,000 |                176,000 |                     7,650 |           165,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,250,000 |    7,380,000 |                   362,000 |                257,000 |                    15,200 |           102,000 |
| Goatee        | no             |      681,000 |    1,370,000 |                   248,000 |                199,000 |                     3,300 |            40,100 |
| Mustache      | no             |      469,000 |      479,000 |                   122,000 |                166,000 |                     5,360 |             7,340 |
| LiquidJS      | no             |      242,000 |      392,000 |                   108,000 |                 61,400 |                     1,120 |            17,700 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,310,000 | 8,160,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   724,000 | 1,190,000 |                   374,000 |                159,000 |                     3,070 |           311,000 |
| model-language     | no             |   385,000 | 1,300,000 |                   205,000 |                171,000 |                     7,340 |           160,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    7,250,000 |   25,300,000 |                 4,450,000 |              1,160,000 |                    11,700 |         1,890,000 |
| **Wordbrace, built** | in the build   |    7,610,000 |   22,400,000 |                 5,900,000 |              1,360,000 |                    15,300 |         1,720,000 |
| Mustache             | no             |    3,050,000 |    5,990,000 |                 1,590,000 |                524,000 |                     6,520 |           143,000 |
| LiquidJS             | no             |    1,280,000 |    2,260,000 |                   692,000 |                105,000 |                     1,170 |           478,000 |
| Goatee               | no             |      548,000 |    1,300,000 |                   192,000 |                163,000 |                     3,220 |            38,600 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared        | 8.9 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Goatee                              | 13.2 times as fast  | 19.5 times as fast  | 23.1 times as fast      | 7.2 times as fast    | 3.6 times as fast       | 48.9 times as fast  |
| LiquidJS                            | 5.7 times as fast   | 11.2 times as fast  | 6.4 times as fast       | 11.0 times as fast   | 10.0 times as fast      | 3.9 times as fast   |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared        | 3.2 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 2.4 times as fast   | 4.2 times as fast   | 2.8 times as fast       | 2.2 times as fast    | 1.8 times as fast       | 13.3 times as fast  |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | 1.2 times as fast    | no clear difference     | no clear difference |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,000,000 | 25,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,260,000 |  7,880,000 |                 2,420,000 |                292,000 |                     3,340 |           247,000 |
| @huggingface/jinja | no             |  2,650,000 |  2,850,000 |                 2,080,000 |                405,000 |                     5,610 |         1,370,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,580,000 |    6,920,000 |                   400,000 |                342,000 |                    11,400 |           122,000 |
| Mustache      | no             |      592,000 |      602,000 |                   159,000 |                202,000 |                     6,130 |            10,900 |
| Goatee        | no             |      550,000 |    1,290,000 |                   193,000 |                162,000 |                     3,280 |            38,600 |
| LiquidJS      | no             |      362,000 |      634,000 |                   158,000 |                 72,300 |                     1,150 |            43,700 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.7 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.7 times as fast | 5.4 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.5 times as fast       | 3.2 times as fast  |
| LiquidJS           | 7.1 times as fast | 10.9 times as fast | 2.5 times as fast       | 4.7 times as fast    | 9.9 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 4.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.4 times as fast | 11.5 times as fast | 2.5 times as fast       | 1.7 times as fast    | 1.9 times as fast       | 11.2 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 4,000,000 | 8,630,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   702,000 | 1,040,000 |                   331,000 |                198,000 |                     5,540 |           226,000 |
| model-language     | no             |   547,000 | 1,640,000 |                   254,000 |                151,000 |                     3,420 |           131,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,190,000 |        4,070,000 |  4,200,000 |          3,970,000 |                      |                        |
| Goatee        |   159,000 |          155,000 |    263,000 |            241,000 | 26.3 times as fast   | 16.0 times as fast     |
| LiquidJS      |   153,000 |          149,000 |    118,000 |            112,000 | 27.3 times as fast   | 35.5 times as fast     |
| Mustache      | 1,460,000 |        1,410,000 |  1,430,000 |          1,410,000 | 2.9 times as fast    | 2.9 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  407,000 |          390,000 |    316,000 |            306,000 |                      |                        |
| LiquidJS       |   85,000 |           81,700 |     71,200 |             67,000 | 4.8 times as fast    | 4.4 times as fast      |
| model-language |  133,000 |          126,000 |    153,000 |            143,000 | 3.1 times as fast    | 2.1 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,000,000 |       11,500,000 | 14,500,000 |         14,000,000 |                      |                        |
| LiquidJS      |  1,060,000 |        1,030,000 |    884,000 |            813,000 | 11.4 times as fast   | 16.4 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,300,000 |        3,240,000 |  3,350,000 |          3,320,000 |                      |                        |
| LiquidJS      |   982,000 |          956,000 |    816,000 |            741,000 | 3.4 times as fast    | 4.1 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              63.6 |                             1.6 |
| Tempura            |              65.1 |                             2.2 |
| EJS                |              67.6 |                             4.3 |
| Eta                |              69.8 |                             7.2 |
| Mustache           |              71.4 |                             6.8 |
| model-language     |              72.4 |                             2.4 |
| Handlebars         |              76.0 |                            31.3 |
| Goatee             |              79.2 |                             0.6 |
| @huggingface/jinja |              82.0 |                             2.5 |
| Nunjucks           |              83.3 |                             5.0 |
| LiquidJS           |              96.7 |                             6.8 |
| Pug                |              97.1 |                            14.3 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         5.18 | 4.60 to 5.76           |
| **Wordbrace, built** |         3.29 | 2.97 to 3.67           |
| micromustache        |         3.03 | 2.75 to 3.56           |
| Tempura              |         3.32 | 3.05 to 4.97           |
| Mustache             |         3.37 | 3.07 to 3.82           |
| Goatee               |         3.74 | 3.43 to 4.21           |
| model-language       |         3.96 | 3.63 to 4.71           |
| Eta                  |         4.41 | 4.15 to 4.94           |
| EJS                  |         4.44 | 4.21 to 4.88           |
| @huggingface/jinja   |         4.84 | 4.46 to 5.27           |
| Handlebars           |         8.02 | 7.63 to 9.09           |
| Nunjucks             |         8.18 | 7.96 to 8.82           |
| LiquidJS             |        10.60 | 10.10 to 10.94         |
| Pug                  |        29.06 | 28.42 to 30.48         |
| _No engine_          |         1.52 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    21.4 |           63.3 |
| **Wordbrace, built**, without the templates |                     4.5 |           11.2 |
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
