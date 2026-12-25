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
| **Wordbrace**         | no             | 11,100,000 | 33,700,000 |                 6,970,000 |              1,570,000 |                    18,100 |         1,940,000 |
| **Wordbrace, built**  | in the build   | 14,100,000 | 39,900,000 |                10,600,000 |              2,050,000 |                    22,500 |         2,440,000 |
| Hand-written function | no engine      | 15,700,000 | 25,400,000 |                12,200,000 |              2,150,000 |                    25,000 |         1,470,000 |
| Tempura               | yes            |  8,430,000 | 30,500,000 |                 6,510,000 |              1,150,000 |                    14,400 |         2,180,000 |
| Pug                   | yes            |  7,590,000 | 26,100,000 |                 5,500,000 |              1,000,000 |                    12,100 |           766,000 |
| Eta                   | yes            |  5,160,000 | 27,800,000 |                 4,500,000 |                844,000 |                     9,430 |         1,720,000 |
| EJS                   | yes            |  4,850,000 | 15,500,000 |                 4,380,000 |                825,000 |                     9,610 |         1,710,000 |
| Nunjucks              | yes            |  3,700,000 |  6,870,000 |                 3,030,000 |                427,000 |                     5,520 |         1,340,000 |
| Mustache              | no             |  3,400,000 |  6,230,000 |                 1,740,000 |                493,000 |                     5,900 |           118,000 |
| Handlebars            | yes            |  2,810,000 |  5,340,000 |                 1,880,000 |                494,000 |                     6,540 |         1,230,000 |
| LiquidJS              | no             |  1,520,000 |  2,660,000 |                   937,000 |                149,000 |                     1,750 |           630,000 |
| Goatee                | no             |    616,000 |  1,040,000 |                   171,000 |                183,000 |                     4,550 |            14,200 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.2 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Goatee                              | 18.0 times as fast | 32.6 times as fast | 40.8 times as fast      | 8.6 times as fast    | 4.0 times as fast       | 137.1 times as fast |
| Handlebars                          | 3.9 times as fast  | 6.3 times as fast  | 3.7 times as fast       | 3.2 times as fast    | 2.8 times as fast       | 1.6 times as fast   |
| LiquidJS                            | 7.3 times as fast  | 12.7 times as fast | 7.4 times as fast       | 10.5 times as fast   | 10.3 times as fast      | 3.1 times as fast   |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.4 times as fast  | 4.0 times as fast       | 3.2 times as fast    | 3.1 times as fast       | 16.4 times as fast  |
| Nunjucks                            | 3.0 times as fast  | 4.9 times as fast  | 2.3 times as fast       | 3.7 times as fast    | 3.3 times as fast       | 1.5 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.5 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       | slower: 0.89 times  |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.2 times as fast       | 1.3 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,900,000 | 22,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,930,000 |  6,540,000 |                 2,530,000 |                386,000 |                     4,650 |           169,000 |
| @huggingface/jinja | no             |  2,560,000 |  2,760,000 |                 2,050,000 |                328,000 |                     4,940 |         1,300,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,700,000 | 32,300,000 |                 6,800,000 |              1,530,000 |                    17,500 |         1,840,000 |
| **Wordbrace, built**  | in the build   | 13,800,000 | 38,700,000 |                10,300,000 |              2,000,000 |                    21,800 |         2,310,000 |
| Hand-written function | no engine      | 15,000,000 | 24,400,000 |                11,700,000 |              2,100,000 |                    23,900 |         1,280,000 |
| Tempura               | yes            |  7,920,000 | 28,900,000 |                 6,080,000 |              1,120,000 |                    13,800 |         1,900,000 |
| Pug                   | yes            |  6,950,000 | 24,600,000 |                 5,130,000 |                977,000 |                    11,500 |           711,000 |
| Eta                   | yes            |  5,060,000 | 25,600,000 |                 4,370,000 |                831,000 |                     9,240 |         1,650,000 |
| EJS                   | yes            |  4,710,000 | 14,500,000 |                 4,250,000 |                813,000 |                     9,310 |         1,650,000 |
| Nunjucks              | yes            |  3,600,000 |  6,610,000 |                 2,950,000 |                419,000 |                     5,400 |         1,250,000 |
| Mustache              | no             |  3,310,000 |  5,980,000 |                 1,690,000 |                480,000 |                     5,680 |           117,000 |
| Handlebars            | yes            |  2,720,000 |  4,700,000 |                 1,830,000 |                487,000 |                     6,350 |         1,200,000 |
| LiquidJS              | no             |  1,500,000 |  2,600,000 |                   925,000 |                146,000 |                     1,720 |           614,000 |
| Goatee                | no             |    593,000 |  1,010,000 |                   167,000 |                181,000 |                     4,420 |            13,400 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,100,000 | 21,500,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,770,000 |  6,230,000 |                 2,480,000 |                383,000 |                     4,530 |           166,000 |
| @huggingface/jinja | no             |  2,260,000 |  2,660,000 |                 2,000,000 |                323,000 |                     4,720 |         1,120,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,440,000 | 8,530,000 |                   493,000 |                335,000 |                    15,300 |           122,000 |
| Tempura       | yes            |   705,000 |   925,000 |                   428,000 |                335,000 |                    12,400 |           313,000 |
| Eta           | yes            |   661,000 | 1,010,000 |                   437,000 |                279,000 |                     7,840 |           212,000 |
| Mustache      | no             |   609,000 |   593,000 |                   144,000 |                188,000 |                     5,750 |             8,810 |
| Goatee        | no             |   582,000 | 1,030,000 |                   166,000 |                176,000 |                     4,470 |            15,000 |
| LiquidJS      | no             |   405,000 |   663,000 |                   169,000 |                 89,600 |                     1,710 |            29,500 |
| EJS           | yes            |   221,000 |   283,000 |                   151,000 |                 80,600 |                     5,290 |            59,400 |
| Nunjucks      | yes            |   134,000 |   145,000 |                    50,000 |                 39,100 |                     3,970 |            15,300 |
| Handlebars    | yes            |    40,800 |    97,200 |                    12,000 |                 17,900 |                     3,100 |            17,400 |
| Pug           | yes            |    16,200 |    37,800 |                     6,800 |                  5,240 |                     3,270 |             1,090 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.4 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.1 times as fast  | 30.1 times as fast  | 3.3 times as fast       | 4.2 times as fast    | 2.9 times as fast       | 2.0 times as fast   |
| Eta                | 3.7 times as fast   | 8.4 times as fast   | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       | slower: 0.57 times  |
| Goatee             | 4.2 times as fast   | 8.2 times as fast   | 3.0 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.1 times as fast   |
| Handlebars         | 59.8 times as fast  | 87.8 times as fast  | 41.2 times as fast      | 18.7 times as fast   | 4.9 times as fast       | 7.0 times as fast   |
| LiquidJS           | 6.0 times as fast   | 12.9 times as fast  | 2.9 times as fast       | 3.7 times as fast    | 8.9 times as fast       | 4.1 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.4 times as fast  | 3.4 times as fast       | 1.8 times as fast    | 2.7 times as fast       | 13.8 times as fast  |
| Nunjucks           | 18.2 times as fast  | 58.7 times as fast  | 9.8 times as fast       | 8.6 times as fast    | 3.8 times as fast       | 8.0 times as fast   |
| Pug                | 150.4 times as fast | 225.5 times as fast | 72.5 times as fast      | 63.9 times as fast   | 4.7 times as fast       | 111.5 times as fast |
| Tempura            | 3.5 times as fast   | 9.2 times as fast   | 1.2 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.39 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,470,000 | 8,210,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   603,000 | 1,020,000 |                   318,000 |                165,000 |                     4,810 |           172,000 |
| model-language     | no             |   343,000 | 1,310,000 |                   175,000 |                133,000 |                     4,470 |            95,600 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,360,000 | 8,260,000 |                   476,000 |                326,000 |                    14,600 |           115,000 |
| Tempura       | yes            |   683,000 |   898,000 |                   412,000 |                322,000 |                    11,500 |           301,000 |
| Eta           | yes            |   618,000 |   973,000 |                   423,000 |                272,000 |                     7,600 |           204,000 |
| Mustache      | no             |   591,000 |   567,000 |                   138,000 |                182,000 |                     5,550 |             7,810 |
| Goatee        | no             |   559,000 |   990,000 |                   161,000 |                173,000 |                     4,370 |            14,200 |
| LiquidJS      | no             |   391,000 |   643,000 |                   163,000 |                 87,200 |                     1,660 |            29,000 |
| EJS           | yes            |   213,000 |   275,000 |                   146,000 |                 77,200 |                     5,040 |            57,500 |
| Nunjucks      | yes            |   130,000 |   142,000 |                    48,800 |                 37,600 |                     3,870 |            14,200 |
| Handlebars    | yes            |    38,800 |    94,000 |                    11,500 |                 17,200 |                     2,960 |            16,700 |
| Pug           | yes            |    15,400 |    34,700 |                     6,290 |                  4,880 |                     3,030 |             1,020 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,340,000 | 7,790,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   573,000 |   983,000 |                   312,000 |                161,000 |                     4,610 |           168,000 |
| model-language     | no             |   326,000 | 1,270,000 |                   168,000 |                130,000 |                     4,340 |            92,400 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   11,000,000 |   33,500,000 |                 5,860,000 |              1,450,000 |                    16,300 |         1,990,000 |
| **Wordbrace, built**  | in the build   |   11,700,000 |   31,200,000 |                 9,520,000 |              3,000,000 |                    37,300 |         2,570,000 |
| Hand-written function | no engine      |   15,000,000 |   45,500,000 |                12,200,000 |              3,710,000 |                    44,500 |         1,590,000 |
| Mustache              | no             |    3,330,000 |    5,590,000 |                 1,480,000 |                490,000 |                     5,860 |           287,000 |
| LiquidJS              | no             |      851,000 |    1,680,000 |                   534,000 |                 98,500 |                     1,180 |           441,000 |
| Goatee                | no             |      765,000 |    1,480,000 |                   276,000 |                216,000 |                     3,590 |            40,800 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.4 times as fast | 22.5 times as fast  | 21.3 times as fast      | 6.7 times as fast    | 4.5 times as fast       | 48.7 times as fast |
| LiquidJS                            | 12.9 times as fast | 19.9 times as fast  | 11.0 times as fast      | 14.7 times as fast   | 13.9 times as fast      | 4.5 times as fast  |
| micromustache                       | not compared       | no clear difference | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.9 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 6.0 times as fast   | 4.0 times as fast       | 3.0 times as fast    | 2.8 times as fast       | 6.9 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | no clear difference | 1.6 times as fast       | 2.1 times as fast    | 2.3 times as fast       | 1.3 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 21,000,000 | 24,300,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,830,000 |  8,490,000 |                 4,200,000 |                680,000 |                     7,990 |           458,000 |
| @huggingface/jinja | no             |  2,320,000 |  2,500,000 |                 1,820,000 |                275,000 |                     3,580 |         1,200,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,000,000 |   31,200,000 |                 5,420,000 |              1,300,000 |                    15,800 |         1,910,000 |
| **Wordbrace, built**  | in the build   |   11,000,000 |   30,000,000 |                 8,640,000 |              2,900,000 |                    35,400 |         2,350,000 |
| Hand-written function | no engine      |   14,200,000 |   42,400,000 |                11,100,000 |              3,420,000 |                    41,800 |         1,490,000 |
| Mustache              | no             |    3,270,000 |    5,490,000 |                 1,440,000 |                472,000 |                     5,670 |           262,000 |
| LiquidJS              | no             |      837,000 |    1,570,000 |                   521,000 |                 96,300 |                     1,120 |           431,000 |
| Goatee                | no             |      701,000 |    1,420,000 |                   250,000 |                199,000 |                     3,250 |            37,800 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,600,000 | 23,500,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,700,000 |  8,370,000 |                 3,820,000 |                651,000 |                     7,460 |           425,000 |
| @huggingface/jinja | no             |  2,270,000 |  2,450,000 |                 1,790,000 |                258,000 |                     3,170 |         1,080,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,610,000 |    7,710,000 |                   395,000 |                293,000 |                    15,200 |           113,000 |
| Goatee        | no             |      753,000 |    1,490,000 |                   275,000 |                211,000 |                     3,590 |            40,700 |
| Mustache      | no             |      518,000 |      506,000 |                   129,000 |                180,000 |                     5,630 |             8,360 |
| LiquidJS      | no             |      270,000 |      424,000 |                   118,000 |                 63,700 |                     1,130 |            17,800 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.8 times as fast  | 5.2 times as fast  | 1.4 times as fast       | 1.4 times as fast    | 4.2 times as fast       | 2.8 times as fast  |
| LiquidJS           | 13.4 times as fast | 18.2 times as fast | 3.3 times as fast       | 4.6 times as fast    | 13.4 times as fast      | 6.4 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 7.0 times as fast  | 15.2 times as fast | 3.1 times as fast       | 1.6 times as fast    | 2.7 times as fast       | 13.5 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,640,000 | 8,340,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   828,000 | 1,240,000 |                   421,000 |                176,000 |                     3,520 |           318,000 |
| model-language     | no             |   420,000 | 1,420,000 |                   220,000 |                183,000 |                     7,590 |           165,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,370,000 |    7,110,000 |                   385,000 |                267,000 |                    14,600 |           109,000 |
| Goatee        | no             |      693,000 |    1,370,000 |                   253,000 |                195,000 |                     3,240 |            39,300 |
| Mustache      | no             |      476,000 |      475,000 |                   126,000 |                165,000 |                     5,370 |             7,540 |
| LiquidJS      | no             |      248,000 |      392,000 |                   115,000 |                 61,600 |                     1,110 |            17,400 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,480,000 | 8,150,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   759,000 | 1,220,000 |                   388,000 |                161,000 |                     3,120 |           306,000 |
| model-language     | no             |   405,000 | 1,270,000 |                   210,000 |                170,000 |                     7,190 |           157,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,850,000 |   25,000,000 |                 3,850,000 |              1,120,000 |                    11,700 |         1,700,000 |
| **Wordbrace, built** | in the build   |    7,360,000 |   19,100,000 |                 5,830,000 |              1,280,000 |                    14,600 |         1,490,000 |
| Mustache             | no             |    3,060,000 |    5,650,000 |                 1,490,000 |                520,000 |                     6,590 |           142,000 |
| LiquidJS             | no             |    1,290,000 |    2,260,000 |                   656,000 |                108,000 |                     1,220 |           472,000 |
| Goatee               | no             |      555,000 |    1,300,000 |                   194,000 |                165,000 |                     3,340 |            39,300 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared        | 8.8 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 12.3 times as fast  | 19.2 times as fast  | 19.8 times as fast      | 6.8 times as fast    | 3.5 times as fast       | 43.2 times as fast |
| LiquidJS                            | 5.3 times as fast   | 11.1 times as fast  | 5.9 times as fast       | 10.4 times as fast   | 9.6 times as fast       | 3.6 times as fast  |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared        | 3.4 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 2.2 times as fast   | 4.4 times as fast   | 2.6 times as fast       | 2.2 times as fast    | 1.8 times as fast       | 12.0 times as fast |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | 1.5 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.87 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,600,000 | 26,600,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,040,000 |  7,390,000 |                 2,190,000 |                283,000 |                     3,400 |           249,000 |
| @huggingface/jinja | no             |  2,630,000 |  2,850,000 |                 1,930,000 |                400,000 |                     5,590 |         1,350,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,580,000 |    6,590,000 |                   403,000 |                332,000 |                    11,200 |           124,000 |
| Mustache      | no             |      595,000 |      612,000 |                   158,000 |                201,000 |                     6,130 |            11,100 |
| Goatee        | no             |      561,000 |    1,300,000 |                   196,000 |                164,000 |                     3,330 |            39,500 |
| LiquidJS      | no             |      371,000 |      636,000 |                   158,000 |                 74,700 |                     1,180 |            44,900 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast | 5.1 times as fast  | 2.1 times as fast       | 2.0 times as fast    | 3.4 times as fast       | 3.1 times as fast  |
| LiquidJS           | 7.0 times as fast | 10.4 times as fast | 2.5 times as fast       | 4.4 times as fast    | 9.4 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 4.1 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.3 times as fast | 10.8 times as fast | 2.5 times as fast       | 1.7 times as fast    | 1.8 times as fast       | 11.2 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,950,000 | 8,260,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   719,000 | 1,050,000 |                   327,000 |                199,000 |                     5,500 |           226,000 |
| model-language     | no             |   554,000 | 1,610,000 |                   256,000 |                151,000 |                     3,430 |           133,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,330,000 |        4,230,000 |  4,300,000 |          4,030,000 |                      |                        |
| Goatee        |   162,000 |          158,000 |    260,000 |            238,000 | 26.8 times as fast   | 16.5 times as fast     |
| LiquidJS      |   157,000 |          153,000 |    119,000 |            110,000 | 27.5 times as fast   | 36.2 times as fast     |
| Mustache      | 1,520,000 |        1,490,000 |  1,400,000 |          1,370,000 | 2.8 times as fast    | 3.1 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  444,000 |          428,000 |    341,000 |            329,000 |                      |                        |
| LiquidJS       |   88,100 |           85,300 |     71,500 |             66,500 | 5.0 times as fast    | 4.8 times as fast      |
| model-language |  135,000 |          131,000 |    155,000 |            144,000 | 3.3 times as fast    | 2.2 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 13,000,000 |       12,400,000 | 15,000,000 |         14,700,000 |                      |                        |
| LiquidJS      |  1,090,000 |        1,080,000 |    845,000 |            779,000 | 11.8 times as fast   | 17.7 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,360,000 |        3,310,000 |  3,330,000 |          3,280,000 |                      |                        |
| LiquidJS      |   987,000 |          969,000 |    782,000 |            718,000 | 3.4 times as fast    | 4.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.4 |                             1.6 |
| Tempura            |              63.0 |                             2.2 |
| EJS                |              67.6 |                             4.3 |
| Eta                |              69.2 |                             7.2 |
| Mustache           |              71.6 |                             6.8 |
| model-language     |              72.4 |                             2.4 |
| Handlebars         |              76.2 |                            31.3 |
| Goatee             |              79.5 |                             0.6 |
| @huggingface/jinja |              82.1 |                             2.5 |
| Nunjucks           |              82.9 |                             5.0 |
| Pug                |              96.5 |                            14.3 |
| LiquidJS           |              98.0 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         5.04 | 4.56 to 5.78           |
| **Wordbrace, built** |         3.26 | 2.78 to 3.64           |
| micromustache        |         2.94 | 2.73 to 3.42           |
| Tempura              |         3.36 | 3.10 to 3.94           |
| Mustache             |         3.41 | 2.82 to 3.79           |
| Goatee               |         3.61 | 3.20 to 4.25           |
| model-language       |         3.99 | 3.60 to 4.47           |
| Eta                  |         4.32 | 4.03 to 4.88           |
| EJS                  |         4.47 | 4.09 to 4.83           |
| @huggingface/jinja   |         4.77 | 4.39 to 5.20           |
| Handlebars           |         7.92 | 7.62 to 8.55           |
| Nunjucks             |         8.09 | 7.87 to 9.07           |
| LiquidJS             |        10.44 | 10.03 to 11.30         |
| Pug                  |        28.71 | 28.27 to 30.11         |
| _No engine_          |         1.47 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    20.5 |           60.3 |
| **Wordbrace, built**, without the templates |                     4.4 |           10.7 |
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
