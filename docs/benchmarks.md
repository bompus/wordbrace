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
| **Wordbrace**         | no             | 11,200,000 | 32,900,000 |                 7,070,000 |              1,580,000 |                    18,300 |
| **Wordbrace, built**  | in the build   | 13,600,000 | 37,900,000 |                 8,020,000 |              1,790,000 |                    19,000 |
| Hand-written function | no engine      | 15,900,000 | 26,000,000 |                12,700,000 |              2,250,000 |                    26,600 |
| Tempura               | yes            |  8,380,000 | 31,400,000 |                 6,580,000 |              1,160,000 |                    14,600 |
| Eta                   | yes            |  5,140,000 | 28,400,000 |                 4,510,000 |                851,000 |                     9,640 |
| Mustache              | no             |  3,410,000 |  6,400,000 |                 1,760,000 |                490,000 |                     5,950 |
| Handlebars            | yes            |  2,580,000 |  5,260,000 |                 1,740,000 |                489,000 |                     6,570 |
| LiquidJS              | no             |  1,500,000 |  2,650,000 |                   912,000 |                147,000 |                     1,780 |
| Goatee                | no             |    617,000 |  1,080,000 |                   169,000 |                184,000 |                     4,580 |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 12.4 times as fast  | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast   | 1.2 times as fast   | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.2 times as fast  | 30.3 times as fast  | 41.9 times as fast      | 8.6 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.3 times as fast   | 6.3 times as fast   | 4.1 times as fast       | 3.2 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.5 times as fast   | 12.4 times as fast  | 7.8 times as fast       | 10.8 times as fast   | 10.3 times as fast      |
| micromustache                       | not compared        | 1.3 times as fast   | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 5.1 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast   | 5.1 times as fast   | 4.0 times as fast       | 3.2 times as fast    | 3.1 times as fast       |
| Tempura                             | no clear difference | no clear difference | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | 1.2 times as fast   | 1.1 times as fast       | 1.1 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 15,800,000 | 24,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,920,000 |  6,460,000 |                 2,400,000 |                392,000 |                     4,700 |
| @huggingface/jinja | no             |  2,310,000 |  2,650,000 |                 1,970,000 |                321,000 |                     4,980 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,700,000 | 31,100,000 |                 6,760,000 |              1,520,000 |                    17,600 |
| **Wordbrace, built**  | in the build   | 13,000,000 | 32,300,000 |                 7,760,000 |              1,730,000 |                    18,000 |
| Hand-written function | no engine      | 15,100,000 | 24,500,000 |                11,700,000 |              2,120,000 |                    25,200 |
| Tempura               | yes            |  7,690,000 | 29,600,000 |                 6,140,000 |              1,120,000 |                    13,000 |
| Eta                   | yes            |  5,020,000 | 26,000,000 |                 4,370,000 |                821,000 |                     9,240 |
| Mustache              | no             |  3,310,000 |  5,990,000 |                 1,710,000 |                477,000 |                     5,690 |
| Handlebars            | yes            |  2,440,000 |  4,790,000 |                 1,560,000 |                473,000 |                     6,320 |
| LiquidJS              | no             |  1,370,000 |  2,410,000 |                   875,000 |                144,000 |                     1,730 |
| Goatee                | no             |    563,000 |    999,000 |                   160,000 |                179,000 |                     4,330 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 14,500,000 | 22,700,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,730,000 |  5,760,000 |                 2,340,000 |                381,000 |                     4,560 |
| @huggingface/jinja | no             |  2,210,000 |  2,500,000 |                 1,780,000 |                291,000 |                     4,090 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,580,000 | 8,860,000 |                   505,000 |                361,000 |                    15,300 |
| Tempura       | yes            |   725,000 |   945,000 |                   433,000 |                342,000 |                    12,700 |
| Eta           | yes            |   694,000 | 1,040,000 |                   458,000 |                289,000 |                     7,850 |
| Mustache      | no             |   618,000 |   606,000 |                   146,000 |                194,000 |                     5,790 |
| Goatee        | no             |   604,000 | 1,070,000 |                   173,000 |                179,000 |                     4,510 |
| LiquidJS      | no             |   408,000 |   654,000 |                   168,000 |                 87,000 |                     1,720 |
| Handlebars    | yes            |    42,900 |    95,500 |                    11,900 |                 17,300 |                     3,090 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 9.2 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.7 times as fast  | 8.5 times as fast  | 1.1 times as fast       | 1.2 times as fast    | 1.9 times as fast       |
| Goatee             | 4.3 times as fast  | 8.3 times as fast  | 2.9 times as fast       | 2.0 times as fast    | 3.4 times as fast       |
| Handlebars         | 60.2 times as fast | 92.7 times as fast | 42.4 times as fast      | 20.9 times as fast   | 4.9 times as fast       |
| LiquidJS           | 6.3 times as fast  | 13.5 times as fast | 3.0 times as fast       | 4.2 times as fast    | 8.9 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 7.0 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.2 times as fast  | 14.6 times as fast | 3.5 times as fast       | 1.9 times as fast    | 2.6 times as fast       |
| Tempura            | 3.6 times as fast  | 9.4 times as fast  | 1.2 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,540,000 | 8,230,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   607,000 |   964,000 |                   329,000 |                160,000 |                     4,880 |
| model-language     | no             |   345,000 | 1,260,000 |                   182,000 |                141,000 |                     4,530 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,440,000 | 8,100,000 |                   453,000 |                337,000 |                    14,700 |
| Tempura       | yes            |   693,000 |   906,000 |                   409,000 |                324,000 |                    11,300 |
| Eta           | yes            |   637,000 |   931,000 |                   420,000 |                276,000 |                     7,510 |
| Mustache      | no             |   592,000 |   555,000 |                   133,000 |                183,000 |                     5,510 |
| Goatee        | no             |   560,000 | 1,000,000 |                   159,000 |                171,000 |                     4,250 |
| LiquidJS      | no             |   372,000 |   590,000 |                   153,000 |                 83,800 |                     1,680 |
| Handlebars    | yes            |    36,900 |    85,300 |                    10,900 |                 15,800 |                     2,930 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,270,000 | 7,310,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   542,000 |   882,000 |                   284,000 |                143,000 |                     3,930 |
| model-language     | no             |   329,000 | 1,170,000 |                   171,000 |                132,000 |                     4,310 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,800,000 |   32,900,000 |                 5,790,000 |              1,430,000 |                    16,500 |
| **Wordbrace, built**  | in the build   |   11,300,000 |   25,400,000 |                 5,890,000 |              1,620,000 |                    18,300 |
| Hand-written function | no engine      |   14,900,000 |   44,100,000 |                11,500,000 |              3,690,000 |                    43,400 |
| Mustache              | no             |    4,170,000 |    8,050,000 |                 1,550,000 |                509,000 |                     6,080 |
| LiquidJS              | no             |      878,000 |    1,810,000 |                   542,000 |                 99,600 |                     1,150 |
| Goatee                | no             |      750,000 |    1,480,000 |                   270,000 |                213,000 |                     3,590 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 13.3 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.4 times as fast  | 22.2 times as fast | 21.5 times as fast      | 6.7 times as fast    | 4.6 times as fast       |
| LiquidJS                            | 12.3 times as fast  | 18.2 times as fast | 10.7 times as fast      | 14.4 times as fast   | 14.3 times as fast      |
| micromustache                       | not compared        | 1.4 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.6 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 2.6 times as fast   | 4.1 times as fast  | 3.7 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | slower: 0.77 times | no clear difference     | 1.1 times as fast    | 1.1 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,300,000 | 23,100,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,180,000 |  9,190,000 |                 4,120,000 |                687,000 |                     7,810 |
| @huggingface/jinja | no             |  2,290,000 |  2,470,000 |                 1,860,000 |                289,000 |                     3,600 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,300,000 |   28,700,000 |                 5,350,000 |              1,310,000 |                    15,400 |
| **Wordbrace, built**  | in the build   |   10,700,000 |   22,900,000 |                 5,550,000 |              1,510,000 |                    17,000 |
| Hand-written function | no engine      |   14,400,000 |   40,200,000 |                10,600,000 |              3,450,000 |                    40,400 |
| Mustache              | no             |    4,100,000 |    7,930,000 |                 1,530,000 |                492,000 |                     5,850 |
| LiquidJS              | no             |      864,000 |    1,670,000 |                   530,000 |                 96,700 |                     1,120 |
| Goatee                | no             |      733,000 |    1,350,000 |                   262,000 |                203,000 |                     3,320 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,100,000 | 21,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,510,000 |  8,090,000 |                 3,670,000 |                670,000 |                     7,470 |
| @huggingface/jinja | no             |  2,250,000 |  2,410,000 |                 1,760,000 |                262,000 |                     3,180 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,830,000 |    8,800,000 |                   417,000 |                306,000 |                    15,400 |
| Goatee        | no             |      738,000 |    1,450,000 |                   271,000 |                209,000 |                     3,550 |
| Mustache      | no             |      557,000 |      568,000 |                   129,000 |                181,000 |                     5,890 |
| LiquidJS      | no             |      272,000 |      402,000 |                   117,000 |                 62,300 |                     1,120 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 5.2 times as fast  | 6.1 times as fast  | 1.5 times as fast       | 1.5 times as fast    | 4.3 times as fast       |
| LiquidJS           | 14.1 times as fast | 21.9 times as fast | 3.6 times as fast       | 4.9 times as fast    | 13.7 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 5.9 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.9 times as fast  | 15.5 times as fast | 3.2 times as fast       | 1.7 times as fast    | 2.6 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,710,000 | 8,080,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   826,000 | 1,300,000 |                   415,000 |                176,000 |                     3,530 |
| model-language     | no             |   427,000 | 1,480,000 |                   231,000 |                184,000 |                     7,500 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,500,000 |    7,820,000 |                   378,000 |                279,000 |                    14,400 |
| Goatee        | no             |      700,000 |    1,420,000 |                   254,000 |                197,000 |                     3,320 |
| Mustache      | no             |      534,000 |      524,000 |                   123,000 |                166,000 |                     5,590 |
| LiquidJS      | no             |      259,000 |      374,000 |                   112,000 |                 60,200 |                     1,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,340,000 | 7,900,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   750,000 | 1,190,000 |                   374,000 |                159,000 |                     3,150 |
| model-language     | no             |   395,000 | 1,350,000 |                   203,000 |                169,000 |                     7,230 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    6,160,000 |   21,400,000 |                 4,680,000 |              1,110,000 |                    11,700 |
| **Wordbrace, built** | in the build   |    5,350,000 |   20,100,000 |                 5,050,000 |              1,010,000 |                    11,600 |
| Mustache             | no             |    2,860,000 |    5,610,000 |                 1,480,000 |                510,000 |                     6,280 |
| LiquidJS             | no             |    1,030,000 |    1,920,000 |                   656,000 |                107,000 |                     1,190 |
| Goatee               | no             |      478,000 |    1,140,000 |                   193,000 |                166,000 |                     3,290 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 8.8 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 12.9 times as fast  | 18.8 times as fast  | 24.3 times as fast      | 6.7 times as fast    | 3.6 times as fast       |
| LiquidJS                            | 6.0 times as fast   | 11.2 times as fast  | 7.1 times as fast       | 10.4 times as fast   | 9.8 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 4.2 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.2 times as fast   | 3.8 times as fast   | 3.2 times as fast       | 2.2 times as fast    | 1.9 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 12,000,000 | 23,700,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  3,620,000 |  5,120,000 |                 2,180,000 |                295,000 |                     3,470 |
| @huggingface/jinja | no             |  1,960,000 |  2,420,000 |                 1,900,000 |                389,000 |                     5,540 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,280,000 |    6,130,000 |                   399,000 |                343,000 |                    11,300 |
| Mustache      | no             |      533,000 |      545,000 |                   158,000 |                200,000 |                     6,020 |
| Goatee        | no             |      502,000 |    1,150,000 |                   194,000 |                167,000 |                     3,290 |
| LiquidJS      | no             |      340,000 |      548,000 |                   158,000 |                 74,700 |                     1,160 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 7.2 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.5 times as fast | 5.3 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.4 times as fast       |
| LiquidJS           | 6.7 times as fast | 11.2 times as fast | 2.5 times as fast       | 4.6 times as fast    | 9.7 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.3 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.3 times as fast | 11.3 times as fast | 2.5 times as fast       | 1.7 times as fast    | 1.9 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,140,000 | 8,090,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   597,000 |   855,000 |                   323,000 |                195,000 |                     5,400 |
| model-language     | no             |   473,000 | 1,430,000 |                   254,000 |                150,000 |                     3,440 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  459,000 |          428,000 |    363,000 |            344,000 |                      |                        |
| LiquidJS       |   88,900 |           86,000 |     72,400 |             69,600 | 5.2 times as fast    | 5.0 times as fast      |
| model-language |  139,000 |          133,000 |    156,000 |            144,000 | 3.3 times as fast    | 2.3 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 1,890,000 |        1,840,000 |  2,030,000 |          2,000,000 |                      |                        |
| LiquidJS      | 1,080,000 |        1,050,000 |    867,000 |            814,000 | 1.7 times as fast    | 2.3 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              61.9 |                             1.4 |
| Tempura            |              66.1 |                             2.2 |
| Eta                |              69.5 |                             7.2 |
| Mustache           |              71.2 |                             6.8 |
| model-language     |              72.6 |                             2.4 |
| Handlebars         |              76.3 |                            31.3 |
| Goatee             |              79.2 |                             0.6 |
| @huggingface/jinja |              82.0 |                             2.5 |
| LiquidJS           |              96.9 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.2 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.50 | 3.89 to 4.98           |
| **Wordbrace, built** |         2.94 | 2.67 to 3.31           |
| micromustache        |         2.93 | 2.60 to 3.73           |
| Tempura              |         3.16 | 2.95 to 3.78           |
| Mustache             |         3.27 | 2.89 to 3.84           |
| Goatee               |         3.56 | 3.23 to 4.35           |
| model-language       |         3.86 | 3.33 to 4.54           |
| Eta                  |         4.23 | 3.96 to 4.81           |
| @huggingface/jinja   |         4.78 | 4.25 to 5.46           |
| Handlebars           |         7.94 | 7.65 to 8.39           |
| LiquidJS             |        10.62 | 10.18 to 11.41         |
| _No engine_          |         1.49 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    16.6 |           48.5 |
| **Wordbrace, built**, without the templates |                     3.9 |            9.4 |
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
