# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2026-12-28 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, ejs 7.0.2, eta 4.6.1, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.1, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, nunjucks 3.2.4, pug 3.0.4, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261223.1.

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
| **Wordbrace**         | no             | 10,900,000 | 33,300,000 |                 7,200,000 |              1,560,000 |                    18,100 |         2,230,000 |
| **Wordbrace, built**  | in the build   | 13,900,000 | 39,400,000 |                10,300,000 |              2,010,000 |                    22,500 |         2,490,000 |
| Hand-written function | no engine      | 15,100,000 | 25,100,000 |                12,100,000 |              2,100,000 |                    24,800 |         1,430,000 |
| Tempura               | yes            |  8,170,000 | 30,000,000 |                 6,440,000 |              1,120,000 |                    14,300 |         2,090,000 |
| Pug                   | yes            |  7,310,000 | 25,400,000 |                 5,440,000 |                966,000 |                    12,000 |           772,000 |
| Eta                   | yes            |  5,070,000 | 28,100,000 |                 4,450,000 |                810,000 |                     9,500 |         1,690,000 |
| EJS                   | yes            |  4,730,000 | 16,300,000 |                 4,330,000 |                812,000 |                     9,480 |         1,670,000 |
| Nunjucks              | yes            |  3,620,000 |  6,790,000 |                 2,920,000 |                418,000 |                     5,520 |         1,310,000 |
| Mustache              | no             |  3,330,000 |  6,200,000 |                 1,700,000 |                482,000 |                     5,940 |           118,000 |
| Handlebars            | yes            |  2,740,000 |  5,300,000 |                 1,850,000 |                483,000 |                     6,500 |         1,210,000 |
| LiquidJS              | no             |  1,490,000 |  2,800,000 |                   924,000 |                147,000 |                     1,760 |           618,000 |
| Goatee                | no             |    604,000 |  1,040,000 |                   169,000 |                179,000 |                     4,470 |            14,800 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.3 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.0 times as fast  | 1.7 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.3 times as fast   |
| Eta                                 | 2.1 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.3 times as fast   |
| Goatee                              | 18.0 times as fast | 32.1 times as fast | 42.7 times as fast      | 8.7 times as fast    | 4.1 times as fast       | 149.9 times as fast |
| Handlebars                          | 4.0 times as fast  | 6.3 times as fast  | 3.9 times as fast       | 3.2 times as fast    | 2.8 times as fast       | 1.8 times as fast   |
| LiquidJS                            | 7.3 times as fast  | 11.9 times as fast | 7.8 times as fast       | 10.6 times as fast   | 10.3 times as fast      | 3.6 times as fast   |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.1 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.4 times as fast  | 4.2 times as fast       | 3.2 times as fast    | 3.1 times as fast       | 18.9 times as fast  |
| Nunjucks                            | 3.0 times as fast  | 4.9 times as fast  | 2.5 times as fast       | 3.7 times as fast    | 3.3 times as fast       | 1.7 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.9 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       | no clear difference |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.4 times as fast       | 1.3 times as fast    | 1.2 times as fast       | 1.1 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,400,000 | 22,500,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,820,000 |  6,470,000 |                 2,470,000 |                380,000 |                     4,610 |           168,000 |
| @huggingface/jinja | no             |  2,460,000 |  2,700,000 |                 2,020,000 |                319,000 |                     4,900 |         1,260,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,500,000 | 32,100,000 |                 6,970,000 |              1,510,000 |                    17,600 |         1,910,000 |
| **Wordbrace, built**  | in the build   | 13,400,000 | 38,200,000 |                10,000,000 |              1,920,000 |                    21,500 |         2,190,000 |
| Hand-written function | no engine      | 14,500,000 | 24,000,000 |                11,500,000 |              2,020,000 |                    23,500 |         1,340,000 |
| Tempura               | yes            |  7,530,000 | 28,700,000 |                 6,000,000 |              1,090,000 |                    13,600 |         1,860,000 |
| Pug                   | yes            |  6,810,000 | 24,200,000 |                 5,040,000 |                929,000 |                    11,400 |           719,000 |
| Eta                   | yes            |  4,950,000 | 26,800,000 |                 4,260,000 |                794,000 |                     9,300 |         1,620,000 |
| EJS                   | yes            |  4,630,000 | 15,400,000 |                 4,190,000 |                792,000 |                     9,300 |         1,590,000 |
| Nunjucks              | yes            |  3,510,000 |  6,540,000 |                 2,810,000 |                411,000 |                     5,380 |         1,200,000 |
| Mustache              | no             |  3,260,000 |  5,900,000 |                 1,650,000 |                467,000 |                     5,750 |           115,000 |
| Handlebars            | yes            |  2,620,000 |  4,800,000 |                 1,800,000 |                469,000 |                     6,280 |         1,170,000 |
| LiquidJS              | no             |  1,450,000 |  2,730,000 |                   908,000 |                142,000 |                     1,720 |           598,000 |
| Goatee                | no             |    588,000 |  1,000,000 |                   164,000 |                173,000 |                     4,340 |            13,700 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,200,000 | 21,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,710,000 |  6,170,000 |                 2,400,000 |                371,000 |                     4,490 |           163,000 |
| @huggingface/jinja | no             |  2,190,000 |  2,590,000 |                 1,980,000 |                305,000 |                     4,690 |         1,180,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,410,000 | 8,480,000 |                   463,000 |                334,000 |                    15,100 |           121,000 |
| Tempura       | yes            |   697,000 |   920,000 |                   420,000 |                340,000 |                    12,300 |           312,000 |
| Eta           | yes            |   645,000 |   996,000 |                   431,000 |                277,000 |                     7,860 |           210,000 |
| Mustache      | no             |   601,000 |   578,000 |                   140,000 |                186,000 |                     5,680 |             8,690 |
| Goatee        | no             |   577,000 | 1,020,000 |                   164,000 |                175,000 |                     4,390 |            15,000 |
| LiquidJS      | no             |   400,000 |   659,000 |                   168,000 |                 88,000 |                     1,690 |            29,300 |
| EJS           | yes            |   217,000 |   278,000 |                   148,000 |                 80,000 |                     5,240 |            58,600 |
| Nunjucks      | yes            |   131,000 |   141,000 |                    49,900 |                 38,800 |                     3,910 |            15,200 |
| Handlebars    | yes            |    39,900 |    95,100 |                    11,700 |                 17,400 |                     3,080 |            17,200 |
| Pug           | yes            |    16,600 |    38,800 |                     7,480 |                  5,580 |                     3,370 |             1,290 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared        | 8.6 times as fast   | not compared            | not compared         | not compared            | not compared       |
| EJS                | 11.1 times as fast  | 30.5 times as fast  | 3.1 times as fast       | 4.2 times as fast    | 2.9 times as fast       | 2.1 times as fast  |
| Eta                | 3.7 times as fast   | 8.5 times as fast   | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       | slower: 0.58 times |
| Goatee             | 4.2 times as fast   | 8.3 times as fast   | 2.8 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.1 times as fast  |
| Handlebars         | 60.4 times as fast  | 89.2 times as fast  | 39.4 times as fast      | 19.2 times as fast   | 4.9 times as fast       | 7.1 times as fast  |
| LiquidJS           | 6.0 times as fast   | 12.9 times as fast  | 2.8 times as fast       | 3.8 times as fast    | 8.9 times as fast       | 4.1 times as fast  |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared        | 6.6 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.0 times as fast   | 14.7 times as fast  | 3.3 times as fast       | 1.8 times as fast    | 2.7 times as fast       | 13.9 times as fast |
| Nunjucks           | 18.4 times as fast  | 60.1 times as fast  | 9.3 times as fast       | 8.6 times as fast    | 3.9 times as fast       | 8.0 times as fast  |
| Pug                | 145.6 times as fast | 218.4 times as fast | 61.9 times as fast      | 59.8 times as fast   | 4.5 times as fast       | 93.8 times as fast |
| Tempura            | 3.5 times as fast   | 9.2 times as fast   | 1.1 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.39 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,400,000 | 8,080,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   581,000 |   989,000 |                   313,000 |                164,000 |                     4,690 |           171,000 |
| model-language     | no             |   336,000 | 1,290,000 |                   177,000 |                136,000 |                     4,430 |            97,400 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,320,000 | 8,140,000 |                   447,000 |                320,000 |                    14,600 |           113,000 |
| Tempura       | yes            |   673,000 |   888,000 |                   405,000 |                317,000 |                    11,400 |           295,000 |
| Eta           | yes            |   607,000 |   953,000 |                   413,000 |                271,000 |                     7,700 |           197,000 |
| Mustache      | no             |   584,000 |   558,000 |                   134,000 |                182,000 |                     5,560 |             7,540 |
| Goatee        | no             |   551,000 |   986,000 |                   158,000 |                170,000 |                     4,250 |            13,900 |
| LiquidJS      | no             |   385,000 |   634,000 |                   161,000 |                 85,600 |                     1,640 |            28,500 |
| EJS           | yes            |   209,000 |   270,000 |                   143,000 |                 76,200 |                     5,050 |            56,500 |
| Nunjucks      | yes            |   127,000 |   138,000 |                    48,500 |                 37,400 |                     3,810 |            13,900 |
| Handlebars    | yes            |    38,000 |    91,600 |                    11,200 |                 16,700 |                     2,940 |            16,300 |
| Pug           | yes            |    15,800 |    37,100 |                     7,010 |                  5,150 |                     3,190 |             1,220 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,260,000 | 7,640,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   546,000 |   956,000 |                   306,000 |                160,000 |                     4,480 |           167,000 |
| model-language     | no             |   319,000 | 1,250,000 |                   169,000 |                133,000 |                     4,310 |            91,600 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,800,000 |   33,500,000 |                 6,300,000 |              1,470,000 |                    16,200 |         2,380,000 |
| **Wordbrace, built**  | in the build   |   11,600,000 |   30,500,000 |                 9,800,000 |              2,990,000 |                    37,200 |         2,850,000 |
| Hand-written function | no engine      |   14,600,000 |   43,800,000 |                12,300,000 |              3,730,000 |                    44,400 |         1,600,000 |
| Mustache              | no             |    3,340,000 |    5,650,000 |                 1,520,000 |                498,000 |                     5,860 |           282,000 |
| LiquidJS              | no             |      848,000 |    1,790,000 |                   520,000 |                 98,600 |                     1,140 |           440,000 |
| Goatee                | no             |      773,000 |    1,500,000 |                   280,000 |                219,000 |                     3,600 |            41,200 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.2 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.0 times as fast | 22.4 times as fast | 22.6 times as fast      | 6.7 times as fast    | 4.5 times as fast       | 57.8 times as fast |
| LiquidJS                            | 12.8 times as fast | 18.8 times as fast | 12.1 times as fast      | 14.9 times as fast   | 14.2 times as fast      | 5.4 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 4.0 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.2 times as fast  | 5.9 times as fast  | 4.2 times as fast       | 2.9 times as fast    | 2.8 times as fast       | 8.5 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.91 times | 1.6 times as fast       | 2.0 times as fast    | 2.3 times as fast       | 1.2 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 21,200,000 | 23,600,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  7,340,000 |  8,470,000 |                 4,300,000 |                718,000 |                     7,920 |           449,000 |
| @huggingface/jinja | no             |  2,350,000 |  2,540,000 |                 1,850,000 |                291,000 |                     3,520 |         1,220,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,300,000 |   30,500,000 |                 5,720,000 |              1,330,000 |                    15,800 |         2,300,000 |
| **Wordbrace, built**  | in the build   |   10,900,000 |   28,900,000 |                 8,880,000 |              2,890,000 |                    35,300 |         2,570,000 |
| Hand-written function | no engine      |   13,800,000 |   40,900,000 |                11,200,000 |              3,430,000 |                    41,400 |         1,480,000 |
| Mustache              | no             |    3,280,000 |    5,540,000 |                 1,490,000 |                475,000 |                     5,640 |           267,000 |
| LiquidJS              | no             |      824,000 |    1,670,000 |                   509,000 |                 96,500 |                     1,120 |           423,000 |
| Goatee                | no             |      747,000 |    1,390,000 |                   257,000 |                201,000 |                     3,260 |            39,900 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,800,000 | 22,900,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,730,000 |  8,360,000 |                 3,920,000 |                695,000 |                     7,540 |           426,000 |
| @huggingface/jinja | no             |  2,300,000 |  2,490,000 |                 1,800,000 |                265,000 |                     3,160 |         1,110,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,720,000 |    7,500,000 |                   388,000 |                283,000 |                    15,200 |           109,000 |
| Goatee        | no             |      779,000 |    1,510,000 |                   271,000 |                210,000 |                     3,630 |            41,200 |
| Mustache      | no             |      523,000 |      492,000 |                   128,000 |                183,000 |                     5,660 |             8,510 |
| LiquidJS      | no             |      274,000 |      417,000 |                   117,000 |                 63,700 |                     1,120 |            17,700 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.1 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.8 times as fast  | 5.0 times as fast  | 1.4 times as fast       | 1.3 times as fast    | 4.2 times as fast       | 2.7 times as fast  |
| LiquidJS           | 13.6 times as fast | 18.0 times as fast | 3.3 times as fast       | 4.5 times as fast    | 13.6 times as fast      | 6.2 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 7.1 times as fast  | 15.2 times as fast | 3.0 times as fast       | 1.5 times as fast    | 2.7 times as fast       | 12.8 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,780,000 | 8,440,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   834,000 | 1,230,000 |                   411,000 |                179,000 |                     3,570 |           316,000 |
| model-language     | no             |   427,000 | 1,440,000 |                   214,000 |                176,000 |                     7,500 |           166,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,430,000 |    7,390,000 |                   358,000 |                259,000 |                    14,500 |            97,200 |
| Goatee        | no             |      753,000 |    1,390,000 |                   251,000 |                192,000 |                     3,270 |            39,900 |
| Mustache      | no             |      483,000 |      476,000 |                   122,000 |                166,000 |                     5,500 |             7,500 |
| LiquidJS      | no             |      251,000 |      388,000 |                   109,000 |                 62,200 |                     1,090 |            17,500 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,590,000 | 8,250,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   761,000 | 1,210,000 |                   372,000 |                164,000 |                     3,100 |           309,000 |
| model-language     | no             |   409,000 | 1,350,000 |                   202,000 |                171,000 |                     7,210 |           160,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    7,800,000 |   25,900,000 |                 3,820,000 |              1,370,000 |                    13,300 |         1,970,000 |
| **Wordbrace, built** | in the build   |    8,050,000 |   20,400,000 |                 6,670,000 |              1,450,000 |                    14,600 |         1,670,000 |
| Mustache             | no             |    3,000,000 |    5,720,000 |                 1,530,000 |                516,000 |                     6,260 |           143,000 |
| LiquidJS             | no             |    1,330,000 |    2,330,000 |                   686,000 |                107,000 |                     1,210 |           482,000 |
| Goatee               | no             |      579,000 |    1,360,000 |                   199,000 |                169,000 |                     3,260 |            40,800 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared        | 9.2 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 13.5 times as fast  | 19.1 times as fast  | 19.2 times as fast      | 8.1 times as fast    | 4.1 times as fast       | 48.3 times as fast |
| LiquidJS                            | 5.9 times as fast   | 11.1 times as fast  | 5.6 times as fast       | 12.8 times as fast   | 11.0 times as fast      | 4.1 times as fast  |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared        | 3.4 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 2.6 times as fast   | 4.5 times as fast   | 2.5 times as fast       | 2.7 times as fast    | 2.1 times as fast       | 13.8 times as fast |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | 1.7 times as fast       | no clear difference  | 1.1 times as fast       | slower: 0.85 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,900,000 | 26,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,120,000 |  7,560,000 |                 2,270,000 |                293,000 |                     3,490 |           253,000 |
| @huggingface/jinja | no             |  2,590,000 |  2,810,000 |                 1,960,000 |                406,000 |                     5,630 |         1,360,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,770,000 |    6,560,000 |                   412,000 |                336,000 |                    12,700 |           125,000 |
| Mustache      | no             |      633,000 |      677,000 |                   166,000 |                209,000 |                     6,170 |            11,700 |
| Goatee        | no             |      581,000 |    1,350,000 |                   197,000 |                168,000 |                     3,260 |            40,400 |
| LiquidJS      | no             |      372,000 |      602,000 |                   154,000 |                 75,000 |                     1,210 |            36,500 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.8 times as fast | 4.9 times as fast  | 2.1 times as fast       | 2.0 times as fast    | 3.9 times as fast       | 3.1 times as fast  |
| LiquidJS           | 7.5 times as fast | 10.9 times as fast | 2.7 times as fast       | 4.5 times as fast    | 10.5 times as fast      | 3.4 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 3.6 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.4 times as fast | 9.7 times as fast  | 2.5 times as fast       | 1.6 times as fast    | 2.1 times as fast       | 10.7 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 4,060,000 | 8,050,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   725,000 | 1,060,000 |                   334,000 |                201,000 |                     5,560 |           226,000 |
| model-language     | no             |   574,000 | 1,840,000 |                   270,000 |                155,000 |                     3,470 |           138,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,570,000 |        4,440,000 |  4,440,000 |          4,160,000 |                      |                        |
| Goatee        |   163,000 |          158,000 |    260,000 |            236,000 | 28.0 times as fast   | 17.1 times as fast     |
| LiquidJS      |   156,000 |          151,000 |    117,000 |            112,000 | 29.2 times as fast   | 38.0 times as fast     |
| Mustache      | 1,470,000 |        1,430,000 |  1,400,000 |          1,370,000 | 3.1 times as fast    | 3.2 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  421,000 |          399,000 |    322,000 |            315,000 |                      |                        |
| LiquidJS       |   88,100 |           84,200 |     71,700 |             69,300 | 4.8 times as fast    | 4.5 times as fast      |
| model-language |  140,000 |          135,000 |    153,000 |            145,000 | 3.0 times as fast    | 2.1 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 13,300,000 |       12,900,000 | 14,200,000 |         14,000,000 |                      |                        |
| LiquidJS      |  1,090,000 |        1,070,000 |    848,000 |            774,000 | 12.3 times as fast   | 16.7 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,330,000 |        3,270,000 |  3,260,000 |          3,230,000 |                      |                        |
| LiquidJS      |   978,000 |          954,000 |    775,000 |            707,000 | 3.4 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              63.7 |                             1.6 |
| EJS                |              66.7 |                             4.3 |
| Tempura            |              68.1 |                             2.2 |
| Eta                |              68.8 |                             7.2 |
| Mustache           |              71.9 |                             6.8 |
| model-language     |              72.0 |                             2.4 |
| Handlebars         |              75.5 |                            31.4 |
| Goatee             |              79.3 |                             0.6 |
| @huggingface/jinja |              81.7 |                             2.5 |
| Nunjucks           |              82.8 |                             5.0 |
| Pug                |              97.3 |                            14.3 |
| LiquidJS           |              98.2 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         5.26 | 4.73 to 6.08           |
| **Wordbrace, built** |         3.21 | 2.97 to 3.76           |
| micromustache        |         2.96 | 2.69 to 3.56           |
| Mustache             |         3.19 | 3.01 to 3.87           |
| Tempura              |         3.23 | 3.00 to 3.68           |
| Goatee               |         3.59 | 3.40 to 4.03           |
| model-language       |         3.82 | 3.57 to 4.45           |
| EJS                  |         4.39 | 4.13 to 4.99           |
| Eta                  |         4.39 | 4.06 to 4.87           |
| @huggingface/jinja   |         4.73 | 4.49 to 5.28           |
| Handlebars           |         7.85 | 7.60 to 8.58           |
| Nunjucks             |         8.12 | 7.79 to 8.74           |
| LiquidJS             |        10.52 | 10.07 to 11.60         |
| Pug                  |        29.05 | 28.29 to 30.36         |
| _No engine_          |         1.46 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    23.7 |           70.4 |
| **Wordbrace, built**, without the templates |                     4.9 |           12.0 |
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
