import { fireEvent, render, screen, waitFor, cleanup, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SurveyEditor } from "./SurveyEditor";

const { save, remove } = vi.hoisted(() => ({ save: vi.fn(), remove: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/surveys.functions", () => ({ saveSurvey: save, deleteSurvey: remove }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function openCreator() {
  const onOpenChange = vi.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SurveyEditor open onOpenChange={onOpenChange} />
    </QueryClientProvider>,
  );
  return onOpenChange;
}

function fillFirstSurvey(
  title = "Schulhof-Abstimmung",
  url = "https://docs.google.com/forms/d/e/abc123/viewform",
) {
  fireEvent.change(screen.getByLabelText("Titel des Zettels"), {
    target: { value: "Unsere Abstimmungen" },
  });
  fireEvent.change(screen.getByLabelText("Titel der Umfrage"), { target: { value: title } });
  fireEvent.change(screen.getByLabelText("Umfrage-Link oder iframe-Code"), {
    target: { value: url },
  });
}

describe("Umfragen-Ersteller", () => {
  it("speichert mehrere Umfragen auf einem Zettel", async () => {
    save.mockResolvedValue({ id: "survey-id" });
    const closed = openCreator();
    fillFirstSurvey();
    fireEvent.click(screen.getByRole("button", { name: "Weitere Umfrage" }));
    const second = screen.getByRole("region", { name: "Umfrage 2" });
    fireEvent.click(within(second).getByRole("button", { name: "Jotform" }));
    fireEvent.change(within(second).getByLabelText("Titel der Umfrage"), {
      target: { value: "Pausenangebot" },
    });
    fireEvent.change(within(second).getByLabelText("Umfrage-Link oder iframe-Code"), {
      target: { value: "https://form.jotform.com/123456789012345" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Anpinnen" }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith({
        data: {
          survey: {
            title: "Unsere Abstimmungen",
            surveys: [
              {
                title: "Schulhof-Abstimmung",
                description: "",
                provider: "google",
                url: "https://docs.google.com/forms/d/e/abc123/viewform",
              },
              {
                title: "Pausenangebot",
                description: "",
                provider: "jotform",
                url: "https://form.jotform.com/123456789012345",
              },
            ],
          },
        },
      }),
    );
    await waitFor(() => expect(closed).toHaveBeenCalledWith(false));
  });

  it("sendet ungültige Links nicht an den Server", () => {
    openCreator();
    fillFirstSurvey("Test", "https://evil.example/form");
    fireEvent.click(screen.getByRole("button", { name: "Anpinnen" }));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("lädt externe Umfragen erst nach Zustimmung", () => {
    openCreator();
    fillFirstSurvey("Abstimmung");
    fireEvent.click(screen.getByRole("button", { name: "Vorschau" }));
    expect(document.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Umfrage laden" }));
    expect(document.querySelector("iframe")?.getAttribute("src")).toBe(
      "https://docs.google.com/forms/d/e/abc123/viewform?embedded=true",
    );
    expect(save).not.toHaveBeenCalled();
  });
});
