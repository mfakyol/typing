import { nanoid } from "nanoid";

// Anonymous, per-browser id used to attribute results + fetch personal history
// (no accounts). Persisted in localStorage.
export function getClientId(): string {
  let id = localStorage.getItem("typing:clientId");
  if (!id) {
    id = nanoid(16);
    localStorage.setItem("typing:clientId", id);
  }
  return id;
}

export function getName(): string {
  return localStorage.getItem("typing:name") ?? "";
}

export function setName(name: string): void {
  localStorage.setItem("typing:name", name.slice(0, 20));
}
