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
| **Wordbrace**         | no             | 11,000,000 | 33,500,000 |                 7,010,000 |              1,560,000 |                    17,900 |         1,950,000 |
| **Wordbrace, built**  | in the build   | 14,000,000 | 39,400,000 |                10,400,000 |              2,030,000 |                    22,600 |         2,410,000 |
| Hand-written function | no engine      | 15,400,000 | 25,700,000 |                12,200,000 |              2,150,000 |                    25,100 |         1,450,000 |
| Tempura               | yes            |  8,400,000 | 30,500,000 |                 6,460,000 |              1,150,000 |                    14,500 |         2,110,000 |
| Pug                   | yes            |  7,430,000 | 25,600,000 |                 5,480,000 |                986,000 |                    12,000 |           759,000 |
| Eta                   | yes            |  5,110,000 | 28,000,000 |                 4,430,000 |                829,000 |                     9,530 |         1,720,000 |
| EJS                   | yes            |  4,770,000 | 16,100,000 |                 4,300,000 |                825,000 |                     9,600 |         1,690,000 |
| Nunjucks              | yes            |  3,560,000 |  6,620,000 |                 2,900,000 |                424,000 |                     5,490 |         1,300,000 |
| Mustache              | no             |  3,390,000 |  6,210,000 |                 1,730,000 |                489,000 |                     5,930 |           119,000 |
| Handlebars            | yes            |  2,780,000 |  5,330,000 |                 1,860,000 |                490,000 |                     6,540 |         1,220,000 |
| LiquidJS              | no             |  1,490,000 |  2,640,000 |                   918,000 |                149,000 |                     1,750 |           623,000 |
| Goatee                | no             |    610,000 |  1,040,000 |                   170,000 |                182,000 |                     4,460 |            14,200 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.4 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.1 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.2 times as fast   |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Goatee                              | 18.1 times as fast | 32.3 times as fast | 41.3 times as fast      | 8.6 times as fast    | 4.0 times as fast       | 137.6 times as fast |
| Handlebars                          | 4.0 times as fast  | 6.3 times as fast  | 3.8 times as fast       | 3.2 times as fast    | 2.7 times as fast       | 1.6 times as fast   |
| LiquidJS                            | 7.4 times as fast  | 12.7 times as fast | 7.6 times as fast       | 10.5 times as fast   | 10.2 times as fast      | 3.1 times as fast   |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.1 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.4 times as fast  | 4.1 times as fast       | 3.2 times as fast    | 3.0 times as fast       | 16.4 times as fast  |
| Nunjucks                            | 3.1 times as fast  | 5.1 times as fast  | 2.4 times as fast       | 3.7 times as fast    | 3.3 times as fast       | 1.5 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.6 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.2 times as fast       | slower: 0.92 times  |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.2 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,700,000 | 23,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,880,000 |  6,540,000 |                 2,520,000 |                385,000 |                     4,580 |           169,000 |
| @huggingface/jinja | no             |  2,500,000 |  2,710,000 |                 2,030,000 |                322,000 |                     4,910 |         1,270,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,700,000 | 32,500,000 |                 6,750,000 |              1,530,000 |                    17,200 |         1,850,000 |
| **Wordbrace, built**  | in the build   | 13,600,000 | 37,800,000 |                10,000,000 |              1,970,000 |                    21,500 |         2,300,000 |
| Hand-written function | no engine      | 14,600,000 | 24,500,000 |                11,800,000 |              2,060,000 |                    23,900 |         1,360,000 |
| Tempura               | yes            |  7,790,000 | 29,000,000 |                 5,960,000 |              1,120,000 |                    13,500 |         1,910,000 |
| Pug                   | yes            |  6,780,000 | 24,300,000 |                 4,990,000 |                955,000 |                    11,300 |           721,000 |
| Eta                   | yes            |  4,970,000 | 25,600,000 |                 4,290,000 |                816,000 |                     9,250 |         1,620,000 |
| EJS                   | yes            |  4,620,000 | 15,300,000 |                 4,140,000 |                814,000 |                     9,390 |         1,590,000 |
| Nunjucks              | yes            |  3,450,000 |  6,320,000 |                 2,830,000 |                415,000 |                     5,350 |         1,220,000 |
| Mustache              | no             |  3,290,000 |  5,910,000 |                 1,670,000 |                476,000 |                     5,720 |           117,000 |
| Handlebars            | yes            |  2,670,000 |  5,070,000 |                 1,780,000 |                482,000 |                     6,340 |         1,170,000 |
| LiquidJS              | no             |  1,450,000 |  2,580,000 |                   902,000 |                146,000 |                     1,710 |           600,000 |
| Goatee                | no             |    592,000 |  1,010,000 |                   165,000 |                179,000 |                     4,290 |            13,400 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,800,000 | 21,700,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,710,000 |  6,230,000 |                 2,460,000 |                379,000 |                     4,420 |           164,000 |
| @huggingface/jinja | no             |  2,230,000 |  2,620,000 |                 1,970,000 |                312,000 |                     4,600 |         1,150,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,410,000 | 8,480,000 |                   489,000 |                351,000 |                    15,100 |           124,000 |
| Tempura       | yes            |   697,000 |   902,000 |                   422,000 |                339,000 |                    12,300 |           318,000 |
| Eta           | yes            |   652,000 | 1,000,000 |                   435,000 |                278,000 |                     7,820 |           213,000 |
| Mustache      | no             |   603,000 |   583,000 |                   142,000 |                189,000 |                     5,680 |             9,150 |
| Goatee        | no             |   575,000 | 1,010,000 |                   165,000 |                178,000 |                     4,420 |            14,900 |
| LiquidJS      | no             |   403,000 |   645,000 |                   168,000 |                 89,200 |                     1,700 |            29,600 |
| EJS           | yes            |   216,000 |   278,000 |                   150,000 |                 79,900 |                     5,270 |            58,800 |
| Nunjucks      | yes            |   133,000 |   142,000 |                    49,000 |                 38,500 |                     3,980 |            15,800 |
| Handlebars    | yes            |    40,500 |    95,500 |                    11,800 |                 17,500 |                     3,070 |            17,700 |
| Pug           | yes            |    15,800 |    35,800 |                     6,400 |                  5,080 |                     3,280 |             1,090 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.2 times as fast  | 30.6 times as fast  | 3.3 times as fast       | 4.4 times as fast    | 2.9 times as fast       | 2.1 times as fast   |
| Eta                | 3.7 times as fast   | 8.5 times as fast   | 1.1 times as fast       | 1.3 times as fast    | 1.9 times as fast       | slower: 0.58 times  |
| Goatee             | 4.2 times as fast   | 8.4 times as fast   | 3.0 times as fast       | 2.0 times as fast    | 3.4 times as fast       | 8.3 times as fast   |
| Handlebars         | 59.7 times as fast  | 88.9 times as fast  | 41.4 times as fast      | 20.1 times as fast   | 4.9 times as fast       | 7.0 times as fast   |
| LiquidJS           | 6.0 times as fast   | 13.1 times as fast  | 2.9 times as fast       | 3.9 times as fast    | 8.9 times as fast       | 4.2 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.6 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.6 times as fast  | 3.4 times as fast       | 1.9 times as fast    | 2.7 times as fast       | 13.5 times as fast  |
| Nunjucks           | 18.1 times as fast  | 59.7 times as fast  | 10.0 times as fast      | 9.1 times as fast    | 3.8 times as fast       | 7.8 times as fast   |
| Pug                | 153.1 times as fast | 237.3 times as fast | 76.3 times as fast      | 69.1 times as fast   | 4.6 times as fast       | 113.7 times as fast |
| Tempura            | 3.5 times as fast   | 9.4 times as fast   | 1.2 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.39 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,440,000 | 8,000,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   585,000 | 1,000,000 |                   312,000 |                169,000 |                     4,810 |           174,000 |
| model-language     | no             |   334,000 | 1,290,000 |                   172,000 |                135,000 |                     4,440 |            95,700 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,300,000 | 8,190,000 |                   469,000 |                329,000 |                    14,400 |           115,000 |
| Tempura       | yes            |   668,000 |   873,000 |                   407,000 |                319,000 |                    11,400 |           289,000 |
| Eta           | yes            |   605,000 |   965,000 |                   414,000 |                269,000 |                     7,600 |           203,000 |
| Mustache      | no             |   578,000 |   558,000 |                   137,000 |                180,000 |                     5,550 |             8,000 |
| Goatee        | no             |   547,000 |   969,000 |                   159,000 |                169,000 |                     4,270 |            14,200 |
| LiquidJS      | no             |   377,000 |   624,000 |                   162,000 |                 86,300 |                     1,650 |            28,700 |
| EJS           | yes            |   209,000 |   269,000 |                   145,000 |                 75,900 |                     5,050 |            57,000 |
| Nunjucks      | yes            |   128,000 |   139,000 |                    47,700 |                 36,700 |                     3,870 |            14,600 |
| Handlebars    | yes            |    38,600 |    91,500 |                    11,400 |                 16,500 |                     2,940 |            16,700 |
| Pug           | yes            |    14,900 |    33,500 |                     6,050 |                  4,720 |                     3,010 |             1,030 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,270,000 | 7,580,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   548,000 |   965,000 |                   303,000 |                159,000 |                     4,540 |           169,000 |
| model-language     | no             |   315,000 | 1,250,000 |                   165,000 |                128,000 |                     4,300 |            91,400 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,600,000 |   32,700,000 |                 5,930,000 |              1,400,000 |                    16,000 |         1,970,000 |
| **Wordbrace, built**  | in the build   |   11,500,000 |   31,000,000 |                 9,600,000 |              2,920,000 |                    36,400 |         2,550,000 |
| Hand-written function | no engine      |   14,700,000 |   44,700,000 |                12,200,000 |              3,590,000 |                    42,500 |         1,600,000 |
| Mustache              | no             |    3,380,000 |    5,640,000 |                 1,500,000 |                490,000 |                     5,850 |           290,000 |
| LiquidJS              | no             |      899,000 |    1,850,000 |                   552,000 |                 99,100 |                     1,170 |           442,000 |
| Goatee                | no             |      758,000 |    1,500,000 |                   275,000 |                210,000 |                     3,470 |            40,800 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.0 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 13.9 times as fast | 21.8 times as fast | 21.5 times as fast      | 6.7 times as fast    | 4.6 times as fast       | 48.3 times as fast |
| LiquidJS                            | 11.7 times as fast | 17.7 times as fast | 10.7 times as fast      | 14.1 times as fast   | 13.7 times as fast      | 4.5 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.8 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.1 times as fast  | 5.8 times as fast  | 4.0 times as fast       | 2.9 times as fast    | 2.7 times as fast       | 6.8 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.95 times | 1.6 times as fast       | 2.1 times as fast    | 2.3 times as fast       | 1.3 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,900,000 | 23,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,780,000 |  8,500,000 |                 4,320,000 |                679,000 |                     7,830 |           457,000 |
| @huggingface/jinja | no             |  2,310,000 |  2,510,000 |                 1,840,000 |                282,000 |                     3,500 |         1,210,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |    9,930,000 |   30,400,000 |                 5,460,000 |              1,250,000 |                    15,600 |         1,890,000 |
| **Wordbrace, built**  | in the build   |   10,900,000 |   28,500,000 |                 8,690,000 |              2,780,000 |                    34,400 |         2,320,000 |
| Hand-written function | no engine      |   13,800,000 |   42,500,000 |                10,900,000 |              3,250,000 |                    40,600 |         1,500,000 |
| Mustache              | no             |    3,240,000 |    5,560,000 |                 1,470,000 |                469,000 |                     5,650 |           283,000 |
| LiquidJS              | no             |      869,000 |    1,710,000 |                   540,000 |                 96,500 |                     1,130 |           433,000 |
| Goatee                | no             |      698,000 |    1,380,000 |                   254,000 |                197,000 |                     3,170 |            37,500 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,400,000 | 22,500,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,650,000 |  8,400,000 |                 3,940,000 |                655,000 |                     7,460 |           429,000 |
| @huggingface/jinja | no             |  2,260,000 |  2,460,000 |                 1,820,000 |                259,000 |                     3,100 |         1,100,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,490,000 |    7,600,000 |                   412,000 |                289,000 |                    14,900 |           116,000 |
| Goatee        | no             |      762,000 |    1,510,000 |                   267,000 |                206,000 |                     3,510 |            40,700 |
| Mustache      | no             |      526,000 |      492,000 |                   127,000 |                176,000 |                     5,700 |             8,440 |
| LiquidJS      | no             |      273,000 |      423,000 |                   116,000 |                 63,100 |                     1,140 |            17,900 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.1 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast  | 5.0 times as fast  | 1.5 times as fast       | 1.4 times as fast    | 4.2 times as fast       | 2.8 times as fast  |
| LiquidJS           | 12.8 times as fast | 18.0 times as fast | 3.6 times as fast       | 4.6 times as fast    | 13.1 times as fast      | 6.5 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.5 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.6 times as fast  | 15.4 times as fast | 3.2 times as fast       | 1.6 times as fast    | 2.6 times as fast       | 13.8 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,590,000 | 8,270,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   824,000 | 1,240,000 |                   415,000 |                171,000 |                     3,530 |           319,000 |
| model-language     | no             |   430,000 | 1,370,000 |                   221,000 |                176,000 |                     7,560 |           164,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,350,000 |    7,480,000 |                   393,000 |                260,000 |                    14,300 |           112,000 |
| Goatee        | no             |      710,000 |    1,380,000 |                   245,000 |                194,000 |                     3,190 |            39,300 |
| Mustache      | no             |      487,000 |      481,000 |                   122,000 |                161,000 |                     5,450 |             7,490 |
| LiquidJS      | no             |      250,000 |      393,000 |                   112,000 |                 59,800 |                     1,110 |            17,600 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,450,000 | 8,070,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   761,000 | 1,220,000 |                   378,000 |                156,000 |                     3,070 |           306,000 |
| model-language     | no             |   401,000 | 1,260,000 |                   205,000 |                160,000 |                     7,140 |           158,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,770,000 |   24,400,000 |                 4,810,000 |              1,120,000 |                    11,600 |         1,720,000 |
| **Wordbrace, built** | in the build   |    7,120,000 |   20,600,000 |                 5,910,000 |              1,290,000 |                    14,500 |         1,540,000 |
| Mustache             | no             |    3,020,000 |    5,810,000 |                 1,500,000 |                521,000 |                     6,500 |           144,000 |
| LiquidJS             | no             |    1,300,000 |    2,270,000 |                   635,000 |                108,000 |                     1,210 |           463,000 |
| Goatee               | no             |      560,000 |    1,310,000 |                   194,000 |                164,000 |                     3,310 |            39,400 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared        | 8.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Goatee                              | 12.1 times as fast  | 18.6 times as fast  | 24.8 times as fast      | 6.9 times as fast    | 3.5 times as fast       | 43.7 times as fast  |
| LiquidJS                            | 5.2 times as fast   | 10.7 times as fast  | 7.6 times as fast       | 10.4 times as fast   | 9.5 times as fast       | 3.7 times as fast   |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared        | 3.3 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 2.2 times as fast   | 4.2 times as fast   | 3.2 times as fast       | 2.2 times as fast    | 1.8 times as fast       | 11.9 times as fast  |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | 1.2 times as fast       | no clear difference  | 1.3 times as fast       | no clear difference |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,600,000 | 26,400,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,020,000 |  7,390,000 |                 2,220,000 |                289,000 |                     3,390 |           248,000 |
| @huggingface/jinja | no             |  2,630,000 |  2,880,000 |                 1,990,000 |                397,000 |                     5,540 |         1,350,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,580,000 |    6,500,000 |                   431,000 |                333,000 |                    11,200 |           124,000 |
| Mustache      | no             |      598,000 |      604,000 |                   158,000 |                203,000 |                     5,970 |            11,100 |
| Goatee        | no             |      556,000 |    1,290,000 |                   197,000 |                165,000 |                     3,280 |            39,300 |
| LiquidJS      | no             |      373,000 |      634,000 |                   159,000 |                 74,700 |                     1,170 |            44,900 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast | 5.0 times as fast  | 2.2 times as fast       | 2.0 times as fast    | 3.4 times as fast       | 3.2 times as fast  |
| LiquidJS           | 6.9 times as fast | 10.3 times as fast | 2.7 times as fast       | 4.5 times as fast    | 9.5 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 3.9 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.3 times as fast | 10.7 times as fast | 2.7 times as fast       | 1.6 times as fast    | 1.9 times as fast       | 11.2 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,880,000 | 8,270,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   710,000 | 1,040,000 |                   329,000 |                199,000 |                     5,380 |           223,000 |
| model-language     | no             |   558,000 | 1,660,000 |                   253,000 |                150,000 |                     3,450 |           133,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,250,000 |        4,140,000 |  4,330,000 |          4,220,000 |                      |                        |
| Goatee        |   161,000 |          157,000 |    262,000 |            238,000 | 26.4 times as fast   | 16.5 times as fast     |
| LiquidJS      |   158,000 |          153,000 |    118,000 |            111,000 | 26.9 times as fast   | 36.6 times as fast     |
| Mustache      | 1,520,000 |        1,480,000 |  1,410,000 |          1,390,000 | 2.8 times as fast    | 3.1 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  441,000 |          429,000 |    358,000 |            346,000 |                      |                        |
| LiquidJS       |   88,900 |           86,200 |     71,300 |             66,000 | 5.0 times as fast    | 5.0 times as fast      |
| model-language |  138,000 |          134,000 |    154,000 |            146,000 | 3.2 times as fast    | 2.3 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,700,000 |       12,300,000 | 15,100,000 |         14,800,000 |                      |                        |
| LiquidJS      |  1,090,000 |        1,070,000 |    865,000 |            789,000 | 11.6 times as fast   | 17.4 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,320,000 |        3,260,000 |  3,330,000 |          3,300,000 |                      |                        |
| LiquidJS      |   972,000 |          953,000 |    798,000 |            742,000 | 3.4 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.0 |                             1.5 |
| Tempura            |              65.3 |                             2.2 |
| EJS                |              67.1 |                             4.3 |
| Eta                |              69.5 |                             7.2 |
| Mustache           |              71.1 |                             6.8 |
| model-language     |              72.6 |                             2.4 |
| Handlebars         |              76.4 |                            31.3 |
| Goatee             |              79.3 |                             0.6 |
| @huggingface/jinja |              81.2 |                             2.5 |
| Nunjucks           |              83.2 |                             5.0 |
| LiquidJS           |              95.2 |                             6.8 |
| Pug                |              96.0 |                            14.3 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.1 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.88 | 4.40 to 5.29           |
| **Wordbrace, built** |         3.11 | 2.89 to 3.63           |
| micromustache        |         3.04 | 2.72 to 3.61           |
| Tempura              |         3.28 | 3.05 to 3.89           |
| Mustache             |         3.37 | 3.13 to 4.00           |
| Goatee               |         3.64 | 3.28 to 4.38           |
| model-language       |         3.89 | 3.66 to 4.61           |
| EJS                  |         4.33 | 4.04 to 5.20           |
| Eta                  |         4.51 | 4.07 to 5.25           |
| @huggingface/jinja   |         4.78 | 4.43 to 5.19           |
| Handlebars           |         8.19 | 7.75 to 8.76           |
| Nunjucks             |         8.21 | 7.96 to 8.91           |
| LiquidJS             |        10.66 | 10.26 to 11.43         |
| Pug                  |        28.88 | 28.16 to 29.89         |
| _No engine_          |         1.42 |                        |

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
