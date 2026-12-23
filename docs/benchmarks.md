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
| **Wordbrace**         | no             | 11,200,000 | 33,300,000 |                 7,070,000 |              1,590,000 |                    18,200 |
| **Wordbrace, built**  | in the build   | 13,700,000 | 37,200,000 |                 7,970,000 |              1,540,000 |                    16,400 |
| Hand-written function | no engine      | 15,700,000 | 26,100,000 |                12,300,000 |              2,210,000 |                    26,500 |
| Tempura               | yes            |  8,430,000 | 31,500,000 |                 6,510,000 |              1,170,000 |                    14,600 |
| Eta                   | yes            |  5,170,000 | 28,500,000 |                 4,540,000 |                840,000 |                     9,460 |
| Mustache              | no             |  3,410,000 |  6,370,000 |                 1,730,000 |                491,000 |                     5,990 |
| Handlebars            | yes            |  2,710,000 |  5,280,000 |                 1,800,000 |                493,000 |                     6,480 |
| LiquidJS              | no             |  1,530,000 |  2,670,000 |                   912,000 |                150,000 |                     1,770 |
| Goatee                | no             |    630,000 |  1,080,000 |                   171,000 |                182,000 |                     4,540 |

| Wordbrace against                   | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared       | 12.1 times as fast | not compared            | not compared         | not compared            |
| Eta                                 | 2.2 times as fast  | 1.2 times as fast  | 1.6 times as fast       | 1.9 times as fast    | 1.9 times as fast       |
| Goatee                              | 17.8 times as fast | 30.7 times as fast | 41.5 times as fast      | 8.7 times as fast    | 4.0 times as fast       |
| Handlebars                          | 4.1 times as fast  | 6.3 times as fast  | 3.9 times as fast       | 3.2 times as fast    | 2.8 times as fast       |
| LiquidJS                            | 7.3 times as fast  | 12.5 times as fast | 7.8 times as fast       | 10.6 times as fast   | 10.3 times as fast      |
| micromustache                       | not compared       | 1.4 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared       | 5.2 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast  | 5.2 times as fast  | 4.1 times as fast       | 3.2 times as fast    | 3.0 times as fast       |
| Tempura                             | 1.3 times as fast  | 1.1 times as fast  | no clear difference     | 1.4 times as fast    | 1.2 times as fast       |
| Wordbrace, built, against Wordbrace | 1.2 times as fast  | 1.1 times as fast  | 1.1 times as fast       | no clear difference  | slower: 0.90 times      |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,300,000 | 24,600,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  5,170,000 |  6,360,000 |                 2,430,000 |                390,000 |                     4,690 |
| @huggingface/jinja | no             |  2,440,000 |  2,760,000 |                 1,970,000 |                325,000 |                     4,960 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             | 10,600,000 | 31,400,000 |                 6,700,000 |              1,530,000 |                    17,700 |
| **Wordbrace, built**  | in the build   | 12,800,000 | 32,700,000 |                 7,620,000 |              1,490,000 |                    15,700 |
| Hand-written function | no engine      | 15,000,000 | 24,700,000 |                11,500,000 |              2,080,000 |                    25,000 |
| Tempura               | yes            |  7,800,000 | 30,200,000 |                 5,960,000 |              1,120,000 |                    13,400 |
| Eta                   | yes            |  5,050,000 | 26,600,000 |                 4,320,000 |                816,000 |                     9,190 |
| Mustache              | no             |  3,270,000 |  6,040,000 |                 1,670,000 |                478,000 |                     5,770 |
| Handlebars            | yes            |  2,520,000 |  5,070,000 |                 1,690,000 |                469,000 |                     6,280 |
| LiquidJS              | no             |  1,420,000 |  2,530,000 |                   883,000 |                145,000 |                     1,720 |
| Goatee                | no             |    569,000 |    989,000 |                   162,000 |                178,000 |                     4,380 |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 15,000,000 | 23,200,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,840,000 |  5,820,000 |                 2,330,000 |                377,000 |                     4,540 |
| @huggingface/jinja | no             |  2,260,000 |  2,520,000 |                 1,770,000 |                292,000 |                     4,540 |

### First use

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,460,000 | 8,490,000 |                   501,000 |                341,000 |                    15,400 |
| Tempura       | yes            |   723,000 |   944,000 |                   434,000 |                345,000 |                    12,700 |
| Eta           | yes            |   689,000 | 1,050,000 |                   456,000 |                283,000 |                     7,960 |
| Mustache      | no             |   623,000 |   603,000 |                   149,000 |                194,000 |                     5,810 |
| Goatee        | no             |   603,000 | 1,070,000 |                   169,000 |                175,000 |                     4,490 |
| LiquidJS      | no             |   406,000 |   661,000 |                   160,000 |                 87,100 |                     1,720 |
| Handlebars    | yes            |    40,900 |    95,300 |                    12,000 |                 17,200 |                     3,090 |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 8.5 times as fast  | not compared            | not compared         | not compared            |
| Eta                | 3.6 times as fast  | 8.1 times as fast  | no clear difference     | 1.2 times as fast    | 1.9 times as fast       |
| Goatee             | 4.1 times as fast  | 8.0 times as fast  | 3.0 times as fast       | 2.0 times as fast    | 3.4 times as fast       |
| Handlebars         | 60.2 times as fast | 89.1 times as fast | 41.8 times as fast      | 19.9 times as fast   | 5.0 times as fast       |
| LiquidJS           | 6.1 times as fast  | 12.9 times as fast | 3.1 times as fast       | 3.9 times as fast    | 8.9 times as fast       |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 6.6 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 4.0 times as fast  | 14.1 times as fast | 3.4 times as fast       | 1.8 times as fast    | 2.6 times as fast       |
| Tempura            | 3.4 times as fast  | 9.0 times as fast  | 1.2 times as fast       | no clear difference  | 1.2 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,540,000 | 8,330,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   592,000 | 1,000,000 |                   320,000 |                159,000 |                     4,780 |
| model-language     | no             |   346,000 | 1,290,000 |                   180,000 |                137,000 |                     4,520 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 2,340,000 | 7,970,000 |                   475,000 |                326,000 |                    14,600 |
| Tempura       | yes            |   688,000 |   912,000 |                   413,000 |                327,000 |                    11,400 |
| Eta           | yes            |   619,000 |   964,000 |                   424,000 |                274,000 |                     7,600 |
| Mustache      | no             |   595,000 |   559,000 |                   139,000 |                186,000 |                     5,590 |
| Goatee        | no             |   554,000 | 1,010,000 |                   160,000 |                172,000 |                     4,330 |
| LiquidJS      | no             |   364,000 |   623,000 |                   153,000 |                 83,900 |                     1,680 |
| Handlebars    | yes            |    36,200 |    89,000 |                    10,900 |                 16,400 |                     2,940 |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,290,000 | 7,280,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   533,000 |   904,000 |                   288,000 |                140,000 |                     4,180 |
| model-language     | no             |   324,000 | 1,210,000 |                   173,000 |                132,000 |                     4,350 |

## In a compiled program

### Repeated use

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,800,000 |   34,500,000 |                 5,980,000 |              1,430,000 |                    16,300 |
| **Wordbrace, built**  | in the build   |   11,300,000 |   26,600,000 |                 6,110,000 |              1,550,000 |                    17,600 |
| Hand-written function | no engine      |   15,000,000 |   45,600,000 |                11,900,000 |              3,710,000 |                    43,300 |
| Mustache              | no             |    3,310,000 |    5,660,000 |                 1,510,000 |                498,000 |                     5,890 |
| LiquidJS              | no             |      889,000 |    1,820,000 |                   547,000 |                 98,800 |                     1,170 |
| Goatee                | no             |      755,000 |    1,480,000 |                   272,000 |                210,000 |                     3,510 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 14.0 times as fast | not compared            | not compared         | not compared            |
| Goatee                              | 14.3 times as fast  | 23.3 times as fast | 22.0 times as fast      | 6.8 times as fast    | 4.6 times as fast       |
| LiquidJS                            | 12.1 times as fast  | 18.9 times as fast | 10.9 times as fast      | 14.4 times as fast   | 14.0 times as fast      |
| micromustache                       | not compared        | 1.5 times as fast  | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 4.0 times as fast  | not compared            | not compared         | not compared            |
| Mustache                            | 3.3 times as fast   | 6.1 times as fast  | 4.0 times as fast       | 2.9 times as fast    | 2.8 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | slower: 0.77 times | no clear difference     | 1.1 times as fast    | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,600,000 | 23,300,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,810,000 |  8,660,000 |                 4,210,000 |                671,000 |                     7,950 |
| @huggingface/jinja | no             |  2,270,000 |  2,470,000 |                 1,840,000 |                280,000 |                     3,420 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine                | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| --------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**         | no             |   10,200,000 |   31,800,000 |                 5,460,000 |              1,300,000 |                    15,600 |
| **Wordbrace, built**  | in the build   |   10,800,000 |   24,100,000 |                 5,570,000 |              1,420,000 |                    16,300 |
| Hand-written function | no engine      |   14,200,000 |   43,700,000 |                10,600,000 |              3,420,000 |                    40,900 |
| Mustache              | no             |    3,230,000 |    5,580,000 |                 1,470,000 |                486,000 |                     5,660 |
| LiquidJS              | no             |      871,000 |    1,700,000 |                   535,000 |                 95,300 |                     1,130 |
| Goatee                | no             |      701,000 |    1,400,000 |                   252,000 |                193,000 |                     3,210 |
| Eta                   | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars            | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura               | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,400,000 | 22,300,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  6,610,000 |  8,320,000 |                 3,830,000 |                660,000 |                     7,520 |
| @huggingface/jinja | no             |  2,230,000 |  2,420,000 |                 1,800,000 |                256,000 |                     3,210 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,370,000 |    7,560,000 |                   405,000 |                310,000 |                    15,300 |
| Goatee        | no             |      739,000 |    1,490,000 |                   272,000 |                210,000 |                     3,590 |
| Mustache      | no             |      508,000 |      490,000 |                   128,000 |                185,000 |                     5,740 |
| LiquidJS      | no             |      268,000 |      413,000 |                   118,000 |                 63,100 |                     1,140 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared       | 6.3 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.6 times as fast  | 5.1 times as fast  | 1.5 times as fast       | 1.5 times as fast    | 4.3 times as fast       |
| LiquidJS           | 12.6 times as fast | 18.3 times as fast | 3.4 times as fast       | 4.9 times as fast    | 13.4 times as fast      |
| micromustache      | not compared       | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared       | 5.6 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 6.6 times as fast  | 15.4 times as fast | 3.2 times as fast       | 1.7 times as fast    | 2.7 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,480,000 | 8,190,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   801,000 | 1,200,000 |                   408,000 |                179,000 |                     3,310 |
| model-language     | no             |   402,000 | 1,350,000 |                   216,000 |                179,000 |                     7,520 |

The median of all blocks, where the tables above have the fastest tenth:

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    3,290,000 |    7,370,000 |                   396,000 |                283,000 |                    14,700 |
| Goatee        | no             |      688,000 |    1,370,000 |                   249,000 |                194,000 |                     3,220 |
| Mustache      | no             |      470,000 |      479,000 |                   122,000 |                169,000 |                     5,310 |
| LiquidJS      | no             |      247,000 |      382,000 |                   113,000 |                 60,500 |                     1,110 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 5,360,000 | 7,920,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   735,000 | 1,180,000 |                   376,000 |                162,000 |                     3,130 |
| model-language     | no             |   382,000 | 1,250,000 |                   209,000 |                174,000 |                     7,160 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine               | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| -------------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace**        | no             |    6,040,000 |   21,700,000 |                 4,700,000 |              1,150,000 |                    11,500 |
| **Wordbrace, built** | in the build   |    5,230,000 |   19,200,000 |                 5,050,000 |              1,020,000 |                    11,400 |
| Mustache             | no             |    2,860,000 |    5,500,000 |                 1,450,000 |                507,000 |                     6,520 |
| LiquidJS             | no             |    1,100,000 |    1,880,000 |                   662,000 |                108,000 |                     1,210 |
| Goatee               | no             |      491,000 |    1,120,000 |                   196,000 |                166,000 |                     3,280 |
| Eta                  | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura              | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against                   | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------------------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja                  | not compared        | 9.3 times as fast   | not compared            | not compared         | not compared            |
| Goatee                              | 12.3 times as fast  | 19.3 times as fast  | 24.0 times as fast      | 6.9 times as fast    | 3.5 times as fast       |
| LiquidJS                            | 5.5 times as fast   | 11.5 times as fast  | 7.1 times as fast       | 10.6 times as fast   | 9.6 times as fast       |
| micromustache                       | not compared        | no clear difference | not compared            | not compared         | not compared            |
| model-language                      | not compared        | 3.2 times as fast   | not compared            | not compared         | not compared            |
| Mustache                            | 2.1 times as fast   | 3.9 times as fast   | 3.2 times as fast       | 2.3 times as fast    | 1.8 times as fast       |
| Wordbrace, built, against Wordbrace | no clear difference | no clear difference | no clear difference     | no clear difference  | no clear difference     |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 11,200,000 | 23,200,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,250,000 |  6,690,000 |                 2,190,000 |                289,000 |                     3,520 |
| @huggingface/jinja | no             |  1,770,000 |  2,340,000 |                 1,960,000 |                397,000 |                     5,500 |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    2,100,000 |    5,840,000 |                   392,000 |                341,000 |                    11,100 |
| Mustache      | no             |      536,000 |      551,000 |                   161,000 |                203,000 |                     6,070 |
| Goatee        | no             |      499,000 |    1,120,000 |                   194,000 |                167,000 |                     3,380 |
| LiquidJS      | no             |      334,000 |      543,000 |                   159,000 |                 74,500 |                     1,180 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against  | Title             | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ------------------ | ----------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| @huggingface/jinja | not compared      | 6.7 times as fast  | not compared            | not compared         | not compared            |
| Goatee             | 4.2 times as fast | 5.2 times as fast  | 2.0 times as fast       | 2.0 times as fast    | 3.3 times as fast       |
| LiquidJS           | 6.3 times as fast | 10.8 times as fast | 2.5 times as fast       | 4.6 times as fast    | 9.4 times as fast       |
| micromustache      | not compared      | not compared       | not compared            | not compared         | not compared            |
| model-language     | not compared      | 4.1 times as fast  | not compared            | not compared         | not compared            |
| Mustache           | 3.9 times as fast | 10.6 times as fast | 2.4 times as fast       | 1.7 times as fast    | 1.8 times as fast       |

These engines do not escape HTML. They do less work for the same template, so they are compared only for the link, which has no HTML:

| Engine             | Generates code |   Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | --------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 3,300,000 | 8,450,000 |             not supported |          not supported |             not supported |
| @huggingface/jinja | no             |   569,000 |   872,000 |                   323,000 |                197,000 |                     5,400 |
| model-language     | no             |   471,000 | 1,440,000 |                   256,000 |                151,000 |                     3,480 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted. Templates are read and checked before that, except where first use is measured.

## The same text again

The e-mail with a condition, read from its text each time, as when a program gets it from a database for every e-mail.
Wordbrace and Mustache remember the text and read it once. In all other tests this is turned off in Wordbrace.

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 4,420,000 |        4,270,000 |  4,380,000 |          4,170,000 |                      |                        |
| Goatee        |   165,000 |          160,000 |    264,000 |            241,000 | 26.8 times as fast   | 16.6 times as fast     |
| LiquidJS      |   156,000 |          152,000 |    119,000 |            110,000 | 28.3 times as fast   | 36.7 times as fast     |
| Mustache      | 1,550,000 |        1,520,000 |  1,420,000 |          1,390,000 | 2.8 times as fast    | 3.1 times as fast      |

## Checking names

One e-mail with a condition and a list is checked against its names. What they find is not the same. Wordbrace reports
unknown names everywhere, wrong kinds, formats and choices, and values that no HTML may have at their place.
model-language reports unknown names, but not those of list items. LiquidJS lists the names, and they are compared
here; it does not list the names of list items.

| Engine         | In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| -------------- | -------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace**  |  461,000 |          442,000 |    349,000 |            339,000 |                      |                        |
| LiquidJS       |   89,100 |           86,400 |     71,700 |             65,900 | 5.2 times as fast    | 4.9 times as fast      |
| model-language |  140,000 |          135,000 |    151,000 |            140,000 | 3.3 times as fast    | 2.3 times as fast      |

## A date

"2027-01-05" is written as "January 5, 2027", with a template that was read before. The other engines have no format
for dates.

| Engine        |   In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | ---------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 12,300,000 |       11,800,000 | 14,900,000 |         14,700,000 |                      |                        |
| LiquidJS      |  1,110,000 |        1,100,000 |    868,000 |            793,000 | 11.0 times as fast   | 17.2 times as fast     |

Wordbrace remembers the days that it wrote, up to 1,000 for each format, and this is the same day every time. It
never remembers a time. Here 20,000 of them take turns, such as "2027-01-05T10:00:00.000Z":

| Engine        |  In Bun ↑ | In Bun, median ↑ | Compiled ↑ | Compiled, median ↑ | Wordbrace is, in Bun | Wordbrace is, compiled |
| ------------- | --------: | ---------------: | ---------: | -----------------: | -------------------- | ---------------------- |
| **Wordbrace** | 3,260,000 |        3,190,000 |  3,380,000 |          3,340,000 |                      |                        |
| LiquidJS      |   991,000 |          973,000 |    797,000 |            722,000 | 3.3 times as fast    | 4.2 times as fast      |

## Memory

Each engine is loaded alone. Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              62.3 |                             1.5 |
| Tempura            |              64.9 |                             2.2 |
| Eta                |              68.8 |                             7.2 |
| Mustache           |              70.8 |                             6.8 |
| model-language     |              72.0 |                             2.4 |
| Handlebars         |              76.0 |                            31.3 |
| Goatee             |              79.5 |                             0.6 |
| @huggingface/jinja |              81.7 |                             2.5 |
| LiquidJS           |              96.8 |                             6.8 |
| micromustache      |     not supported |                   not supported |
| _No rendering_     |              31.3 |                                 |

## Start

A new Bun process that loads the engine from a bundle, reads one title, renders it and checks the text. In the order of the median. "No engine" is an empty file.

| Engine               | Median, ms ↓ | Fastest to slowest, ms |
| -------------------- | -----------: | ---------------------- |
| **Wordbrace**        |         4.58 | 4.00 to 5.24           |
| **Wordbrace, built** |         2.98 | 2.61 to 3.34           |
| micromustache        |         2.89 | 2.57 to 3.43           |
| Tempura              |         3.11 | 2.95 to 3.83           |
| Mustache             |         3.16 | 2.81 to 3.74           |
| Goatee               |         3.54 | 3.21 to 4.00           |
| model-language       |         3.84 | 3.50 to 4.47           |
| Eta                  |         4.36 | 3.94 to 5.12           |
| @huggingface/jinja   |         4.59 | 4.29 to 5.13           |
| Handlebars           |         7.76 | 7.50 to 8.38           |
| LiquidJS             |        10.53 | 10.04 to 11.20         |
| _No engine_          |         1.45 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine                                      | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------------------------------- | ----------------------: | -------------: |
| **Wordbrace**                               |                    17.3 |           50.4 |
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
