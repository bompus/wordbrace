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
| **Wordbrace**         | no             | 11,200,000 | 32,300,000 |                 6,930,000 |              1,560,000 |                    18,100 |
| **Wordbrace, built**  | in the build   | 13,500,000 | 35,100,000 |                 7,990,000 |              1,750,000 |                    18,700 |
| Hand-written function | no engine      | 15,900,000 | 25,200,000 |                12,200,000 |              2,170,000 |                    26,100 |
| Tempura               | yes            |  8,300,000 | 30,700,000 |                 6,440,000 |              1,140,000 |                    14,400 |
| Eta                   | yes            |  5,130,000 | 28,100,000 |                 4,430,000 |                832,000 |                     9,550 |
| Mustache              | no             |  3,400,000 |  6,260,000 |                 1,730,000 |                481,000 |                     5,930 |
| Handlebars            | yes            |  2,570,000 |  5,070,000 |                 1,850,000 |                480,000 |                     6,510 |
| LiquidJS              | no             |  1,510,000 |  2,630,000 |                   923,000 |                143,000 |                     1,760 |
| Goatee                | no             |    619,000 |  1,060,000 |                   170,000 |                180,000 |                     4,540 |

| Wordbrace against                   | Title              | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 11.7 times as fast  | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast  | no clear difference | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.0 times as fast | 30.4 times as fast  | 40.9 times as fast      | 8.7 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.4 times as fast  | 6.4 times as fast   | 3.8 times as fast       | 3.3 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.4 times as fast  | 12.3 times as fast  | 7.5 times as fast       | 10.9 times as fast   | 10.3 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast   | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.1 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.2 times as fast   | 4.0 times as fast       | 3.2 times as fast    | 3.1 times as fast       |
| Tempura                             | 1.3 times as fast  | no clear difference | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | no clear difference | 1.2 times as fast       | 1.1 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,100,000 | 23,100,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,950,000 |  6,340,000 |                 2,460,000 |                373,000 |                     4,690 |
| @huggingface/jinja | no             |  2,340,000 |  2,750,000 |                 2,010,000 |                319,000 |                     4,940 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,600,000 | 30,600,000 |                 6,630,000 |              1,510,000 |                    17,500 |
| **Wordbrace, built**  | in the build   | 12,700,000 | 31,900,000 |                 7,700,000 |              1,690,000 |                    17,900 |
| Hand-written function | no engine      | 14,900,000 | 23,700,000 |                11,400,000 |              2,100,000 |                    24,700 |
| Tempura               | yes            |  7,450,000 | 29,100,000 |                 6,010,000 |              1,100,000 |                    13,200 |
| Eta                   | yes            |  4,950,000 | 25,900,000 |                 4,260,000 |                805,000 |                     9,130 |
| Mustache              | no             |  3,270,000 |  5,950,000 |                 1,670,000 |                471,000 |                     5,690 |
| Handlebars            | yes            |  2,450,000 |  4,550,000 |                 1,540,000 |                469,000 |                     6,270 |
| LiquidJS              | no             |  1,360,000 |  2,460,000 |                   903,000 |                140,000 |                     1,720 |
| Goatee                | no             |    552,000 |    986,000 |                   157,000 |                176,000 |                     4,320 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 14,400,000 | 20,800,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,670,000 |  5,790,000 |                 2,390,000 |                364,000 |                     4,530 |
| @huggingface/jinja | no             |  2,170,000 |  2,350,000 |                 1,700,000 |                291,000 |                     3,980 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,470,000 | 8,900,000 |                   490,000 |                352,000 |                    15,200 |
| Tempura       | yes            |   710,000 |   920,000 |                   430,000 |                339,000 |                    12,600 |
| Eta           | yes            |   672,000 | 1,010,000 |                   446,000 |                286,000 |                     7,920 |
| Mustache      | no             |   603,000 |   583,000 |                   143,000 |                195,000 |                     5,790 |
| Goatee        | no             |   580,000 | 1,040,000 |                   165,000 |                176,000 |                     4,490 |
| LiquidJS      | no             |   393,000 |   635,000 |                   164,000 |                 88,400 |                     1,710 |
| Handlebars    | yes            |    40,100 |    93,800 |                    11,800 |                 17,600 |                     3,130 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 9.3 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.7 times as fast  | 8.8 times as fast  | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       |
| Goatee             | 4.3 times as fast  | 8.5 times as fast  | 3.0 times as fast       | 2.0 times as fast    | 3.4 times as fast       |
| Handlebars         | 61.7 times as fast | 94.9 times as fast | 41.5 times as fast      | 20.0 times as fast   | 4.9 times as fast       |
| LiquidJS           | 6.3 times as fast  | 14.0 times as fast | 3.0 times as fast       | 4.0 times as fast    | 8.9 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 7.1 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.1 times as fast  | 15.3 times as fast | 3.4 times as fast       | 1.8 times as fast    | 2.6 times as fast       |
| Tempura            | 3.5 times as fast  | 9.7 times as fast  | 1.1 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,360,000 | 7,940,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   543,000 |   956,000 |                   314,000 |                165,000 |                     4,880 |
| model-language     | no             |   340,000 | 1,260,000 |                   178,000 |                139,000 |                     4,550 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,270,000 | 8,210,000 |                   470,000 |                339,000 |                    14,600 |
| Tempura       | yes            |   672,000 |   891,000 |                   418,000 |                326,000 |                    11,200 |
| Eta           | yes            |   587,000 |   950,000 |                   424,000 |                274,000 |                     7,510 |
| Mustache      | no             |   550,000 |   540,000 |                   136,000 |                182,000 |                     5,570 |
| Goatee        | no             |   530,000 |   984,000 |                   161,000 |                170,000 |                     4,280 |
| LiquidJS      | no             |   349,000 |   564,000 |                   157,000 |                 85,300 |                     1,670 |
| Handlebars    | yes            |    33,400 |    83,400 |                    11,000 |                 16,300 |                     2,940 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,000,000 | 6,880,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   503,000 |   861,000 |                   290,000 |                153,000 |                     3,800 |
| model-language     | no             |   301,000 | 1,210,000 |                   168,000 |                130,000 |                     4,330 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,600,000 |   32,200,000 |                 5,880,000 |              1,430,000 |                    16,200 |
| **Wordbrace, built**  | in the build   |   11,100,000 |   25,300,000 |                 6,080,000 |              1,620,000 |                    18,600 |
| Hand-written function | no engine      |   14,700,000 |   43,800,000 |                11,800,000 |              3,650,000 |                    44,300 |
| Mustache              | no             |    4,250,000 |    8,270,000 |                 1,580,000 |                517,000 |                     6,060 |
| LiquidJS              | no             |      887,000 |    1,750,000 |                   546,000 |                 99,100 |                     1,170 |
| Goatee                | no             |      750,000 |    1,440,000 |                   271,000 |                215,000 |                     3,580 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 13.2 times as fast  | not compared            | not compared         | not compared            |
| Goatee                              | 14.1 times as fast  | 22.4 times as fast  | 21.7 times as fast      | 6.7 times as fast    | 4.5 times as fast       |
| LiquidJS                            | 12.0 times as fast  | 18.4 times as fast  | 10.8 times as fast      | 14.5 times as fast   | 13.9 times as fast      |
| micromustache                       | not compared        | 1.4 times as fast   | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.5 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.5 times as fast   | 3.9 times as fast   | 3.7 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | 1.1 times as fast    | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,500,000 | 22,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,250,000 |  9,210,000 |                 4,250,000 |                701,000 |                     7,930 |
| @huggingface/jinja | no             |  2,290,000 |  2,440,000 |                 1,950,000 |                286,000 |                     3,630 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,100,000 |   30,300,000 |                 5,470,000 |              1,290,000 |                    15,500 |
| **Wordbrace, built**  | in the build   |   10,600,000 |   22,800,000 |                 5,630,000 |              1,500,000 |                    17,300 |
| Hand-written function | no engine      |   14,000,000 |   40,200,000 |                10,900,000 |              3,360,000 |                    41,000 |
| Mustache              | no             |    4,150,000 |    8,100,000 |                 1,550,000 |                499,000 |                     5,890 |
| LiquidJS              | no             |      871,000 |    1,630,000 |                   534,000 |                 96,200 |                     1,120 |
| Goatee                | no             |      725,000 |    1,380,000 |                   256,000 |                204,000 |                     3,280 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,200,000 | 22,300,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,540,000 |  8,110,000 |                 3,850,000 |                677,000 |                     7,670 |
| @huggingface/jinja | no             |  2,240,000 |  2,390,000 |                 1,800,000 |                261,000 |                     3,180 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,840,000 |    8,840,000 |                   428,000 |                307,000 |                    15,700 |
| Goatee        | no             |      749,000 |    1,450,000 |                   271,000 |                209,000 |                     3,570 |
| Mustache      | no             |      562,000 |      537,000 |                   127,000 |                182,000 |                     5,840 |
| LiquidJS      | no             |      272,000 |      413,000 |                   117,000 |                 63,500 |                     1,130 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 5.1 times as fast  | 6.1 times as fast  | 1.6 times as fast       | 1.5 times as fast    | 4.4 times as fast       |
| LiquidJS           | 14.1 times as fast | 21.4 times as fast | 3.6 times as fast       | 4.8 times as fast    | 13.9 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.5 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.8 times as fast  | 16.5 times as fast | 3.4 times as fast       | 1.7 times as fast    | 2.7 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,710,000 | 7,950,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   829,000 | 1,310,000 |                   411,000 |                178,000 |                     3,510 |
| model-language     | no             |   436,000 | 1,370,000 |                   228,000 |                186,000 |                     7,580 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,490,000 |    7,990,000 |                   393,000 |                277,000 |                    14,200 |
| Goatee        | no             |      728,000 |    1,370,000 |                   264,000 |                201,000 |                     3,340 |
| Mustache      | no             |      524,000 |      504,000 |                   124,000 |                167,000 |                     5,550 |
| LiquidJS      | no             |      260,000 |      390,000 |                   114,000 |                 61,700 |                     1,090 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,370,000 | 7,740,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   755,000 | 1,190,000 |                   376,000 |                162,000 |                     3,170 |
| model-language     | no             |   399,000 | 1,250,000 |                   208,000 |                170,000 |                     7,170 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    5,860,000 |   20,800,000 |                 4,520,000 |              1,140,000 |                    11,300 |
| **Wordbrace, built** | in the build   |    5,230,000 |   18,000,000 |                 4,910,000 |              1,010,000 |                    11,300 |
| Mustache             | no             |    2,830,000 |    5,140,000 |                 1,370,000 |                501,000 |                     6,490 |
| LiquidJS             | no             |    1,040,000 |    1,800,000 |                   663,000 |                106,000 |                     1,200 |
| Goatee               | no             |      491,000 |    1,100,000 |                   193,000 |                162,000 |                     3,300 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 8.9 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 11.9 times as fast  | 18.8 times as fast  | 23.5 times as fast      | 7.0 times as fast    | 3.4 times as fast       |
| LiquidJS                            | 5.6 times as fast   | 11.5 times as fast  | 6.8 times as fast       | 10.8 times as fast   | 9.5 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.8 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.1 times as fast   | 4.0 times as fast   | 3.3 times as fast       | 2.3 times as fast    | 1.7 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 11,700,000 | 21,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  3,490,000 |  5,480,000 |                 2,140,000 |                295,000 |                     3,460 |
| @huggingface/jinja | no             |  1,780,000 |  2,320,000 |                 1,850,000 |                401,000 |                     5,480 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,190,000 |    5,660,000 |                   401,000 |                342,000 |                    10,900 |
| Mustache      | no             |      537,000 |      543,000 |                   156,000 |                201,000 |                     6,010 |
| Goatee        | no             |      501,000 |    1,120,000 |                   190,000 |                164,000 |                     3,290 |
| LiquidJS      | no             |      332,000 |      527,000 |                   155,000 |                 74,300 |                     1,170 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.4 times as fast | 5.1 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.3 times as fast       |
| LiquidJS           | 6.6 times as fast | 10.8 times as fast | 2.6 times as fast       | 4.6 times as fast    | 9.3 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.0 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.1 times as fast | 10.4 times as fast | 2.6 times as fast       | 1.7 times as fast    | 1.8 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,860,000 | 7,910,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   587,000 |   841,000 |                   323,000 |                197,000 |                     5,350 |
| model-language     | no             |   484,000 | 1,420,000 |                   251,000 |                150,000 |                     3,400 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  464,000 |          411,000 |    364,000 |            351,000 |                      |                        |
| LiquidJS       |   89,100 |           85,300 |     72,400 |             69,700 | 5.2 times as fast    | 5.0 times as fast      |
| model-language |  137,000 |          130,000 |    157,000 |            144,000 | 3.4 times as fast    | 2.3 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 1,890,000 |        1,830,000 |  2,020,000 |          1,980,000 |                      |                        |
| LiquidJS      | 1,090,000 |        1,060,000 |    867,000 |            804,000 | 1.7 times as fast    | 2.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.2 |                             1.4 |
| Tempura            |              65.0 |                             2.2 |
| Eta                |              68.5 |                             7.2 |
| Mustache           |              71.5 |                             6.8 |
| model-language     |              72.5 |                             2.4 |
| Handlebars         |              76.4 |                            31.3 |
| Goatee             |              78.8 |                             0.6 |
| @huggingface/jinja |              81.9 |                             2.5 |
| LiquidJS           |              98.1 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.34 | 3.92 to 5.08           |
| **Wordbrace, built** |         2.92 | 2.68 to 3.33           |
| micromustache        |         3.08 | 2.81 to 4.51           |
| Tempura              |         3.08 | 2.83 to 3.75           |
| Mustache             |         3.39 | 2.97 to 4.08           |
| Goatee               |         3.50 | 3.08 to 4.10           |
| model-language       |         3.89 | 3.58 to 4.56           |
| Eta                  |         4.49 | 4.14 to 5.17           |
| @huggingface/jinja   |         4.52 | 4.15 to 4.98           |
| Handlebars           |         7.94 | 7.66 to 8.44           |
| LiquidJS             |        10.72 | 10.24 to 13.14         |
| _No engine_          |         1.52 |                        |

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
