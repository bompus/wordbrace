# Benchmarks

Written by `bench/report.ts` from `bench/results/latest.json`; do not change it by hand.
[The rules](benchmark-rules.md) say what is measured and what counts as faster.

Measured on 2026-12-23 with Bun 1.5.0 on Intel(R) Core(TM) Ultra 7 270K Plus. Versions: @huggingface/jinja 0.5.13, eta 4.6.1, goatee 2.0.2, handlebars 4.7.10, liquidjs 10.31.1, micromustache 8.0.3, model-language 1.1.0, mustache 4.2.0, tempura 1.0.1, tinybench 6.2.6, workerd 1.20261217.1.

Speeds are renders per second, one at a time, and the middle of 3 runs. A higher number is better. Wordbrace comes
first; the others are in the order of the first column. An engine that generates code cannot run a stored template
where that is forbidden, such as in Cloudflare Workers, and shows "does not run" there. Wordbrace has its limits
on, and at first use it also checks every name; the others do not check names.

## In Bun

### Repeated use

| Engine        | Generates code |   Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | --------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 6,810,000 |  8,750,000 |                 4,750,000 |                911,000 |                    10,600 |
| Tempura       | yes            | 8,020,000 | 30,100,000 |                 6,250,000 |              1,140,000 |                    14,400 |
| Eta           | yes            | 5,020,000 | 28,600,000 |                 4,330,000 |                825,000 |                     9,200 |
| Mustache      | no             | 3,410,000 |  6,290,000 |                 1,650,000 |                466,000 |                     5,660 |
| Handlebars    | yes            | 2,490,000 |  5,070,000 |                 1,700,000 |                477,000 |                     6,460 |
| LiquidJS      | no             | 1,650,000 |  3,670,000 |                   934,000 |                149,000 |                     1,740 |
| Goatee        | no             |   596,000 |  1,050,000 |                   162,000 |                179,000 |                     4,480 |

| Wordbrace against | Title              | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------- | ------------------ | ------------------ | ----------------------- | -------------------- | ----------------------- |
| Eta               | 1.4 times as fast  | slower: 0.31 times | 1.1 times as fast       | 1.1 times as fast    | 1.1 times as fast       |
| Goatee            | 11.4 times as fast | 8.3 times as fast  | 29.2 times as fast      | 5.1 times as fast    | 2.4 times as fast       |
| Handlebars        | 2.7 times as fast  | 1.7 times as fast  | 2.8 times as fast       | 1.9 times as fast    | 1.6 times as fast       |
| LiquidJS          | 4.1 times as fast  | 2.4 times as fast  | 5.1 times as fast       | 6.1 times as fast    | 6.1 times as fast       |
| Mustache          | 2.0 times as fast  | 1.4 times as fast  | 2.9 times as fast       | 2.0 times as fast    | 1.9 times as fast       |
| Tempura           | slower: 0.85 times | slower: 0.29 times | slower: 0.76 times      | slower: 0.80 times   | slower: 0.73 times      |

### First use

| Engine        | Generates code | Title ↑ |    Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | ------: | --------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             | 646,000 | 1,190,000 |                   256,000 |                198,000 |                     9,810 |
| Tempura       | yes            | 714,000 |   906,000 |                   416,000 |                323,000 |                    12,400 |
| Eta           | yes            | 669,000 |   977,000 |                   436,000 |                268,000 |                     7,650 |
| Mustache      | no             | 628,000 |   624,000 |                   156,000 |                184,000 |                     5,510 |
| Goatee        | no             | 598,000 |   984,000 |                   167,000 |                168,000 |                     4,420 |
| LiquidJS      | no             | 440,000 |   850,000 |                   180,000 |                 85,200 |                     1,700 |
| Handlebars    | yes            |  41,300 |    87,300 |                    11,400 |                 15,500 |                     2,990 |

| Wordbrace against | Title               | Link               | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------- | ------------------- | ------------------ | ----------------------- | -------------------- | ----------------------- |
| Eta               | no clear difference | 1.2 times as fast  | slower: 0.59 times      | slower: 0.74 times   | 1.3 times as fast       |
| Goatee            | 1.1 times as fast   | 1.2 times as fast  | 1.5 times as fast       | 1.2 times as fast    | 2.2 times as fast       |
| Handlebars        | 15.6 times as fast  | 13.6 times as fast | 22.5 times as fast      | 12.7 times as fast   | 3.3 times as fast       |
| LiquidJS          | 1.5 times as fast   | 1.4 times as fast  | 1.4 times as fast       | 2.3 times as fast    | 5.8 times as fast       |
| Mustache          | no clear difference | 1.9 times as fast  | 1.6 times as fast       | 1.1 times as fast    | 1.8 times as fast       |
| Tempura           | slower: 0.90 times  | 1.3 times as fast  | slower: 0.61 times      | slower: 0.61 times   | slower: 0.79 times      |

### Engines that do not escape HTML

They do less work for the same template, so they are not compared with the others. Repeated use:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 16,200,000 | 24,900,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,290,000 |  6,390,000 |                 2,360,000 |                380,000 |                     4,610 |
| @huggingface/jinja | no             |  2,290,000 |  2,780,000 |                 1,890,000 |                322,000 |                     4,940 |

## In a compiled program

### Repeated use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    6,210,000 |    9,620,000 |                 4,160,000 |                766,000 |                     9,140 |
| Mustache      | no             |    4,760,000 |    8,250,000 |                 1,630,000 |                550,000 |                     6,230 |
| LiquidJS      | no             |      906,000 |    1,940,000 |                   541,000 |                102,000 |                     1,170 |
| Goatee        | no             |      736,000 |    1,390,000 |                   250,000 |                185,000 |                     2,920 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against | Title             | Link              | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------- | ----------------- | ----------------- | ----------------------- | -------------------- | ----------------------- |
| Goatee            | 8.4 times as fast | 6.9 times as fast | 16.6 times as fast      | 4.1 times as fast    | 3.1 times as fast       |
| LiquidJS          | 6.9 times as fast | 5.0 times as fast | 7.7 times as fast       | 7.5 times as fast    | 7.8 times as fast       |
| Mustache          | 1.3 times as fast | 1.2 times as fast | 2.5 times as fast       | 1.4 times as fast    | 1.5 times as fast       |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |      732,000 |    1,340,000 |                   300,000 |                223,000 |                     8,440 |
| Goatee        | no             |      726,000 |    1,380,000 |                   250,000 |                179,000 |                     2,920 |
| Mustache      | no             |      554,000 |      534,000 |                   124,000 |                184,000 |                     5,930 |
| LiquidJS      | no             |      280,000 |      542,000 |                   122,000 |                 65,700 |                     1,130 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| Goatee            | no clear difference | no clear difference | 1.2 times as fast       | 1.2 times as fast    | 2.9 times as fast       |
| LiquidJS          | 2.6 times as fast   | 2.5 times as fast   | 2.5 times as fast       | 3.4 times as fast    | 7.5 times as fast       |
| Mustache          | 1.3 times as fast   | 2.5 times as fast   | 2.4 times as fast       | 1.2 times as fast    | 1.4 times as fast       |

### Engines that do not escape HTML

They do less work for the same template, so they are not compared with the others. Repeated use:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 20,700,000 | 21,800,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  7,540,000 |  8,950,000 |                 4,160,000 |                634,000 |                     6,810 |
| @huggingface/jinja | no             |  2,900,000 |  3,190,000 |                 2,150,000 |                283,000 |                     3,380 |

The program was made with `bun build --compile --aot`, and may not make code from text.

## In a Worker

### Repeated use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |    4,530,000 |    7,130,000 |                 2,640,000 |                707,000 |                     7,510 |
| Mustache      | no             |    1,920,000 |    3,920,000 |                 1,380,000 |                494,000 |                     6,210 |
| LiquidJS      | no             |      874,000 |    1,550,000 |                   513,000 |                110,000 |                     1,210 |
| Goatee        | no             |      462,000 |      785,000 |                   188,000 |                161,000 |                     3,160 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against | Title             | Link              | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------- | ----------------- | ----------------- | ----------------------- | -------------------- | ----------------------- |
| Goatee            | 9.8 times as fast | 9.1 times as fast | 14.0 times as fast      | 4.4 times as fast    | 2.4 times as fast       |
| LiquidJS          | 5.2 times as fast | 4.6 times as fast | 5.1 times as fast       | 6.4 times as fast    | 6.2 times as fast       |
| Mustache          | 2.4 times as fast | 1.8 times as fast | 1.9 times as fast       | 1.4 times as fast    | 1.2 times as fast       |

### First use

| Engine        | Generates code |      Title ↑ |       Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------- | -------------- | -----------: | -----------: | ------------------------: | ---------------------: | ------------------------: |
| **Wordbrace** | no             |      528,000 |      808,000 |                   257,000 |                227,000 |                     7,440 |
| Mustache      | no             |      511,000 |      552,000 |                   160,000 |                205,000 |                     6,010 |
| Goatee        | no             |      480,000 |      901,000 |                   185,000 |                164,000 |                     3,170 |
| LiquidJS      | no             |      288,000 |      547,000 |                   144,000 |                 75,500 |                     1,200 |
| Eta           | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Handlebars    | yes            | does not run | does not run |              does not run |           does not run |              does not run |
| Tempura       | yes            | does not run | does not run |              does not run |           does not run |              does not run |

| Wordbrace against | Title               | Link                | E-mail with a condition | E-mail with 10 items | E-mail with 1,000 items |
| ----------------- | ------------------- | ------------------- | ----------------------- | -------------------- | ----------------------- |
| Goatee            | no clear difference | no clear difference | 1.4 times as fast       | 1.4 times as fast    | 2.3 times as fast       |
| LiquidJS          | 1.8 times as fast   | 1.5 times as fast   | 1.8 times as fast       | 3.0 times as fast    | 6.2 times as fast       |
| Mustache          | no clear difference | 1.5 times as fast   | 1.6 times as fast       | 1.1 times as fast    | 1.2 times as fast       |

### Engines that do not escape HTML

They do less work for the same template, so they are not compared with the others. Repeated use:

| Engine             | Generates code |    Title ↑ |     Link ↑ | E-mail with a condition ↑ | E-mail with 10 items ↑ | E-mail with 1,000 items ↑ |
| ------------------ | -------------- | ---------: | ---------: | ------------------------: | ---------------------: | ------------------------: |
| micromustache      | no             | 12,600,000 | 11,400,000 |             not supported |          not supported |             not supported |
| model-language     | no             |  4,510,000 |  6,380,000 |                 2,270,000 |                279,000 |                     3,390 |
| @huggingface/jinja | no             |  1,720,000 |  1,840,000 |                 1,520,000 |                368,000 |                     5,200 |

Measured with `workerd` on this computer. One request renders a template 1,000 times, or 20 times for 1,000 items; the
time of an empty request is subtracted.

## Memory

Peak memory is that of a Bun process that renders the e-mail with 1,000 items 2,000 times. The other column is the
memory that stays in use for 1,000 different templates that were read and used once.

| Engine             | Peak memory, MB ↓ | 1,000 different templates, MB ↓ |
| ------------------ | ----------------: | ------------------------------: |
| **Wordbrace**      |              86.0 |                             7.1 |
| Tempura            |              82.1 |                             2.2 |
| Eta                |              83.2 |                             7.2 |
| model-language     |              84.4 |                             2.4 |
| Mustache           |              86.7 |                             0.6 |
| Handlebars         |              87.8 |                            31.3 |
| Goatee             |              90.6 |                             0.6 |
| @huggingface/jinja |              93.7 |                             2.5 |
| LiquidJS           |             100.5 |                             6.8 |
| _No rendering_     |              69.8 |                                 |

## Start

A new Bun process that loads the engine and renders one title. In the order of the median.

| Engine        | Median, ms ↓ | Fastest to slowest, ms |
| ------------- | -----------: | ---------------------- |
| **Wordbrace** |         7.69 | 6.61 to 9.19           |
| Tempura       |         3.89 | 3.48 to 5.14           |
| Mustache      |         3.97 | 3.45 to 5.92           |
| Goatee        |         5.04 | 4.53 to 5.58           |
| Eta           |         5.12 | 4.62 to 6.01           |
| Handlebars    |        12.11 | 10.09 to 13.46         |
| LiquidJS      |        12.81 | 10.60 to 14.58         |
| _No engine_   |         3.01 |                        |

## Size

Everything that the package exports, built by `bun build` for a browser. In the order of the first column.

| Engine             | Minified and gzip, kB ↓ | Minified, kB ↓ |
| ------------------ | ----------------------: | -------------: |
| **Wordbrace**      |                    12.0 |           34.8 |
| micromustache      |                     2.2 |            5.7 |
| Tempura            |                     2.6 |            5.6 |
| Mustache           |                     2.8 |            6.8 |
| Goatee             |                     3.5 |            9.4 |
| Eta                |                     5.1 |           14.1 |
| model-language     |                     9.4 |           27.9 |
| @huggingface/jinja |                    15.3 |           55.3 |
| LiquidJS           |                    25.5 |           89.0 |
| Handlebars         |                    32.6 |          112.2 |

## Repeat it

```sh
cd bench
bun install --frozen-lockfile
bun run.ts
bun report.ts
```

It needs `oha` and `hyperfine`, and takes about 4 minutes.
