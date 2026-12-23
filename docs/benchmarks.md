# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2026-12-23 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, eta 4.6.1, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.1, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261217.1.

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

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 11,300,000 | 33,100,000 |                 7,240,000 |              1,600,000 |                    18,200 |
| **Wordbrace, built**  | in the build   | 14,000,000 | 37,000,000 |                 8,370,000 |              1,780,000 |                    19,000 |
| Hand-written function | no engine      | 16,000,000 | 25,600,000 |                12,900,000 |              2,220,000 |                    26,500 |
| Tempura               | yes            |  8,530,000 | 31,600,000 |                 6,770,000 |              1,170,000 |                    14,700 |
| Eta                   | yes            |  5,250,000 | 28,800,000 |                 4,700,000 |                844,000 |                     9,550 |
| Mustache              | no             |  3,440,000 |  6,380,000 |                 1,780,000 |                487,000 |                     5,960 |
| Handlebars            | yes            |  2,700,000 |  5,140,000 |                 1,940,000 |                478,000 |                     6,590 |
| LiquidJS              | no             |  1,530,000 |  2,700,000 |                   969,000 |                145,000 |                     1,780 |
| Goatee                | no             |    628,000 |  1,090,000 |                   176,000 |                181,000 |                     4,540 |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 12.1 times as fast  | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast  | 1.1 times as fast   | 1.5 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.0 times as fast | 30.3 times as fast  | 41.0 times as fast      | 8.8 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.2 times as fast  | 6.4 times as fast   | 3.7 times as fast       | 3.3 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.4 times as fast  | 12.3 times as fast  | 7.5 times as fast       | 11.0 times as fast   | 10.2 times as fast      |
| micromustache                       | not compared       | 1.3 times as fast   | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.1 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.2 times as fast   | 4.1 times as fast       | 3.3 times as fast    | 3.1 times as fast       |
| Tempura                             | 1.3 times as fast  | no clear difference | 1.1 times as fast       | 1.4 times as fast    | 1.2 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | 1.1 times as fast   | 1.2 times as fast       | 1.1 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,600,000 | 25,200,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,330,000 |  6,460,000 |                 2,590,000 |                387,000 |                     4,730 |
| @huggingface/jinja | no             |  2,440,000 |  2,740,000 |                 2,080,000 |                313,000 |                     5,020 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,800,000 | 31,200,000 |                 6,920,000 |              1,540,000 |                    17,700 |
| **Wordbrace, built**  | in the build   | 13,300,000 | 32,400,000 |                 8,060,000 |              1,700,000 |                    18,100 |
| Hand-written function | no engine      | 15,300,000 | 24,400,000 |                11,800,000 |              2,100,000 |                    25,100 |
| Tempura               | yes            |  7,920,000 | 29,300,000 |                 6,310,000 |              1,120,000 |                    13,400 |
| Eta                   | yes            |  5,100,000 | 26,000,000 |                 4,520,000 |                812,000 |                     9,250 |
| Mustache              | no             |  3,350,000 |  6,020,000 |                 1,730,000 |                473,000 |                     5,760 |
| Handlebars            | yes            |  2,590,000 |  4,740,000 |                 1,790,000 |                465,000 |                     6,370 |
| LiquidJS              | no             |  1,410,000 |  2,500,000 |                   882,000 |                142,000 |                     1,740 |
| Goatee                | no             |    584,000 |    996,000 |                   168,000 |                175,000 |                     4,340 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 15,600,000 | 22,500,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,970,000 |  5,850,000 |                 2,510,000 |                377,000 |                     4,600 |
| @huggingface/jinja | no             |  2,360,000 |  2,430,000 |                 1,870,000 |                281,000 |                     4,030 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,510,000 | 8,880,000 |                   488,000 |                365,000 |                    15,400 |
| Tempura       | yes            |   711,000 |   935,000 |                   431,000 |                348,000 |                    12,700 |
| Eta           | yes            |   672,000 | 1,020,000 |                   455,000 |                293,000 |                     7,890 |
| Mustache      | no             |   603,000 |   589,000 |                   147,000 |                198,000 |                     5,800 |
| Goatee        | no             |   579,000 | 1,040,000 |                   171,000 |                178,000 |                     4,460 |
| LiquidJS      | no             |   379,000 |   641,000 |                   164,000 |                 90,000 |                     1,720 |
| Handlebars    | yes            |    39,500 |    91,800 |                    11,700 |                 18,200 |                     3,150 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 9.3 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.7 times as fast  | 8.7 times as fast  | no clear difference     | 1.2 times as fast    | 2.0 times as fast       |
| Goatee             | 4.3 times as fast  | 8.5 times as fast  | 2.9 times as fast       | 2.1 times as fast    | 3.5 times as fast       |
| Handlebars         | 63.5 times as fast | 96.7 times as fast | 41.6 times as fast      | 20.1 times as fast   | 4.9 times as fast       |
| LiquidJS           | 6.6 times as fast  | 13.9 times as fast | 3.0 times as fast       | 4.1 times as fast    | 8.9 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 7.0 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.2 times as fast  | 15.1 times as fast | 3.3 times as fast       | 1.8 times as fast    | 2.7 times as fast       |
| Tempura            | 3.5 times as fast  | 9.5 times as fast  | 1.1 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,390,000 | 7,880,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   532,000 |   952,000 |                   313,000 |                166,000 |                     4,880 |
| model-language     | no             |   336,000 | 1,260,000 |                   185,000 |                143,000 |                     4,550 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,330,000 | 7,730,000 |                   456,000 |                346,000 |                    14,800 |
| Tempura       | yes            |   659,000 |   901,000 |                   412,000 |                332,000 |                    11,200 |
| Eta           | yes            |   606,000 |   897,000 |                   422,000 |                280,000 |                     7,540 |
| Mustache      | no             |   563,000 |   516,000 |                   134,000 |                191,000 |                     5,580 |
| Goatee        | no             |   534,000 |   977,000 |                   158,000 |                172,000 |                     4,260 |
| LiquidJS      | no             |   347,000 |   584,000 |                   155,000 |                 87,300 |                     1,680 |
| Handlebars    | yes            |    34,500 |    78,800 |                    10,700 |                 16,800 |                     2,950 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,040,000 | 6,730,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   499,000 |   832,000 |                   279,000 |                155,000 |                     3,960 |
| model-language     | no             |   307,000 | 1,190,000 |                   174,000 |                137,000 |                     4,390 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   11,100,000 |   34,100,000 |                 5,870,000 |              1,460,000 |                    16,500 |
| **Wordbrace, built**  | in the build   |   11,700,000 |   27,200,000 |                 6,240,000 |              1,650,000 |                    18,800 |
| Hand-written function | no engine      |   15,300,000 |   45,900,000 |                11,800,000 |              3,690,000 |                    44,700 |
| Mustache              | no             |    4,350,000 |    8,290,000 |                 1,600,000 |                531,000 |                     6,040 |
| LiquidJS              | no             |      867,000 |    1,830,000 |                   528,000 |                 95,900 |                     1,100 |
| Goatee                | no             |      763,000 |    1,500,000 |                   271,000 |                215,000 |                     3,600 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 13.6 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.6 times as fast | 22.8 times as fast | 21.6 times as fast      | 6.8 times as fast    | 4.6 times as fast       |
| LiquidJS                            | 12.8 times as fast | 18.6 times as fast | 11.1 times as fast      | 15.2 times as fast   | 15.0 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 3.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.6 times as fast  | 4.1 times as fast  | 3.7 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.80 times | 1.1 times as fast       | 1.1 times as fast    | 1.1 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,700,000 | 24,300,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,350,000 |  9,210,000 |                 4,190,000 |                728,000 |                     7,820 |
| @huggingface/jinja | no             |  2,350,000 |  2,500,000 |                 1,910,000 |                300,000 |                     3,670 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,600,000 |   32,000,000 |                 5,470,000 |              1,340,000 |                    15,500 |
| **Wordbrace, built**  | in the build   |   11,400,000 |   24,900,000 |                 5,720,000 |              1,520,000 |                    17,800 |
| Hand-written function | no engine      |   14,600,000 |   44,100,000 |                11,000,000 |              3,440,000 |                    41,600 |
| Mustache              | no             |    4,310,000 |    8,220,000 |                 1,570,000 |                507,000 |                     5,830 |
| LiquidJS              | no             |      856,000 |    1,710,000 |                   516,000 |                 93,600 |                     1,080 |
| Goatee                | no             |      749,000 |    1,460,000 |                   259,000 |                204,000 |                     3,370 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,400,000 | 23,700,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,510,000 |  8,090,000 |                 3,980,000 |                692,000 |                     7,570 |
| @huggingface/jinja | no             |  2,310,000 |  2,460,000 |                 1,800,000 |                273,000 |                     3,260 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,900,000 |    9,200,000 |                   441,000 |                312,000 |                    15,500 |
| Goatee        | no             |      762,000 |    1,490,000 |                   273,000 |                212,000 |                     3,580 |
| Mustache      | no             |      577,000 |      557,000 |                   129,000 |                187,000 |                     5,800 |
| LiquidJS      | no             |      274,000 |      423,000 |                   116,000 |                 63,300 |                     1,080 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.8 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 5.1 times as fast  | 6.2 times as fast  | 1.6 times as fast       | 1.5 times as fast    | 4.3 times as fast       |
| LiquidJS           | 14.2 times as fast | 21.8 times as fast | 3.8 times as fast       | 4.9 times as fast    | 14.3 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.8 times as fast  | 16.5 times as fast | 3.4 times as fast       | 1.7 times as fast    | 2.7 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,630,000 | 8,200,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   842,000 | 1,350,000 |                   413,000 |                184,000 |                     3,520 |
| model-language     | no             |   450,000 | 1,380,000 |                   231,000 |                193,000 |                     7,530 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,550,000 |    8,270,000 |                   401,000 |                283,000 |                    14,300 |
| Goatee        | no             |      745,000 |    1,460,000 |                   261,000 |                204,000 |                     3,280 |
| Mustache      | no             |      559,000 |      519,000 |                   124,000 |                172,000 |                     5,500 |
| LiquidJS      | no             |      256,000 |      407,000 |                   113,000 |                 61,800 |                     1,060 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,530,000 | 8,100,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   769,000 | 1,220,000 |                   379,000 |                167,000 |                     3,130 |
| model-language     | no             |   413,000 | 1,260,000 |                   213,000 |                178,000 |                     7,190 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    6,060,000 |   19,400,000 |                 4,730,000 |              1,140,000 |                    11,700 |
| **Wordbrace, built** | in the build   |    5,260,000 |   19,500,000 |                 4,860,000 |              1,020,000 |                    11,400 |
| Mustache             | no             |    2,900,000 |    5,510,000 |                 1,460,000 |                503,000 |                     6,390 |
| LiquidJS             | no             |    1,090,000 |    1,840,000 |                   646,000 |                107,000 |                     1,210 |
| Goatee               | no             |      484,000 |    1,130,000 |                   193,000 |                166,000 |                     3,340 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 8.1 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 12.5 times as fast  | 17.2 times as fast  | 24.5 times as fast      | 6.9 times as fast    | 3.5 times as fast       |
| LiquidJS                            | 5.6 times as fast   | 10.5 times as fast  | 7.3 times as fast       | 10.6 times as fast   | 9.6 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.6 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.1 times as fast   | 3.5 times as fast   | 3.2 times as fast       | 2.3 times as fast    | 1.8 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 11,700,000 | 26,100,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,030,000 |  5,330,000 |                 2,150,000 |                296,000 |                     3,500 |
| @huggingface/jinja | no             |  1,770,000 |  2,390,000 |                 1,840,000 |                395,000 |                     5,490 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,170,000 |    6,040,000 |                   388,000 |                348,000 |                    10,900 |
| Mustache      | no             |      512,000 |      544,000 |                   156,000 |                198,000 |                     6,060 |
| Goatee        | no             |      502,000 |    1,100,000 |                   194,000 |                164,000 |                     3,320 |
| LiquidJS      | no             |      334,000 |      530,000 |                   160,000 |                 73,900 |                     1,190 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 7.0 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.3 times as fast | 5.5 times as fast  | 2.0 times as fast       | 2.1 times as fast    | 3.3 times as fast       |
| LiquidJS           | 6.5 times as fast | 11.4 times as fast | 2.4 times as fast       | 4.7 times as fast    | 9.2 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.2 times as fast | 11.1 times as fast | 2.5 times as fast       | 1.8 times as fast    | 1.8 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,410,000 | 8,670,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   595,000 |   863,000 |                   327,000 |                197,000 |                     5,300 |
| model-language     | no             |   485,000 | 1,430,000 |                   257,000 |                150,000 |                     3,490 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  471,000 |          445,000 |    367,000 |            349,000 |                      |                        |
| LiquidJS       |   89,200 |           86,700 |     73,000 |             69,300 | 5.3 times as fast    | 5.0 times as fast      |
| model-language |  143,000 |          135,000 |    165,000 |            148,000 | 3.3 times as fast    | 2.2 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 1,920,000 |        1,890,000 |  2,060,000 |          2,030,000 |                      |                        |
| LiquidJS      | 1,090,000 |        1,070,000 |    886,000 |            865,000 | 1.8 times as fast    | 2.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              61.4 |                             1.4 |
| Tempura            |              64.9 |                             2.2 |
| Eta                |              68.5 |                             7.2 |
| Mustache           |              71.6 |                             6.8 |
| model-language     |              72.1 |                             2.4 |
| Handlebars         |              75.8 |                            31.3 |
| Goatee             |              79.2 |                             0.6 |
| @huggingface/jinja |              81.8 |                             2.5 |
| LiquidJS           |              96.1 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.55 | 4.09 to 5.14           |
| **Wordbrace, built** |         2.94 | 2.67 to 3.75           |
| micromustache        |         2.91 | 2.54 to 3.47           |
| Tempura              |         3.13 | 2.89 to 3.91           |
| Mustache             |         3.25 | 2.75 to 3.83           |
| Goatee               |         3.52 | 3.08 to 4.09           |
| model-language       |         3.83 | 3.48 to 4.36           |
| Eta                  |         4.19 | 3.87 to 4.70           |
| @huggingface/jinja   |         4.59 | 4.16 to 5.28           |
| Handlebars           |         7.91 | 7.62 to 8.38           |
| LiquidJS             |        10.33 | 9.89 to 11.10          |
| _No engine_          |         1.57 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    16.6 |           48.6 |
| **Wordbrace, built**, without the templates |                     3.9 |            9.5 |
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

It needs `oha` and `hyperfine`, and takes about 7 minutes.
