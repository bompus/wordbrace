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
| **Wordbrace**         | no             | 10,900,000 | 32,800,000 |                 6,830,000 |              1,570,000 |                    17,800 |
| **Wordbrace, built**  | in the build   | 13,300,000 | 35,800,000 |                10,500,000 |              2,020,000 |                    22,400 |
| Hand-written function | no engine      | 15,300,000 | 25,400,000 |                11,900,000 |              2,150,000 |                    25,800 |
| Tempura               | yes            |  7,990,000 | 30,600,000 |                 6,250,000 |              1,120,000 |                    14,100 |
| Eta                   | yes            |  5,010,000 | 27,600,000 |                 4,330,000 |                826,000 |                     9,420 |
| Mustache              | no             |  3,310,000 |  6,190,000 |                 1,680,000 |                485,000 |                     5,870 |
| Handlebars            | yes            |  2,680,000 |  5,040,000 |                 1,740,000 |                487,000 |                     6,410 |
| LiquidJS              | no             |  1,470,000 |  2,610,000 |                   890,000 |                146,000 |                     1,730 |
| Goatee                | no             |    601,000 |  1,070,000 |                   164,000 |                184,000 |                     4,400 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 12.1 times as fast | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 18.2 times as fast | 30.7 times as fast | 41.6 times as fast      | 8.6 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.1 times as fast  | 6.5 times as fast  | 3.9 times as fast       | 3.2 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.4 times as fast  | 12.5 times as fast | 7.7 times as fast       | 10.8 times as fast   | 10.3 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.3 times as fast  | 4.1 times as fast       | 3.2 times as fast    | 3.0 times as fast       |
| Tempura                             | 1.4 times as fast  | 1.1 times as fast  | 1.1 times as fast       | 1.4 times as fast    | 1.3 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | 1.1 times as fast  | 1.5 times as fast       | 1.3 times as fast    | 1.3 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 15,700,000 | 24,000,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,180,000 |  6,280,000 |                 2,390,000 |                384,000 |                     4,560 |
| @huggingface/jinja | no             |  2,200,000 |  2,710,000 |                 1,920,000 |                326,000 |                     4,880 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,400,000 | 31,400,000 |                 6,470,000 |              1,490,000 |                    17,200 |
| **Wordbrace, built**  | in the build   | 12,600,000 | 31,800,000 |                10,100,000 |              1,920,000 |                    20,800 |
| Hand-written function | no engine      | 14,400,000 | 24,100,000 |                11,300,000 |              2,070,000 |                    24,200 |
| Tempura               | yes            |  6,920,000 | 28,700,000 |                 5,730,000 |              1,090,000 |                    13,000 |
| Eta                   | yes            |  4,880,000 | 25,000,000 |                 4,130,000 |                800,000 |                     9,160 |
| Mustache              | no             |  3,190,000 |  5,820,000 |                 1,640,000 |                467,000 |                     5,680 |
| Handlebars            | yes            |  2,310,000 |  4,460,000 |                 1,510,000 |                476,000 |                     6,220 |
| LiquidJS              | no             |  1,420,000 |  2,490,000 |                   867,000 |                143,000 |                     1,690 |
| Goatee                | no             |    538,000 |    949,000 |                   155,000 |                178,000 |                     4,220 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 13,600,000 | 21,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,420,000 |  5,850,000 |                 2,290,000 |                374,000 |                     4,420 |
| @huggingface/jinja | no             |  2,050,000 |  2,370,000 |                 1,680,000 |                290,000 |                     4,280 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,400,000 | 8,250,000 |                   498,000 |                341,000 |                    15,200 |
| Tempura       | yes            |   698,000 |   917,000 |                   425,000 |                332,000 |                    12,200 |
| Eta           | yes            |   679,000 | 1,000,000 |                   432,000 |                278,000 |                     7,770 |
| Mustache      | no             |   598,000 |   577,000 |                   144,000 |                188,000 |                     5,720 |
| Goatee        | no             |   571,000 | 1,030,000 |                   164,000 |                174,000 |                     4,440 |
| LiquidJS      | no             |   389,000 |   636,000 |                   164,000 |                 85,800 |                     1,690 |
| Handlebars    | yes            |    39,300 |    91,700 |                    11,400 |                 17,100 |                     3,080 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 8.6 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.5 times as fast  | 8.2 times as fast  | no clear difference     | 1.2 times as fast    | 2.0 times as fast       |
| Goatee             | 4.2 times as fast  | 8.0 times as fast  | 3.0 times as fast       | 2.0 times as fast    | 3.4 times as fast       |
| Handlebars         | 61.2 times as fast | 89.9 times as fast | 43.8 times as fast      | 19.9 times as fast   | 4.9 times as fast       |
| LiquidJS           | 6.2 times as fast  | 13.0 times as fast | 3.0 times as fast       | 4.0 times as fast    | 9.0 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.0 times as fast  | 14.3 times as fast | 3.5 times as fast       | 1.8 times as fast    | 2.7 times as fast       |
| Tempura            | 3.4 times as fast  | 9.0 times as fast  | 1.2 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,360,000 | 7,920,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   560,000 |   955,000 |                   321,000 |                161,000 |                     4,680 |
| model-language     | no             |   333,000 | 1,240,000 |                   177,000 |                135,000 |                     4,420 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,260,000 | 7,680,000 |                   443,000 |                324,000 |                    14,300 |
| Tempura       | yes            |   650,000 |   861,000 |                   391,000 |                314,000 |                    11,100 |
| Eta           | yes            |   601,000 |   908,000 |                   400,000 |                265,000 |                     7,420 |
| Mustache      | no             |   570,000 |   546,000 |                   129,000 |                182,000 |                     5,470 |
| Goatee        | no             |   524,000 |   991,000 |                   151,000 |                167,000 |                     4,190 |
| LiquidJS      | no             |   350,000 |   602,000 |                   149,000 |                 83,200 |                     1,650 |
| Handlebars    | yes            |    33,200 |    83,400 |                    10,300 |                 16,100 |                     2,890 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,990,000 | 6,690,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   481,000 |   815,000 |                   280,000 |                149,000 |                     4,080 |
| model-language     | no             |   305,000 | 1,180,000 |                   167,000 |                129,000 |                     4,290 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,300,000 |   33,700,000 |                 5,760,000 |              1,360,000 |                    15,800 |
| **Wordbrace, built**  | in the build   |   12,100,000 |   27,000,000 |                 9,400,000 |              2,940,000 |                    36,000 |
| Hand-written function | no engine      |   14,300,000 |   44,500,000 |                11,500,000 |              3,470,000 |                    43,200 |
| Mustache              | no             |    3,280,000 |    5,550,000 |                 1,500,000 |                483,000 |                     5,780 |
| LiquidJS              | no             |      854,000 |    1,800,000 |                   514,000 |                 91,200 |                     1,060 |
| Goatee                | no             |      740,000 |    1,460,000 |                   269,000 |                211,000 |                     3,550 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 13.8 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.0 times as fast | 23.0 times as fast | 21.4 times as fast      | 6.5 times as fast    | 4.4 times as fast       |
| LiquidJS                            | 12.1 times as fast | 18.7 times as fast | 11.2 times as fast      | 15.0 times as fast   | 14.8 times as fast      |
| micromustache                       | not compared       | 1.5 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 4.1 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.2 times as fast  | 6.1 times as fast  | 3.8 times as fast       | 2.8 times as fast    | 2.7 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | slower: 0.80 times | 1.6 times as fast       | 2.2 times as fast    | 2.3 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,400,000 | 22,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,600,000 |  8,260,000 |                 4,040,000 |                661,000 |                     7,810 |
| @huggingface/jinja | no             |  2,250,000 |  2,440,000 |                 1,790,000 |                274,000 |                     3,500 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |    9,610,000 |   30,500,000 |                 5,230,000 |              1,250,000 |                    15,200 |
| **Wordbrace, built**  | in the build   |   11,000,000 |   24,100,000 |                 8,710,000 |              2,780,000 |                    34,300 |
| Hand-written function | no engine      |   13,200,000 |   41,700,000 |                10,500,000 |              3,210,000 |                    40,000 |
| Mustache              | no             |    3,230,000 |    5,410,000 |                 1,470,000 |                472,000 |                     5,570 |
| LiquidJS              | no             |      831,000 |    1,670,000 |                   499,000 |                 88,700 |                     1,040 |
| Goatee                | no             |      684,000 |    1,360,000 |                   250,000 |                203,000 |                     3,220 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,100,000 | 22,100,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,420,000 |  8,120,000 |                 3,680,000 |                640,000 |                     7,410 |
| @huggingface/jinja | no             |  2,200,000 |  2,400,000 |                 1,750,000 |                253,000 |                     3,070 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,550,000 |    7,420,000 |                   419,000 |                304,000 |                    14,700 |
| Goatee        | no             |      731,000 |    1,470,000 |                   273,000 |                206,000 |                     3,530 |
| Mustache      | no             |      506,000 |      476,000 |                   128,000 |                174,000 |                     5,560 |
| LiquidJS      | no             |      263,000 |      415,000 |                   119,000 |                 60,300 |                     1,040 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.1 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.9 times as fast  | 5.1 times as fast  | 1.5 times as fast       | 1.5 times as fast    | 4.2 times as fast       |
| LiquidJS           | 13.5 times as fast | 17.9 times as fast | 3.5 times as fast       | 5.0 times as fast    | 14.1 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 5.5 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 7.0 times as fast  | 15.6 times as fast | 3.3 times as fast       | 1.7 times as fast    | 2.6 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,690,000 | 8,280,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   822,000 | 1,220,000 |                   424,000 |                171,000 |                     3,450 |
| model-language     | no             |   399,000 | 1,340,000 |                   218,000 |                176,000 |                     7,440 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,360,000 |    7,260,000 |                   405,000 |                275,000 |                    13,800 |
| Goatee        | no             |      714,000 |    1,380,000 |                   251,000 |                190,000 |                     3,160 |
| Mustache      | no             |      469,000 |      458,000 |                   120,000 |                158,000 |                     5,270 |
| LiquidJS      | no             |      249,000 |      384,000 |                   114,000 |                 58,500 |                     1,020 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,280,000 | 8,000,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   758,000 | 1,180,000 |                   385,000 |                155,000 |                     3,040 |
| model-language     | no             |   359,000 | 1,220,000 |                   207,000 |                162,000 |                     6,940 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    5,770,000 |   19,900,000 |                 4,690,000 |              1,180,000 |                    11,600 |
| **Wordbrace, built** | in the build   |    5,470,000 |   19,300,000 |                 5,620,000 |              1,280,000 |                    14,400 |
| Mustache             | no             |    2,810,000 |    5,500,000 |                 1,580,000 |                522,000 |                     6,200 |
| LiquidJS             | no             |    1,060,000 |    1,900,000 |                   650,000 |                105,000 |                     1,160 |
| Goatee               | no             |      506,000 |    1,090,000 |                   192,000 |                160,000 |                     3,270 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 8.6 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 11.4 times as fast  | 18.3 times as fast  | 24.4 times as fast      | 7.3 times as fast    | 3.5 times as fast       |
| LiquidJS                            | 5.4 times as fast   | 10.5 times as fast  | 7.2 times as fast       | 11.2 times as fast   | 9.9 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.8 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.1 times as fast   | 3.6 times as fast   | 3.0 times as fast       | 2.3 times as fast    | 1.9 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 11,000,000 | 23,300,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,230,000 |  5,220,000 |                 2,240,000 |                289,000 |                     3,420 |
| @huggingface/jinja | no             |  1,980,000 |  2,310,000 |                 1,920,000 |                388,000 |                     5,460 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,180,000 |    5,630,000 |                   390,000 |                348,000 |                    11,000 |
| Mustache      | no             |      534,000 |      551,000 |                   155,000 |                201,000 |                     6,090 |
| Goatee        | no             |      506,000 |    1,190,000 |                   189,000 |                161,000 |                     3,260 |
| LiquidJS      | no             |      340,000 |      552,000 |                   157,000 |                 72,100 |                     1,140 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 6.4 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.3 times as fast | 4.7 times as fast  | 2.1 times as fast       | 2.2 times as fast    | 3.4 times as fast       |
| LiquidJS           | 6.4 times as fast | 10.2 times as fast | 2.5 times as fast       | 4.8 times as fast    | 9.6 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 3.7 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.1 times as fast | 10.2 times as fast | 2.5 times as fast       | 1.7 times as fast    | 1.8 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 2,750,000 | 8,200,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   591,000 |   877,000 |                   331,000 |                195,000 |                     5,400 |
| model-language     | no             |   479,000 | 1,510,000 |                   250,000 |                150,000 |                     3,370 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,190,000 |        4,030,000 |  4,150,000 |          3,900,000 |                      |                        |
| Goatee        |   156,000 |          150,000 |    260,000 |            238,000 | 26.8 times as fast   | 15.9 times as fast     |
| LiquidJS      |   147,000 |          141,000 |    118,000 |            112,000 | 28.5 times as fast   | 35.2 times as fast     |
| Mustache      | 1,450,000 |        1,410,000 |  1,380,000 |          1,340,000 | 2.9 times as fast    | 3.0 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  451,000 |          433,000 |    345,000 |            333,000 |                      |                        |
| LiquidJS       |   87,000 |           84,000 |     69,700 |             65,200 | 5.2 times as fast    | 5.0 times as fast      |
| model-language |  141,000 |          136,000 |    142,000 |            134,000 | 3.2 times as fast    | 2.4 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,100,000 |       11,500,000 | 14,200,000 |         13,900,000 |                      |                        |
| LiquidJS      |  1,090,000 |        1,060,000 |    850,000 |            779,000 | 11.1 times as fast   | 16.7 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,230,000 |        3,180,000 |  3,370,000 |          3,310,000 |                      |                        |
| LiquidJS      |   952,000 |          931,000 |    826,000 |            743,000 | 3.4 times as fast    | 4.1 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.5 |                             1.4 |
| Tempura            |              64.5 |                             2.2 |
| Eta                |              68.9 |                             7.2 |
| Mustache           |              72.0 |                             6.8 |
| model-language     |              72.1 |                             2.4 |
| Handlebars         |              75.7 |                            31.3 |
| Goatee             |              78.9 |                             0.6 |
| @huggingface/jinja |              81.9 |                             2.5 |
| LiquidJS           |              99.3 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.2 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.50 | 4.11 to 5.37           |
| **Wordbrace, built** |         3.00 | 2.75 to 3.42           |
| micromustache        |         2.92 | 2.69 to 3.83           |
| Mustache             |         3.09 | 2.86 to 3.70           |
| Tempura              |         3.17 | 2.89 to 3.96           |
| Goatee               |         3.57 | 3.09 to 7.20           |
| model-language       |         3.89 | 3.59 to 4.47           |
| Eta                  |         4.21 | 3.86 to 4.90           |
| @huggingface/jinja   |         4.62 | 4.35 to 5.15           |
| Handlebars           |         7.96 | 7.56 to 9.03           |
| LiquidJS             |        10.68 | 10.15 to 11.68         |
| _No engine_          |         1.50 |                        |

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
