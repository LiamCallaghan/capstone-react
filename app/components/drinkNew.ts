export interface NewDrink {
  name: string;
  method: string;
  ingredient1?: string;
  ingredient2?: string;
  ingredient3?: string;
  ingredient4?: string;
  ingredient5?: string;
}

export async function createDrink(drink: NewDrink): Promise<void> {
  const response = await fetch("/api/drinks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(drink),
  });
  
  if (!response.ok) {
    throw new Error(`Unable to create drink (status ${response.status}).`);
  }
}
