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
| **Wordbrace**         | no             | 11,000,000 | 32,600,000 |                 6,970,000 |              1,540,000 |                    17,700 |         1,880,000 |
| **Wordbrace, built**  | in the build   | 14,000,000 | 38,700,000 |                10,500,000 |              2,010,000 |                    22,500 |         2,370,000 |
| Hand-written function | no engine      | 15,400,000 | 25,100,000 |                12,200,000 |              2,120,000 |                    24,500 |         1,430,000 |
| Tempura               | yes            |  8,290,000 | 29,800,000 |                 6,580,000 |              1,140,000 |                    14,200 |         2,100,000 |
| Pug                   | yes            |  7,420,000 | 24,900,000 |                 5,440,000 |                979,000 |                    12,000 |           737,000 |
| Eta                   | yes            |  5,100,000 | 27,000,000 |                 4,500,000 |                829,000 |                     9,460 |         1,680,000 |
| EJS                   | yes            |  4,770,000 | 15,600,000 |                 4,270,000 |                816,000 |                     9,470 |         1,660,000 |
| Nunjucks              | yes            |  3,680,000 |  6,600,000 |                 2,940,000 |                417,000 |                     5,330 |         1,320,000 |
| Mustache              | no             |  3,380,000 |  6,060,000 |                 1,730,000 |                480,000 |                     5,810 |           117,000 |
| Handlebars            | yes            |  2,780,000 |  5,120,000 |                 1,860,000 |                478,000 |                     6,460 |         1,190,000 |
| LiquidJS              | no             |  1,500,000 |  2,660,000 |                   923,000 |                145,000 |                     1,760 |           618,000 |
| Goatee                | no             |    613,000 |  1,010,000 |                   169,000 |                180,000 |                     4,380 |            14,300 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.3 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.1 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Goatee                              | 17.9 times as fast | 32.4 times as fast | 41.2 times as fast      | 8.6 times as fast    | 4.0 times as fast       | 131.2 times as fast |
| Handlebars                          | 4.0 times as fast  | 6.4 times as fast  | 3.7 times as fast       | 3.2 times as fast    | 2.7 times as fast       | 1.6 times as fast   |
| LiquidJS                            | 7.3 times as fast  | 12.3 times as fast | 7.6 times as fast       | 10.6 times as fast   | 10.1 times as fast      | 3.0 times as fast   |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.2 times as fast  | 5.4 times as fast  | 4.0 times as fast       | 3.2 times as fast    | 3.1 times as fast       | 16.0 times as fast  |
| Nunjucks                            | 3.0 times as fast  | 4.9 times as fast  | 2.4 times as fast       | 3.7 times as fast    | 3.3 times as fast       | 1.4 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.5 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.2 times as fast       | slower: 0.89 times  |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.3 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 15,700,000 | 22,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,860,000 |  6,310,000 |                 2,520,000 |                383,000 |                     4,540 |           167,000 |
| @huggingface/jinja | no             |  2,530,000 |  2,660,000 |                 2,030,000 |                319,000 |                     4,850 |         1,250,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,600,000 | 31,600,000 |                 6,780,000 |              1,490,000 |                    16,800 |         1,650,000 |
| **Wordbrace, built**  | in the build   | 13,600,000 | 37,300,000 |                10,200,000 |              1,950,000 |                    20,800 |         2,080,000 |
| Hand-written function | no engine      | 14,900,000 | 23,600,000 |                11,700,000 |              2,020,000 |                    23,200 |         1,360,000 |
| Tempura               | yes            |  7,730,000 | 28,300,000 |                 6,170,000 |              1,100,000 |                    13,400 |         1,800,000 |
| Pug                   | yes            |  6,910,000 | 23,700,000 |                 5,130,000 |                932,000 |                    11,300 |           681,000 |
| Eta                   | yes            |  5,020,000 | 25,100,000 |                 4,350,000 |                810,000 |                     9,210 |         1,610,000 |
| EJS                   | yes            |  4,640,000 | 14,500,000 |                 4,110,000 |                798,000 |                     9,280 |         1,450,000 |
| Nunjucks              | yes            |  3,550,000 |  6,310,000 |                 2,860,000 |                408,000 |                     5,190 |         1,220,000 |
| Mustache              | no             |  3,290,000 |  5,710,000 |                 1,680,000 |                471,000 |                     5,670 |           115,000 |
| Handlebars            | yes            |  2,670,000 |  4,580,000 |                 1,800,000 |                467,000 |                     6,250 |         1,140,000 |
| LiquidJS              | no             |  1,480,000 |  2,610,000 |                   910,000 |                141,000 |                     1,700 |           600,000 |
| Goatee                | no             |    595,000 |    963,000 |                   165,000 |                176,000 |                     4,290 |            13,300 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,600,000 | 21,000,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,710,000 |  6,040,000 |                 2,460,000 |                376,000 |                     4,400 |           165,000 |
| @huggingface/jinja | no             |  2,250,000 |  2,530,000 |                 2,000,000 |                312,000 |                     4,490 |         1,090,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,430,000 | 8,400,000 |                   466,000 |                324,000 |                    15,100 |           119,000 |
| Tempura       | yes            |   695,000 |   909,000 |                   424,000 |                333,000 |                    12,400 |           310,000 |
| Eta           | yes            |   644,000 |   986,000 |                   431,000 |                272,000 |                     7,820 |           207,000 |
| Mustache      | no             |   603,000 |   587,000 |                   143,000 |                185,000 |                     5,700 |             8,660 |
| Goatee        | no             |   581,000 | 1,030,000 |                   163,000 |                170,000 |                     4,400 |            14,500 |
| LiquidJS      | no             |   403,000 |   653,000 |                   168,000 |                 88,000 |                     1,710 |            29,000 |
| EJS           | yes            |   214,000 |   282,000 |                   153,000 |                 79,700 |                     6,390 |            58,900 |
| Nunjucks      | yes            |   133,000 |   142,000 |                    48,800 |                 37,800 |                     3,920 |            14,700 |
| Handlebars    | yes            |    40,700 |    94,700 |                    11,900 |                 16,900 |                     3,050 |            16,800 |
| Pug           | yes            |    15,900 |    37,000 |                     6,620 |                  5,300 |                     3,330 |             1,080 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.3 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.3 times as fast  | 29.8 times as fast  | 3.0 times as fast       | 4.1 times as fast    | 2.4 times as fast       | 2.0 times as fast   |
| Eta                | 3.8 times as fast   | 8.5 times as fast   | 1.1 times as fast       | no clear difference  | 1.9 times as fast       | slower: 0.57 times  |
| Goatee             | 4.2 times as fast   | 8.1 times as fast   | 2.9 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.2 times as fast   |
| Handlebars         | 59.7 times as fast  | 88.7 times as fast  | 39.2 times as fast      | 19.2 times as fast   | 4.9 times as fast       | 7.1 times as fast   |
| LiquidJS           | 6.0 times as fast   | 12.9 times as fast  | 2.8 times as fast       | 3.7 times as fast    | 8.8 times as fast       | 4.1 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.5 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.3 times as fast  | 3.3 times as fast       | 1.8 times as fast    | 2.6 times as fast       | 13.7 times as fast  |
| Nunjucks           | 18.3 times as fast  | 59.1 times as fast  | 9.5 times as fast       | 8.6 times as fast    | 3.8 times as fast       | 8.1 times as fast   |
| Pug                | 152.4 times as fast | 226.8 times as fast | 70.4 times as fast      | 61.2 times as fast   | 4.5 times as fast       | 110.1 times as fast |
| Tempura            | 3.5 times as fast   | 9.2 times as fast   | 1.1 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.38 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,450,000 | 7,980,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   593,000 | 1,010,000 |                   312,000 |                164,000 |                     4,670 |           169,000 |
| model-language     | no             |   332,000 | 1,300,000 |                   174,000 |                132,000 |                     4,410 |            94,200 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,330,000 | 8,100,000 |                   448,000 |                317,000 |                    14,500 |           111,000 |
| Tempura       | yes            |   673,000 |   884,000 |                   409,000 |                315,000 |                    11,400 |           291,000 |
| Eta           | yes            |   606,000 |   936,000 |                   409,000 |                266,000 |                     7,610 |           195,000 |
| Mustache      | no             |   587,000 |   547,000 |                   136,000 |                181,000 |                     5,550 |             7,670 |
| Goatee        | no             |   553,000 |   979,000 |                   157,000 |                167,000 |                     4,260 |            13,700 |
| LiquidJS      | no             |   387,000 |   626,000 |                   163,000 |                 85,500 |                     1,670 |            28,200 |
| EJS           | yes            |   209,000 |   274,000 |                   147,000 |                 77,200 |                     5,910 |            56,800 |
| Nunjucks      | yes            |   129,000 |   137,000 |                    47,400 |                 36,600 |                     3,790 |            13,700 |
| Handlebars    | yes            |    39,000 |    91,900 |                    11,200 |                 16,300 |                     2,920 |            16,100 |
| Pug           | yes            |    15,000 |    35,200 |                     6,300 |                  4,880 |                     3,050 |               987 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,310,000 | 7,510,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   569,000 |   956,000 |                   303,000 |                157,000 |                     4,510 |           163,000 |
| model-language     | no             |   319,000 | 1,250,000 |                   165,000 |                129,000 |                     4,290 |            90,000 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   11,000,000 |   33,200,000 |                 6,080,000 |              1,490,000 |                    16,300 |         2,060,000 |
| **Wordbrace, built**  | in the build   |   12,300,000 |   30,700,000 |                 9,740,000 |              3,030,000 |                    37,000 |         2,580,000 |
| Hand-written function | no engine      |   15,200,000 |   45,700,000 |                12,400,000 |              3,750,000 |                    44,700 |         1,620,000 |
| Mustache              | no             |    3,370,000 |    5,650,000 |                 1,520,000 |                510,000 |                     5,950 |           290,000 |
| LiquidJS              | no             |      868,000 |    1,810,000 |                   542,000 |                101,000 |                     1,170 |           452,000 |
| Goatee                | no             |      762,000 |    1,480,000 |                   278,000 |                220,000 |                     3,580 |            40,800 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.7 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.5 times as fast | 22.4 times as fast | 21.9 times as fast      | 6.7 times as fast    | 4.5 times as fast       | 50.5 times as fast |
| LiquidJS                            | 12.7 times as fast | 18.4 times as fast | 11.2 times as fast      | 14.7 times as fast   | 13.9 times as fast      | 4.6 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 4.0 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 5.9 times as fast  | 4.0 times as fast       | 2.9 times as fast    | 2.7 times as fast       | 7.1 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.93 times | 1.6 times as fast       | 2.0 times as fast    | 2.3 times as fast       | 1.3 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,900,000 | 23,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,800,000 |  8,310,000 |                 4,290,000 |                718,000 |                     7,960 |           466,000 |
| @huggingface/jinja | no             |  2,320,000 |  2,430,000 |                 1,880,000 |                286,000 |                     3,550 |         1,240,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,300,000 |   30,400,000 |                 5,460,000 |              1,330,000 |                    15,800 |         1,920,000 |
| **Wordbrace, built**  | in the build   |   11,300,000 |   29,900,000 |                 8,750,000 |              2,920,000 |                    35,700 |         2,370,000 |
| Hand-written function | no engine      |   14,100,000 |   44,000,000 |                11,400,000 |              3,460,000 |                    41,700 |         1,480,000 |
| Mustache              | no             |    3,300,000 |    5,560,000 |                 1,500,000 |                495,000 |                     5,510 |           272,000 |
| LiquidJS              | no             |      847,000 |    1,680,000 |                   537,000 |                 98,700 |                     1,150 |           440,000 |
| Goatee                | no             |      704,000 |    1,370,000 |                   254,000 |                211,000 |                     3,250 |            38,500 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,300,000 | 23,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,650,000 |  8,190,000 |                 3,920,000 |                704,000 |                     7,620 |           430,000 |
| @huggingface/jinja | no             |  2,290,000 |  2,390,000 |                 1,840,000 |                264,000 |                     3,160 |         1,140,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,740,000 |    7,690,000 |                   399,000 |                291,000 |                    15,100 |           114,000 |
| Goatee        | no             |      769,000 |    1,490,000 |                   272,000 |                212,000 |                     3,600 |            40,000 |
| Mustache      | no             |      527,000 |      489,000 |                   128,000 |                184,000 |                     5,800 |             8,510 |
| LiquidJS      | no             |      271,000 |      422,000 |                   118,000 |                 64,300 |                     1,150 |            17,800 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.9 times as fast  | 5.2 times as fast  | 1.5 times as fast       | 1.4 times as fast    | 4.2 times as fast       | 2.8 times as fast  |
| LiquidJS           | 13.8 times as fast | 18.2 times as fast | 3.4 times as fast       | 4.5 times as fast    | 13.1 times as fast      | 6.4 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 7.1 times as fast  | 15.7 times as fast | 3.1 times as fast       | 1.6 times as fast    | 2.6 times as fast       | 13.3 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,820,000 | 8,350,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   845,000 | 1,240,000 |                   419,000 |                178,000 |                     3,570 |           323,000 |
| model-language     | no             |   427,000 | 1,480,000 |                   220,000 |                179,000 |                     7,590 |           163,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,440,000 |    7,510,000 |                   373,000 |                265,000 |                    14,500 |           111,000 |
| Goatee        | no             |      713,000 |    1,390,000 |                   248,000 |                195,000 |                     3,220 |            39,300 |
| Mustache      | no             |      490,000 |      472,000 |                   124,000 |                169,000 |                     5,560 |             7,480 |
| LiquidJS      | no             |      255,000 |      387,000 |                   114,000 |                 62,700 |                     1,130 |            17,700 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,630,000 | 8,070,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   779,000 | 1,210,000 |                   387,000 |                162,000 |                     3,150 |           316,000 |
| model-language     | no             |   407,000 | 1,340,000 |                   210,000 |                174,000 |                     7,240 |           159,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,910,000 |   24,800,000 |                 4,640,000 |              1,150,000 |                    11,700 |         1,720,000 |
| **Wordbrace, built** | in the build   |    7,480,000 |   22,400,000 |                 5,830,000 |              1,310,000 |                    14,300 |         1,520,000 |
| Mustache             | no             |    3,050,000 |    5,700,000 |                 1,480,000 |                509,000 |                     6,560 |           143,000 |
| LiquidJS             | no             |    1,300,000 |    2,280,000 |                   670,000 |                107,000 |                     1,200 |           478,000 |
| Goatee               | no             |      555,000 |    1,310,000 |                   195,000 |                163,000 |                     3,340 |            39,300 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared        | 8.6 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 12.4 times as fast  | 19.0 times as fast  | 23.8 times as fast      | 7.1 times as fast    | 3.5 times as fast       | 43.8 times as fast |
| LiquidJS                            | 5.3 times as fast   | 10.9 times as fast  | 6.9 times as fast       | 10.8 times as fast   | 9.8 times as fast       | 3.6 times as fast  |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared        | 3.3 times as fast   | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 2.3 times as fast   | 4.4 times as fast   | 3.1 times as fast       | 2.3 times as fast    | 1.8 times as fast       | 12.0 times as fast |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | 1.3 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.88 times |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,600,000 | 26,000,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,130,000 |  7,530,000 |                 2,340,000 |                283,000 |                     3,360 |           247,000 |
| @huggingface/jinja | no             |  2,680,000 |  2,880,000 |                 1,940,000 |                394,000 |                     5,550 |         1,370,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,510,000 |    6,590,000 |                   400,000 |                330,000 |                    11,000 |           120,000 |
| Mustache      | no             |      583,000 |      610,000 |                   157,000 |                203,000 |                     6,090 |            11,200 |
| Goatee        | no             |      557,000 |    1,300,000 |                   191,000 |                166,000 |                     3,290 |            39,200 |
| LiquidJS      | no             |      365,000 |      645,000 |                   155,000 |                 74,800 |                     1,180 |            44,600 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.5 times as fast | 5.1 times as fast  | 2.1 times as fast       | 2.0 times as fast    | 3.3 times as fast       | 3.1 times as fast  |
| LiquidJS           | 6.9 times as fast | 10.2 times as fast | 2.6 times as fast       | 4.4 times as fast    | 9.3 times as fast       | 2.7 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 3.8 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.3 times as fast | 10.8 times as fast | 2.5 times as fast       | 1.6 times as fast    | 1.8 times as fast       | 10.8 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 4,000,000 | 8,170,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   708,000 | 1,050,000 |                   325,000 |                198,000 |                     5,400 |           225,000 |
| model-language     | no             |   551,000 | 1,720,000 |                   252,000 |                151,000 |                     3,430 |           134,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,090,000 |        3,960,000 |  4,350,000 |          4,090,000 |                      |                        |
| Goatee        |   156,000 |          150,000 |    267,000 |            240,000 | 26.2 times as fast   | 16.3 times as fast     |
| LiquidJS      |   155,000 |          147,000 |    118,000 |            114,000 | 26.4 times as fast   | 36.9 times as fast     |
| Mustache      | 1,490,000 |        1,450,000 |  1,410,000 |          1,390,000 | 2.8 times as fast    | 3.1 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  402,000 |          385,000 |    333,000 |            325,000 |                      |                        |
| LiquidJS       |   85,900 |           83,000 |     71,800 |             69,300 | 4.7 times as fast    | 4.6 times as fast      |
| model-language |  135,000 |          130,000 |    151,000 |            146,000 | 3.0 times as fast    | 2.2 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,600,000 |       12,000,000 | 14,700,000 |         14,600,000 |                      |                        |
| LiquidJS      |  1,080,000 |        1,050,000 |    873,000 |            801,000 | 11.7 times as fast   | 16.9 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,320,000 |        3,240,000 |  3,350,000 |          3,320,000 |                      |                        |
| LiquidJS      |   967,000 |          951,000 |    798,000 |            725,000 | 3.4 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.6 |                             1.6 |
| Tempura            |              62.5 |                             2.2 |
| EJS                |              67.6 |                             4.3 |
| Eta                |              69.1 |                             7.2 |
| Mustache           |              71.9 |                             6.8 |
| model-language     |              72.3 |                             2.4 |
| Handlebars         |              76.3 |                            31.3 |
| Goatee             |              79.5 |                             0.6 |
| @huggingface/jinja |              81.5 |                             2.5 |
| Nunjucks           |              83.0 |                             5.0 |
| Pug                |              96.3 |                            14.3 |
| LiquidJS           |              97.5 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.2 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.99 | 4.55 to 5.45           |
| **Wordbrace, built** |         3.34 | 3.10 to 3.87           |
| micromustache        |         3.13 | 2.82 to 3.98           |
| Tempura              |         3.42 | 3.01 to 4.42           |
| Mustache             |         3.44 | 3.02 to 4.12           |
| Goatee               |         3.81 | 3.48 to 4.38           |
| model-language       |         4.14 | 3.62 to 4.75           |
| Eta                  |         4.42 | 4.17 to 4.96           |
| EJS                  |         4.42 | 4.18 to 5.12           |
| @huggingface/jinja   |         4.85 | 4.57 to 5.62           |
| Handlebars           |         7.95 | 7.68 to 8.49           |
| Nunjucks             |         8.25 | 8.09 to 8.93           |
| LiquidJS             |        11.36 | 10.73 to 12.25         |
| Pug                  |        29.00 | 28.26 to 30.48         |
| _No engine_          |         1.49 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    20.6 |           60.8 |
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
