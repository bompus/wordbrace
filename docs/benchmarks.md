# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2027-01-02 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, ejs 7.0.2, eta 4.6.2, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.2, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, nunjucks 3.2.5, pug 3.0.4, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261227.1.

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
| **Wordbrace**         | no             | 11,000,000 | 33,600,000 |                 7,260,000 |              1,580,000 |                    18,400 |         2,170,000 |
| **Wordbrace, built**  | in the build   | 14,000,000 | 39,800,000 |                10,300,000 |              2,030,000 |                    22,700 |         2,380,000 |
| Hand-written function | no engine      | 15,500,000 | 25,300,000 |                12,200,000 |              2,130,000 |                    25,500 |         1,400,000 |
| Tempura               | yes            |  8,370,000 | 30,300,000 |                 6,450,000 |              1,140,000 |                    14,300 |         2,060,000 |
| Pug                   | yes            |  7,500,000 | 25,700,000 |                 5,390,000 |                985,000 |                    12,000 |           738,000 |
| Eta                   | yes            |  5,130,000 | 28,300,000 |                 4,520,000 |                831,000 |                     9,540 |         1,670,000 |
| EJS                   | yes            |  4,800,000 | 16,100,000 |                 4,320,000 |                816,000 |                     9,560 |         1,640,000 |
| Nunjucks              | yes            |  3,650,000 |  6,710,000 |                 2,950,000 |                424,000 |                     5,380 |         1,270,000 |
| Mustache              | no             |  3,390,000 |  6,220,000 |                 1,720,000 |                492,000 |                     5,950 |           118,000 |
| Handlebars            | yes            |  2,810,000 |  5,340,000 |                 1,860,000 |                499,000 |                     6,530 |         1,200,000 |
| LiquidJS              | no             |  1,520,000 |  2,660,000 |                   925,000 |                150,000 |                     1,760 |           601,000 |
| Goatee                | no             |    613,000 |  1,040,000 |                   169,000 |                183,000 |                     4,420 |            14,200 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.3 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.1 times as fast  | 1.7 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.3 times as fast   |
| Eta                                 | 2.1 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.3 times as fast   |
| Goatee                              | 17.9 times as fast | 32.4 times as fast | 43.0 times as fast      | 8.6 times as fast    | 4.2 times as fast       | 153.1 times as fast |
| Handlebars                          | 3.9 times as fast  | 6.3 times as fast  | 3.9 times as fast       | 3.2 times as fast    | 2.8 times as fast       | 1.8 times as fast   |
| LiquidJS                            | 7.2 times as fast  | 12.6 times as fast | 7.9 times as fast       | 10.6 times as fast   | 10.4 times as fast      | 3.6 times as fast   |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.1 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.2 times as fast  | 5.4 times as fast  | 4.2 times as fast       | 3.2 times as fast    | 3.1 times as fast       | 18.4 times as fast  |
| Nunjucks                            | 3.0 times as fast  | 5.0 times as fast  | 2.5 times as fast       | 3.7 times as fast    | 3.4 times as fast       | 1.7 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.9 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       | no clear difference |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.4 times as fast       | 1.3 times as fast    | 1.2 times as fast       | 1.1 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,800,000 | 22,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,860,000 |  6,560,000 |                 2,540,000 |                386,000 |                     4,570 |           167,000 |
| @huggingface/jinja | no             |  2,520,000 |  2,730,000 |                 2,040,000 |                332,000 |                     4,870 |         1,210,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,600,000 | 32,500,000 |                 7,070,000 |              1,530,000 |                    17,800 |         1,830,000 |
| **Wordbrace, built**  | in the build   | 13,600,000 | 38,400,000 |                10,000,000 |              1,970,000 |                    21,800 |         2,150,000 |
| Hand-written function | no engine      | 14,800,000 | 24,300,000 |                11,800,000 |              2,050,000 |                    24,400 |         1,280,000 |
| Tempura               | yes            |  7,950,000 | 28,900,000 |                 6,000,000 |              1,120,000 |                    13,600 |         1,860,000 |
| Pug                   | yes            |  6,960,000 | 24,300,000 |                 5,010,000 |                953,000 |                    11,300 |           672,000 |
| Eta                   | yes            |  5,030,000 | 26,100,000 |                 4,340,000 |                820,000 |                     9,320 |         1,570,000 |
| EJS                   | yes            |  4,670,000 | 15,300,000 |                 4,150,000 |                801,000 |                     9,250 |         1,530,000 |
| Nunjucks              | yes            |  3,500,000 |  6,460,000 |                 2,880,000 |                416,000 |                     5,290 |         1,200,000 |
| Mustache              | no             |  3,300,000 |  5,790,000 |                 1,680,000 |                479,000 |                     5,800 |           116,000 |
| Handlebars            | yes            |  2,670,000 |  4,990,000 |                 1,790,000 |                487,000 |                     6,340 |         1,160,000 |
| LiquidJS              | no             |  1,490,000 |  2,570,000 |                   906,000 |                146,000 |                     1,720 |           581,000 |
| Goatee                | no             |    595,000 |    996,000 |                   164,000 |                181,000 |                     4,250 |            13,200 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,000,000 | 21,700,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,680,000 |  6,260,000 |                 2,480,000 |                381,000 |                     4,380 |           161,000 |
| @huggingface/jinja | no             |  2,270,000 |  2,650,000 |                 1,970,000 |                324,000 |                     4,530 |         1,100,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,420,000 | 8,560,000 |                   468,000 |                337,000 |                    15,500 |           121,000 |
| Tempura       | yes            |   699,000 |   916,000 |                   426,000 |                341,000 |                    12,600 |           324,000 |
| Eta           | yes            |   651,000 | 1,000,000 |                   435,000 |                277,000 |                     7,780 |           212,000 |
| Mustache      | no             |   600,000 |   588,000 |                   142,000 |                187,000 |                     5,750 |             8,920 |
| Goatee        | no             |   578,000 | 1,030,000 |                   165,000 |                175,000 |                     4,370 |            14,900 |
| LiquidJS      | no             |   401,000 |   659,000 |                   167,000 |                 89,500 |                     1,700 |            29,400 |
| EJS           | yes            |   218,000 |   281,000 |                   151,000 |                 82,200 |                     5,310 |            58,700 |
| Nunjucks      | yes            |   133,000 |   143,000 |                    49,100 |                 38,500 |                     3,960 |            15,000 |
| Handlebars    | yes            |    39,800 |    94,400 |                    11,700 |                 17,700 |                     3,080 |            17,200 |
| Pug           | yes            |    16,100 |    37,700 |                     6,630 |                  5,320 |                     3,110 |             1,070 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.1 times as fast  | 30.4 times as fast  | 3.1 times as fast       | 4.1 times as fast    | 2.9 times as fast       | 2.1 times as fast   |
| Eta                | 3.7 times as fast   | 8.6 times as fast   | 1.1 times as fast       | 1.2 times as fast    | 2.0 times as fast       | slower: 0.57 times  |
| Goatee             | 4.2 times as fast   | 8.3 times as fast   | 2.8 times as fast       | 1.9 times as fast    | 3.5 times as fast       | 8.1 times as fast   |
| Handlebars         | 60.8 times as fast  | 90.7 times as fast  | 40.0 times as fast      | 19.0 times as fast   | 5.0 times as fast       | 7.1 times as fast   |
| LiquidJS           | 6.0 times as fast   | 13.0 times as fast  | 2.8 times as fast       | 3.8 times as fast    | 9.1 times as fast       | 4.1 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.6 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.6 times as fast  | 3.3 times as fast       | 1.8 times as fast    | 2.7 times as fast       | 13.6 times as fast  |
| Nunjucks           | 18.2 times as fast  | 59.9 times as fast  | 9.5 times as fast       | 8.8 times as fast    | 3.9 times as fast       | 8.1 times as fast   |
| Pug                | 149.9 times as fast | 227.3 times as fast | 70.7 times as fast      | 63.4 times as fast   | 5.0 times as fast       | 112.9 times as fast |
| Tempura            | 3.5 times as fast   | 9.3 times as fast   | 1.1 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.37 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,440,000 | 8,160,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   590,000 | 1,010,000 |                   319,000 |                165,000 |                     4,670 |           171,000 |
| model-language     | no             |   335,000 | 1,290,000 |                   178,000 |                136,000 |                     4,430 |            97,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,310,000 | 8,290,000 |                   450,000 |                324,000 |                    14,700 |           114,000 |
| Tempura       | yes            |   676,000 |   889,000 |                   407,000 |                324,000 |                    11,500 |           296,000 |
| Eta           | yes            |   616,000 |   964,000 |                   414,000 |                272,000 |                     7,630 |           200,000 |
| Mustache      | no             |   579,000 |   566,000 |                   136,000 |                184,000 |                     5,580 |             7,690 |
| Goatee        | no             |   552,000 |   990,000 |                   159,000 |                171,000 |                     4,270 |            14,200 |
| LiquidJS      | no             |   384,000 |   635,000 |                   162,000 |                 86,600 |                     1,660 |            28,700 |
| EJS           | yes            |   210,000 |   271,000 |                   146,000 |                 78,500 |                     5,090 |            57,200 |
| Nunjucks      | yes            |   128,000 |   140,000 |                    47,300 |                 37,400 |                     3,800 |            14,500 |
| Handlebars    | yes            |    37,600 |    92,000 |                    11,200 |                 16,900 |                     2,910 |            16,500 |
| Pug           | yes            |    15,200 |    34,400 |                     6,090 |                  4,970 |                     2,950 |               998 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,310,000 | 7,690,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   560,000 |   969,000 |                   308,000 |                162,000 |                     4,410 |           168,000 |
| model-language     | no             |   315,000 | 1,260,000 |                   169,000 |                134,000 |                     4,280 |            94,000 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,900,000 |   32,800,000 |                 6,230,000 |              1,440,000 |                    16,300 |         2,340,000 |
| **Wordbrace, built**  | in the build   |   11,800,000 |   30,700,000 |                 9,820,000 |              2,940,000 |                    36,300 |         2,730,000 |
| Hand-written function | no engine      |   15,000,000 |   43,600,000 |                12,200,000 |              3,590,000 |                    43,800 |         1,520,000 |
| Mustache              | no             |    3,330,000 |    5,630,000 |                 1,500,000 |                494,000 |                     5,840 |           285,000 |
| LiquidJS              | no             |      850,000 |    1,630,000 |                   528,000 |                 98,100 |                     1,150 |           430,000 |
| Goatee                | no             |      769,000 |    1,490,000 |                   276,000 |                216,000 |                     3,590 |            40,600 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.1 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.2 times as fast | 22.1 times as fast | 22.6 times as fast      | 6.7 times as fast    | 4.5 times as fast       | 57.7 times as fast |
| LiquidJS                            | 12.9 times as fast | 20.1 times as fast | 11.8 times as fast      | 14.6 times as fast   | 14.2 times as fast      | 5.5 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.9 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 5.8 times as fast  | 4.2 times as fast       | 2.9 times as fast    | 2.8 times as fast       | 8.2 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.94 times | 1.6 times as fast       | 2.0 times as fast    | 2.2 times as fast       | 1.2 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 21,200,000 | 23,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,760,000 |  8,450,000 |                 4,120,000 |                686,000 |                     7,900 |           420,000 |
| @huggingface/jinja | no             |  2,340,000 |  2,510,000 |                 1,800,000 |                284,000 |                     3,590 |         1,160,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,200,000 |   30,200,000 |                 5,740,000 |              1,310,000 |                    15,700 |         2,200,000 |
| **Wordbrace, built**  | in the build   |   11,000,000 |   28,800,000 |                 8,830,000 |              2,840,000 |                    34,600 |         2,480,000 |
| Hand-written function | no engine      |   14,000,000 |   41,300,000 |                11,300,000 |              3,380,000 |                    40,900 |         1,410,000 |
| Mustache              | no             |    3,250,000 |    5,440,000 |                 1,480,000 |                479,000 |                     5,580 |           269,000 |
| LiquidJS              | no             |      824,000 |    1,530,000 |                   511,000 |                 94,200 |                     1,120 |           408,000 |
| Goatee                | no             |      708,000 |    1,380,000 |                   256,000 |                201,000 |                     3,220 |            38,700 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,900,000 | 23,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,650,000 |  8,340,000 |                 3,760,000 |                660,000 |                     7,580 |           392,000 |
| @huggingface/jinja | no             |  2,280,000 |  2,440,000 |                 1,780,000 |                260,000 |                     3,150 |         1,020,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,530,000 |    7,390,000 |                   395,000 |                276,000 |                    15,000 |           106,000 |
| Goatee        | no             |      759,000 |    1,500,000 |                   278,000 |                207,000 |                     3,580 |            40,800 |
| Mustache      | no             |      514,000 |      485,000 |                   130,000 |                175,000 |                     5,730 |             8,300 |
| LiquidJS      | no             |      264,000 |      412,000 |                   118,000 |                 62,400 |                     1,110 |            17,700 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.0 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast  | 4.9 times as fast  | 1.4 times as fast       | 1.3 times as fast    | 4.2 times as fast       | 2.6 times as fast  |
| LiquidJS           | 13.3 times as fast | 17.9 times as fast | 3.3 times as fast       | 4.4 times as fast    | 13.6 times as fast      | 6.0 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.9 times as fast  | 15.2 times as fast | 3.0 times as fast       | 1.6 times as fast    | 2.6 times as fast       | 12.7 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,600,000 | 8,310,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   802,000 | 1,240,000 |                   419,000 |                172,000 |                     3,580 |           310,000 |
| model-language     | no             |   412,000 | 1,390,000 |                   224,000 |                175,000 |                     7,460 |           161,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,330,000 |    7,290,000 |                   364,000 |                250,000 |                    14,500 |            95,800 |
| Goatee        | no             |      734,000 |    1,390,000 |                   262,000 |                193,000 |                     3,180 |            39,000 |
| Mustache      | no             |      477,000 |      473,000 |                   125,000 |                163,000 |                     5,480 |             7,330 |
| LiquidJS      | no             |      246,000 |      380,000 |                   109,000 |                 60,700 |                     1,070 |            17,400 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,430,000 | 8,140,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   754,000 | 1,220,000 |                   378,000 |                158,000 |                     3,130 |           302,000 |
| model-language     | no             |   390,000 | 1,350,000 |                   212,000 |                165,000 |                     6,950 |           154,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,900,000 |   24,000,000 |                 3,810,000 |              1,340,000 |                    13,400 |         1,970,000 |
| **Wordbrace, built** | in the build   |    8,520,000 |   23,300,000 |                 5,540,000 |              1,460,000 |                    15,300 |         1,840,000 |
| Mustache             | no             |    2,900,000 |    5,710,000 |                 1,510,000 |                498,000 |                     6,160 |           146,000 |
| LiquidJS             | no             |    1,330,000 |    2,330,000 |                   674,000 |                108,000 |                     1,210 |           466,000 |
| Goatee               | no             |      580,000 |    1,340,000 |                   194,000 |                165,000 |                     3,310 |            40,200 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared        | 8.7 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Goatee                              | 11.9 times as fast  | 17.9 times as fast  | 19.7 times as fast      | 8.1 times as fast    | 4.0 times as fast       | 48.9 times as fast  |
| LiquidJS                            | 5.2 times as fast   | 10.3 times as fast  | 5.7 times as fast       | 12.4 times as fast   | 11.0 times as fast      | 4.2 times as fast   |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared        | 3.2 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 2.4 times as fast   | 4.2 times as fast   | 2.5 times as fast       | 2.7 times as fast    | 2.2 times as fast       | 13.5 times as fast  |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | 1.1 times as fast       | no clear difference |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,900,000 | 26,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,150,000 |  7,500,000 |                 2,120,000 |                288,000 |                     3,410 |           244,000 |
| @huggingface/jinja | no             |  2,620,000 |  2,750,000 |                 1,550,000 |                400,000 |                     5,520 |         1,350,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,740,000 |    6,590,000 |                   409,000 |                340,000 |                    12,800 |           125,000 |
| Goatee        | no             |      581,000 |    1,350,000 |                   194,000 |                165,000 |                     3,290 |            40,200 |
| Mustache      | no             |      580,000 |      658,000 |                   161,000 |                203,000 |                     5,840 |            11,600 |
| LiquidJS      | no             |      362,000 |      601,000 |                   152,000 |                 74,900 |                     1,190 |            36,000 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.7 times as fast | 4.9 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.9 times as fast       | 3.1 times as fast  |
| LiquidJS           | 7.6 times as fast | 11.0 times as fast | 2.7 times as fast       | 4.5 times as fast    | 10.7 times as fast      | 3.5 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 3.6 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.7 times as fast | 10.0 times as fast | 2.5 times as fast       | 1.7 times as fast    | 2.2 times as fast       | 10.8 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 4,110,000 | 8,170,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   721,000 | 1,040,000 |                   324,000 |                201,000 |                     5,460 |           221,000 |
| model-language     | no             |   572,000 | 1,810,000 |                   268,000 |                152,000 |                     3,410 |           136,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,620,000 |        4,500,000 |  4,540,000 |          4,190,000 |                      |                        |
| Goatee        |   159,000 |          155,000 |    261,000 |            239,000 | 29.0 times as fast   | 17.4 times as fast     |
| LiquidJS      |   157,000 |          152,000 |    118,000 |            112,000 | 29.3 times as fast   | 38.5 times as fast     |
| Mustache      | 1,520,000 |        1,470,000 |  1,430,000 |          1,400,000 | 3.0 times as fast    | 3.2 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  421,000 |          405,000 |    314,000 |            306,000 |                      |                        |
| LiquidJS       |   87,400 |           84,400 |     71,900 |             67,500 | 4.8 times as fast    | 4.4 times as fast      |
| model-language |  140,000 |          133,000 |    154,000 |            144,000 | 3.0 times as fast    | 2.0 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 13,000,000 |       12,500,000 | 13,800,000 |         13,600,000 |                      |                        |
| LiquidJS      |  1,060,000 |        1,040,000 |    833,000 |            772,000 | 12.3 times as fast   | 16.5 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,330,000 |        3,280,000 |  3,290,000 |          3,240,000 |                      |                        |
| LiquidJS      |   965,000 |          942,000 |    764,000 |            695,000 | 3.4 times as fast    | 4.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              67.6 |                             1.6 |
| Tempura            |              69.4 |                             2.2 |
| EJS                |              71.1 |                             4.3 |
| Eta                |              73.1 |                             7.2 |
| Mustache           |              76.3 |                             6.8 |
| model-language     |              76.9 |                             2.4 |
| Handlebars         |              80.0 |                            31.3 |
| Goatee             |              83.8 |                             0.6 |
| @huggingface/jinja |              85.2 |                             2.5 |
| Nunjucks           |              87.6 |                             5.0 |
| LiquidJS           |              96.6 |                             6.8 |
| Pug                |             101.8 |                            14.3 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              35.5 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         6.31 | 5.75 to 6.74           |
| **Wordbrace, built** |         3.94 | 3.66 to 4.40           |
| micromustache        |         3.75 | 3.46 to 4.13           |
| Mustache             |         4.08 | 3.63 to 4.57           |
| Tempura              |         4.23 | 3.71 to 4.52           |
| Goatee               |         4.47 | 3.92 to 4.88           |
| model-language       |         4.77 | 4.35 to 5.28           |
| Eta                  |         5.37 | 5.11 to 5.70           |
| EJS                  |         5.58 | 5.00 to 6.00           |
| @huggingface/jinja   |         5.79 | 5.43 to 6.07           |
| Handlebars           |        10.20 | 8.81 to 14.21          |
| Nunjucks             |        10.24 | 8.59 to 10.79          |
| LiquidJS             |        12.74 | 10.98 to 13.73         |
| Pug                  |        35.46 | 29.33 to 37.14         |
| _No engine_          |         1.62 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    24.2 |           72.0 |
| **Wordbrace, built**, without the templates |                     4.9 |           12.0 |
| micromustache                               |                     2.2 |            5.7 |
| Tempura                                     |                     2.6 |            5.6 |
| Mustache                                    |                     2.8 |            6.8 |
| Goatee                                      |                     3.5 |            9.4 |
| Eta                                         |                     5.3 |           14.6 |
| Handlebars, for templates built before      |                     6.4 |           18.2 |
| EJS                                         |                     7.2 |           19.8 |
| model-language                              |                     9.4 |           27.9 |
| @huggingface/jinja                          |                    15.3 |           55.3 |
| LiquidJS                                    |                    25.5 |           89.0 |
| Nunjucks                                    |                    30.7 |          105.9 |
| Handlebars                                  |                    32.6 |          112.2 |
| Pug                                         |                   228.9 |          936.3 |

## Repeat it

```sh
cd bench
bun install --frozen-lockfile
bun run.ts
bun report.ts
```

It needs `oha` and `hyperfine`, and takes about 9 minutes.
