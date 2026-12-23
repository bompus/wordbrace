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

## In Bun

### Repeated use

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |  9,850,000 | 17,000,000 |                 6,570,000 |              1,360,000 |                    15,800 |
| **Wordbrace, built**  | in the build   | 14,100,000 | 37,600,000 |                 8,120,000 |              1,570,000 |                    16,500 |
| Hand-written function | no engine      | 16,400,000 | 25,700,000 |                12,700,000 |              2,240,000 |                    27,300 |
| Tempura               | yes            |  8,770,000 | 31,500,000 |                 6,720,000 |              1,170,000 |                    14,800 |
| Eta                   | yes            |  5,230,000 | 28,400,000 |                 4,630,000 |                851,000 |                     9,700 |
| Mustache              | no             |  3,460,000 |  6,390,000 |                 1,750,000 |                487,000 |                     6,030 |
| Handlebars            | yes            |  2,670,000 |  5,150,000 |                 1,880,000 |                483,000 |                     6,550 |
| LiquidJS              | no             |  1,530,000 |  2,690,000 |                   946,000 |                147,000 |                     1,790 |
| Goatee                | no             |    628,000 |  1,090,000 |                   173,000 |                182,000 |                     4,570 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 6.4 times as fast  | not compared            | not compared         | not compared            |
| Eta                                 | 1.9 times as fast  | slower: 0.60 times | 1.4 times as fast       | 1.6 times as fast    | 1.6 times as fast       |
| Goatee                              | 15.7 times as fast | 15.6 times as fast | 37.9 times as fast      | 7.5 times as fast    | 3.4 times as fast       |
| Handlebars                          | 3.7 times as fast  | 3.3 times as fast  | 3.5 times as fast       | 2.8 times as fast    | 2.4 times as fast       |
| LiquidJS                            | 6.4 times as fast  | 6.3 times as fast  | 7.0 times as fast       | 9.2 times as fast    | 8.8 times as fast       |
| micromustache                       | not compared       | slower: 0.68 times | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 2.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.8 times as fast  | 2.7 times as fast  | 3.7 times as fast       | 2.8 times as fast    | 2.6 times as fast       |
| Tempura                             | 1.1 times as fast  | slower: 0.54 times | no clear difference     | 1.2 times as fast    | 1.1 times as fast       |
| Wordbrace, built, against Wordbrace | 1.4 times as fast  | 2.2 times as fast  | 1.2 times as fast       | 1.2 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,500,000 | 24,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,270,000 |  6,350,000 |                 2,530,000 |                389,000 |                     4,760 |
| @huggingface/jinja | no             |  2,470,000 |  2,670,000 |                 2,090,000 |                320,000 |                     5,030 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |  9,020,000 | 15,900,000 |                 6,180,000 |              1,280,000 |                    15,100 |
| **Wordbrace, built**  | in the build   | 13,600,000 | 33,600,000 |                 7,780,000 |              1,510,000 |                    15,900 |
| Hand-written function | no engine      | 15,500,000 | 24,800,000 |                12,000,000 |              2,120,000 |                    25,200 |
| Tempura               | yes            |  8,220,000 | 30,100,000 |                 6,270,000 |              1,130,000 |                    13,400 |
| Eta                   | yes            |  5,070,000 | 26,500,000 |                 4,440,000 |                815,000 |                     9,420 |
| Mustache              | no             |  3,350,000 |  5,990,000 |                 1,700,000 |                474,000 |                     5,840 |
| Handlebars            | yes            |  2,560,000 |  4,790,000 |                 1,690,000 |                470,000 |                     6,350 |
| LiquidJS              | no             |  1,440,000 |  2,560,000 |                   894,000 |                144,000 |                     1,750 |
| Goatee                | no             |    580,000 |  1,040,000 |                   163,000 |                178,000 |                     4,410 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 15,600,000 | 22,800,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,960,000 |  5,910,000 |                 2,360,000 |                383,000 |                     4,620 |
| @huggingface/jinja | no             |  2,380,000 |  2,490,000 |                 1,900,000 |                289,000 |                     4,160 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 1,160,000 | 1,740,000 |                   481,000 |                359,000 |                    12,300 |
| Tempura       | yes            |   736,000 |   933,000 |                   437,000 |                358,000 |                    13,000 |
| Eta           | yes            |   694,000 | 1,030,000 |                   460,000 |                294,000 |                     7,980 |
| Mustache      | no             |   633,000 |   611,000 |                   151,000 |                198,000 |                     5,830 |
| Goatee        | no             |   614,000 | 1,060,000 |                   172,000 |                184,000 |                     4,560 |
| LiquidJS      | no             |   418,000 |   614,000 |                   167,000 |                 90,700 |                     1,730 |
| Handlebars    | yes            |    42,300 |    96,400 |                    12,000 |                 17,700 |                     3,140 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 1.8 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 1.7 times as fast  | 1.7 times as fast  | no clear difference     | 1.2 times as fast    | 1.5 times as fast       |
| Goatee             | 1.9 times as fast  | 1.6 times as fast  | 2.8 times as fast       | 1.9 times as fast    | 2.7 times as fast       |
| Handlebars         | 27.5 times as fast | 18.0 times as fast | 40.1 times as fast      | 20.3 times as fast   | 3.9 times as fast       |
| LiquidJS           | 2.8 times as fast  | 2.8 times as fast  | 2.9 times as fast       | 4.0 times as fast    | 7.1 times as fast       |
| micromustache      | not compared       | slower: 0.21 times | not compared            | not compared         | not compared            |
| model-language     | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 1.8 times as fast  | 2.8 times as fast  | 3.2 times as fast       | 1.8 times as fast    | 2.1 times as fast       |
| Tempura            | 1.6 times as fast  | 1.9 times as fast  | 1.1 times as fast       | no clear difference  | slower: 0.95 times      |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,610,000 | 8,220,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   574,000 |   971,000 |                   321,000 |                169,000 |                     4,860 |
| model-language     | no             |   346,000 | 1,260,000 |                   187,000 |                145,000 |                     4,590 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code | Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | ------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 971,000 | 1,540,000 |                   445,000 |                337,000 |                    11,800 |
| Tempura       | yes            | 697,000 |   910,000 |                   412,000 |                339,000 |                    11,400 |
| Eta           | yes            | 639,000 |   938,000 |                   422,000 |                282,000 |                     7,660 |
| Mustache      | no             | 594,000 |   570,000 |                   136,000 |                191,000 |                     5,650 |
| Goatee        | no             | 556,000 | 1,010,000 |                   157,000 |                180,000 |                     4,370 |
| LiquidJS      | no             | 363,000 |   564,000 |                   155,000 |                 87,300 |                     1,700 |
| Handlebars    | yes            |  37,300 |    87,500 |                    10,600 |                 16,900 |                     2,940 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,200,000 | 7,310,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   529,000 |   884,000 |                   286,000 |                152,000 |                     3,890 |
| model-language     | no             |   320,000 | 1,160,000 |                   177,000 |                138,000 |                     4,440 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |    9,520,000 |   17,100,000 |                 5,860,000 |              1,410,000 |                    15,300 |
| **Wordbrace, built**  | in the build   |   11,700,000 |   27,600,000 |                 6,250,000 |              1,640,000 |                    18,900 |
| Hand-written function | no engine      |   15,400,000 |   47,600,000 |                12,100,000 |              3,700,000 |                    44,200 |
| Mustache              | no             |    4,360,000 |    8,340,000 |                 1,590,000 |                518,000 |                     6,070 |
| LiquidJS              | no             |      881,000 |    1,810,000 |                   531,000 |                 98,600 |                     1,150 |
| Goatee                | no             |      768,000 |    1,510,000 |                   275,000 |                213,000 |                     3,630 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 6.8 times as fast  | not compared            | not compared         | not compared            |
| Goatee                              | 12.4 times as fast | 11.3 times as fast | 21.3 times as fast      | 6.6 times as fast    | 4.2 times as fast       |
| LiquidJS                            | 10.8 times as fast | 9.4 times as fast  | 11.0 times as fast      | 14.3 times as fast   | 13.2 times as fast      |
| micromustache                       | not compared       | slower: 0.71 times | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 1.9 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.2 times as fast  | 2.1 times as fast  | 3.7 times as fast       | 2.7 times as fast    | 2.5 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | 1.6 times as fast  | 1.1 times as fast       | 1.2 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 22,700,000 | 24,200,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,390,000 |  8,990,000 |                 4,200,000 |                704,000 |                     7,990 |
| @huggingface/jinja | no             |  2,350,000 |  2,530,000 |                 2,010,000 |                293,000 |                     3,670 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |    8,600,000 |   15,100,000 |                 5,280,000 |              1,290,000 |                    14,700 |
| **Wordbrace, built**  | in the build   |   10,700,000 |   25,100,000 |                 5,700,000 |              1,520,000 |                    17,400 |
| Hand-written function | no engine      |   14,800,000 |   45,600,000 |                11,300,000 |              3,450,000 |                    41,400 |
| Mustache              | no             |    4,290,000 |    8,260,000 |                 1,570,000 |                503,000 |                     5,900 |
| LiquidJS              | no             |      870,000 |    1,690,000 |                   522,000 |                 97,200 |                     1,130 |
| Goatee                | no             |      755,000 |    1,470,000 |                   259,000 |                207,000 |                     3,430 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 21,400,000 | 23,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,710,000 |  8,220,000 |                 3,790,000 |                665,000 |                     7,730 |
| @huggingface/jinja | no             |  2,320,000 |  2,490,000 |                 1,830,000 |                267,000 |                     3,270 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    1,050,000 |    1,400,000 |                   439,000 |                319,000 |                    10,400 |
| Goatee        | no             |      763,000 |    1,490,000 |                   272,000 |                211,000 |                     3,640 |
| Mustache      | no             |      576,000 |      566,000 |                   131,000 |                185,000 |                     5,940 |
| LiquidJS      | no             |      278,000 |      419,000 |                   120,000 |                 63,200 |                     1,140 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 1.1 times as fast   | not compared            | not compared         | not compared            |
| Goatee             | 1.4 times as fast | slower: 0.94 times  | 1.6 times as fast       | 1.5 times as fast    | 2.8 times as fast       |
| LiquidJS           | 3.8 times as fast | 3.4 times as fast   | 3.7 times as fast       | 5.1 times as fast    | 9.1 times as fast       |
| micromustache      | not compared      | slower: 0.17 times  | not compared            | not compared         | not compared            |
| model-language     | not compared      | no clear difference | not compared            | not compared         | not compared            |
| Mustache           | 1.8 times as fast | 2.5 times as fast   | 3.4 times as fast       | 1.7 times as fast    | 1.7 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,770,000 | 8,120,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   844,000 | 1,300,000 |                   428,000 |                180,000 |                     3,620 |
| model-language     | no             |   448,000 | 1,440,000 |                   229,000 |                187,000 |                     7,550 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    1,030,000 |    1,390,000 |                   409,000 |                291,000 |                     9,420 |
| Goatee        | no             |      752,000 |    1,410,000 |                   260,000 |                205,000 |                     3,290 |
| Mustache      | no             |      563,000 |      523,000 |                   127,000 |                170,000 |                     5,700 |
| LiquidJS      | no             |      267,000 |      398,000 |                   117,000 |                 61,900 |                     1,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,650,000 | 7,960,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   772,000 | 1,190,000 |                   392,000 |                163,000 |                     3,230 |
| model-language     | no             |   408,000 | 1,310,000 |                   213,000 |                171,000 |                     7,270 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    5,710,000 |   16,800,000 |                 4,770,000 |              1,120,000 |                    12,100 |
| **Wordbrace, built** | in the build   |    5,550,000 |   21,600,000 |                 5,220,000 |              1,040,000 |                    12,000 |
| Mustache             | no             |    2,910,000 |    5,570,000 |                 1,540,000 |                518,000 |                     6,520 |
| LiquidJS             | no             |    1,060,000 |    1,980,000 |                   667,000 |                108,000 |                     1,220 |
| Goatee               | no             |      489,000 |    1,180,000 |                   193,000 |                164,000 |                     3,300 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 6.1 times as fast  | not compared            | not compared         | not compared            |
| Goatee                              | 11.7 times as fast  | 14.3 times as fast | 24.7 times as fast      | 6.8 times as fast    | 3.7 times as fast       |
| LiquidJS                            | 5.4 times as fast   | 8.5 times as fast  | 7.2 times as fast       | 10.4 times as fast   | 9.9 times as fast       |
| micromustache                       | not compared        | slower: 0.63 times | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.0 times as fast   | 3.0 times as fast  | 3.1 times as fast       | 2.2 times as fast    | 1.9 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | 1.3 times as fast  | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 13,200,000 | 26,800,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,230,000 |  5,270,000 |                 2,320,000 |                289,000 |                     3,510 |
| @huggingface/jinja | no             |  1,800,000 |  2,730,000 |                 2,100,000 |                392,000 |                     5,420 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |      858,000 |    1,500,000 |                   440,000 |                358,000 |                    10,400 |
| Mustache      | no             |      534,000 |      558,000 |                   158,000 |                203,000 |                     6,030 |
| Goatee        | no             |      511,000 |    1,140,000 |                   193,000 |                165,000 |                     3,340 |
| LiquidJS      | no             |      340,000 |      543,000 |                   160,000 |                 74,700 |                     1,180 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 1.7 times as fast   | not compared            | not compared         | not compared            |
| Goatee             | 1.7 times as fast | 1.3 times as fast   | 2.3 times as fast       | 2.2 times as fast    | 3.1 times as fast       |
| LiquidJS           | 2.5 times as fast | 2.8 times as fast   | 2.7 times as fast       | 4.8 times as fast    | 8.8 times as fast       |
| micromustache      | not compared      | slower: 0.17 times  | not compared            | not compared         | not compared            |
| model-language     | not compared      | no clear difference | not compared            | not compared         | not compared            |
| Mustache           | 1.6 times as fast | 2.7 times as fast   | 2.8 times as fast       | 1.8 times as fast    | 1.7 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,560,000 | 8,800,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   596,000 |   901,000 |                   324,000 |                195,000 |                     5,340 |
| model-language     | no             |   483,000 | 1,500,000 |                   253,000 |                149,000 |                     3,440 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  462,000 |          434,000 |    366,000 |            346,000 |                      |                        |
| LiquidJS       |   89,300 |           86,000 |     72,000 |             69,000 | 5.2 times as fast    | 5.1 times as fast      |
| model-language |  144,000 |          136,000 |    152,000 |            137,000 | 3.2 times as fast    | 2.4 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 1,860,000 |        1,830,000 |  2,020,000 |          1,960,000 |                      |                        |
| LiquidJS      | 1,100,000 |        1,080,000 |    862,000 |            804,000 | 1.7 times as fast    | 2.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              69.7 |                             1.4 |
| Tempura            |              68.4 |                             2.2 |
| Eta                |              69.3 |                             7.2 |
| Mustache           |              72.0 |                             6.8 |
| model-language     |              72.4 |                             2.4 |
| Handlebars         |              75.6 |                            31.3 |
| Goatee             |              79.1 |                             0.6 |
| @huggingface/jinja |              81.3 |                             2.5 |
| LiquidJS           |              98.2 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         5.11 | 4.59 to 5.72           |
| **Wordbrace, built** |         2.86 | 2.47 to 3.29           |
| micromustache        |         2.80 | 2.58 to 3.52           |
| Tempura              |         3.09 | 2.91 to 3.68           |
| Mustache             |         3.20 | 2.77 to 3.57           |
| Goatee               |         3.48 | 3.20 to 3.97           |
| model-language       |         3.83 | 3.48 to 4.17           |
| Eta                  |         4.08 | 3.75 to 4.78           |
| @huggingface/jinja   |         4.66 | 4.31 to 5.22           |
| Handlebars           |         7.68 | 7.38 to 8.23           |
| LiquidJS             |        10.30 | 9.88 to 10.94          |
| _No engine_          |         1.51 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    15.6 |           45.4 |
| **Wordbrace, built**, without the templates |                     3.7 |            8.9 |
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
