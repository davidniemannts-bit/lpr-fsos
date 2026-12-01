import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SurveyEditor } from "./SurveyEditor";

const { save, remove } = vi.hoisted(() => ({ save: vi.fn(), remove: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/surveys.functions", () => ({ saveSurvey: save, deleteSurvey: remove }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

function openCreator() {
  const onOpenChange = vi.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><SurveyEditor open onOpenChange={onOpenChange} /></QueryClientProvider>);
  return onOpenChange;
}

describe("Umfragen-Ersteller", () => {
  it("speichert gültige Umfragen mit dem gewählten Anbieter", async () => {
    save.mockResolvedValue({ id: "survey-id" });
    const closed = openCreator();
    fireEvent.click(screen.getByRole("button", { name: "Jotform" }));
    fireEvent.change(screen.getByLabelText("Titel"), { target: { value: "Schulhof-Abstimmung" } });
    fireEvent.change(screen.getByLabelText("Umfrage-Link oder iframe-Code"), { target: { value: "https://form.jotform.com/123456789012345" } });
    fireEvent.click(screen.getByRole("button", { name: "Anpinnen" }));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ data: { survey: { title: "Schulhof-Abstimmung", description: "", provider: "jotform", url: "https://form.jotform.com/123456789012345" } } }));
    await waitFor(() => expect(closed).toHaveBeenCalledWith(false));
  });

  it("sendet ungültige Links nicht an den Server", () => {
    openCreator();
    fireEvent.change(screen.getByLabelText("Titel"), { target: { value: "Test" } });
    fireEvent.change(screen.getByLabelText("Umfrage-Link oder iframe-Code"), { target: { value: "https://evil.example/form" } });
    fireEvent.click(screen.getByRole("button", { name: "Anpinnen" }));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("lädt externe Umfragen erst nach Zustimmung", () => {
    openCreator();
    fireEvent.change(screen.getByLabelText("Titel"), { target: { value: "Abstimmung" } });
    fireEvent.change(screen.getByLabelText("Umfrage-Link oder iframe-Code"), { target: { value: "https://docs.google.com/forms/d/e/abc123/viewform" } });
    fireEvent.click(screen.getByRole("button", { name: "Vorschau" }));
    expect(document.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Umfrage laden" }));
    expect(document.querySelector("iframe")?.getAttribute("src")).toBe("https://docs.google.com/forms/d/e/abc123/viewform?embedded=true");
    expect(save).not.toHaveBeenCalled();
  });
});