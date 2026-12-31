# Usta Gözü: Car and Home Listing Advisor

![Next.js 16](https://img.shields.io/badge/Next.js-16-black) ![React 19](https://img.shields.io/badge/React-19-149eca) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![License: MIT](https://img.shields.io/badge/License-MIT-green)

Usta Gözü is a web app I made for comparing car and home listings. You pick a listing, and it finds the most similar one and shows what you would get if you paid a bit more. The name means "the master's eye" in Turkish. Think of it like asking a mechanic you trust to take a look before you buy.

![Home page with the car/home choice and an example price comparison](docs/assets/home.png)

The interface is in Turkish. Most of the variable names and comments in the code are Turkish too. The demo listings are made up, so don't expect to find these cars and homes for sale.

## Features

- Search cars and homes by price, location, year, km, room count and more
- If a required field is empty, the app asks for it before searching
- If nothing is found, it tells you which filter to loosen and how many listings that would bring
- Finds the most similar listing and gives it a score out of 100
- "Add a bit more" option: looks for a better listing slightly above the price (10% by default, you can change it) and lists what you gain and lose
- Shows the prices on one ruler so you can see the difference quickly
- Diagram of painted and replaced parts for cars
- You can paste the text of a listing you found yourself, and the app splits it into form fields. Phone numbers and seller names are removed
- Favorites, dark theme and mobile layout
- If you add an API key, an AI model also writes a comment about the listing. Without a key, you see a summary calculated from the listing data

## Screenshots

| Search results | Listing detail with price ruler |
|---|---|
| ![Search results](docs/assets/results.png) | ![Listing detail](docs/assets/listing.png) |
| **Step-up option** | **Pasting a listing** |
| ![Step-up comparison](docs/assets/step-up.png) | ![Paste form](docs/assets/paste.png) |
| **API key prompt** | **Dark theme** |
| ![API key prompt](docs/assets/api-key-prompt.png) | ![Dark theme](docs/assets/home-dark.png) |

<p>
  <img src="docs/assets/mobile.png" alt="Listing detail on a phone" width="260">
  <img src="docs/assets/body-panels.png" alt="Diagram of painted and replaced body panels" width="560">
</p>

These are from the running app with the demo data.

## How to Run

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/CihanKahyaoglu/usta-gozu-listing-advisor.git
cd usta-gozu-listing-advisor
npm install
npm run dev
```

Then open <http://localhost:3000>. The demo data works without any settings.

On the first visit, the site asks for an AI API key. You can skip this. The key is only used for the AI comment and for splitting pasted text into fields. The similarity score and the suggestions are calculated by my own code, so they work without it.

Other commands:

- `npm run build` and `npm start`: production version
- `npm test`: runs the tests
- `npm run lint`: runs Biome
- `npm run tip`: type check
- `npm run veri`: regenerates the demo listings and drawings

If port 3000 is busy, use `npm run dev -- -p 3001`.

## Similarity Score

To find the most similar listing, the app compares two listings feature by feature. Each feature has a weight, and the weights add up to 100:

| Cars | Weight | Homes | Weight |
|---|---:|---|---:|
| Make, series, model | 35 | Province, district, neighborhood | 30 |
| Year | 15 | Net area | 20 |
| Mileage | 15 | Rooms | 15 |
| Price | 15 | Price | 15 |
| Fuel and transmission | 10 | Building age | 10 |
| Damage history | 10 | Other features | 10 |

If a listing doesn't mention something, the app doesn't guess it. It skips that feature and shares its weight between the others.

- A listing needs at least 50 points to be shown as the most similar one.
- The "add a bit more" option needs at least 40 points, a higher price that still fits the extra budget, and at least one real advantage.
- Cars with a severe damage record are never suggested as the "add a bit more" option.
- Homes for sale are not compared with homes for rent.

## Security Considerations

API keys are only used on the server. After you save a key, the code on the page can't read it. The server also checks the data it receives, limits its size and hides anything that looks like a key in the logs. I added security headers to the pages too.

If you want to put it online, keep these in mind:

- There is no login, so if you put your own key in `.env`, visitors can use it up to the request limits.
- The key in the browser cookie is not encrypted. Use HTTPS, and don't save your key on a shared computer.
- The limit per IP uses the `X-Forwarded-For` header, which can be faked. Run the site behind a proxy that sets it. The total limit works either way.
- The cache and limits are kept in memory. They reset when the server restarts and are not shared between servers.
- Listing pictures are loaded directly from the site they are on, so that site can see the visitor's IP.

To report a security problem, see [SECURITY.md](SECURITY.md).

## Notes

Things I could add later:

- English interface
- Automatic tests on GitHub and full browser tests
- An online demo
- Exporting and importing pasted listings
- Comparing more than three listings

## License

This project is under the [MIT License](LICENSE).

## Author

Cihan Kahyaoğlu, Computer Engineering student. [github.com/CihanKahyaoglu](https://github.com/CihanKahyaoglu)
