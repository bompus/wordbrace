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
| **Wordbrace**         | no             |  9,830,000 | 30,700,000 |                 6,160,000 |              1,410,000 |                    16,200 |
| **Wordbrace, built**  | in the build   | 12,500,000 | 37,400,000 |                 9,510,000 |              1,840,000 |                    20,100 |
| Hand-written function | no engine      | 13,500,000 | 23,800,000 |                10,800,000 |              1,920,000 |                    22,300 |
| Tempura               | yes            |  6,990,000 | 27,000,000 |                 5,240,000 |              1,040,000 |                    12,600 |
| Eta                   | yes            |  4,630,000 | 23,500,000 |                 3,890,000 |                769,000 |                     8,640 |
| Mustache              | no             |  3,060,000 |  5,720,000 |                 1,570,000 |                453,000 |                     5,420 |
| Handlebars            | yes            |  2,410,000 |  4,030,000 |                 1,480,000 |                455,000 |                     6,020 |
| LiquidJS              | no             |  1,380,000 |  2,330,000 |                   805,000 |                137,000 |                     1,620 |
| Goatee                | no             |    538,000 |    919,000 |                   150,000 |                167,000 |                     4,010 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 13.2 times as fast | not compared            | not compared         | not compared            |
| Eta                                 | 2.1 times as fast  | 1.3 times as fast  | 1.6 times as fast       | 1.8 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.3 times as fast | 33.4 times as fast | 41.2 times as fast      | 8.4 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.1 times as fast  | 7.6 times as fast  | 4.2 times as fast       | 3.1 times as fast    | 2.7 times as fast       |
| LiquidJS                            | 7.1 times as fast  | 13.2 times as fast | 7.7 times as fast       | 10.3 times as fast   | 10.0 times as fast      |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.6 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.2 times as fast  | 5.4 times as fast  | 3.9 times as fast       | 3.1 times as fast    | 3.0 times as fast       |
| Tempura                             | 1.4 times as fast  | 1.1 times as fast  | 1.2 times as fast       | 1.4 times as fast    | 1.3 times as fast       |
| Wordbrace, built, against Wordbrace | 1.3 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 13,200,000 | 20,000,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,730,000 |  5,510,000 |                 2,180,000 |                356,000 |                     4,190 |
| @huggingface/jinja | no             |  2,010,000 |  2,330,000 |                 1,680,000 |                292,000 |                     4,230 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |  9,250,000 | 28,600,000 |                 5,770,000 |              1,350,000 |                    15,300 |
| **Wordbrace, built**  | in the build   | 11,700,000 | 34,900,000 |                 8,740,000 |              1,690,000 |                    18,300 |
| Hand-written function | no engine      | 12,700,000 | 22,100,000 |                 9,950,000 |              1,810,000 |                    20,400 |
| Tempura               | yes            |  5,940,000 | 24,000,000 |                 4,750,000 |                980,000 |                    11,500 |
| Eta                   | yes            |  4,360,000 | 19,600,000 |                 3,660,000 |                735,000 |                     8,180 |
| Mustache              | no             |  2,830,000 |  5,220,000 |                 1,500,000 |                432,000 |                     5,170 |
| Handlebars            | yes            |  1,840,000 |  3,070,000 |                 1,160,000 |                434,000 |                     5,730 |
| LiquidJS              | no             |  1,170,000 |  2,090,000 |                   763,000 |                132,000 |                     1,560 |
| Goatee                | no             |    480,000 |    816,000 |                   136,000 |                160,000 |                     3,700 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 11,300,000 | 17,000,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  3,910,000 |  4,730,000 |                 2,030,000 |                341,000 |                     3,920 |
| @huggingface/jinja | no             |  1,620,000 |  1,860,000 |                 1,410,000 |                252,000 |                     3,660 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 1,970,000 | 7,540,000 |                   427,000 |                307,000 |                    13,300 |
| Tempura       | yes            |   602,000 |   816,000 |                   363,000 |                291,000 |                    10,700 |
| Eta           | yes            |   545,000 |   853,000 |                   370,000 |                247,000 |                     6,980 |
| Mustache      | no             |   521,000 |   520,000 |                   122,000 |                172,000 |                     5,180 |
| Goatee        | no             |   500,000 |   930,000 |                   147,000 |                158,000 |                     3,850 |
| LiquidJS      | no             |   327,000 |   575,000 |                   139,000 |                 79,200 |                     1,540 |
| Handlebars    | yes            |    28,900 |    80,900 |                     9,080 |                 14,400 |                     2,660 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 9.3 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.6 times as fast  | 8.8 times as fast  | 1.2 times as fast       | 1.2 times as fast    | 1.9 times as fast       |
| Goatee             | 3.9 times as fast  | 8.1 times as fast  | 2.9 times as fast       | 1.9 times as fast    | 3.4 times as fast       |
| Handlebars         | 68.2 times as fast | 93.3 times as fast | 47.1 times as fast      | 21.3 times as fast   | 5.0 times as fast       |
| LiquidJS           | 6.0 times as fast  | 13.1 times as fast | 3.1 times as fast       | 3.9 times as fast    | 8.6 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 3.8 times as fast  | 14.5 times as fast | 3.5 times as fast       | 1.8 times as fast    | 2.6 times as fast       |
| Tempura            | 3.3 times as fast  | 9.2 times as fast  | 1.2 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,880,000 | 6,800,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   455,000 |   807,000 |                   266,000 |                144,000 |                     4,110 |
| model-language     | no             |   282,000 | 1,130,000 |                   157,000 |                122,000 |                     3,940 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 1,730,000 | 6,470,000 |                   389,000 |                289,000 |                    12,500 |
| Tempura       | yes            |   514,000 |   700,000 |                   310,000 |                268,000 |                     9,590 |
| Mustache      | no             |   462,000 |   467,000 |                   108,000 |                160,000 |                     4,890 |
| Eta           | yes            |   425,000 |   734,000 |                   296,000 |                219,000 |                     6,430 |
| Goatee        | no             |   423,000 |   844,000 |                   132,000 |                151,000 |                     3,480 |
| LiquidJS      | no             |   285,000 |   490,000 |                   132,000 |                 74,600 |                     1,450 |
| Handlebars    | yes            |    23,300 |    70,000 |                     7,470 |                 12,800 |                     2,250 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,400,000 | 5,690,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   346,000 |   666,000 |                   223,000 |                130,000 |                     3,510 |
| model-language     | no             |   248,000 | 1,020,000 |                   145,000 |                116,000 |                     3,640 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |    9,780,000 |   29,500,000 |                 5,250,000 |              1,180,000 |                    13,500 |
| **Wordbrace, built**  | in the build   |   10,800,000 |   29,200,000 |                 8,400,000 |              2,390,000 |                    30,800 |
| Hand-written function | no engine      |   13,200,000 |   38,500,000 |                10,500,000 |              2,990,000 |                    37,600 |
| Mustache              | no             |    3,050,000 |    5,150,000 |                 1,400,000 |                450,000 |                     5,300 |
| LiquidJS              | no             |      833,000 |    1,700,000 |                   499,000 |                 92,100 |                     1,070 |
| Goatee                | no             |      700,000 |    1,360,000 |                   251,000 |                195,000 |                     3,270 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 12.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee                              | 14.0 times as fast  | 21.7 times as fast  | 20.9 times as fast      | 6.0 times as fast    | 4.1 times as fast       |
| LiquidJS                            | 11.7 times as fast  | 17.3 times as fast  | 10.5 times as fast      | 12.8 times as fast   | 12.6 times as fast      |
| micromustache                       | not compared        | 1.4 times as fast   | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.6 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 3.2 times as fast   | 5.7 times as fast   | 3.7 times as fast       | 2.6 times as fast    | 2.5 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | 1.6 times as fast       | 2.0 times as fast    | 2.3 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,200,000 | 21,600,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,790,000 |  8,080,000 |                 3,850,000 |                598,000 |                     6,590 |
| @huggingface/jinja | no             |  2,160,000 |  2,320,000 |                 1,680,000 |                267,000 |                     3,230 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |    9,300,000 |   27,100,000 |                 4,730,000 |              1,050,000 |                    12,700 |
| **Wordbrace, built**  | in the build   |   10,400,000 |   27,100,000 |                 7,670,000 |              2,250,000 |                    28,400 |
| Hand-written function | no engine      |   12,300,000 |   36,500,000 |                 9,190,000 |              2,690,000 |                    34,100 |
| Mustache              | no             |    2,930,000 |    5,000,000 |                 1,370,000 |                432,000 |                     5,110 |
| LiquidJS              | no             |      797,000 |    1,570,000 |                   481,000 |                 88,700 |                     1,050 |
| Goatee                | no             |      667,000 |    1,250,000 |                   225,000 |                177,000 |                     2,910 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 19,700,000 | 20,700,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,990,000 |  7,740,000 |                 3,380,000 |                546,000 |                     6,150 |
| @huggingface/jinja | no             |  2,070,000 |  2,260,000 |                 1,620,000 |                232,000 |                     2,720 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,290,000 |    6,970,000 |                   374,000 |                275,000 |                    12,400 |
| Goatee        | no             |      687,000 |    1,300,000 |                   242,000 |                192,000 |                     3,230 |
| Mustache      | no             |      478,000 |      438,000 |                   109,000 |                163,000 |                     5,090 |
| LiquidJS      | no             |      252,000 |      390,000 |                   109,000 |                 58,700 |                     1,040 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.3 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.8 times as fast  | 5.3 times as fast  | 1.5 times as fast       | 1.4 times as fast    | 3.8 times as fast       |
| LiquidJS           | 13.1 times as fast | 17.8 times as fast | 3.4 times as fast       | 4.7 times as fast    | 12.0 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.9 times as fast  | 15.9 times as fast | 3.4 times as fast       | 1.7 times as fast    | 2.4 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,340,000 | 7,300,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   760,000 | 1,110,000 |                   366,000 |                163,000 |                     3,100 |
| model-language     | no             |   386,000 | 1,330,000 |                   191,000 |                165,000 |                     6,200 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,970,000 |    6,680,000 |                   349,000 |                244,000 |                    11,500 |
| Goatee        | no             |      623,000 |    1,220,000 |                   228,000 |                174,000 |                     2,980 |
| Mustache      | no             |      453,000 |      412,000 |                   104,000 |                145,000 |                     4,880 |
| LiquidJS      | no             |      246,000 |      361,000 |                   105,000 |                 57,000 |                     1,000 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 4,790,000 | 7,080,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   687,000 | 1,050,000 |                   327,000 |                146,000 |                     2,630 |
| model-language     | no             |   350,000 | 1,190,000 |                   179,000 |                148,000 |                     5,800 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    6,620,000 |   22,500,000 |                 3,090,000 |              1,070,000 |                    11,100 |
| **Wordbrace, built** | in the build   |    7,150,000 |   20,200,000 |                 5,160,000 |              1,190,000 |                    14,400 |
| Mustache             | no             |    2,800,000 |    5,680,000 |                 1,410,000 |                504,000 |                     6,000 |
| LiquidJS             | no             |    1,220,000 |    2,150,000 |                   619,000 |                103,000 |                     1,070 |
| Goatee               | no             |      517,000 |    1,190,000 |                   176,000 |                150,000 |                     2,900 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 9.1 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 12.8 times as fast  | 18.8 times as fast  | 17.6 times as fast      | 7.2 times as fast    | 3.8 times as fast       |
| LiquidJS                            | 5.4 times as fast   | 10.4 times as fast  | 5.0 times as fast       | 10.4 times as fast   | 10.4 times as fast      |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.1 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.4 times as fast   | 4.0 times as fast   | 2.2 times as fast       | 2.1 times as fast    | 1.8 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 13,200,000 | 24,700,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,610,000 |  7,350,000 |                 2,150,000 |                268,000 |                     3,270 |
| @huggingface/jinja | no             |  2,430,000 |  2,460,000 |                 1,650,000 |                315,000 |                     4,940 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,400,000 |    6,560,000 |                   366,000 |                285,000 |                    10,500 |
| Mustache      | no             |      561,000 |      563,000 |                   143,000 |                190,000 |                     5,670 |
| Goatee        | no             |      515,000 |    1,150,000 |                   178,000 |                153,000 |                     3,070 |
| LiquidJS      | no             |      333,000 |      575,000 |                   147,000 |                 72,000 |                     1,070 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 7.2 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.7 times as fast | 5.7 times as fast  | 2.1 times as fast       | 1.9 times as fast    | 3.4 times as fast       |
| LiquidJS           | 7.2 times as fast | 11.4 times as fast | 2.5 times as fast       | 4.0 times as fast    | 9.8 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.4 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.3 times as fast | 11.6 times as fast | 2.6 times as fast       | 1.5 times as fast    | 1.9 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,710,000 | 7,780,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   658,000 |   910,000 |                   303,000 |                183,000 |                     5,000 |
| model-language     | no             |   510,000 | 1,480,000 |                   234,000 |                130,000 |                     3,250 |

Measured with `workerd` on this computer. One request renders an e-mail 1,000 times, the one with 1,000 items 20 times, and a title or a link 10,000 times; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,660,000 |        3,360,000 |  3,470,000 |          3,050,000 |                      |                        |
| Goatee        |   141,000 |          127,000 |    236,000 |            210,000 | 26.0 times as fast   | 14.7 times as fast     |
| LiquidJS      |   129,000 |          120,000 |    110,000 |            101,000 | 28.3 times as fast   | 31.5 times as fast     |
| Mustache      | 1,300,000 |        1,210,000 |  1,250,000 |          1,220,000 | 2.8 times as fast    | 2.8 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  412,000 |          387,000 |    313,000 |            298,000 |                      |                        |
| LiquidJS       |   80,200 |           74,900 |     65,400 |             60,800 | 5.1 times as fast    | 4.8 times as fast      |
| model-language |  120,000 |          111,000 |    134,000 |            117,000 | 3.4 times as fast    | 2.3 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 11,000,000 |        9,680,000 | 13,900,000 |         13,600,000 |                      |                        |
| LiquidJS      |    943,000 |          845,000 |    802,000 |            721,000 | 11.7 times as fast   | 17.3 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,090,000 |        2,990,000 |  3,230,000 |          3,160,000 |                      |                        |
| LiquidJS      |   867,000 |          825,000 |    727,000 |            642,000 | 3.6 times as fast    | 4.4 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.3 |                             1.5 |
| Tempura            |              66.0 |                             2.2 |
| Eta                |              68.9 |                             7.2 |
| Mustache           |              72.3 |                             6.8 |
| model-language     |              72.9 |                             2.4 |
| Handlebars         |              76.1 |                            31.3 |
| Goatee             |              79.9 |                             0.6 |
| @huggingface/jinja |              81.0 |                             2.5 |
| LiquidJS           |              98.9 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.2 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.67 | 4.36 to 5.26           |
| **Wordbrace, built** |         2.96 | 2.70 to 3.89           |
| micromustache        |         2.95 | 2.72 to 3.69           |
| Mustache             |         3.23 | 2.99 to 4.05           |
| Tempura              |         3.49 | 3.26 to 4.36           |
| Goatee               |         3.59 | 3.33 to 3.96           |
| model-language       |         3.87 | 3.49 to 4.31           |
| Eta                  |         4.62 | 4.25 to 5.80           |
| @huggingface/jinja   |         5.00 | 4.68 to 5.63           |
| Handlebars           |         8.67 | 8.35 to 11.71          |
| LiquidJS             |        11.19 | 10.84 to 12.72         |
| _No engine_          |         1.43 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    18.6 |           54.7 |
| **Wordbrace, built**, without the templates |                     4.1 |            9.9 |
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
