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
| **Wordbrace**         | no             | 11,200,000 | 33,200,000 |                 6,930,000 |              1,600,000 |                    18,200 |
| **Wordbrace, built**  | in the build   | 13,600,000 | 35,300,000 |                 7,780,000 |              1,540,000 |                    16,200 |
| Hand-written function | no engine      | 15,500,000 | 26,000,000 |                12,000,000 |              2,220,000 |                    26,300 |
| Tempura               | yes            |  8,430,000 | 31,300,000 |                 6,270,000 |              1,170,000 |                    14,500 |
| Eta                   | yes            |  5,140,000 | 28,300,000 |                 4,430,000 |                832,000 |                     9,600 |
| Mustache              | no             |  3,380,000 |  6,310,000 |                 1,710,000 |                494,000 |                     5,970 |
| Handlebars            | yes            |  2,790,000 |  5,170,000 |                 1,730,000 |                498,000 |                     6,490 |
| LiquidJS              | no             |  1,520,000 |  2,680,000 |                   891,000 |                149,000 |                     1,760 |
| Goatee                | no             |    619,000 |  1,070,000 |                   164,000 |                187,000 |                     4,500 |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 12.4 times as fast  | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast   | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.2 times as fast | 31.1 times as fast  | 42.3 times as fast      | 8.6 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.0 times as fast  | 6.4 times as fast   | 4.0 times as fast       | 3.2 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.4 times as fast  | 12.4 times as fast  | 7.8 times as fast       | 10.7 times as fast   | 10.3 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast   | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.4 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.3 times as fast   | 4.1 times as fast       | 3.2 times as fast    | 3.0 times as fast       |
| Tempura                             | 1.3 times as fast  | no clear difference | 1.1 times as fast       | no clear difference  | 1.3 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | no clear difference | 1.1 times as fast       | no clear difference  | slower: 0.89 times      |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,300,000 | 24,300,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,410,000 |  6,190,000 |                 2,340,000 |                390,000 |                     4,610 |
| @huggingface/jinja | no             |  2,430,000 |  2,690,000 |                 1,970,000 |                330,000 |                     4,960 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,600,000 | 31,000,000 |                 6,560,000 |              1,530,000 |                    17,600 |
| **Wordbrace, built**  | in the build   | 13,000,000 | 31,900,000 |                 7,410,000 |              1,480,000 |                    15,500 |
| Hand-written function | no engine      | 14,700,000 | 23,900,000 |                11,300,000 |              2,110,000 |                    24,500 |
| Tempura               | yes            |  7,720,000 | 29,400,000 |                 5,760,000 |              1,120,000 |                    13,400 |
| Eta                   | yes            |  4,990,000 | 25,100,000 |                 4,240,000 |                799,000 |                     9,320 |
| Mustache              | no             |  3,270,000 |  5,890,000 |                 1,650,000 |                478,000 |                     5,700 |
| Handlebars            | yes            |  2,540,000 |  4,950,000 |                 1,550,000 |                478,000 |                     6,290 |
| LiquidJS              | no             |  1,430,000 |  2,440,000 |                   859,000 |                146,000 |                     1,710 |
| Goatee                | no             |    573,000 |    956,000 |                   158,000 |                182,000 |                     4,280 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 14,800,000 | 21,500,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,880,000 |  5,640,000 |                 2,250,000 |                381,000 |                     4,420 |
| @huggingface/jinja | no             |  2,300,000 |  2,510,000 |                 1,750,000 |                298,000 |                     4,150 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,510,000 | 8,930,000 |                   510,000 |                345,000 |                    15,300 |
| Tempura       | yes            |   707,000 |   928,000 |                   427,000 |                333,000 |                    12,700 |
| Eta           | yes            |   661,000 | 1,000,000 |                   448,000 |                279,000 |                     7,960 |
| Mustache      | no             |   607,000 |   577,000 |                   145,000 |                191,000 |                     5,770 |
| Goatee        | no             |   584,000 | 1,050,000 |                   167,000 |                176,000 |                     4,410 |
| LiquidJS      | no             |   398,000 |   646,000 |                   166,000 |                 87,300 |                     1,720 |
| Handlebars    | yes            |    40,200 |    93,400 |                    11,600 |                 17,500 |                     3,050 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 9.3 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.8 times as fast  | 8.9 times as fast  | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       |
| Goatee             | 4.3 times as fast  | 8.5 times as fast  | 3.1 times as fast       | 2.0 times as fast    | 3.5 times as fast       |
| Handlebars         | 62.5 times as fast | 95.6 times as fast | 44.0 times as fast      | 19.7 times as fast   | 5.0 times as fast       |
| LiquidJS           | 6.3 times as fast  | 13.8 times as fast | 3.1 times as fast       | 3.9 times as fast    | 8.9 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 7.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.1 times as fast  | 15.5 times as fast | 3.5 times as fast       | 1.8 times as fast    | 2.7 times as fast       |
| Tempura            | 3.6 times as fast  | 9.6 times as fast  | 1.2 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,430,000 | 8,120,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   566,000 |   964,000 |                   318,000 |                162,000 |                     4,840 |
| model-language     | no             |   340,000 | 1,240,000 |                   182,000 |                138,000 |                     4,490 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,410,000 | 8,360,000 |                   453,000 |                324,000 |                    14,800 |
| Tempura       | yes            |   681,000 |   903,000 |                   401,000 |                320,000 |                    11,400 |
| Eta           | yes            |   616,000 |   944,000 |                   411,000 |                271,000 |                     7,640 |
| Mustache      | no             |   584,000 |   538,000 |                   134,000 |                184,000 |                     5,570 |
| Goatee        | no             |   544,000 |   992,000 |                   158,000 |                170,000 |                     4,180 |
| LiquidJS      | no             |   356,000 |   601,000 |                   151,000 |                 84,700 |                     1,670 |
| Handlebars    | yes            |    35,000 |    81,500 |                    10,600 |                 16,400 |                     2,930 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,170,000 | 7,090,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   512,000 |   858,000 |                   288,000 |                147,000 |                     4,190 |
| model-language     | no             |   316,000 | 1,180,000 |                   172,000 |                132,000 |                     4,320 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,700,000 |   34,200,000 |                 5,930,000 |              1,430,000 |                    16,100 |
| **Wordbrace, built**  | in the build   |   11,400,000 |   26,500,000 |                 6,270,000 |              1,620,000 |                    18,400 |
| Hand-written function | no engine      |   14,700,000 |   46,700,000 |                12,000,000 |              3,500,000 |                    42,900 |
| Mustache              | no             |    4,350,000 |    8,260,000 |                 1,580,000 |                512,000 |                     5,930 |
| LiquidJS              | no             |      911,000 |    1,840,000 |                   546,000 |                100,000 |                     1,160 |
| Goatee                | no             |      765,000 |    1,490,000 |                   276,000 |                217,000 |                     3,560 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 13.9 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.0 times as fast | 22.9 times as fast | 21.5 times as fast      | 6.6 times as fast    | 4.5 times as fast       |
| LiquidJS                            | 11.8 times as fast | 18.6 times as fast | 10.9 times as fast      | 14.2 times as fast   | 13.9 times as fast      |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 4.1 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.5 times as fast  | 4.1 times as fast  | 3.8 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.77 times | 1.1 times as fast       | 1.1 times as fast    | 1.1 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 21,100,000 | 23,600,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,300,000 |  8,280,000 |                 4,260,000 |                686,000 |                     7,980 |
| @huggingface/jinja | no             |  2,300,000 |  2,470,000 |                 1,840,000 |                276,000 |                     3,370 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,300,000 |   31,200,000 |                 5,310,000 |              1,300,000 |                    15,600 |
| **Wordbrace, built**  | in the build   |   10,900,000 |   23,800,000 |                 5,710,000 |              1,510,000 |                    17,100 |
| Hand-written function | no engine      |   14,100,000 |   44,400,000 |                10,700,000 |              3,290,000 |                    40,300 |
| Mustache              | no             |    4,280,000 |    8,090,000 |                 1,560,000 |                496,000 |                     5,590 |
| LiquidJS              | no             |      894,000 |    1,680,000 |                   537,000 |                 98,200 |                     1,130 |
| Goatee                | no             |      724,000 |    1,390,000 |                   254,000 |                200,000 |                     3,240 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,800,000 | 22,800,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,610,000 |  8,170,000 |                 3,780,000 |                670,000 |                     7,470 |
| @huggingface/jinja | no             |  2,250,000 |  2,420,000 |                 1,820,000 |                264,000 |                     3,110 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,790,000 |    8,230,000 |                   415,000 |                311,000 |                    15,000 |
| Goatee        | no             |      752,000 |    1,500,000 |                   271,000 |                208,000 |                     3,580 |
| Mustache      | no             |      566,000 |      535,000 |                   128,000 |                179,000 |                     5,780 |
| LiquidJS      | no             |      277,000 |      423,000 |                   117,000 |                 63,600 |                     1,140 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 5.0 times as fast  | 5.5 times as fast  | 1.5 times as fast       | 1.5 times as fast    | 4.2 times as fast       |
| LiquidJS           | 13.7 times as fast | 19.5 times as fast | 3.5 times as fast       | 4.9 times as fast    | 13.2 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 5.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.7 times as fast  | 15.4 times as fast | 3.2 times as fast       | 1.7 times as fast    | 2.6 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,590,000 | 8,240,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   835,000 | 1,220,000 |                   406,000 |                176,000 |                     3,290 |
| model-language     | no             |   427,000 | 1,430,000 |                   215,000 |                177,000 |                     7,540 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,470,000 |    8,090,000 |                   395,000 |                278,000 |                    14,300 |
| Goatee        | no             |      693,000 |    1,370,000 |                   254,000 |                190,000 |                     3,190 |
| Mustache      | no             |      520,000 |      521,000 |                   124,000 |                164,000 |                     5,450 |
| LiquidJS      | no             |      255,000 |      389,000 |                   108,000 |                 61,600 |                     1,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,450,000 | 7,970,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   766,000 | 1,200,000 |                   379,000 |                162,000 |                     3,060 |
| model-language     | no             |   401,000 | 1,320,000 |                   205,000 |                169,000 |                     7,140 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    5,980,000 |   21,300,000 |                 4,730,000 |              1,130,000 |                    11,300 |
| **Wordbrace, built** | in the build   |    5,110,000 |   19,600,000 |                 5,020,000 |              1,020,000 |                    11,600 |
| Mustache             | no             |    2,860,000 |    5,530,000 |                 1,450,000 |                500,000 |                     6,360 |
| LiquidJS             | no             |    1,020,000 |    1,930,000 |                   660,000 |                108,000 |                     1,210 |
| Goatee               | no             |      492,000 |    1,110,000 |                   190,000 |                163,000 |                     3,320 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 9.1 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 12.2 times as fast  | 19.1 times as fast  | 24.9 times as fast      | 7.0 times as fast    | 3.4 times as fast       |
| LiquidJS                            | 5.8 times as fast   | 11.0 times as fast  | 7.2 times as fast       | 10.5 times as fast   | 9.4 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 4.2 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.1 times as fast   | 3.8 times as fast   | 3.3 times as fast       | 2.3 times as fast    | 1.8 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 11,900,000 | 22,400,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,270,000 |  5,110,000 |                 2,180,000 |                294,000 |                     3,480 |
| @huggingface/jinja | no             |  1,950,000 |  2,340,000 |                 1,960,000 |                395,000 |                     5,470 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,140,000 |    6,070,000 |                   391,000 |                343,000 |                    11,000 |
| Mustache      | no             |      536,000 |      553,000 |                   158,000 |                202,000 |                     5,990 |
| Goatee        | no             |      497,000 |    1,130,000 |                   190,000 |                164,000 |                     3,340 |
| LiquidJS      | no             |      334,000 |      545,000 |                   155,000 |                 73,800 |                     1,170 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 6.9 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.3 times as fast | 5.4 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.3 times as fast       |
| LiquidJS           | 6.4 times as fast | 11.1 times as fast | 2.5 times as fast       | 4.6 times as fast    | 9.3 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.1 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.0 times as fast | 11.0 times as fast | 2.5 times as fast       | 1.7 times as fast    | 1.8 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,970,000 | 8,460,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   589,000 |   880,000 |                   322,000 |                197,000 |                     5,380 |
| model-language     | no             |   493,000 | 1,490,000 |                   252,000 |                151,000 |                     3,500 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  460,000 |          442,000 |    367,000 |            355,000 |                      |                        |
| LiquidJS       |   89,900 |           86,400 |     71,700 |             68,000 | 5.1 times as fast    | 5.1 times as fast      |
| model-language |  139,000 |          133,000 |    151,000 |            143,000 | 3.3 times as fast    | 2.4 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,300,000 |       11,600,000 | 14,600,000 |         14,500,000 |                      |                        |
| LiquidJS      |  1,080,000 |        1,060,000 |    867,000 |            795,000 | 11.3 times as fast   | 16.9 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. Here it is
another moment every time, such as "2027-01-05T10:00:00.000Z", so nothing can be remembered:

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,270,000 |        3,220,000 |  3,350,000 |          3,300,000 |                      |                        |
| LiquidJS      |   983,000 |          970,000 |    799,000 |            723,000 | 3.3 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.4 |                             1.4 |
| Eta                |              67.4 |                             7.2 |
| Tempura            |              68.7 |                             2.2 |
| Mustache           |              71.6 |                             6.8 |
| model-language     |              72.3 |                             2.4 |
| Handlebars         |              76.1 |                            31.3 |
| Goatee             |              78.7 |                             0.6 |
| @huggingface/jinja |              82.1 |                             2.5 |
| LiquidJS           |              98.2 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.48 | 3.87 to 5.19           |
| **Wordbrace, built** |         2.93 | 2.72 to 3.40           |
| micromustache        |         2.92 | 2.48 to 3.63           |
| Tempura              |         3.15 | 2.93 to 3.52           |
| Mustache             |         3.23 | 2.81 to 3.75           |
| Goatee               |         3.53 | 3.02 to 4.07           |
| model-language       |         3.73 | 3.43 to 4.34           |
| Eta                  |         4.24 | 3.98 to 4.86           |
| @huggingface/jinja   |         4.86 | 4.36 to 5.40           |
| Handlebars           |         8.19 | 7.67 to 9.35           |
| LiquidJS             |        10.50 | 10.20 to 11.15         |
| _No engine_          |         1.50 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    16.8 |           49.0 |
| **Wordbrace, built**, without the templates |                     4.1 |            9.8 |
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
