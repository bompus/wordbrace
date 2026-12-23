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
| **Wordbrace**         | no             | 11,000,000 | 32,500,000 |                 6,880,000 |              1,550,000 |                    18,000 |
| **Wordbrace, built**  | in the build   | 13,500,000 | 36,100,000 |                 7,890,000 |              1,510,000 |                    16,100 |
| Hand-written function | no engine      | 15,800,000 | 25,000,000 |                12,400,000 |              2,160,000 |                    26,000 |
| Tempura               | yes            |  8,250,000 | 30,300,000 |                 6,400,000 |              1,150,000 |                    14,400 |
| Eta                   | yes            |  5,100,000 | 27,000,000 |                 4,480,000 |                832,000 |                     9,430 |
| Mustache              | no             |  3,330,000 |  6,130,000 |                 1,710,000 |                482,000 |                     5,850 |
| Handlebars            | yes            |  2,740,000 |  4,820,000 |                 1,760,000 |                480,000 |                     6,410 |
| LiquidJS              | no             |  1,520,000 |  2,590,000 |                   896,000 |                144,000 |                     1,730 |
| Goatee                | no             |    621,000 |  1,040,000 |                   166,000 |                180,000 |                     4,400 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 12.1 times as fast | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.5 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 17.8 times as fast | 31.2 times as fast | 41.3 times as fast      | 8.6 times as fast    | 4.1 times as fast       |
| Handlebars                          | 4.0 times as fast  | 6.7 times as fast  | 3.9 times as fast       | 3.2 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.3 times as fast  | 12.5 times as fast | 7.7 times as fast       | 10.7 times as fast   | 10.4 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.3 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.3 times as fast  | 4.0 times as fast       | 3.2 times as fast    | 3.1 times as fast       |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | no clear difference     | 1.3 times as fast    | 1.2 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | 1.1 times as fast  | 1.1 times as fast       | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,300,000 | 23,800,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,300,000 |  6,150,000 |                 2,390,000 |                382,000 |                     4,630 |
| @huggingface/jinja | no             |  2,400,000 |  2,690,000 |                 1,970,000 |                319,000 |                     4,930 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,600,000 | 31,100,000 |                 6,490,000 |              1,510,000 |                    17,400 |
| **Wordbrace, built**  | in the build   | 12,900,000 | 31,500,000 |                 7,620,000 |              1,470,000 |                    14,900 |
| Hand-written function | no engine      | 14,800,000 | 23,800,000 |                11,600,000 |              1,960,000 |                    23,900 |
| Tempura               | yes            |  7,580,000 | 28,800,000 |                 5,860,000 |              1,110,000 |                    12,900 |
| Eta                   | yes            |  4,970,000 | 24,200,000 |                 4,290,000 |                813,000 |                     9,180 |
| Mustache              | no             |  3,230,000 |  5,830,000 |                 1,650,000 |                467,000 |                     5,680 |
| Handlebars            | yes            |  2,360,000 |  4,330,000 |                 1,570,000 |                465,000 |                     6,250 |
| LiquidJS              | no             |  1,450,000 |  2,460,000 |                   871,000 |                141,000 |                     1,690 |
| Goatee                | no             |    576,000 |    942,000 |                   160,000 |                175,000 |                     4,200 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 14,600,000 | 21,700,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,770,000 |  5,550,000 |                 2,290,000 |                373,000 |                     4,440 |
| @huggingface/jinja | no             |  2,160,000 |  2,300,000 |                 1,750,000 |                281,000 |                     4,260 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,390,000 | 8,450,000 |                   498,000 |                340,000 |                    15,200 |
| Tempura       | yes            |   691,000 |   921,000 |                   430,000 |                338,000 |                    12,700 |
| Eta           | yes            |   654,000 | 1,010,000 |                   443,000 |                279,000 |                     7,880 |
| Mustache      | no             |   587,000 |   588,000 |                   148,000 |                189,000 |                     5,740 |
| Goatee        | no             |   568,000 | 1,040,000 |                   168,000 |                175,000 |                     4,470 |
| LiquidJS      | no             |   396,000 |   650,000 |                   166,000 |                 87,500 |                     1,700 |
| Handlebars    | yes            |    39,600 |    92,400 |                    11,800 |                 17,100 |                     3,080 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 8.6 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.7 times as fast  | 8.4 times as fast  | no clear difference     | 1.2 times as fast    | 1.9 times as fast       |
| Goatee             | 4.2 times as fast  | 8.1 times as fast  | 3.0 times as fast       | 1.9 times as fast    | 3.4 times as fast       |
| Handlebars         | 60.3 times as fast | 91.4 times as fast | 42.1 times as fast      | 19.9 times as fast   | 4.9 times as fast       |
| LiquidJS           | 6.0 times as fast  | 13.0 times as fast | 3.0 times as fast       | 3.9 times as fast    | 8.9 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.1 times as fast  | 14.4 times as fast | 3.4 times as fast       | 1.8 times as fast    | 2.6 times as fast       |
| Tempura            | 3.5 times as fast  | 9.2 times as fast  | no clear difference     | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,370,000 | 8,210,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   571,000 |   980,000 |                   323,000 |                158,000 |                     4,750 |
| model-language     | no             |   334,000 | 1,250,000 |                   184,000 |                135,000 |                     4,480 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,200,000 | 7,950,000 |                   470,000 |                323,000 |                    14,500 |
| Tempura       | yes            |   646,000 |   891,000 |                   411,000 |                315,000 |                    11,200 |
| Eta           | yes            |   603,000 |   943,000 |                   418,000 |                265,000 |                     7,490 |
| Mustache      | no             |   562,000 |   548,000 |                   139,000 |                180,000 |                     5,480 |
| Goatee        | no             |   520,000 |   994,000 |                   158,000 |                167,000 |                     4,230 |
| LiquidJS      | no             |   332,000 |   591,000 |                   158,000 |                 82,300 |                     1,640 |
| Handlebars    | yes            |    32,300 |    85,800 |                    10,900 |                 15,800 |                     2,920 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,160,000 | 7,310,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   481,000 |   823,000 |                   295,000 |                147,000 |                     4,030 |
| model-language     | no             |   291,000 | 1,190,000 |                   172,000 |                129,000 |                     4,300 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,800,000 |   33,700,000 |                 5,910,000 |              1,370,000 |                    16,000 |
| **Wordbrace, built**  | in the build   |   11,400,000 |   26,600,000 |                 6,300,000 |              1,550,000 |                    18,100 |
| Hand-written function | no engine      |   14,700,000 |   45,000,000 |                11,500,000 |              3,510,000 |                    43,500 |
| Mustache              | no             |    3,320,000 |    5,560,000 |                 1,510,000 |                481,000 |                     5,890 |
| LiquidJS              | no             |      901,000 |    1,840,000 |                   550,000 |                 98,300 |                     1,170 |
| Goatee                | no             |      743,000 |    1,460,000 |                   271,000 |                207,000 |                     3,580 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 13.6 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.5 times as fast | 23.1 times as fast | 21.8 times as fast      | 6.6 times as fast    | 4.5 times as fast       |
| LiquidJS                            | 11.9 times as fast | 18.3 times as fast | 10.7 times as fast      | 13.9 times as fast   | 13.6 times as fast      |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 4.0 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.2 times as fast  | 6.1 times as fast  | 3.9 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | 1.1 times as fast  | slower: 0.79 times | no clear difference     | 1.1 times as fast    | 1.1 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,700,000 | 22,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,720,000 |  8,510,000 |                 4,120,000 |                655,000 |                     7,940 |
| @huggingface/jinja | no             |  2,300,000 |  2,480,000 |                 1,830,000 |                270,000 |                     3,560 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |    9,880,000 |   29,800,000 |                 5,340,000 |              1,230,000 |                    15,600 |
| **Wordbrace, built**  | in the build   |   10,500,000 |   23,600,000 |                 5,650,000 |              1,430,000 |                    16,700 |
| Hand-written function | no engine      |   13,800,000 |   43,200,000 |                10,500,000 |              3,300,000 |                    41,100 |
| Mustache              | no             |    3,240,000 |    5,450,000 |                 1,460,000 |                469,000 |                     5,700 |
| LiquidJS              | no             |      877,000 |    1,700,000 |                   539,000 |                 95,500 |                     1,130 |
| Goatee                | no             |      705,000 |    1,360,000 |                   249,000 |                191,000 |                     3,240 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,300,000 | 22,100,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,600,000 |  8,060,000 |                 3,790,000 |                632,000 |                     7,550 |
| @huggingface/jinja | no             |  2,240,000 |  2,420,000 |                 1,800,000 |                254,000 |                     3,190 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,430,000 |    7,800,000 |                   401,000 |                307,000 |                    15,100 |
| Goatee        | no             |      736,000 |    1,460,000 |                   267,000 |                210,000 |                     3,550 |
| Mustache      | no             |      519,000 |      488,000 |                   125,000 |                176,000 |                     5,660 |
| LiquidJS      | no             |      266,000 |      415,000 |                   115,000 |                 63,500 |                     1,140 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.3 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.7 times as fast  | 5.3 times as fast  | 1.5 times as fast       | 1.5 times as fast    | 4.3 times as fast       |
| LiquidJS           | 12.9 times as fast | 18.8 times as fast | 3.5 times as fast       | 4.8 times as fast    | 13.2 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 5.5 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.6 times as fast  | 16.0 times as fast | 3.2 times as fast       | 1.7 times as fast    | 2.7 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,440,000 | 8,310,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   809,000 | 1,240,000 |                   409,000 |                177,000 |                     3,470 |
| model-language     | no             |   418,000 | 1,420,000 |                   214,000 |                179,000 |                     7,460 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,280,000 |    7,460,000 |                   391,000 |                281,000 |                    14,300 |
| Goatee        | no             |      677,000 |    1,340,000 |                   251,000 |                192,000 |                     3,200 |
| Mustache      | no             |      470,000 |      476,000 |                   120,000 |                163,000 |                     5,320 |
| LiquidJS      | no             |      246,000 |      383,000 |                   108,000 |                 59,400 |                     1,100 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,320,000 | 7,970,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   744,000 | 1,210,000 |                   374,000 |                160,000 |                     3,090 |
| model-language     | no             |   397,000 | 1,390,000 |                   208,000 |                170,000 |                     7,130 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    5,860,000 |   20,800,000 |                 4,660,000 |              1,120,000 |                    11,600 |
| **Wordbrace, built** | in the build   |    5,350,000 |   20,300,000 |                 5,080,000 |                996,000 |                    11,600 |
| Mustache             | no             |    2,660,000 |    5,120,000 |                 1,380,000 |                500,000 |                     6,260 |
| LiquidJS             | no             |    1,040,000 |    1,860,000 |                   647,000 |                106,000 |                     1,200 |
| Goatee               | no             |      492,000 |    1,100,000 |                   191,000 |                162,000 |                     3,250 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 8.7 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 11.9 times as fast  | 18.9 times as fast  | 24.5 times as fast      | 7.0 times as fast    | 3.6 times as fast       |
| LiquidJS                            | 5.6 times as fast   | 11.2 times as fast  | 7.2 times as fast       | 10.6 times as fast   | 9.7 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.0 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.2 times as fast   | 4.1 times as fast   | 3.4 times as fast       | 2.2 times as fast    | 1.9 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | slower: 0.89 times   | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 10,300,000 | 23,200,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  3,680,000 |  6,930,000 |                 2,210,000 |                289,000 |                     3,480 |
| @huggingface/jinja | no             |  1,890,000 |  2,390,000 |                 1,880,000 |                385,000 |                     5,360 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,100,000 |    5,930,000 |                   397,000 |                335,000 |                    11,000 |
| Mustache      | no             |      524,000 |      554,000 |                   155,000 |                197,000 |                     5,850 |
| Goatee        | no             |      497,000 |    1,110,000 |                   191,000 |                160,000 |                     3,260 |
| LiquidJS      | no             |      327,000 |      541,000 |                   155,000 |                 72,500 |                     1,150 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 6.5 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.2 times as fast | 5.4 times as fast  | 2.1 times as fast       | 2.1 times as fast    | 3.4 times as fast       |
| LiquidJS           | 6.4 times as fast | 11.0 times as fast | 2.6 times as fast       | 4.6 times as fast    | 9.5 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.0 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.0 times as fast | 10.7 times as fast | 2.6 times as fast       | 1.7 times as fast    | 1.9 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,310,000 | 8,580,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   590,000 |   906,000 |                   323,000 |                194,000 |                     5,430 |
| model-language     | no             |   471,000 | 1,470,000 |                   249,000 |                148,000 |                     3,410 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,330,000 |        4,220,000 |  4,320,000 |          4,020,000 |                      |                        |
| Goatee        |   163,000 |          159,000 |    261,000 |            238,000 | 26.6 times as fast   | 16.6 times as fast     |
| LiquidJS      |   155,000 |          150,000 |    120,000 |            111,000 | 28.0 times as fast   | 36.0 times as fast     |
| Mustache      | 1,520,000 |        1,490,000 |  1,390,000 |          1,350,000 | 2.9 times as fast    | 3.1 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  459,000 |          435,000 |    356,000 |            343,000 |                      |                        |
| LiquidJS       |   88,300 |           85,500 |     71,700 |             66,100 | 5.2 times as fast    | 5.0 times as fast      |
| model-language |  144,000 |          138,000 |    151,000 |            143,000 | 3.2 times as fast    | 2.4 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,200,000 |       11,700,000 | 14,800,000 |         14,500,000 |                      |                        |
| LiquidJS      |  1,100,000 |        1,070,000 |    857,000 |            786,000 | 11.1 times as fast   | 17.3 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,260,000 |        3,190,000 |  3,360,000 |          3,330,000 |                      |                        |
| LiquidJS      |   982,000 |          960,000 |    799,000 |            723,000 | 3.3 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              61.9 |                             1.4 |
| Tempura            |              64.8 |                             2.2 |
| Eta                |              67.9 |                             7.2 |
| model-language     |              72.3 |                             2.4 |
| Mustache           |              72.7 |                             6.8 |
| Handlebars         |              75.7 |                            31.3 |
| Goatee             |              78.9 |                             0.6 |
| @huggingface/jinja |              82.1 |                             2.5 |
| LiquidJS           |              96.7 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.2 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.59 | 4.10 to 4.96           |
| **Wordbrace, built** |         2.96 | 2.61 to 3.46           |
| micromustache        |         2.92 | 2.54 to 3.34           |
| Tempura              |         3.09 | 2.89 to 3.88           |
| Mustache             |         3.27 | 2.78 to 3.87           |
| Goatee               |         3.47 | 3.04 to 4.10           |
| model-language       |         3.85 | 3.53 to 4.27           |
| Eta                  |         4.20 | 3.84 to 4.67           |
| @huggingface/jinja   |         4.59 | 4.18 to 5.25           |
| Handlebars           |         7.84 | 7.58 to 8.48           |
| LiquidJS             |        10.46 | 10.06 to 11.35         |
| _No engine_          |         1.47 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    17.4 |           50.6 |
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
