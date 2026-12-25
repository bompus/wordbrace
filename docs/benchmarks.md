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
| **Wordbrace**         | no             | 11,000,000 | 33,500,000 |                 7,030,000 |              1,570,000 |                    18,200 |         1,960,000 |
| **Wordbrace, built**  | in the build   | 14,100,000 | 39,900,000 |                10,500,000 |              2,030,000 |                    23,100 |         2,430,000 |
| Hand-written function | no engine      | 15,600,000 | 25,500,000 |                12,200,000 |              2,150,000 |                    25,600 |         1,460,000 |
| Tempura               | yes            |  8,470,000 | 30,700,000 |                 6,490,000 |              1,150,000 |                    14,700 |         2,180,000 |
| Pug                   | yes            |  7,450,000 | 25,900,000 |                 5,510,000 |                998,000 |                    12,300 |           766,000 |
| Eta                   | yes            |  5,140,000 | 27,800,000 |                 4,470,000 |                835,000 |                     9,630 |         1,720,000 |
| EJS                   | yes            |  4,800,000 | 16,000,000 |                 4,350,000 |                828,000 |                     9,660 |         1,720,000 |
| Nunjucks              | yes            |  3,640,000 |  6,590,000 |                 2,940,000 |                435,000 |                     5,490 |         1,340,000 |
| Mustache              | no             |  3,380,000 |  6,160,000 |                 1,750,000 |                488,000 |                     6,010 |           119,000 |
| Handlebars            | yes            |  2,810,000 |  5,400,000 |                 1,870,000 |                497,000 |                     6,590 |         1,240,000 |
| LiquidJS              | no             |  1,510,000 |  2,660,000 |                   936,000 |                147,000 |                     1,780 |           633,000 |
| Goatee                | no             |    615,000 |  1,030,000 |                   170,000 |                181,000 |                     4,570 |            14,300 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared       | 12.2 times as fast | not compared            | not compared         | not compared            | not compared        |
| EJS                                 | 2.3 times as fast  | 2.1 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Eta                                 | 2.1 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       | 1.1 times as fast   |
| Goatee                              | 18.0 times as fast | 32.4 times as fast | 41.4 times as fast      | 8.7 times as fast    | 4.0 times as fast       | 136.8 times as fast |
| Handlebars                          | 3.9 times as fast  | 6.2 times as fast  | 3.8 times as fast       | 3.2 times as fast    | 2.8 times as fast       | 1.6 times as fast   |
| LiquidJS                            | 7.3 times as fast  | 12.6 times as fast | 7.5 times as fast       | 10.6 times as fast   | 10.2 times as fast      | 3.1 times as fast   |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared       | 5.1 times as fast  | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 3.3 times as fast  | 5.4 times as fast  | 4.0 times as fast       | 3.2 times as fast    | 3.0 times as fast       | 16.4 times as fast  |
| Nunjucks                            | 3.0 times as fast  | 5.1 times as fast  | 2.4 times as fast       | 3.6 times as fast    | 3.3 times as fast       | 1.5 times as fast   |
| Pug                                 | 1.5 times as fast  | 1.3 times as fast  | 1.3 times as fast       | 1.6 times as fast    | 1.5 times as fast       | 2.6 times as fast   |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.2 times as fast       | slower: 0.90 times  |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       | 1.2 times as fast   |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 16,000,000 | 23,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,880,000 |  6,530,000 |                 2,530,000 |                383,000 |                     4,650 |           169,000 |
| @huggingface/jinja | no             |  2,550,000 |  2,740,000 |                 2,040,000 |                322,000 |                     5,000 |         1,320,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             | 10,800,000 | 32,200,000 |                 6,880,000 |              1,530,000 |                    17,700 |         1,860,000 |
| **Wordbrace, built**  | in the build   | 13,800,000 | 38,600,000 |                10,200,000 |              1,980,000 |                    22,100 |         2,120,000 |
| Hand-written function | no engine      | 14,900,000 | 24,600,000 |                11,800,000 |              2,100,000 |                    24,300 |         1,240,000 |
| Tempura               | yes            |  8,020,000 | 29,200,000 |                 6,110,000 |              1,130,000 |                    14,000 |         1,970,000 |
| Pug                   | yes            |  6,870,000 | 24,500,000 |                 5,180,000 |                976,000 |                    11,700 |           698,000 |
| Eta                   | yes            |  5,070,000 | 25,800,000 |                 4,310,000 |                820,000 |                     9,480 |         1,650,000 |
| EJS                   | yes            |  4,730,000 | 15,100,000 |                 4,200,000 |                812,000 |                     9,500 |         1,650,000 |
| Nunjucks              | yes            |  3,520,000 |  6,390,000 |                 2,850,000 |                421,000 |                     5,390 |         1,250,000 |
| Mustache              | no             |  3,320,000 |  5,880,000 |                 1,700,000 |                481,000 |                     5,830 |           117,000 |
| Handlebars            | yes            |  2,680,000 |  4,910,000 |                 1,820,000 |                486,000 |                     6,410 |         1,210,000 |
| LiquidJS              | no             |  1,500,000 |  2,580,000 |                   920,000 |                146,000 |                     1,750 |           618,000 |
| Goatee                | no             |    601,000 |    994,000 |                   166,000 |                178,000 |                     4,450 |            13,600 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 14,900,000 | 21,100,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  4,740,000 |  6,220,000 |                 2,480,000 |                377,000 |                     4,510 |           166,000 |
| @huggingface/jinja | no             |  2,270,000 |  2,660,000 |                 2,000,000 |                316,000 |                     4,750 |         1,120,000 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,460,000 | 8,680,000 |                   493,000 |                335,000 |                    15,300 |           123,000 |
| Tempura       | yes            |   705,000 |   918,000 |                   429,000 |                337,000 |                    12,600 |           313,000 |
| Eta           | yes            |   661,000 |   994,000 |                   436,000 |                277,000 |                     7,930 |           212,000 |
| Mustache      | no             |   612,000 |   596,000 |                   146,000 |                186,000 |                     5,780 |             8,960 |
| Goatee        | no             |   589,000 | 1,030,000 |                   166,000 |                172,000 |                     4,510 |            14,600 |
| LiquidJS      | no             |   405,000 |   655,000 |                   169,000 |                 88,300 |                     1,730 |            29,500 |
| EJS           | yes            |   219,000 |   280,000 |                   151,000 |                 79,700 |                     5,370 |            58,500 |
| Nunjucks      | yes            |   134,000 |   145,000 |                    49,100 |                 38,300 |                     4,000 |            14,900 |
| Handlebars    | yes            |    41,300 |    96,800 |                    11,700 |                 17,400 |                     3,130 |            17,400 |
| Pug           | yes            |    16,500 |    37,000 |                     6,710 |                  5,510 |                     3,360 |             1,110 |

| Wordbrace against  | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ------------------ | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja | not compared        | 8.7 times as fast   | not compared            | not compared         | not compared            | not compared        |
| EJS                | 11.2 times as fast  | 31.0 times as fast  | 3.3 times as fast       | 4.2 times as fast    | 2.9 times as fast       | 2.1 times as fast   |
| Eta                | 3.7 times as fast   | 8.7 times as fast   | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       | slower: 0.58 times  |
| Goatee             | 4.2 times as fast   | 8.4 times as fast   | 3.0 times as fast       | 1.9 times as fast    | 3.4 times as fast       | 8.4 times as fast   |
| Handlebars         | 59.5 times as fast  | 89.7 times as fast  | 41.9 times as fast      | 19.3 times as fast   | 4.9 times as fast       | 7.0 times as fast   |
| LiquidJS           | 6.1 times as fast   | 13.3 times as fast  | 2.9 times as fast       | 3.8 times as fast    | 8.9 times as fast       | 4.1 times as fast   |
| micromustache      | not compared        | not compared        | not compared            | not compared         | not compared            | not compared        |
| model-language     | not compared        | 6.7 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache           | 4.0 times as fast   | 14.6 times as fast  | 3.4 times as fast       | 1.8 times as fast    | 2.7 times as fast       | 13.7 times as fast  |
| Nunjucks           | 18.3 times as fast  | 60.0 times as fast  | 10.0 times as fast      | 8.7 times as fast    | 3.8 times as fast       | 8.2 times as fast   |
| Pug                | 149.0 times as fast | 234.6 times as fast | 73.4 times as fast      | 60.7 times as fast   | 4.6 times as fast       | 110.7 times as fast |
| Tempura            | 3.5 times as fast   | 9.5 times as fast   | 1.1 times as fast       | no clear difference  | 1.2 times as fast       | slower: 0.39 times  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,480,000 | 8,090,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   607,000 | 1,000,000 |                   317,000 |                162,000 |                     4,860 |           172,000 |
| model-language     | no             |   341,000 | 1,300,000 |                   177,000 |                133,000 |                     4,480 |            96,200 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             | 2,360,000 | 8,340,000 |                   474,000 |                322,000 |                    14,800 |           116,000 |
| Tempura       | yes            |   684,000 |   896,000 |                   415,000 |                320,000 |                    11,500 |           300,000 |
| Eta           | yes            |   629,000 |   968,000 |                   416,000 |                271,000 |                     7,770 |           203,000 |
| Mustache      | no             |   593,000 |   570,000 |                   140,000 |                181,000 |                     5,620 |             7,920 |
| Goatee        | no             |   558,000 |   991,000 |                   160,000 |                168,000 |                     4,370 |            14,000 |
| LiquidJS      | no             |   391,000 |   637,000 |                   164,000 |                 85,700 |                     1,680 |            28,900 |
| EJS           | yes            |   213,000 |   272,000 |                   146,000 |                 77,500 |                     5,050 |            57,300 |
| Nunjucks      | yes            |   129,000 |   141,000 |                    47,900 |                 37,200 |                     3,900 |            14,400 |
| Handlebars    | yes            |    39,600 |    93,700 |                    11,300 |                 16,600 |                     2,970 |            16,600 |
| Pug           | yes            |    15,600 |    34,300 |                     6,420 |                  4,970 |                     3,120 |             1,000 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 3,330,000 | 7,580,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   580,000 |   966,000 |                   307,000 |                157,000 |                     4,520 |           168,000 |
| model-language     | no             |   322,000 | 1,240,000 |                   171,000 |                129,000 |                     4,340 |            93,200 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   11,300,000 |   33,000,000 |                 5,920,000 |              1,470,000 |                    16,300 |         2,090,000 |
| **Wordbrace, built**  | in the build   |   12,200,000 |   31,200,000 |                 9,770,000 |              3,000,000 |                    37,300 |         2,570,000 |
| Hand-written function | no engine      |   15,500,000 |   43,800,000 |                12,300,000 |              3,760,000 |                    45,300 |         1,620,000 |
| Mustache              | no             |    3,400,000 |    5,480,000 |                 1,520,000 |                504,000 |                     5,870 |           290,000 |
| LiquidJS              | no             |      882,000 |    1,840,000 |                   544,000 |                101,000 |                     1,180 |           446,000 |
| Goatee                | no             |      764,000 |    1,500,000 |                   279,000 |                221,000 |                     3,620 |            41,300 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja                  | not compared       | 13.2 times as fast | not compared            | not compared         | not compared            | not compared       |
| Goatee                              | 14.8 times as fast | 22.0 times as fast | 21.2 times as fast      | 6.6 times as fast    | 4.5 times as fast       | 50.7 times as fast |
| LiquidJS                            | 12.8 times as fast | 18.0 times as fast | 10.9 times as fast      | 14.5 times as fast   | 13.8 times as fast      | 4.7 times as fast  |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| model-language                      | not compared       | 3.9 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache                            | 3.3 times as fast  | 6.0 times as fast  | 3.9 times as fast       | 2.9 times as fast    | 2.8 times as fast       | 7.2 times as fast  |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.94 times | 1.7 times as fast       | 2.0 times as fast    | 2.3 times as fast       | 1.2 times as fast  |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 21,200,000 | 24,200,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,860,000 |  8,440,000 |                 4,210,000 |                708,000 |                     8,040 |           465,000 |
| @huggingface/jinja | no             |  2,340,000 |  2,510,000 |                 1,820,000 |                290,000 |                     3,380 |         1,250,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**         | no             |   10,300,000 |   30,400,000 |                 5,380,000 |              1,340,000 |                    15,900 |         1,930,000 |
| **Wordbrace, built**  | in the build   |   11,600,000 |   30,000,000 |                 8,780,000 |              2,940,000 |                    36,000 |         2,450,000 |
| Hand-written function | no engine      |   14,900,000 |   41,100,000 |                11,200,000 |              3,490,000 |                    42,100 |         1,490,000 |
| Mustache              | no             |    3,370,000 |    5,390,000 |                 1,490,000 |                488,000 |                     5,690 |           285,000 |
| LiquidJS              | no             |      870,000 |    1,710,000 |                   536,000 |                 99,800 |                     1,160 |           440,000 |
| Goatee                | no             |      707,000 |    1,380,000 |                   256,000 |                203,000 |                     3,290 |            39,800 |
| EJS                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 20,800,000 | 23,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  6,770,000 |  8,320,000 |                 3,820,000 |                693,000 |                     7,760 |           431,000 |
| @huggingface/jinja | no             |  2,270,000 |  2,450,000 |                 1,800,000 |                267,000 |                     3,260 |         1,160,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,510,000 |    7,750,000 |                   414,000 |                302,000 |                    15,300 |           115,000 |
| Goatee        | no             |      761,000 |    1,500,000 |                   275,000 |                216,000 |                     3,620 |            41,300 |
| Mustache      | no             |      521,000 |      490,000 |                   131,000 |                184,000 |                     5,700 |             8,590 |
| LiquidJS      | no             |      271,000 |      419,000 |                   119,000 |                 64,900 |                     1,150 |            18,000 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared       | 6.2 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast  | 5.2 times as fast  | 1.5 times as fast       | 1.4 times as fast    | 4.2 times as fast       | 2.8 times as fast  |
| LiquidJS           | 13.0 times as fast | 18.5 times as fast | 3.5 times as fast       | 4.7 times as fast    | 13.3 times as fast      | 6.4 times as fast  |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared       | 5.4 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 6.7 times as fast  | 15.8 times as fast | 3.2 times as fast       | 1.6 times as fast    | 2.7 times as fast       | 13.4 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,530,000 | 8,340,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   832,000 | 1,250,000 |                   421,000 |                179,000 |                     3,600 |           323,000 |
| model-language     | no             |   435,000 | 1,430,000 |                   223,000 |                188,000 |                     7,590 |           166,000 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    3,380,000 |    7,640,000 |                   387,000 |                272,000 |                    14,700 |           112,000 |
| Goatee        | no             |      702,000 |    1,390,000 |                   253,000 |                197,000 |                     3,260 |            39,800 |
| Mustache      | no             |      477,000 |      480,000 |                   126,000 |                168,000 |                     5,550 |             7,560 |
| LiquidJS      | no             |      249,000 |      392,000 |                   116,000 |                 63,700 |                     1,130 |            17,800 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 5,430,000 | 8,200,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   763,000 | 1,230,000 |                   384,000 |                164,000 |                     3,180 |           314,000 |
| model-language     | no             |   401,000 | 1,310,000 |                   213,000 |                175,000 |                     7,270 |           162,000 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace**        | no             |    6,780,000 |   24,600,000 |                 4,890,000 |              1,160,000 |                    11,800 |         1,710,000 |
| **Wordbrace, built** | in the build   |    7,200,000 |   21,000,000 |                 5,870,000 |              1,310,000 |                    14,500 |         1,520,000 |
| Mustache             | no             |    3,010,000 |    5,730,000 |                 1,530,000 |                501,000 |                     6,490 |           145,000 |
| LiquidJS             | no             |    1,300,000 |    2,260,000 |                   654,000 |                108,000 |                     1,220 |           477,000 |
| Goatee               | no             |      557,000 |    1,310,000 |                   196,000 |                167,000 |                     3,320 |            39,200 |
| EJS                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks             | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail     |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- | ------------------- |
| @huggingface/jinja                  | not compared        | 8.7 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Goatee                              | 12.2 times as fast  | 18.9 times as fast  | 24.9 times as fast      | 7.0 times as fast    | 3.6 times as fast       | 43.6 times as fast  |
| LiquidJS                            | 5.2 times as fast   | 10.9 times as fast  | 7.5 times as fast       | 10.7 times as fast   | 9.7 times as fast       | 3.6 times as fast   |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            | not compared        |
| model-language                      | not compared        | 3.4 times as fast   | not compared            | not compared         | not compared            | not compared        |
| Mustache                            | 2.3 times as fast   | 4.3 times as fast   | 3.2 times as fast       | 2.3 times as fast    | 1.8 times as fast       | 11.8 times as fast  |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | 1.2 times as fast       | no clear difference |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 13,600,000 | 25,800,000 |             not supported |          not supported |             not supported |     not supported |
| model-language     | no             |  5,090,000 |  7,270,000 |                 2,350,000 |                291,000 |                     3,410 |           250,000 |
| @huggingface/jinja | no             |  2,640,000 |  2,830,000 |                 1,880,000 |                396,000 |                     5,490 |         1,350,000 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| **Wordbrace** | no             |    2,610,000 |    6,670,000 |                   427,000 |                339,000 |                    11,200 |           126,000 |
| Mustache      | no             |      602,000 |      617,000 |                   159,000 |                203,000 |                     6,080 |            11,200 |
| Goatee        | no             |      563,000 |    1,330,000 |                   197,000 |                165,000 |                     3,320 |            39,700 |
| LiquidJS      | no             |      372,000 |      644,000 |                   159,000 |                 74,900 |                     1,190 |            45,000 |
| EJS           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Nunjucks      | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Pug           | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |      does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items | Designed e-mail    |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- | ------------------ |
| @huggingface/jinja | not compared      | 6.3 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Goatee             | 4.6 times as fast | 5.0 times as fast  | 2.2 times as fast       | 2.1 times as fast    | 3.4 times as fast       | 3.2 times as fast  |
| LiquidJS           | 7.0 times as fast | 10.3 times as fast | 2.7 times as fast       | 4.5 times as fast    | 9.4 times as fast       | 2.8 times as fast  |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            | not compared       |
| model-language     | not compared      | 3.9 times as fast  | not compared            | not compared         | not compared            | not compared       |
| Mustache           | 4.3 times as fast | 10.8 times as fast | 2.7 times as fast       | 1.7 times as fast    | 1.8 times as fast       | 11.2 times as fast |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ | Designed e-mail ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: | ----------------: |
| micromustache      | no             | 4,000,000 | 7,950,000 |             not supported |          not supported |             not supported |     not supported |
| @huggingface/jinja | no             |   716,000 | 1,050,000 |                   330,000 |                201,000 |                     5,450 |           224,000 |
| model-language     | no             |   559,000 | 1,710,000 |                   252,000 |                150,000 |                     3,500 |           135,000 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,270,000 |        4,150,000 |  4,280,000 |          4,170,000 |                      |                        |
| Goatee        |   162,000 |          158,000 |    267,000 |            244,000 | 26.3 times as fast   | 16.0 times as fast     |
| LiquidJS      |   156,000 |          150,000 |    118,000 |            112,000 | 27.4 times as fast   | 36.1 times as fast     |
| Mustache      | 1,520,000 |        1,480,000 |  1,420,000 |          1,400,000 | 2.8 times as fast    | 3.0 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  436,000 |          421,000 |    351,000 |            340,000 |                      |                        |
| LiquidJS       |   89,700 |           87,000 |     72,600 |             69,500 | 4.9 times as fast    | 4.8 times as fast      |
| model-language |  139,000 |          135,000 |    157,000 |            150,000 | 3.1 times as fast    | 2.2 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,900,000 |       12,400,000 | 14,700,000 |         14,500,000 |                      |                        |
| LiquidJS      |  1,080,000 |        1,060,000 |    864,000 |            789,000 | 11.9 times as fast   | 17.0 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,320,000 |        3,290,000 |  3,340,000 |          3,310,000 |                      |                        |
| LiquidJS      |   992,000 |          980,000 |    797,000 |            738,000 | 3.3 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.6 |                             1.6 |
| Tempura            |              65.7 |                             2.2 |
| EJS                |              66.6 |                             4.3 |
| Eta                |              67.6 |                             7.2 |
| Mustache           |              70.9 |                             6.8 |
| model-language     |              72.2 |                             2.4 |
| Handlebars         |              76.3 |                            31.3 |
| Goatee             |              79.6 |                             0.6 |
| @huggingface/jinja |              81.6 |                             2.5 |
| Nunjucks           |              83.2 |                             5.0 |
| Pug                |              96.0 |                            14.3 |
| LiquidJS           |              97.3 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.4 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.94 | 4.53 to 5.46           |
| **Wordbrace, built** |         3.30 | 2.87 to 3.74           |
| micromustache        |         3.01 | 2.74 to 3.63           |
| Tempura              |         3.33 | 3.08 to 4.18           |
| Mustache             |         3.34 | 3.06 to 3.93           |
| Goatee               |         3.62 | 3.38 to 4.06           |
| model-language       |         3.92 | 3.57 to 4.56           |
| Eta                  |         4.33 | 3.91 to 4.99           |
| EJS                  |         4.43 | 4.13 to 5.16           |
| @huggingface/jinja   |         4.78 | 4.48 to 5.62           |
| Handlebars           |         7.86 | 7.62 to 8.61           |
| Nunjucks             |         8.12 | 7.81 to 8.88           |
| LiquidJS             |        10.48 | 10.27 to 11.20         |
| Pug                  |        28.88 | 28.26 to 29.89         |
| _No engine_          |         1.51 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    20.5 |           60.2 |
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
