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
| **Wordbrace**         | no             | 11,000,000 | 32,800,000 |                 7,120,000 |              1,560,000 |                    18,100 |
| **Wordbrace, built**  | in the build   | 13,400,000 | 37,100,000 |                 8,300,000 |              1,740,000 |                    18,700 |
| Hand-written function | no engine      | 15,700,000 | 25,400,000 |                12,600,000 |              2,180,000 |                    25,900 |
| Tempura               | yes            |  8,170,000 | 31,300,000 |                 6,660,000 |              1,140,000 |                    14,300 |
| Eta                   | yes            |  5,120,000 | 28,600,000 |                 4,540,000 |                834,000 |                     9,500 |
| Mustache              | no             |  3,350,000 |  6,240,000 |                 1,760,000 |                481,000 |                     5,920 |
| Handlebars            | yes            |  2,540,000 |  5,110,000 |                 1,910,000 |                471,000 |                     6,510 |
| LiquidJS              | no             |  1,490,000 |  2,660,000 |                   948,000 |                144,000 |                     1,760 |
| Goatee                | no             |    607,000 |  1,080,000 |                   174,000 |                180,000 |                     4,520 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 12.3 times as fast | not compared            | not compared         | not compared            |
| Eta                                 | 2.1 times as fast  | 1.1 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.1 times as fast | 30.4 times as fast | 41.0 times as fast      | 8.7 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.3 times as fast  | 6.4 times as fast  | 3.7 times as fast       | 3.3 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.4 times as fast  | 12.4 times as fast | 7.5 times as fast       | 10.8 times as fast   | 10.3 times as fast      |
| micromustache                       | not compared       | 1.3 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.3 times as fast  | 4.1 times as fast       | 3.2 times as fast    | 3.1 times as fast       |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | 1.1 times as fast  | 1.2 times as fast       | 1.1 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,000,000 | 24,400,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,830,000 |  6,310,000 |                 2,550,000 |                382,000 |                     4,680 |
| @huggingface/jinja | no             |  2,280,000 |  2,670,000 |                 2,070,000 |                307,000 |                     4,930 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,600,000 | 31,100,000 |                 6,760,000 |              1,510,000 |                    17,400 |
| **Wordbrace, built**  | in the build   | 12,700,000 | 31,800,000 |                 7,980,000 |              1,680,000 |                    17,800 |
| Hand-written function | no engine      | 14,800,000 | 24,100,000 |                11,600,000 |              2,100,000 |                    24,700 |
| Tempura               | yes            |  7,400,000 | 29,100,000 |                 6,120,000 |              1,090,000 |                    12,900 |
| Eta                   | yes            |  5,000,000 | 26,000,000 |                 4,350,000 |                804,000 |                     9,200 |
| Mustache              | no             |  3,240,000 |  5,910,000 |                 1,700,000 |                467,000 |                     5,760 |
| Handlebars            | yes            |  2,390,000 |  4,600,000 |                 1,690,000 |                460,000 |                     6,270 |
| LiquidJS              | no             |  1,340,000 |  2,360,000 |                   922,000 |                141,000 |                     1,720 |
| Goatee                | no             |    551,000 |    978,000 |                   163,000 |                176,000 |                     4,290 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 14,200,000 | 22,600,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,560,000 |  5,830,000 |                 2,430,000 |                373,000 |                     4,460 |
| @huggingface/jinja | no             |  2,150,000 |  2,370,000 |                 1,850,000 |                276,000 |                     3,970 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,500,000 | 8,670,000 |                   480,000 |                367,000 |                    14,800 |
| Tempura       | yes            |   716,000 |   931,000 |                   423,000 |                346,000 |                    12,200 |
| Eta           | yes            |   672,000 | 1,020,000 |                   440,000 |                288,000 |                     7,850 |
| Mustache      | no             |   604,000 |   581,000 |                   143,000 |                198,000 |                     5,770 |
| Goatee        | no             |   582,000 | 1,050,000 |                   168,000 |                183,000 |                     4,500 |
| LiquidJS      | no             |   401,000 |   631,000 |                   161,000 |                 90,200 |                     1,690 |
| Handlebars    | yes            |    39,900 |    89,900 |                    11,400 |                 17,600 |                     3,070 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 9.3 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.7 times as fast  | 8.5 times as fast  | 1.1 times as fast       | 1.3 times as fast    | 1.9 times as fast       |
| Goatee             | 4.3 times as fast  | 8.3 times as fast  | 2.9 times as fast       | 2.0 times as fast    | 3.3 times as fast       |
| Handlebars         | 62.7 times as fast | 96.4 times as fast | 42.2 times as fast      | 20.9 times as fast   | 4.8 times as fast       |
| LiquidJS           | 6.2 times as fast  | 13.7 times as fast | 3.0 times as fast       | 4.1 times as fast    | 8.8 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.9 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.1 times as fast  | 14.9 times as fast | 3.4 times as fast       | 1.9 times as fast    | 2.6 times as fast       |
| Tempura            | 3.5 times as fast  | 9.3 times as fast  | 1.1 times as fast       | 1.1 times as fast    | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,420,000 | 7,850,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   594,000 |   929,000 |                   309,000 |                169,000 |                     4,760 |
| model-language     | no             |   333,000 | 1,250,000 |                   179,000 |                142,000 |                     4,540 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,280,000 | 7,890,000 |                   448,000 |                349,000 |                    14,300 |
| Tempura       | yes            |   665,000 |   892,000 |                   398,000 |                330,000 |                    10,900 |
| Eta           | yes            |   609,000 |   909,000 |                   412,000 |                278,000 |                     7,560 |
| Mustache      | no             |   555,000 |   533,000 |                   130,000 |                191,000 |                     5,580 |
| Goatee        | no             |   515,000 |   976,000 |                   154,000 |                177,000 |                     4,310 |
| LiquidJS      | no             |   339,000 |   570,000 |                   149,000 |                 87,400 |                     1,650 |
| Handlebars    | yes            |    32,800 |    81,300 |                    10,500 |                 16,500 |                     2,910 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,020,000 | 7,000,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   496,000 |   855,000 |                   271,000 |                157,000 |                     3,840 |
| model-language     | no             |   298,000 | 1,160,000 |                   168,000 |                138,000 |                     4,370 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,900,000 |   33,200,000 |                 5,980,000 |              1,400,000 |                    16,200 |
| **Wordbrace, built**  | in the build   |   11,600,000 |   25,500,000 |                 6,200,000 |              1,640,000 |                    19,000 |
| Hand-written function | no engine      |   15,100,000 |   44,600,000 |                11,600,000 |              3,650,000 |                    44,400 |
| Mustache              | no             |    4,370,000 |    8,190,000 |                 1,590,000 |                498,000 |                     6,050 |
| LiquidJS              | no             |      908,000 |    1,810,000 |                   547,000 |                 98,100 |                     1,150 |
| Goatee                | no             |      775,000 |    1,450,000 |                   275,000 |                212,000 |                     3,580 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 13.3 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.1 times as fast | 22.8 times as fast | 21.7 times as fast      | 6.6 times as fast    | 4.5 times as fast       |
| LiquidJS                            | 12.0 times as fast | 18.4 times as fast | 10.9 times as fast      | 14.3 times as fast   | 14.0 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 3.6 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.5 times as fast  | 4.1 times as fast  | 3.8 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.77 times | no clear difference     | 1.2 times as fast    | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,800,000 | 23,500,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,320,000 |  9,120,000 |                 4,200,000 |                666,000 |                     7,880 |
| @huggingface/jinja | no             |  2,360,000 |  2,500,000 |                 1,980,000 |                285,000 |                     3,690 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,400,000 |   30,200,000 |                 5,490,000 |              1,290,000 |                    15,600 |
| **Wordbrace, built**  | in the build   |   11,000,000 |   23,000,000 |                 5,800,000 |              1,520,000 |                    17,800 |
| Hand-written function | no engine      |   14,300,000 |   42,300,000 |                10,800,000 |              3,350,000 |                    41,400 |
| Mustache              | no             |    4,300,000 |    8,050,000 |                 1,550,000 |                486,000 |                     5,820 |
| LiquidJS              | no             |      895,000 |    1,690,000 |                   532,000 |                 95,400 |                     1,120 |
| Goatee                | no             |      756,000 |    1,410,000 |                   266,000 |                207,000 |                     3,280 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,500,000 | 22,200,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,520,000 |  8,070,000 |                 3,790,000 |                635,000 |                     7,590 |
| @huggingface/jinja | no             |  2,320,000 |  2,410,000 |                 1,810,000 |                260,000 |                     3,300 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,940,000 |    9,220,000 |                   437,000 |                309,000 |                    15,200 |
| Goatee        | no             |      765,000 |    1,470,000 |                   270,000 |                209,000 |                     3,570 |
| Mustache      | no             |      573,000 |      567,000 |                   128,000 |                181,000 |                     5,840 |
| LiquidJS      | no             |      278,000 |      425,000 |                   118,000 |                 63,300 |                     1,130 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.9 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 5.2 times as fast  | 6.3 times as fast  | 1.6 times as fast       | 1.5 times as fast    | 4.2 times as fast       |
| LiquidJS           | 14.2 times as fast | 21.7 times as fast | 3.7 times as fast       | 4.9 times as fast    | 13.4 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.8 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.9 times as fast  | 16.3 times as fast | 3.4 times as fast       | 1.7 times as fast    | 2.6 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,760,000 | 8,290,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   839,000 | 1,330,000 |                   417,000 |                177,000 |                     3,660 |
| model-language     | no             |   439,000 | 1,360,000 |                   227,000 |                181,000 |                     7,430 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,580,000 |    8,190,000 |                   398,000 |                281,000 |                    14,300 |
| Goatee        | no             |      745,000 |    1,430,000 |                   259,000 |                204,000 |                     3,390 |
| Mustache      | no             |      539,000 |      534,000 |                   125,000 |                165,000 |                     5,650 |
| LiquidJS      | no             |      267,000 |      402,000 |                   115,000 |                 61,600 |                     1,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,510,000 | 8,090,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   772,000 | 1,200,000 |                   382,000 |                162,000 |                     3,240 |
| model-language     | no             |   400,000 | 1,250,000 |                   207,000 |                166,000 |                     7,140 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    6,050,000 |   20,900,000 |                 4,700,000 |              1,090,000 |                    11,700 |
| **Wordbrace, built** | in the build   |    5,540,000 |   20,000,000 |                 4,920,000 |              1,010,000 |                    11,600 |
| Mustache             | no             |    2,870,000 |    5,450,000 |                 1,470,000 |                503,000 |                     6,380 |
| LiquidJS             | no             |    1,090,000 |    1,800,000 |                   631,000 |                107,000 |                     1,190 |
| Goatee               | no             |      491,000 |    1,110,000 |                   194,000 |                163,000 |                     3,320 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 8.8 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 12.3 times as fast  | 18.9 times as fast  | 24.3 times as fast      | 6.7 times as fast    | 3.5 times as fast       |
| LiquidJS                            | 5.6 times as fast   | 11.6 times as fast  | 7.5 times as fast       | 10.2 times as fast   | 9.8 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 4.1 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.1 times as fast   | 3.8 times as fast   | 3.2 times as fast       | 2.2 times as fast    | 1.8 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 12,900,000 | 23,100,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  3,670,000 |  5,140,000 |                 2,220,000 |                290,000 |                     3,470 |
| @huggingface/jinja | no             |  1,910,000 |  2,390,000 |                 1,890,000 |                386,000 |                     5,490 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,110,000 |    5,830,000 |                   403,000 |                342,000 |                    10,700 |
| Mustache      | no             |      535,000 |      552,000 |                   157,000 |                200,000 |                     5,970 |
| Goatee        | no             |      495,000 |    1,110,000 |                   191,000 |                163,000 |                     3,290 |
| LiquidJS      | no             |      335,000 |      537,000 |                   156,000 |                 73,700 |                     1,170 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.3 times as fast | 5.2 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.2 times as fast       |
| LiquidJS           | 6.3 times as fast | 10.9 times as fast | 2.6 times as fast       | 4.6 times as fast    | 9.1 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.1 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 3.9 times as fast | 10.6 times as fast | 2.6 times as fast       | 1.7 times as fast    | 1.8 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,850,000 | 8,500,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   582,000 |   873,000 |                   324,000 |                194,000 |                     5,340 |
| model-language     | no             |   476,000 | 1,430,000 |                   251,000 |                149,000 |                     3,410 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  464,000 |          435,000 |    369,000 |            358,000 |                      |                        |
| LiquidJS       |   87,500 |           84,200 |     71,700 |             68,700 | 5.3 times as fast    | 5.1 times as fast      |
| model-language |  140,000 |          132,000 |    154,000 |            141,000 | 3.3 times as fast    | 2.4 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 1,900,000 |        1,850,000 |  2,030,000 |          1,990,000 |                      |                        |
| LiquidJS      | 1,080,000 |        1,060,000 |    870,000 |            793,000 | 1.8 times as fast    | 2.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              64.6 |                             1.4 |
| Tempura            |              66.4 |                             2.2 |
| Eta                |              68.4 |                             7.2 |
| Mustache           |              71.9 |                             6.8 |
| model-language     |              72.3 |                             2.4 |
| Handlebars         |              75.9 |                            31.3 |
| Goatee             |              79.0 |                             0.6 |
| @huggingface/jinja |              81.5 |                             2.5 |
| LiquidJS           |              97.6 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.57 | 3.91 to 5.26           |
| **Wordbrace, built** |         2.97 | 2.57 to 3.51           |
| micromustache        |         2.85 | 2.57 to 3.55           |
| Tempura              |         3.10 | 2.82 to 3.65           |
| Mustache             |         3.11 | 2.79 to 3.81           |
| Goatee               |         3.58 | 3.13 to 4.01           |
| model-language       |         3.81 | 3.35 to 4.40           |
| Eta                  |         4.13 | 3.93 to 4.86           |
| @huggingface/jinja   |         4.63 | 4.11 to 5.26           |
| Handlebars           |         7.76 | 7.48 to 8.34           |
| LiquidJS             |        10.32 | 9.96 to 11.27          |
| _No engine_          |         1.53 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    16.4 |           48.0 |
| **Wordbrace, built**, without the templates |                     3.9 |            9.6 |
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
