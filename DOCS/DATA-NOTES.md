# Data notes

## Licence

Government Open Data License - India (GODL), https://www.data.gov.in/Godl. Reuse needs attribution.
Source: Ministry of Road Transport and Highways tables on data.gov.in, saved 19/12/2026.

## The 2023 trap

55 data.gov.in tables titled as road accident data ending in 2023 hold prison and custody figures
(checked 19/12/2026). Example: `c6888ef8`, "Time of Occurance during 2023", has capital-punishment
columns. No table is used because of its title: `ingest/guard.js` checks columns, row count and totals.
2023 yearly totals and national causes come from the 2021-2024 and 2020-2024 tables and are correct.

## Cleaning rules

1. `"0"`, `"0.0"`, `"0.00"` are 0. `"NA"` and empty are `null`, never 0. Other text stops the build.
2. `Total` rows become the `india` row for states; for cities they are checked and not published.
3. Rank, share, per-vehicle and per-km columns of the state tables are dropped.
4. The `CAGR 2014/2024` row of the history table is skipped. Missing years are not filled.
5. `Orissa` is published as `Odisha`.
6. Dadra and Nagar Haveli and Daman and Diu are one place. 2019 adds the two counts and has no rate;
   later tables already hold the merged figure in the `Dadra and Nagar Haveli` row.
7. Ladakh is `null` for 2019 and 2020, when its figures sat inside Jammu and Kashmir.
8. Rates are published as given (two decimals for 2019-2020, one from 2021).

## Tables

| ID | Title | Updated | Rows | SHA-256 |
|---|---|---|---|---|
| `74624e5e-c174-4bfa-a25d-36ea3f580727` | State/UT-wise Number of Road Accidents in India from 2021 to 2024 | 2026-06-29T11:55:55Z | 37 | `cc07fc3875364cb91782365eac38048fb772dfd0ae031282bb975426e3cffb7f` |
| `339d86c9-a893-41fa-a4a3-d91954db9335` | State/UT-wise Details of Road Accidents in India from 2019 to 2022 | 2026-07-13T11:06:30Z | 38 | `85fae603c7f0465eb5cc39dc29206a6755a5b3bd00c31dc1058a107aad2e71ac` |
| `c3af8cc2-5861-46fd-9a28-2e2075402ca6` | State/UT-wise Number of Persons Killed in Road Accidents in India from 2021 to 2024 | 2026-06-29T11:56:18Z | 37 | `f0017acbe1cd53b2c54a619a92aaced9ef1b5191f8bdae7d0766fd4678db5d6e` |
| `901b281b-e46c-4f39-bd6a-dab7bab3cd5d` | State/UT-wise Details of Persons Killed in Road Accidents in India from 2019 to 2022 | 2026-07-13T11:07:38Z | 38 | `a3a8785e7f330530ef896508396ca7398c94b6153bd66db96b6f6a4c5efc5d33` |
| `69e505c6-bcb4-40ac-b7f4-7f114ed3e586` | State/UT-wise Number of Persons Injured in Road Accidents in India from 2021 to 2024 | 2026-06-29T11:56:41Z | 37 | `fab93d0b19b56c2c5e0038912b4cac390417b4e6826b1919db9b7fc098a0700d` |
| `30a0416f-4586-4277-b3b0-7961ab42bb6e` | State/UT-wise Details of Persons Injured in Road Accidents in India from 2019 to 2022 | 2026-07-13T11:06:53Z | 38 | `a9584721b6fb50764b7d641deb6882ea585d1b687991dc10a51a5fb06316e3ec` |
| `913fd0c6-35f2-43be-acee-9240f677226a` | State/UT-wise Number of Fatal Road Accidents from 2021 to 2024 | 2026-06-29T11:57:04Z | 37 | `2d7463ebec0e1cae5e98d7266144346db21d355d9be4ae7e58e92c6b75d844d7` |
| `0ee425a5-874d-432b-a7f0-e760dfb57eb7` | State/UT-wise Total Number of Fatal Road Accidents from 2019 to 2022 | 2026-07-13T11:08:01Z | 38 | `55b75fa94cb817de4d35412dae09989a08b6c8d4004c548c2cc38bbe29f864bc` |
| `f30aa4cc-ddb4-4abf-bb2c-5399282b7c75` | State/UT-wise Total Number of Accidents, Persons Killed and Injured during 2022 | 2026-07-13T11:17:36Z | 38 | `48c7a634520b4d2b6d778d98d155f772f04eb1a807c2a4d01b44ae7602736efa` |
| `8a001cde-58bc-4a28-80a0-c820d031ebf5` | State/UT-wise Number of Accidents, Persons Killed and Injured during 2024 | 2026-06-29T12:13:47Z | 37 | `95e26682b7125928fb04a37b1c7418c3d4cfe15066f4a4b604cb86b04001183d` |
| `d3615e1a-89fe-41a7-98a5-e8551a7e89c9` | State/UT-wise Number of Road Accidents as per the Time of Occurance during 2022 | 2026-07-13T11:16:51Z | 38 | `d5be5da7215d61c24903949c0251c4b0bd8f2ef0184530adc9f282a47d67fc2b` |
| `ecb10f27-f907-4606-a2b1-b794a008a75d` | State/UT-wise Road Accidents as per the Time of Occurrence during 2024 | 2026-06-29T12:14:09Z | 37 | `ce5428e2a3068cc38e57c243145d17d7e2aa744b25f7e3676db6281bf00fe669` |
| `e0536c97-151d-42df-aa8d-ce48003686fe` | State/UT-wise Number of Accidents Classified According to Type of Traffic Violations during 2022 | 2026-07-13T11:19:53Z | 38 | `c774e6c47934f6a832c1d74ab12b761065a4c28e20ca90f18a8b07e279ce8c3b` |
| `01be1cb1-da82-403e-ae88-6c8d19b127e5` | Million Plus City-wise Number of Accidents Classified According to Type of Traffic Violations in Million Plus Cities during 2022 | 2026-07-13T11:28:50Z | 51 | `2ea9dc598bcfab71398b96dd024455647c8d69abe8a8eb82914708eba7b893ca` |
| `7f52805f-cc13-4c44-a533-5979c3f6b15b` | Million Plus City-wise Accidents Classified According to Type of Traffic Rule Violations during 2024 | 2026-06-29T12:15:44Z | 51 | `382df3d90dfe40c3fb4e597742d1b44d9abb30845ce0e1128f370957349998e5` |
| `b3876679-66c6-4fcc-a7fa-23fc127e9367` | State/UT-wise Number of Male and Female Persons Killed in Road Accidents of Road User during 2022 | 2026-07-13T11:22:06Z | 38 | `2f7f5ce1e495fd8df84fc84a7f84e0a3105e8cd052d0a37d8311b891e567d4f0` |
| `36e74fef-d8d6-4a29-aa29-6202b1968627` | State/UT-wise Male and Female Killed in Road Accidents in terms of Road User Categories during 2024 | 2026-06-29T12:06:58Z | 37 | `5e5ded9aa4593620515a67060e9f01a6ea42bb5083b0aaaef1552ab37c8e11a6` |
| `27e9ad91-94a7-4e52-a06b-9faaef3cbfba` | Category-wise Number of Road Accidents and Fatalities due to Traffic Rule Violations from 2020 to 2024 | 2026-10-14T20:09:26Z | 7 | `4d21e099d16d6d3a24fa18416031414f5e963842e26d5fb62f9dc5ee0a541627` |
| `1414414c-bab9-4fbd-afdb-294ec5ad9b80` | Year-wise Details of Road Accidents, Persons Killed and Injured from 1970 to 2024 | 2026-06-29T11:55:31Z | 34 | `0da26e4d3242ef3eea0a4612cf310e13ebe7453968466d290c6f62b305d6fe10` |

## Spot check of the running API, 22/12/2026

Values no test covers, read from the API and then from the saved source file. All five match.

| Value | API | Source table |
|---|---|---|
| Chennai 2022, mobile phone use: accidents, killed | 0, 0 | `01be1cb1`: 0, 0 |
| Goa May 2022: accidents, killed, total injured | 323, 36, 94 | `f30aa4cc`: 323, 36, 94 |
| Bihar 2022, 00-03 hours: accidents | 433 | `d3615e1a`: 433 |
| Kerala 2024, buses: male, female, total | 27, 19, 46 | `36e74fef`: 27, 19, 46 |
| India 1995: accidents, killed, injured | 351999, 70781, 323200 | `1414414c`: 351999, 70781, 323200 |
