import Image from "next/image";
import { Suspense } from "react";
import DeleteDrinkButton from "./components/DeleteDrinkButton";
import NavigationBar from "./components/NavigationBar";

type Drink = {
  id: number | string;
  name: string;
  ingredients: string[];
  method: string;
  imageUrl: string | null;
};

type DrinksResult =
  | { drinks: Drink[]; error: null }
  | { drinks: null; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeDrinks(payload: unknown): Drink[] {
  const items = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.value)
      ? payload.value
      : null;

  if (!items) {
    throw new Error("The drinks API returned an unexpected response.");
  }

  return items.map((item, index) => {
    if (
      !isRecord(item) ||
      (typeof item.id !== "number" && typeof item.id !== "string") ||
      typeof item.name !== "string" ||
      typeof item.method !== "string"
    ) {
      throw new Error(`Drink ${index + 1} has incomplete information.`);
    }

    const ingredients = Object.entries(item)
      .filter(
        ([key, value]) =>
          /^ingredient\d+$/.test(key) &&
          typeof value === "string" &&
          value.trim().length > 0,
      )
      .map(([, value]) => value as string);

    return {
      id: item.id,
      name: item.name,
      ingredients,
      method: item.method,
      imageUrl: null,
    };
  });
}

async function getDrinkImageUrl(name: string): Promise<string | null> {
  const imageApiUrl = process.env.IMAGE_API_URL;
  if (!imageApiUrl) {
    throw new Error("IMAGE_API_URL is not configured.");
  }

  const response = await fetch(
    `${imageApiUrl}${encodeURIComponent(name.trim().split(/\s+/).pop() ?? "")}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`The image service responded with status ${response.status}.`);
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !Array.isArray(payload.drinks)) {
    throw new Error("The image service returned an unexpected response.");
  }

  const matchingDrink = payload.drinks.find(isRecord);
  return matchingDrink && typeof matchingDrink.strDrinkThumb === "string"
    ? matchingDrink.strDrinkThumb
    : null;
}

async function getDrinks(): Promise<DrinksResult> {
  try {
    const response = await fetch("http://localhost:3001/api/drinks", {
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        drinks: null,
        error: `The service responded with status ${response.status}.`,
      };
    }

    const drinks = normalizeDrinks(await response.json());
    const drinksWithImages = await Promise.all(
      drinks.map(async (drink) => ({
        ...drink,
        imageUrl: await getDrinkImageUrl(drink.name),
      })),
    );

    return { drinks: drinksWithImages, error: null };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return { drinks: null, error: `Unable to load drinks: ${message}` };
  }
}

function formatMethod(method: string) {
  return method.charAt(0).toUpperCase() + method.slice(1);
}

async function DrinksMenu() {
  const result = await getDrinks();
  
  return (
    <section
      className="mx-auto max-w-7xl px-5 pb-20 sm:px-8"
      id="drinks"
      aria-labelledby="menu-title"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#688071]">
            Search for your next favourite drink
          </p>
          <h2
            id="menu-title"
            className="text-2xl font-semibold tracking-tight text-[#202822] sm:text-3xl"
          >
            Drinks menu
          </h2>
        </div>
        {result.error === null && (
          <span className="rounded-full border border-[#dfe5dd] bg-white px-3 py-1.5 text-sm text-[#69756d]">
            {result.drinks.length}{" "}
            {result.drinks.length === 1 ? "drink" : "drinks"}
          </span>
        )}
      </div>

      {result.error !== null ? (
        <div
          className="flex items-center gap-4 rounded-2xl border border-[#f1d0cd] bg-[#fff5f3] px-5 py-4 text-sm text-[#9b3b32]"
          role="alert"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-base font-semibold"
            aria-hidden="true"
          >
            !
          </span>
          <p>{result.error}</p>
        </div>
      ) : result.drinks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8dfd7] bg-white px-5 py-10 text-center text-sm text-[#69756d]">
          <span className="mb-3 block text-xl text-[#688071]" aria-hidden="true">
            ◎
          </span>
          <h3 className="mb-1 font-semibold text-[#202822]">
            Nothing on the menu just yet
          </h3>
          <p>Check back soon.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.drinks.map((drink) => (
            <article
              className="group rounded-3xl border border-[#e7eae5] bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-[#cbd8ce] hover:shadow-[0_14px_35px_-22px_rgba(25,61,50,0.35)]"
              key={drink.id}
            >
              <div className="flex items-start justify-between gap-3">
                {drink.imageUrl ? (
                  <Image
                    src={drink.imageUrl}
                    alt={`${drink.name} drink`}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-2xl object-cover"
                  />
                ) : (
                  <div
                    aria-label={`Image unavailable for ${drink.name}`}
                    role="img"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e3ece4] text-xl text-[#315b43]"
                  >
                    <span aria-hidden="true">◎</span>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf5ee] px-2.5 py-1.5 text-[11px] font-medium text-[#3c7149]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5c9b68]" />
                    {formatMethod(drink.method)}
                  </span>
                  <DeleteDrinkButton id={drink.id} name={drink.name} />
                </div>
              </div>

              <h3 className="mt-5 truncate text-lg font-semibold tracking-tight text-[#202822]">
                {drink.name}
              </h3>

              <div className="mt-4 border-t border-[#edf0ec] pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#89938b]">
                  In the mix
                </p>
                {drink.ingredients.length > 0 ? (
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {drink.ingredients.map((ingredient) => (
                      <li
                        key={ingredient}
                        className="rounded-lg border border-[#e7eae5] bg-[#fbfcfa] px-2.5 py-1.5 text-xs text-[#46554a]"
                      >
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-sm text-[#69756d]">
                    Ingredients not listed
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function MenuFallback() {
  return (
    <section
      className="mx-auto max-w-7xl px-5 pb-20 sm:px-8"
      id="drinks"
      aria-labelledby="menu-title"
    >
      <div className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#688071]">
          Made for the moment
        </p>
        <h2
          id="menu-title"
          className="text-2xl font-semibold tracking-tight text-[#202822] sm:text-3xl"
        >
          Drinks menu
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-3xl border border-[#e7eae5] bg-white"
            aria-hidden="true"
          />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#202822]">
      <NavigationBar />
      <div className="pt-12 sm:pt-16">
        <Suspense fallback={<MenuFallback />}>
          <DrinksMenu />
        </Suspense>
      </div>
    </main>
  );
}
