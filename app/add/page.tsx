"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import NavigationBar from "../components/NavigationBar";
import { createDrink } from "../components/drinkNew";

const ingredientFields = [
  "ingredient1",
  "ingredient2",
  "ingredient3",
  "ingredient4",
  "ingredient5",
] as const;

export default function AddDrinkPage() {
  const [name, setName] = useState("");
  const [ingredients, setIngredients] = useState(["", "", "", "", ""]);
  const [method, setMethod] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const trimmedName = name.trim();
    const trimmedIngredients = ingredients.map((ingredient) =>
      ingredient.trim(),
    );
    const trimmedMethod = method.trim();

    if (!trimmedName || !trimmedMethod) {
      setError("Enter a drink name and choose a method.");
      return;
    }

    setIsSubmitting(true);

    try {
      await createDrink({
        name: trimmedName,
        method: trimmedMethod,
        ingredient1: trimmedIngredients[0] || undefined,
        ingredient2: trimmedIngredients[1] || undefined,
        ingredient3: trimmedIngredients[2] || undefined,
        ingredient4: trimmedIngredients[3] || undefined,
        ingredient5: trimmedIngredients[4] || undefined,
      });
      setName("");
      setIngredients(["", "", "", "", ""]);
      setMethod("");
      setSuccess(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to add drink. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#202822]">
      <NavigationBar />

      <div className="mx-auto max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#688071]">
          Share something worth sipping
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Add a drink
        </h1>
        <p className="mt-3 max-w-xl text-base leading-7 text-[#69756d]">
          Add a name, ingredients, and preparation method to the drinks menu.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-3xl border border-[#e7eae5] bg-white p-6 sm:p-8"
        >
          <div>
            <label
              htmlFor="drink-name"
              className="block text-sm font-medium text-[#46554a]"
            >
              Drink name
            </label>
            <input
              id="drink-name"
              name="name"
              type="text"
              maxLength={100}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Margarita"
              className="mt-2 w-full rounded-xl border border-[#dfe5dd] px-4 py-3 text-sm text-[#202822] placeholder:text-[#a0a8a2] focus:border-[#688071] focus:outline-none focus:ring-2 focus:ring-[#193d32]/15"
            />
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-[#46554a]">
              Ingredients (optional, up to 5)
            </legend>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {ingredientFields.map((field, index) => (
                <div key={field}>
                  <label
                    htmlFor={field}
                    className="block text-xs font-medium text-[#69756d]"
                  >
                    Ingredient {index + 1}
                  </label>
                  <input
                    id={field}
                    name={field}
                    type="text"
                    maxLength={100}
                    value={ingredients[index]}
                    onChange={(event) => {
                      setIngredients((currentIngredients) =>
                        currentIngredients.map((ingredient, ingredientIndex) =>
                          ingredientIndex === index
                            ? event.target.value
                            : ingredient,
                        ),
                      );
                    }}
                    placeholder={
                      index === 0 ? "e.g. tequila" : "Optional ingredient"
                    }
                    className="mt-2 w-full rounded-xl border border-[#dfe5dd] px-4 py-3 text-sm text-[#202822] placeholder:text-[#a0a8a2] focus:border-[#688071] focus:outline-none focus:ring-2 focus:ring-[#193d32]/15"
                  />
                </div>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="drink-method"
              className="block text-sm font-medium text-[#46554a]"
            >
              Method
            </label>
            <select
              id="drink-method"
              name="method"
              required
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#dfe5dd] bg-white px-4 py-3 text-sm text-[#202822] focus:border-[#688071] focus:outline-none focus:ring-2 focus:ring-[#193d32]/15"
            >
              <option value="" disabled>
                Choose a method
              </option>
              <option value="shake">Shake</option>
              <option value="stir">Stir</option>
              <option value="build">Build</option>
            </select>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-[#f1d0cd] bg-[#fff5f3] px-4 py-3 text-sm text-[#9b3b32]"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="rounded-xl border border-[#d5e7d8] bg-[#edf5ee] px-4 py-3 text-sm text-[#3c7149]"
            >
              Drink added successfully.{" "}
              <Link
                href="/"
                className="font-semibold underline underline-offset-2"
              >
                View the drinks menu
              </Link>
              .
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#193d32] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#285442] focus:outline-none focus:ring-2 focus:ring-[#193d32] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? "Adding drink..." : "Add drink"}
          </button>
        </form>
      </div>
    </main>
  );
}
